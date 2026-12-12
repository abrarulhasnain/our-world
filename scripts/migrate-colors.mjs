// scripts/migrate-colors.mjs
// Applies the Prompt 2 color migration to frontend/src/**/*.jsx.
// Node only, no dependencies. Processes line by line, run once.
// Skips files: *.bak, *damaged-backup*, Login.jsx.
// Skips lines inside dark panels (containing #2D1B2E, #3D2535, or
// rgba(255,255,255,X) with X in 0.0-0.4), lines containing letter parchment
// colors (#f5f0e8, #ede8d5, #e8e0c8, #f0ead8) and lines containing Manahil's
// lavender identity colors (#9B91D2, #7B6FC4).
// Also writes docs/color-audit.txt with remaining hardcoded colors.

import fs from "fs";
import path from "path";

const ROOT = path.resolve(".");
const SRC_DIR = path.resolve(ROOT, "frontend/src");
const DOCS_DIR = path.resolve(ROOT, "docs");
const SKIP_EXACT = ["Login.jsx"];
const SKIP_SUBSTRINGS = [".bak", "damaged-backup"];

// Line-level skips: applied to every conversion on that line.
const DARK_PANEL_RE = /#2D1B2E|#3D2535|rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0(?:\.[0-4])?\b/i;
const PARCHMENT_RE = /#f5f0e8|#ede8d5|#e8e0c8|#f0ead8/i;
const MANAHIL_RE = /#9B91D2|#7B6FC4/i;

// Accent-hex data-color marker skip (applied to gradient + accent-hex conversions).
const DATA_MARKER_RE = /pinColor|getCategoryColor|SEASON_|#4CAF50|colors\[/;

function shouldSkipFile(filePath) {
  const base = path.basename(filePath);
  if (SKIP_EXACT.includes(base)) return true;
  return SKIP_SUBSTRINGS.some((s) => base.includes(s));
}

function lineSkipped(line) {
  return DARK_PANEL_RE.test(line) || PARCHMENT_RE.test(line) || MANAHIL_RE.test(line);
}

function collectJsx(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectJsx(full, out);
    else if (entry.isFile() && entry.name.endsWith(".jsx") && !shouldSkipFile(full)) {
      out.push(full);
    }
  }
  return out;
}

function replaceAll(line, re, replacer) {
  let count = 0;
  const next = line.replace(re, (...args) => {
    count += 1;
    return replacer(...args);
  });
  return { line: next, count };
}

