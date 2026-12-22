// scripts/test-custom-theme.mjs
// Tests customThemeCore.js: random palettes, presets, derive, floorFix.
// Run with: node scripts/test-custom-theme.mjs

import {
  contrast,
  derive,
  floorFix,
  autoFix,
  report,
  randomPalette,
  PRESETS,
  ROLES,
  DERIVED_VARIABLE_NAMES,
} from "../src/utils/customThemeCore.js";

let pass = 0;
let fail = 0;

function check(name, condition, detail = "") {
  if (condition) {
    pass++;
  } else {
    fail++;
    console.log("  FAIL: " + name + (detail ? " — " + detail : ""));
  }
}

// 1. derive returns every variable listed in Step 3
const sampleColors = {
  background: "#F0E9E2",
  card: "#E0D4C9",
  text: "#202B3D",
  secondaryText: "#535C69",
  heading: "#202B3D",
  subheading: "#A87587",
  accent: "#A87587",
  buttonText: "#FFFFFF",
  border: "#C9C1BB",
};
const derived = derive(sampleColors);
for (const name of DERIVED_VARIABLE_NAMES) {
  check("derive has " + name, name in derived.variables, "missing: " + name);
}
check("derive returns colorScheme", derived.colorScheme === "light" || derived.colorScheme === "dark");

// 2. floorFix on text equal to background gives at least 3:1
const ff = floorFix({
  background: "#F0E9E2",
  card: "#E0D4C9",
  text: "#F0E9E2",
  heading: "#F0E9E2",
  secondaryText: "#F0E9E2",
  accent: "#A87587",
  buttonText: "#FFFFFF",
  subheading: "#A87587",
  border: "#C9C1BB",
});
check("floorFix text vs bg >= 3", contrast(ff.text, "#F0E9E2") >= 3, "got " + contrast(ff.text, "#F0E9E2").toFixed(2));
check("floorFix text vs card >= 3", contrast(ff.text, "#E0D4C9") >= 3, "got " + contrast(ff.text, "#E0D4C9").toFixed(2));

// 3. 200 random palettes (100 light, 100 dark) + all PRESETS
function checkPalette(kind, idx) {
  const colors = randomPalette(kind);
  const fixed = autoFix(colors);
  const r = report(fixed);
  for (const item of r) {
    // Border is allowed to be bad/weak per spec
    if (item.label === "border on background") continue;
    check(kind + "[" + idx + "] " + item.label, item.level === "good", item.level + " ratio=" + item.ratio.toFixed(2));
  }
  return true;
}

for (let i = 0; i < 100; i++) {
  checkPalette("light", i);
}
for (let i = 0; i < 100; i++) {
  checkPalette("dark", i);
}
for (let i = 0; i < PRESETS.length; i++) {
  const p = PRESETS[i];
  const fixed = autoFix(p.colors);
  const r = report(fixed);
  for (const item of r) {
    if (item.label === "border on background") continue;
    check("preset " + p.name + " " + item.label, item.level === "good", item.level + " ratio=" + item.ratio.toFixed(2));
  }
}

console.log("\n" + (fail === 0 ? "ALL PASS" : fail + " failure(s) out of " + (pass + fail)));
process.exit(fail === 0 ? 0 : 1);
