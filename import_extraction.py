"""
Import Our_World_Relationship_Extraction.json into Our World in one go.

1) Get your login token: open the website, press F12, Console, run:
       localStorage.getItem("sb_access_token")
   (it lasts about an hour, so run this soon after)

2) Look first (nothing is written):
       py import_extraction.py "E:\\path\\Our_World_Relationship_Extraction.json" --token "PASTE_TOKEN"

3) Do it:
       py import_extraction.py "E:\\path\\Our_World_Relationship_Extraction.json" --token "PASTE_TOKEN" --apply

Needs the /chat-import/apply endpoint (backend) to be running. Safe to run again.
"""
import argparse
import hashlib
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta, timezone

BASE = "http://localhost:8000/api/v1"

# Dates confirmed by Abrar
ABRAR_BDAY = (8, 14)
MANAHIL_BDAY = (9, 23)
FIRST_KISS = date(2026, 1, 22)
ANNIV = (12, 26)
TOGETHER_SINCE = "2025-12-26"

PERSONAL = re.compile(
    r"(trust|misunderstand|sorry|fight|larai|\blar\b|cry|hurt|angry|anger|ignore|apolog|leave you|"
    r"break|toxic|jealous|kiss|intimate|health|sick|caste|ghussa|\bro\b)",
    re.I,
)
MARRIAGE = re.compile(r"(shaadi|marriage|marry|nikah|wedding|after we|future|forever)", re.I)
GENERIC_CONTEXT = re.compile(r"whatsapp|selected from", re.I)
MEMORY_TYPES = {"regular", "first", "funny", "quote", "voice"}
MILESTONE_CATS = {
    "first_message", "first_call", "first_meeting", "first_picture",
    "first_date", "first_gift", "first_trip", "first_i_love_you", "custom",
}
PLAN_CATS = {"after_marriage", "dream_trip", "future_home", "bucket_list", "custom"}
PLAN_STATUS = {"idea", "saved", "planned", "booked", "completed"}
DATE_CATS = MILESTONE_CATS | {"anniversary", "birthday"}


def today_pk():
    return (datetime.now(timezone.utc) + timedelta(hours=5)).date()


def next_occurrence(month, day):
    t = today_pk()
    d = date(t.year, month, day)
    return d if d >= t else date(t.year + 1, month, day)


def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def item_id(kind, *parts):
    h = hashlib.sha1("|".join(str(p) for p in parts).encode("utf-8")).hexdigest()[:12]
    return f"{kind}:{h}"


def call(method, path, token, body=None):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(body).encode("utf-8") if body is not None else None,
        method=method,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode("utf-8"))
        except Exception:
            return e.code, {}
    except urllib.error.URLError as e:
        print(f"\nCan't reach the backend at {BASE}. Is uvicorn running? ({e.reason})")
        sys.exit(1)


def get_list(path, token):
    status, data = call("GET", path, token)
    if status == 401:
        print("\nYour token has expired. Get a fresh one from the browser and run again.")
        sys.exit(1)
    return data.get("data") or [] if status == 200 else []


