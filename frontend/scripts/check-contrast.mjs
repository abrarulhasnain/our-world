// WCAG contrast checker for Settings accent variables and Time Capsule season/badge variables.
// Node only, no packages.
// Verifies, for every accent in both themes:
//   1. white text on the button gradient (both stops) >= 4.5:1
//   2. --accent-text >= 4.5:1 on the page background
//   3. --accent-text >= 4.5:1 on the card color
// Also verifies season badge text (--badge-*-text) on season backgrounds (--season-*-bg)
// in both themes >= 4.5:1.

const hexToRgb = (hex) => {
  const h = hex.replace("#", "")
  const bigint = parseInt(h, 16)
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  }
}

const linear = (c) => {
  c = c / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminance = (hex) => {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

const contrast = (a, b) => {
  const la = luminance(a)
  const lb = luminance(b)
  const light = Math.max(la, lb)
  const dark = Math.min(la, lb)
  return (light + 0.05) / (dark + 0.05)
}

// Theme backgrounds / cards (from index.css :root and html[data-theme="dark"])
const THEMES = {
  light: { name: "Light", bg: "#F0E9E2", card: "#E0D4C9" },
  dark: { name: "Dark", bg: "#21171D", card: "#35232D" },
}

// Accent variable values per theme. Swatch colors are fixed constants in
// Settings.jsx and are intentionally not part of this contrast check.
const ACCENTS = {
  rose: {
    light: { rose: "#A87587", "btn-from": "#966878", "btn-to": "#86596A", "accent-text": "#74515D" },
    dark: { rose: "#C17D8D", "btn-from": "#A95D73", "btn-to": "#97506A", "accent-text": "#C17D8D" },
  },
  lavender: {
    light: { rose: "#9B91D2", "btn-from": "#6B5BA0", "btn-to": "#5C4C8F", "accent-text": "#5E548C" },
    dark: { rose: "#B4ABE6", "btn-from": "#7367A0", "btn-to": "#63568F", "accent-text": "#B4ABE6" },
  },
  champagne: {
    light: { rose: "#C09A5C", "btn-from": "#8B6A2E", "btn-to": "#7A5A26", "accent-text": "#6E5428" },
    dark: { rose: "#D4B070", "btn-from": "#8B6A2E", "btn-to": "#7A5A26", "accent-text": "#E8CE9D" },
  },
}

// Season backgrounds per theme (from index.css)
const SEASONS = {
  spring: { light: "#E8F5E9", dark: "#1F2E25" },
  summer: { light: "#FFF9C4", dark: "#33301A" },
  autumn: { light: "#FFF3E0", dark: "#36261A" },
  winter: { light: "#E3F2FD", dark: "#1B2A38" },
  custom: { light: "#FFF0F4", dark: "#422B37" }, // var(--color-blush-light) dark = #422B37
}

// Badge text colors per theme
const BADGES = {
  success: { light: { bg: "#E8F5E9", text: "#2E7D32" }, dark: { bg: "#1B4332", text: "#86EFAC" } },
  warning: { light: { bg: "#FFF3E0", text: "#B45309" }, dark: { bg: "#452A0A", text: "#FCD34D" } },
  error: { light: { bg: "#FFF0F4", text: "#A83B52" }, dark: { bg: "#4A1A24", text: "#F87171" } },
}

const WHITE = "#ffffff"
const THRESHOLD = 4.5
let fails = 0

const pad = (s, n) => String(s).padEnd(n, " ")

console.log(`WCAG contrast check (threshold ${THRESHOLD}:1)\n`)

// Accent checks
for (const [themeId, theme] of Object.entries(THEMES)) {
  console.log(`=== ${theme.name} theme ===`)
  console.log(`page bg: ${theme.bg}   card: ${theme.card}\n`)
  for (const [accentId, variants] of Object.entries(ACCENTS)) {
    const v = variants[themeId]
    const cBtnFrom = contrast(WHITE, v["btn-from"])
    const cBtnTo = contrast(WHITE, v["btn-to"])
    const cTextBg = contrast(v["accent-text"], theme.bg)
    const cTextCard = contrast(v["accent-text"], theme.card)
    const btnPass = cBtnFrom >= THRESHOLD && cBtnTo >= THRESHOLD
    const textBgPass = cTextBg >= THRESHOLD
    const textCardPass = cTextCard >= THRESHOLD
    const pass = btnPass && textBgPass && textCardPass
    if (!pass) fails += 1
    console.log(
      `  accent: ${pad(accentId, 10)} | ` +
      `white on btn-from ${pad(v["btn-from"], 9)}: ${cBtnFrom.toFixed(2)} ${cBtnFrom >= THRESHOLD ? "PASS" : "FAIL"} | ` +
      `white on btn-to ${pad(v["btn-to"], 8)}: ${cBtnTo.toFixed(2)} ${cBtnTo >= THRESHOLD ? "PASS" : "FAIL"} | ` +
      `accent-text on bg: ${cTextBg.toFixed(2)} ${textBgPass ? "PASS" : "FAIL"} | ` +
      `accent-text on card: ${cTextCard.toFixed(2)} ${textCardPass ? "PASS" : "FAIL"}`
    )
  }
  console.log("")
}

// Season text checks: var(--color-wine-deep) on each season background
console.log("=== Season card text (--color-wine-deep) on season backgrounds ===")
const WINE_DEEP = { light: "#202B3D", dark: "#F4E8E5" }
for (const [seasonId, colors] of Object.entries(SEASONS)) {
  for (const [themeId, theme] of Object.entries(THEMES)) {
    const c = contrast(WINE_DEEP[themeId], colors[themeId])
    const pass = c >= THRESHOLD
    if (!pass) fails += 1
    console.log(
      `  ${pad(seasonId, 10)} ${pad(themeId, 6)} bg=${colors[themeId]} text=${WINE_DEEP[themeId]}: ${c.toFixed(2)} ${pass ? "PASS" : "FAIL"}`
    )
  }
}
console.log("")

// Badge checks: badge text on badge background
console.log("=== Badge text on badge background ===")
for (const [badgeId, variants] of Object.entries(BADGES)) {
  for (const [themeId, theme] of Object.entries(THEMES)) {
    const v = variants[themeId]
    const c = contrast(v.text, v.bg)
    const pass = c >= THRESHOLD
    if (!pass) fails += 1
    console.log(
      `  ${pad(badgeId, 10)} ${pad(themeId, 6)} bg=${v.bg} text=${v.text}: ${c.toFixed(2)} ${pass ? "PASS" : "FAIL"}`
    )
  }
}
console.log("")

console.log(fails === 0 ? "ALL PASS" : `${fails} check(s) FAILED`)
process.exit(fails === 0 ? 0 : 1)
