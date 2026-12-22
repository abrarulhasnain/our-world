// scripts/migrate-headings.mjs — Node only, no packages.
// Migrates inline heading/button-text colors in frontend/src/**/*.jsx to the new
// CSS variables --heading-color and --btn-text (added to index.css in Step 1).
// Rules (per one style={{ ... }} object):
//   1. fontFamily: "var(--font-display)" && color: "var(--color-wine-deep)"
//      -> color: "var(--heading-color)"
//   2. background: linear-gradient(135deg, var(--btn-from), var(--btn-to))
//      && color: "white" -> color: "var(--btn-text)"
// Skips: *.bak, *damaged-backup*, Login.jsx, and elements inside the Thought
// Dump / Invisible Mode dark panels (#2D1B2E or rgba(255,255,255)).

import fs from "fs";
import path from "path";

const SRC_DIR = path.join(process.cwd(), "src");
const SKIP_NAMES = new Set(["Login.jsx"]);
const PANEL_MARKERS = ["#2D1B2E", "rgba(255,255,255"];
const BTN_GRADIENT = "linear-gradient(135deg, var(--btn-from), var(--btn-to))";

function isSkippedFile(filePath) {
  const base = path.basename(filePath);
  if (SKIP_NAMES.has(base)) return true;
  if (base.endsWith(".bak")) return true;
  if (base.includes("damaged-backup")) return true;
  return false;
}

function findStyleObjects(text) {
  const results = [];
  const marker = "style={{";
  let i = 0;
  while (true) {
    const pos = text.indexOf(marker, i);
    if (pos === -1) break;
    let j = pos + marker.length;
    let depth = 2;
    let inString = null;
    let inTemplate = false;
    let end = -1;
    while (j < text.length) {
      const ch = text[j];
      if (inString) {
        if (ch === "\\") j++;
        else if (ch === inString) inString = null;
      } else if (inTemplate) {
        if (ch === "\\") j++;
        else if (ch === "`") inTemplate = false;
        else if (ch === "$" && text[j + 1] === "{") {
          depth++;
          j++;
        } else if (ch === "{") {
          depth++;
        } else if (ch === "}") {
          depth--;
          if (depth === 1) {
            end = j;
            break;
          }
        }
      } else {
        if (ch === '"' || ch === "'") {
          inString = ch;
        } else if (ch === "`") {
          inTemplate = true;
        } else if (ch === "{") {
          depth++;
        } else if (ch === "}") {
          depth--;
          if (depth === 1) {
            end = j;
            break;
          }
        }
      }
      j++;
    }
    if (end === -1) {
      i = pos + marker.length;
      continue;
    }
    results.push({ spanStart: pos, spanEnd: end + 1, objText: text.slice(pos + marker.length, end) });
    i = end + 1;
  }
  return results;
}

function panelRanges(text) {
  const ranges = [];
  const objects = findStyleObjects(text);
  for (const obj of objects) {
    if (!obj.objText.includes("#2D1B2E")) continue;
    let close = text.length;
    const closeSection = text.indexOf("</section>", obj.spanEnd);
    const closeDiv = text.indexOf("</div>", obj.spanEnd);
    const candidates = [closeSection, closeDiv].filter((x) => x !== -1);
    if (candidates.length) close = Math.min(...candidates);
    ranges.push({ start: obj.spanStart, end: close });
  }
  return ranges;
}

function inRanges(pos, ranges) {
  return ranges.some((r) => pos > r.start && pos < r.end);
}

function norm(t) {
  return t.split(" ").join("");
}

function processFile(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const objects = findStyleObjects(text);
  const ranges = panelRanges(text);
  let newText = text;
  let replacements = 0;
  const edits = [];
  for (const obj of objects) {
    if (inRanges(obj.spanStart, ranges)) continue;
    if (PANEL_MARKERS.some((m) => obj.objText.includes(m))) continue;
    const n = norm(obj.objText);
    let next = obj.objText;
    let changed = false;
    if (n.includes('fontFamily:"var(--font-display)"') && n.includes('color:"var(--color-wine-deep)"')) {
      next = next.replace('color: "var(--color-wine-deep)"', 'color: "var(--heading-color)"');
      changed = true;
    } else if (obj.objText.includes(BTN_GRADIENT) && n.includes('color:"white"')) {
      next = next.replace('color: "white"', 'color: "var(--btn-text)"');
      changed = true;
    }
    if (changed) {
      replacements++;
      edits.push({ spanStart: obj.spanStart, spanEnd: obj.spanEnd, newObjText: `style={{${next}}` });
    }
  }
  if (edits.length === 0) return 0;
  edits.sort((a, b) => b.spanStart - a.spanStart);
  for (const e of edits) {
    newText = newText.slice(0, e.spanStart) + e.newObjText + newText.slice(e.spanEnd);
  }
  fs.writeFileSync(filePath, newText, "utf8");
  return replacements;
}

function walk(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".jsx")) files.push(full);
  }
  return files;
}

const files = walk(SRC_DIR, []).sort();
const totals = {};
let grandTotal = 0;
for (const file of files) {
  if (isSkippedFile(file)) continue;
  const n = processFile(file);
  if (n > 0) {
    totals[path.relative(process.cwd(), file)] = n;
    grandTotal += n;
  }
}
console.log("Replacements per file:");
for (const [file, n] of Object.entries(totals)) {
  console.log(`  ${n}  ${file}`);
}
console.log(`Total replacements: ${grandTotal}`);