def build(d, existing):
    items, skipped = [], []
    ex = existing

    def skip(kind, label, why):
        skipped.append((kind, label, why))

    def add(kind, data, *key_parts):
        items.append({"id": item_id(kind, *key_parts), "type": kind, "data": data, "_label": key_parts[0]})

    # ---- together since
    add("together_since", {"date": TOGETHER_SINCE}, "together", TOGETHER_SINCE)

    # ---- milestones
    seen_kiss = False
    for m in d.get("milestones", []):
        title = m["title"]
        cat = m.get("category") if m.get("category") in MILESTONE_CATS else "custom"
        when = m.get("milestone_date")
        desc = m.get("description") or ""
        if "kiss" in title.lower():
            when, cat, seen_kiss = FIRST_KISS.isoformat(), "custom", True
            title = "First kiss"
        if cat == "first_message":
            title, desc = "We started talking", "The day our conversation begins."
        if not when:
            skip("milestone", title, "no date")
            continue
        add("milestone", {"title": title, "description": desc, "milestone_date": when, "category": cat},
            title, when)
    if not seen_kiss:
        add("milestone", {"title": "First kiss", "description": "", "milestone_date": FIRST_KISS.isoformat(),
                          "category": "custom"}, "First kiss", FIRST_KISS.isoformat())

    # ---- important dates (the four must-haves are always present)
    wanted = {
        "abrar_bday": ("Abrar's birthday", date(2026, *ABRAR_BDAY), "birthday"),
        "manahil_bday": ("Manahil's birthday", date(2026, *MANAHIL_BDAY), "birthday"),
        "anniversary": ("Our anniversary", date(2026, *ANNIV), "anniversary"),
        "first_kiss": ("Our first kiss", FIRST_KISS, "custom"),
    }
    have = {k: False for k in wanted}
    for x in d.get("important_dates", []):
        t = x["title"].lower()
        if "birth" in t and "abrar" in t:
            have["abrar_bday"] = True
            continue
        if "birth" in t and ("manahil" in t or "mano" in t):
            have["manahil_bday"] = True
            continue
        if "anniversary" in t:
            have["anniversary"] = True
            continue
        if "kiss" in t:
            have["first_kiss"] = True
            continue
        cat = x.get("category") if x.get("category") in DATE_CATS else "custom"
        add("important_date", {"title": x["title"], "description": x.get("description") or "",
                               "date": x["date"], "category": cat,
                               "is_recurring": bool(x.get("is_recurring"))}, x["title"], x["date"])
    for k, (title, dt, cat) in wanted.items():
        add("important_date", {"title": title, "description": "", "date": dt.isoformat(), "category": cat,
                               "is_recurring": cat != "custom"}, title, dt.isoformat())

    # ---- countdowns: the three that matter, always in the future
    for title, md, cat, emoji in (
        ("Our first anniversary", ANNIV, "anniversary", "\U0001F48D"),
        ("Abrar's birthday", ABRAR_BDAY, "birthday", "\U0001F382"),
        ("Manahil's birthday", MANAHIL_BDAY, "birthday", "\U0001F382"),
    ):
        when = next_occurrence(*md)
        add("countdown", {"title": title, "target_date": when.isoformat() + "T00:00:00", "category": cat,
                          "is_recurring": True, "emoji": emoji}, title, when.isoformat())
    for x in d.get("countdowns", []):
        t = x["title"].lower()
        if "birth" in t or "anniversary" in t:
            continue
        cat = x.get("category") if x.get("category") in {"anniversary", "birthday", "trip", "graduation", "custom"} else "custom"
        add("countdown", {"title": x["title"], "target_date": x["target_date"][:10] + "T00:00:00", "category": cat,
                          "is_recurring": False, "emoji": x.get("emoji")}, x["title"], x["target_date"][:10])

    # ---- memories
    for x in d.get("memories", []):
        text = f"{x['title']} {x.get('description') or ''}"
        if PERSONAL.search(text):
            skip("memory", x["title"], "personal topic")
            continue
        if "first" in x["title"].lower() and "love you" in x["title"].lower():
            skip("memory", x["title"], "already a milestone")
            continue
        mtype = x.get("memory_type") if x.get("memory_type") in MEMORY_TYPES else "regular"
        add("memory", {"title": x["title"], "description": x.get("description") or "",
                       "memory_date": x["memory_date"], "memory_type": mtype, "visibility": "shared",
                       "tags": (x.get("tags") or [])[:2]}, x["title"], x["memory_date"])

    # ---- quotes
    seen = set()
    for x in d.get("quotes", []):
        c = x["content"].strip()
        if PERSONAL.search(c):
            skip("quote", c[:50], "personal topic")
            continue
        if len(c) > 300:
            skip("quote", c[:50], "too long")
            continue
        if norm(c) in seen:
            skip("quote", c[:50], "duplicate")
            continue
        seen.add(norm(c))
        ctx = "" if GENERIC_CONTEXT.search(x.get("context") or "") else (x.get("context") or "")
        add("quote", {"content": c, "said_by": x["said_by"], "context": ctx, "quote_date": x["quote_date"]},
            c, x["quote_date"])

    # ---- words, places, plans, wishlist, know me, promises
    for x in d.get("dictionary_words", []):
        if not (x.get("meaning") or "").strip():
            skip("word", x["term"], "no meaning")
            continue
        cat = x.get("category") if x.get("category") in {"joke", "phrase", "word", "reference", "custom"} else "word"
        add("dictionary_word", {"term": x["term"], "meaning": x["meaning"], "origin_story": x.get("origin_story") or "",
                                "origin_date": x.get("origin_date"), "category": cat}, x["term"], "")
    for x in d.get("places", []):
        if PERSONAL.search(f"{x['our_name']} {x.get('meaning') or ''}"):
            skip("place", x["our_name"], "personal topic")
            continue
        add("place", {"our_name": x["our_name"], "real_name": x.get("real_name") or "",
                      "meaning": x.get("meaning") or "", "location": x.get("location") or ""}, x["our_name"], "")
    for x in d.get("future_plans", []):
        cat = x.get("category") if x.get("category") in PLAN_CATS else "custom"
        st = x.get("status") if x.get("status") in PLAN_STATUS else "idea"
        add("future_plan", {"title": x["title"], "description": x.get("description") or "", "category": cat,
                            "status": st, "location": x.get("location") or "",
                            "estimated_cost": x.get("estimated_cost"),
                            "why_we_want_this": x.get("why_we_want_this") or ""}, x["title"], "")
    for x in d.get("wishlist", []):
        add("wishlist", {"title": x["title"], "description": x.get("description") or "",
                         "priority": x.get("priority") or "medium", "wanted_by": x.get("wanted_by") or "Both"},
            x["title"], "")
    for x in d.get("know_me", []):
        if PERSONAL.search(x["item"]):
            skip("know_me", x["item"][:50], "personal topic")
            continue
        add("know_me", {"about": x["about"], "category": x["category"], "item": x["item"]}, x["item"], x["about"])
    for x in d.get("promises", []):
        text = f"{x['promise']} {x.get('condition') or ''}"
        if PERSONAL.search(text) or not MARRIAGE.search(text):
            skip("promise", x["promise"][:50], "hard moment or not about our future")
            continue
        add("promise", {"condition": x.get("condition") or "From our chat", "promise": x["promise"],
                        "made_by": x["made_by"]}, x["promise"], x["made_by"])

    # ---- drop anything that already exists (by name), keep the server check as backup
    out = []
    for it in items:
        k, dt = it["type"], it["data"]
        label = norm(dt.get("title") or dt.get("term") or dt.get("our_name") or dt.get("content") or dt.get("item") or "")
        if k in ex and label and label in ex[k]:
            skip(k, it["_label"], "already in the app")
            continue
        out.append(it)
    return out, skipped