const HEX_MAP = [
  { re: /#FFF8FA(?![0-9a-fA-F])/gi, rep: "var(--color-ivory)", borderOnly: false },
  { re: /#FFF0F4(?![0-9a-fA-F])/gi, rep: "var(--color-surface)", borderOnly: false },
  { re: /#FFE8EF(?![0-9a-fA-F])/gi, rep: "var(--color-blush-light)", borderOnly: false },
  { re: /#FFD4E0(?![0-9a-fA-F])/gi, rep: "var(--color-blush)", borderOnly: false },
  { re: /#F6B5C8(?![0-9a-fA-F])/gi, rep: "var(--color-blush-mid)", borderOnly: true },
  { re: /#F0EEF8(?![0-9a-fA-F])/gi, rep: "var(--lav-soft)", borderOnly: false },
  { re: /#E8E4F4(?![0-9a-fA-F])/gi, rep: "var(--lav-soft-2)", borderOnly: false },
  { re: /#FEF0EC(?![0-9a-fA-F])/gi, rep: "var(--coral-soft)", borderOnly: false },
  { re: /#FDDDD6(?![0-9a-fA-F])/gi, rep: "var(--coral-soft-2)", borderOnly: false },
];

function migrateLine(line) {
  let count = 0;
  const skipped = lineSkipped(line);
  const dataSkipped = DATA_MARKER_RE.test(line);

  if (!skipped) {
    // Accent: 135deg gradient variants -> btn variables.
    for (const re of [
      /linear-gradient\(\s*135deg\s*,\s*#E889A7\s*,\s*#D66588\s*\)/gi,
      /linear-gradient\(\s*135deg\s*,\s*#E889A7\s*0%\s*,\s*#D66588\s*100%\s*\)/gi,
      /linear-gradient\(\s*135deg\s*,\s*#E889A7\s*,\s*#C04570\s*\)/gi,
    ]) {
      const r = replaceAll(line, re, () => "linear-gradient(135deg, var(--btn-from), var(--btn-to))");
      line = r.line;
      count += r.count;
    }

    // Accent: remaining rose hexes -> theme variables (not on data-color lines).
    if (!dataSkipped) {
      for (const [re, rep] of [
        [/#E889A7(?![0-9a-fA-F])/gi, "var(--color-rose-soft)"],
        [/#D66588(?![0-9a-fA-F])/gi, "var(--color-rose)"],
        [/#C04570(?![0-9a-fA-F])/gi, "var(--color-rose-deep)"],
      ]) {
        const r = replaceAll(line, re, () => rep);
        line = r.line;
        count += r.count;
      }
    }

    // Accent: rose rgba() -> theme rgb() variables (no shadow exemption).
    for (const [re, varName] of [
      [/rgba\(\s*214\s*,\s*101\s*,\s*136\s*,\s*([0-9.]+)\s*\)/gi, "var(--rose-rgb)"],
      [/rgba\(\s*232\s*,\s*137\s*,\s*167\s*,\s*([0-9.]+)\s*\)/gi, "var(--rose-soft-rgb)"],
    ]) {
      const r = replaceAll(line, re, (m, x) => `rgb(${varName} / ${x})`);
      line = r.line;
      count += r.count;
    }
  }

  // Neutral: color: "rgba(113,57,77,X)" -> clamped wine (lowercase color: only).
  {
    const r = replaceAll(
      line,
      /(?<![\w$])color:\s*"rgba\(\s*113\s*,\s*57\s*,\s*77\s*,\s*([0-9.]+)\s*\)"/g,
      (m, x) => `color: "rgb(var(--wine-rgb) / max(${x}, var(--min-alpha)))"`
    );
    line = r.line;
    count += r.count;
  }

  // Neutral: any other rgba(113,57,77,X) -> wine rgb(), unless shadow/filter line.
  if (!/(boxShadow|textShadow|filter|drop-shadow)/.test(line)) {
    const r = replaceAll(
      line,
      /rgba\(\s*113\s*,\s*57\s*,\s*77\s*,\s*([0-9.]+)\s*\)/g,
      (m, x) => `rgb(var(--wine-rgb) / ${x})`
    );
    line = r.line;
    count += r.count;
  }

  // Neutral: background/backgroundColor "white"|"#fff"|"#FFFFFF" -> surface rgb.
  {
    const r = replaceAll(
      line,
      /(background|backgroundColor):\s*"(white|#fff|#FFFFFF)"/gi,
      (m, prop) => `${prop}: "rgb(var(--surface-rgb))"`
    );
    line = r.line;
    count += r.count;
  }

  // Neutral: background/backgroundColor rgba(255,255,255,X), X in [0.5,1] -> surface rgb / X.
  {
    let local = 0;
    line = line.replace(
      /(background|backgroundColor):\s*"rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([0-9.]+)\s*\)"/gi,
      (m, prop, x) => {
        const xf = parseFloat(x);
        if (xf >= 0.5 && xf <= 1) {
          local += 1;
          return `${prop}: "rgb(var(--surface-rgb) / ${x})"`;
        }
        return m;
      }
    );
    count += local;
  }

  // Neutral: theme pastel hexes on gradient/background/border/outline lines (not template lines).
  const isGradientOrBorder =
    /linear-gradient\(|background|border|outline/.test(line) && !/\$\{/.test(line);
  if (isGradientOrBorder) {
    const isBorderOrOutline = /border|outline/.test(line);
    for (const { re, rep, borderOnly } of HEX_MAP) {
      if (borderOnly && !isBorderOrOutline) continue;
      const r = replaceAll(line, re, () => rep);
      line = r.line;
      count += r.count;
    }
  }

  return { line, count };
}

// Remaining-hardcoded-color audit (do not fix).
const REMAINING_COLOR_RE = /#([0-9a-fA-F]{3,8})(?![0-9a-fA-F])|rgba\(\s*[0-9.]+(?:\s*,\s*[0-9.]+){2}\s*,\s*[0-9.]+(?:\s*%)?\s*\)/gi;
const WHITE_TEXT_RE = /color:[^"]*"#(fff|FFFFFF)/i;
const PALETTE_KV_RE = /\w+\s*:\s*"#[0-9a-fA-F]{3,8}(?![0-9a-fA-F])"/;

function isIntentionalAudit(line) {
  if (DATA_MARKER_RE.test(line)) return true;
  if (PARCHMENT_RE.test(line)) return true;
  if (DARK_PANEL_RE.test(line)) return true;
  if (MANAHIL_RE.test(line)) return true;
  if (PALETTE_KV_RE.test(line)) return true;
  return false;
}

function auditLine(line) {
  const entries = [];
  const re = new RegExp(REMAINING_COLOR_RE.source, "gi");
  let m;
  while ((m = re.exec(line)) !== null) {
    const token = m[0];
    if (/^#(fff|FFFFFF)$/i.test(token) && WHITE_TEXT_RE.test(line)) continue;
    entries.push(token);
  }
  return entries;
}

const files = collectJsx(SRC_DIR);
let totalReplacements = 0;
let changedFiles = 0;

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");
  let fileReplacements = 0;
  const newLines = lines.map((line) => {
    const { line: nl, count } = migrateLine(line);
    fileReplacements += count;
    return nl;
  });
  const newContent = newLines.join("\n");
  if (newContent !== content) {
    fs.writeFileSync(file, newContent);
    changedFiles += 1;
  }
  totalReplacements += fileReplacements;
  console.log(`${fileReplacements} replacements in ${path.relative(ROOT, file)}`);
}
console.log(
  `\nTotal: ${totalReplacements} replacements across ${changedFiles} file(s) (${files.length} processed).`
);

// ---- Audit: remaining hardcoded colors ----
const audit = {};
let totalAudit = 0;
for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");
  const fileEntries = [];
  lines.forEach((line) => {
    if (isIntentionalAudit(line)) return;
    const entries = auditLine(line);
    if (entries.length > 0) {
      totalAudit += entries.length;
      fileEntries.push({ line, entries });
    }
  });
  if (fileEntries.length > 0) audit[file] = fileEntries;
}

fs.mkdirSync(DOCS_DIR, { recursive: true });
let out = "# Color audit — remaining hardcoded colors in frontend/src/**/*.jsx\n";
out += "\nGenerated by scripts/migrate-colors.mjs (post-migration).\n";
out += "Excluded as intentional: data/category colors (pinColor, getCategoryColor, SEASON_, #4CAF50, colors[,\n";
out += "palette `key: \"#hex\"` entries), letter parchment colors (#f5f0e8, #ede8d5, #e8e0c8, #f0ead8),\n";
out += "dark panels (#2D1B2E, #3D2535, rgba(255,255,255,0.0-0.4)), Manahil's lavender identity (#9B91D2,\n";
out += "#7B6FC4) and white used as a text color.\n\n";
for (const [file, fileEntries] of Object.entries(audit)) {
  const rel = path.relative(ROOT, file);
  out += `## ${rel}\n`;
  for (const { line, entries } of fileEntries) {
    out += `file:${rel} line:<${line.trim()}> colors: ${entries.join(", ")}\n`;
  }
  out += "\n";
}
out += `Total remaining hardcoded colors: ${totalAudit}\n`;
fs.writeFileSync(path.resolve(DOCS_DIR, "color-audit.txt"), out);
console.log(`\nAudit: ${totalAudit} remaining hardcoded color(s) written to docs/color-audit.txt`);
