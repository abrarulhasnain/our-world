// scripts/check-contrast.mjs
// WCAG 2.1 relative luminance + contrast ratio checker. No dependencies.

function parseHex(hex) {
  hex = hex.replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  return {
    r: parseInt(hex.slice(0, 2), 16) / 255,
    g: parseInt(hex.slice(2, 4), 16) / 255,
    b: parseInt(hex.slice(4, 6), 16) / 255,
  };
}

function linearize(c) {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(c) {
  return 0.2126 * linearize(c.r) + 0.7152 * linearize(c.g) + 0.0722 * linearize(c.b);
}

function contrast(fg, bg) {
  const L1 = relativeLuminance(fg);
  const L2 = relativeLuminance(bg);
  const light = Math.max(L1, L2);
  const dark = Math.min(L1, L2);
  return (light + 0.05) / (dark + 0.05);
}

// Blend an rgba foreground over an opaque hex background.
function blendOver(rgba, bgHex) {
  const a = rgba.a;
  const fg = { r: rgba.r / 255, g: rgba.g / 255, b: rgba.b / 255 };
  const bg = parseHex(bgHex);
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
  };
}

function check(fg, bg, min, label) {
  const ratio = contrast(fg, bg);
  const pass = ratio >= min;
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${label}  ratio ${ratio.toFixed(2)}:1 (need ${min}:1)`
  );
  return pass;
}

const wineDeepDark = parseHex("#1A1217");
const panelDark = parseHex("#2B1D25");
const faintDark = parseHex("#F6E6EC");

let allPass = true;

console.log("WCAG 2.1 contrast checks\n");

allPass &= check(parseHex("#F6E6EC"), wineDeepDark, 4.5, "#F6E6EC on #1A1217");
allPass &= check(parseHex("#F6E6EC"), panelDark, 4.5, "#F6E6EC on #2B1D25");
allPass &= check(parseHex("#EBD0DB"), wineDeepDark, 4.5, "#EBD0DB on #1A1217");

// Faint text: rgba(246,230,236) at alpha 0.55 blended over dark backgrounds.
const faintOverWine = blendOver({ r: 246, g: 230, b: 236, a: 0.55 }, "#1A1217");
const faintOverPanel = blendOver({ r: 246, g: 230, b: 236, a: 0.55 }, "#2B1D25");
allPass &= check(faintOverWine, wineDeepDark, 4.5, "faint rgba(246,230,236,0.55) over #1A1217");
allPass &= check(faintOverPanel, panelDark, 4.5, "faint rgba(246,230,236,0.55) over #2B1D25");
allPass &= check(parseHex("#F08FB0"), wineDeepDark, 4.5, "#F08FB0 on #1A1217");
allPass &= check(parseHex("#F08FB0"), panelDark, 4.5, "#F08FB0 on #2B1D25");
allPass &= check(parseHex("#B3A9E8"), wineDeepDark, 4.5, "#B3A9E8 on #1A1217");
allPass &= check(parseHex("#D9B77A"), wineDeepDark, 4.5, "#D9B77A on #1A1217");
allPass &= check(parseHex("#8A5C72"), wineDeepDark, 3.0, "#8A5C72 against #1A1217");

console.log(`\n${allPass ? "ALL PASS" : "SOME FAILURES"}`);
process.exit(allPass ? 0 : 1);