def load_existing(token):
    ex = {k: set() for k in ("important_date", "countdown", "quote", "dictionary_word", "place", "wishlist", "future_plan", "milestone", "memory")}
    for r in get_list("/calendar/important-dates", token):
        ex["important_date"].add(norm(r.get("title")))
    for r in get_list("/calendar/countdowns", token):
        ex["countdown"].add(norm(r.get("title")))
    for r in get_list("/memories/quotes/all", token):
        ex["quote"].add(norm(r.get("content")))
    for r in get_list("/dictionary", token):
        ex["dictionary_word"].add(norm(r.get("term")))
    for r in get_list("/dictionary/places", token):
        ex["place"].add(norm(r.get("our_name")))
    for r in get_list("/future-plans", token):
        ex["future_plan"].add(norm(r.get("title")))
    for r in get_list("/memories/milestones/all", token):
        ex["milestone"].add(norm(r.get("title")))
    return ex


def wrong_rows(token):
    """Old test entries with dates we now know are wrong."""
    plan = []

    def is_birthday(t, who):
        t = t.lower()
        return "birth" in t and any(w in t for w in who)

    def md(s):
        return (s or "")[5:10]

    for r in get_list("/calendar/countdowns", token):
        t, d = r.get("title", ""), (r.get("target_date") or "")[:10]
        if (is_birthday(t, ("mano", "manahil", "mnao")) and md(d) != "09-23") or \
           (is_birthday(t, ("abrar",)) and md(d) != "08-14") or \
           ("our anniversary" in t.lower() and d.startswith("2027-08-12")):
            plan.append(("/calendar/countdowns/", r["id"], "countdown", t, d))
    for r in get_list("/calendar/events", token):
        t, d = r.get("title", ""), (r.get("start_at") or "")[:10]
        if (is_birthday(t, ("mano", "manahil", "mnao")) and md(d) != "09-23") or \
           (is_birthday(t, ("abrar",)) and md(d) != "08-14") or \
           ("our anniversary" in t.lower() and d.startswith("2027-08-12")):
            plan.append(("/calendar/events/", r["id"], "event", t, d))
    for r in get_list("/calendar/important-dates", token):
        t, d = r.get("title", ""), (r.get("date") or "")[:10]
        if ("kiss" in t.lower() and d != FIRST_KISS.isoformat()) or \
           (is_birthday(t, ("mano", "manahil", "mnao")) and md(d) != "09-23") or \
           (is_birthday(t, ("abrar",)) and md(d) != "08-14"):
            plan.append(("/calendar/important-dates/", r["id"], "important date", t, d))
    return plan


