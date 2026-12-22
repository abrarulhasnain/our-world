// frontend/src/utils/customTheme.js
// DOM layer for the custom theme engine.
// Imports from customThemeCore (pure logic, no DOM).

import { derive, floorFix } from "./customThemeCore.js";

const THEME_KEY = "ow_custom_theme";
const VARS_KEY = "ow_custom_vars";

const VAR_NAMES = [
  "--color-ivory",
  "--color-surface",
  "--color-blush-light",
  "--color-blush",
  "--color-blush-mid",
  "--color-wine-deep",
  "--color-wine",
  "--color-rose",
  "--color-rose-soft",
  "--color-rose-deep",
  "--btn-from",
  "--btn-to",
  "--btn-text",
  "--accent-text",
  "--heading-color",
  "--subheading-color",
  "--wine-rgb",
  "--surface-rgb",
  "--rose-rgb",
  "--rose-soft-rgb",
  "--min-alpha",
];

export function loadCustom() {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveCustom(theme) {
  try {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
  } catch {
    // storage may be disabled; ignore
  }
}

export function applyCustom(colors) {
  const root = document.documentElement;
  if (!root) return;

  const fixed = floorFix(colors);
  const { variables, colorScheme } = derive(fixed);

  Object.entries(variables).forEach(([name, value]) => {
    root.style.setProperty(name, value);
  });

  root.style.colorScheme = colorScheme;
  root.dataset.theme = "custom";

  try {
    localStorage.setItem(VARS_KEY, JSON.stringify(variables));
  } catch {
    // ignore
  }

  const theme = loadCustom() || { enabled: true, mode: "simple", colors: {}, presets: [] };
  theme.enabled = true;
  theme.colors = fixed;
  saveCustom(theme);
}

export function clearCustom() {
  const root = document.documentElement;
  if (!root) return;

  VAR_NAMES.forEach((name) => {
    root.style.removeProperty(name);
  });

  root.style.removeProperty("colorScheme");
  delete root.dataset.theme;

  try {
    localStorage.removeItem(VARS_KEY);
  } catch {
    // ignore
  }
}

export function loadVars() {
  try {
    const raw = localStorage.getItem(VARS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
