"""
Seed daily_question_bank from the Flamingo importer output.

Run from E:\\Our-World\\backend with the venv active:
    py seed_daily_questions.py "E:\\flamingo-card-importer\\output\\questions_raw.json" "E:\\flamingo-card-importer\\output\\raw_ocr.json" --dry-run
    py seed_daily_questions.py "E:\\flamingo-card-importer\\output\\questions_raw.json" "E:\\flamingo-card-importer\\output\\raw_ocr.json"

Safe to run again: rows are matched on source_id, so nothing is duplicated.
Existing rows get their options and cleaned text updated.
"""
import json
import re
import sys

GENDERED = re.compile(
    r"\b(she|he|her|his|him|hers|girl|boy|girlfriend|boyfriend|wife|husband|man|woman|guy|lady)\b",
    re.IGNORECASE,
)
OPTION_MARKER = re.compile(r"^\s*\(?([A-Da-d])[\)\.\:]\s*(.*)$")

# Known OCR slips in this dataset
TEXT_FIXES = [
    (r"\byoure\b", "you're"),
    (r"\bYou re\b", "You're"),
    (r"\bina\b", "in a"),
    (r"\bAhug\b", "A hug"),
    (r"\bAsweet\b", "A sweet"),
    (r"\bHowl\b", "How I"),
    (r"\bata\b", "at a"),
]


def tidy(text):
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"^flamingo\s+app\s+\w{1,3}\s+", "", text, flags=re.IGNORECASE)
    # junk like "SSCs " glued in front of a question
    text = re.sub(
        r"^[A-Za-z]{2,5}s\s+(?=(If|What|When|How|Do|Is|Are|Would|Who|Why|Which)\b)", "", text
    )
    if "|" in text:  # OCR reads "I" as "|"
        text = re.sub(r"\s*\|\s*", " I ", text)
    text = re.sub(r"\s+", " ", text).strip()
    for pattern, repl in TEXT_FIXES:
        text = re.sub(pattern, repl, text)
    if text:
        text = text[0].upper() + text[1:]
    return text


def tidy_option(text):
    return tidy(text).rstrip(".").strip()


def parse_options(raw_text):
    """Returns (prompt, [options]) for an OCR block, or (prompt, []) if no lettered options."""
    lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
    if lines and "flamingo" in lines[0].lower():
        lines = lines[1:]
    if lines and len(lines[0]) <= 3 and not lines[0].endswith("?"):
        lines = lines[1:]

    prompt, options, current, started = [], [], None, False
    for line in lines:
        m = OPTION_MARKER.match(line)
        if m and (m.group(1).upper() == "A" or started):
            started = True
            current = [m.group(2).strip()]
            options.append(current)
        elif started and current is not None:
            current.append(line)  # wrapped option text
        elif not started:
            prompt.append(line)
    return " ".join(prompt), [" ".join(o) for o in options]


def is_gendered(*texts):
    return any(GENDERED.search(t) for t in texts if t)


def _norm_without_i(text):
    text = re.sub(r"\bI\b", "", text)
    return re.sub(r"[^a-z0-9]", "", text.lower())


def ocr_prompt(raw_text):
    """The question part of an OCR block, with the brand line and junk removed."""
    prompt, opts = parse_options(raw_text)
    if opts:
        return prompt
    lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
    if lines and "flamingo" in lines[0].lower():
        lines = lines[1:]
    if lines and len(lines[0]) <= 3 and not lines[0].endswith("?"):
        lines = lines[1:]
    return " ".join(lines)


def recover_i(text, raw_text):
    """
    The importer dropped OCR's "|" (really the word "I"), leaving sentences like
    "how do usually show up". If the OCR text has the "I" and otherwise matches,
    use the OCR version.
    """
    if not raw_text or "|" not in raw_text:
        return text
    candidate = tidy(ocr_prompt(raw_text))
    if candidate and candidate != text and _norm_without_i(candidate) == _norm_without_i(text):
        return candidate
    return text


def build(questions, ocr):
    ocr_by_file = {o["source_file"]: o["raw_text"] for o in ocr}
    per_file = {}
    for q in questions:
        per_file.setdefault(q["source_file"], []).append(q)

    option_blocks = {}
    for f, text in ocr_by_file.items():
        prompt, opts = parse_options(text)
        if len(opts) >= 2:
            option_blocks[f] = (prompt, [tidy_option(o) for o in opts if o.strip()])

    rows, dropped, seen = [], [], set()

    def add(source_id, question, source_file, options):
        key = question.lower()
        if key in seen:
            dropped.append(("duplicate", question))
            return
        seen.add(key)
        rows.append(
            {
                "source_id": source_id,
                "question": question,
                "source_file": source_file,
                "options": options or None,
            }
        )

    used_option_files = set()
    for q in questions:
        text = tidy(q["question"])
        opts = None
        f = q["source_file"]
        single = len(per_file.get(f, [])) == 1
        if single:
            text = recover_i(text, ocr_by_file.get(f))
        if f in option_blocks and single:
            opts = option_blocks[f][1]
            used_option_files.add(f)

        if text.startswith("..."):
            dropped.append(("start of the question is cut off", text))
            continue
        if not text.endswith("?") and not opts:
            dropped.append(("not a question", text))
            continue
        if is_gendered(text, *(opts or [])):
            dropped.append(("gendered wording", text))
            continue
        add(q["id"], text, f, opts)

    # Option cards whose prompt never made it into questions_raw.json
    for f, (prompt, opts) in sorted(option_blocks.items()):
        if f in used_option_files or f in per_file:
            continue
        text = tidy(prompt)
        if is_gendered(text, *opts):
            dropped.append(("gendered wording", text))
            continue
        if {o.lower() for o in opts} == {"turn on", "turn off", "depends"}:
            text = "Turn on or turn off? " + text
        add("flamingo_opt_" + f.split(".")[0], text, f, opts)

    return rows, dropped


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry_run = "--dry-run" in sys.argv
    if len(args) < 2:
        print("Usage: py seed_daily_questions.py <questions_raw.json> <raw_ocr.json> [--dry-run]")
        sys.exit(1)

    with open(args[0], encoding="utf-8") as f:
        questions = json.load(f)
    with open(args[1], encoding="utf-8") as f:
        ocr = json.load(f)

    rows, dropped = build(questions, ocr)
    with_options = [r for r in rows if r["options"]]
    print(f"Read {len(questions)} questions -> keeping {len(rows)}, dropping {len(dropped)}")
    print(f"Questions with options: {len(with_options)}")
    for reason, text in dropped:
        print(f"  dropped ({reason}): {text}")

    if dry_run:
        print("\nSample questions with options:")
        for r in with_options[:6]:
            print(" ", r["question"])
            for i, o in enumerate(r["options"]):
                print("     ", "ABCD"[i] + ")", o)
        print("Dry run only, nothing was written.")
        return

    from app.db.client import supabase_admin  # imported here so --dry-run needs no setup

    batch_size = 100
    for i in range(0, len(rows), batch_size):
        batch = rows[i : i + batch_size]
        supabase_admin.table("daily_question_bank").upsert(batch, on_conflict="source_id").execute()
        print(f"  saved {min(i + batch_size, len(rows))} / {len(rows)}")

    total = supabase_admin.table("daily_question_bank").select("id", count="exact").execute()
    opts = (
        supabase_admin.table("daily_question_bank")
        .select("id", count="exact")
        .not_.is_("options", "null")
        .execute()
    )
    print(f"Done. daily_question_bank has {total.count} rows, {opts.count} with options.")


if __name__ == "__main__":
    main()