def stats_payload(d):
    cs = d.get("chat_stats", {})

    def num(v, cast=float):
        try:
            return cast(v)
        except Exception:
            return None

    total = num(cs.get("total_messages"), int)
    per_active = num(cs.get("average_messages_per_active_day"))
    love = cs.get("i_love_you_count_per_person") or {}
    out = {
        "first_message_date": cs.get("first_message_date"),
        "total_messages": total,
        "active_days": round(total / per_active) if total and per_active else None,
        "busiest_day": cs.get("busiest_day"),
        "longest_gap_text": (cs.get("longest_gap") or {}).get("elapsed"),
        "longest_gap_days": num(cs.get("longest_gap_days")),
        "i_love_you_total": sum(v for v in love.values() if isinstance(v, int)) or None,
        "average_replies_per_day": num(cs.get("average_replies_per_day")),
        "top_emojis": [{"emoji": e["emoji"], "count": e["count"]} for e in (cs.get("most_used_emojis_top10") or [])][:10],
    }
    return {k: v for k, v in out.items() if v is not None}


def main():
    global BASE

    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--token", required=True)
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--base", default=BASE)
    a = ap.parse_args()
    BASE = a.base

    d = json.load(open(a.file, encoding="utf-8"))
    existing = load_existing(a.token)
    wrong = wrong_rows(a.token)
    # rows we are about to remove must not block their corrected replacements
    items, skipped = build(d, existing)

    print(f"\nWill import {len(items)} items:")
    counts = {}
    for it in items:
        counts[it["type"]] = counts.get(it["type"], 0) + 1
    for k, v in sorted(counts.items()):
        print(f"  {k:16s} {v}")
    print(f"\nLeft out ({len(skipped)}):")
    for kind, label, why in skipped:
        print(f"  [{kind}] {label[:60]}  ->  {why}")
    print(f"\nWrong old entries to remove ({len(wrong)}):")
    for _, _, kind, t, dt in wrong:
        print(f"  [{kind}] {t}  {dt}")

    if not a.apply:
        print("\nNothing was written. Run again with --apply to do it.")
        return

    for path, rid, kind, t, dt in wrong:
        s, _ = call("DELETE", path + str(rid), a.token)
        print(f"  removed [{kind}] {t} {dt}: {'ok' if s == 200 else 'failed ' + str(s)}")

    # re-check names after the clean-up so the corrected ones are not skipped
    existing = load_existing(a.token)
    items, _ = build(d, existing)

    results = {"created": 0, "skipped_duplicate": 0, "failed": 0}
    failures = []
    for i in range(0, len(items), 25):
        batch = [{"id": x["id"], "type": x["type"], "data": x["data"]} for x in items[i:i + 25]]
        s, data = call("POST", "/chat-import/apply", a.token, {"items": batch})
        if s != 200:
            print(f"  batch {i // 25 + 1} failed: HTTP {s} {data.get('detail', '')}")
            results["failed"] += len(batch)
            continue
        payload = data.get('data') or []
        rows = payload.get('results', []) if isinstance(payload, dict) else payload
        for r in rows:
            results[r.get("status", "failed")] = results.get(r.get("status", "failed"), 0) + 1
            if r.get("status") == "failed":
                failures.append((r.get("id"), r.get("error")))
        print(f"  sent {min(i + 25, len(items))} / {len(items)}")

    s, _ = call("PUT", "/chat-import/stats", a.token, {"stats": stats_payload(d)})
    print(f"\nChat numbers saved: {'ok' if s == 200 else 'failed ' + str(s)}")
    print(f"Done. created={results['created']} already there={results['skipped_duplicate']} failed={results['failed']}")
    for fid, err in failures:
        print(f"  FAILED {fid}: {err}")
    print("\nOne old wrong milestone can't be deleted from the app. Run this once in the Supabase SQL editor:")
    print("  delete from relationship_milestones where milestone_date = '2024-08-12' and title ilike 'First time we said%';")


if __name__ == "__main__":
    main()
