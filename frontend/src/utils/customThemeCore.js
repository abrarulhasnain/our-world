// frontend/src/utils/customThemeCore.js
// Pure color logic for the custom theme engine.
// No DOM, no imports — safe to test in plain Node.

export const ROLES = [
  "background",
  "card",
  "text",
  "secondaryText",
  "heading",
  "subheading",
  "accent",
  "buttonText",
  "border",
];

export const DERIVED_VARIABLE_NAMES = [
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

const HEX_CHARS = "0123456789abcdefABCDEF";

function isValidHex(hex) {
  if (typeof hex !== "string") return false;
  let h = hex.startsWith("#") ? hex.slice(1) : hex;
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return h.length === 6 && [...h].every((c) => HEX_CHARS.indexOf(c) !== -1);
}

function normalizeHex(hex) {
  let h = hex.startsWith("#") ? hex.slice(1) : hex;
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return "#" + h;
}

export function hexToRgb(hex) {
  if (!isValidHex(hex)) throw new Error("Invalid hex color: " + String(hex));
  let h = normalizeHex(hex).slice(1);
  const v = parseInt(h, 16);
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

export function rgbToHex(r, g, b) {
  const rr = Math.min(255, Math.max(0, Math.round(r)));
  const gg = Math.min(255, Math.max(0, Math.round(g)));
  const bb = Math.min(255, Math.max(0, Math.round(b)));
  return "#" + ((rr << 16) | (gg << 8) | bb).toString(16).padStart(6, "0");
}

const linear = (c) => {
  c = c / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrast(hexA, hexB) {
  const la = luminance(hexA);
  const lb = luminance(hexB);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

function rgbToHsl(r, g, b) {
  r = r / 255;
  g = g / 255;
  b = b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h, s, l };
}

function hslToRgb(h, s, l) {
  let r;
  let g;
  let b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

function hslToHex(h, s, l) {
  const rgb = hslToRgb(h, Math.min(100, Math.max(0, s)) / 100, Math.min(100, Math.max(0, l)) / 100);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function ensureContrast(fg, bg, min) {
  if (contrast(fg, bg) >= min) return fg;
  const { r, g, b } = hexToRgb(fg);
  const { h, s, l: lh } = rgbToHsl(r, g, b);
  const lbg = luminance(bg);
  const lfg = luminance(fg);
  let dir;
  if (lfg < lbg) dir = -1;
  else if (lfg > lbg) dir = 1;
  else dir = lbg > 0.5 ? -1 : 1;
  const lo = dir === -1 ? 0 : lh;
  const hi = dir === -1 ? lh : 1;
  let best = fg;
  let currentLo = lo;
  let currentHi = hi;
  for (let i = 0; i < 80; i++) {
    const mid = (currentLo + currentHi) / 2;
    const c = hslToHex(h, s * 100, mid * 100);
    if (contrast(c, bg) >= min) {
      best = c;
      if (dir === -1) currentLo = mid;
      else currentHi = mid;
    } else {
      if (dir === -1) currentHi = mid;
      else currentLo = mid;
    }
  }
  // If the primary direction could not reach the target (e.g. fg already at
  // extreme lightness), try the opposite direction.
  if (contrast(best, bg) < min) {
    const oppDir = dir === -1 ? 1 : -1;
    const oppLo = oppDir === -1 ? 0 : lh;
    const oppHi = oppDir === -1 ? lh : 1;
    let oLo = oppLo;
    let oHi = oppHi;
    for (let i = 0; i < 80; i++) {
      const mid = (oLo + oHi) / 2;
      const c = hslToHex(h, s * 100, mid * 100);
      if (contrast(c, bg) >= min) {
        best = c;
        break;
      }
      if (oppDir === -1) oHi = mid;
      else oLo = mid;
    }
  }
  return best;
}

export function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const tt = Math.min(1, Math.max(0, t));
  return rgbToHex(a.r + (b.r - a.r) * tt, a.g + (b.g - a.g) * tt, a.b + (b.b - a.b) * tt);
}
export function derive(colors) {
  const bg = colors.background;
  const card = colors.card;
  const text = colors.text;
  const accent = colors.accent;

  const blushLight = mix(bg, card, 0.5);
  const roseSoft = mix(accent, "#FFFFFF", 0.25);
  const roseDeep = mix(accent, "#000000", 0.2);
  const btnTo = mix(accent, "#000000", 0.12);

  let blushMid = colors.border;
  if (contrast(colors.border, bg) < 3) {
    for (let t = 0; t <= 1; t += 0.005) {
      const c = mix(colors.border, text, t);
      if (contrast(c, bg) >= 3) {
        blushMid = c;
        break;
      }
    }
  }

  const trgb = hexToRgb(text);
  const crgb = hexToRgb(card);
  const argb = hexToRgb(accent);
  const rsrgb = hexToRgb(roseSoft);

  const variables = {
    "--color-ivory": bg,
    "--color-surface": card,
    "--color-blush-light": blushLight,
    "--color-blush": colors.border,
    "--color-blush-mid": blushMid,
    "--color-wine-deep": text,
    "--color-wine": colors.secondaryText,
    "--color-rose": accent,
    "--color-rose-soft": roseSoft,
    "--color-rose-deep": roseDeep,
    "--btn-from": accent,
    "--btn-to": btnTo,
    "--btn-text": colors.buttonText,
    "--accent-text": ensureContrast(accent, card, 4.5),
    "--heading-color": colors.heading,
    "--subheading-color": colors.subheading,
    "--wine-rgb": trgb.r + " " + trgb.g + " " + trgb.b,
    "--surface-rgb": crgb.r + " " + crgb.g + " " + crgb.b,
    "--rose-rgb": argb.r + " " + argb.g + " " + argb.b,
    "--rose-soft-rgb": rsrgb.r + " " + rsrgb.g + " " + rsrgb.b,
    "--min-alpha": luminance(bg) < 0.3 ? "0.55" : "0",
  };
  const colorScheme = luminance(bg) < 0.3 ? "dark" : "light";
  return { variables, colorScheme };
}

export function simpleToFull(simple) {
  const secondaryText = mix(simple.text, simple.background, 0.30);
  const subheading = simple.accent;
  const buttonText =
    contrast("#FFFFFF", simple.accent) >= contrast("#1A1A1A", simple.accent)
      ? "#FFFFFF"
      : "#1A1A1A";
  return {
    background: simple.background,
    card: simple.card,
    text: simple.text,
    secondaryText,
    heading: simple.heading,
    subheading,
    accent: simple.accent,
    buttonText,
    border: simple.border,
  };
}

export function autoFix(colors) {
  const next = { ...colors };
  const enforce = (role) => {
    let c = next[role];
    for (let i = 0; i < 10; i++) {
      const before = c;
      c = ensureContrast(c, next.background, 4.5);
      c = ensureContrast(c, next.card, 4.5);
      if (contrast(c, next.background) >= 4.5 && contrast(c, next.card) >= 4.5) break;
      if (c === before) break;
    }
    next[role] = c;
  };
  ["text", "secondaryText", "heading", "subheading"].forEach(enforce);
  next.buttonText = ensureContrast(next.buttonText, next.accent, 4.5);
  return next;
}

export function floorFix(colors) {
  const next = { ...colors };
  const enforce = (role) => {
    let c = next[role];
    for (let i = 0; i < 10; i++) {
      const before = c;
      c = ensureContrast(c, next.background, 3);
      c = ensureContrast(c, next.card, 3);
      if (contrast(c, next.background) >= 3 && contrast(c, next.card) >= 3) break;
      if (c === before) break;
    }
    next[role] = c;
  };
  ["text", "heading", "secondaryText"].forEach(enforce);
  return next;
}

export function report(colors) {
  const pairs = [
    ["text on background", colors.text, colors.background, false],
    ["text on card", colors.text, colors.card, false],
    ["secondaryText on card", colors.secondaryText, colors.card, false],
    ["heading on background", colors.heading, colors.background, false],
    ["subheading on card", colors.subheading, colors.card, false],
    ["buttonText on accent", colors.buttonText, colors.accent, false],
    ["border on background", colors.border, colors.background, true],
  ];
  return pairs.map(([label, fg, bg, isBorder]) => {
    const ratio = contrast(fg, bg);
    let level;
    if (isBorder) {
      level = ratio >= 3 ? "good" : "bad";
    } else if (ratio >= 4.5) {
      level = "good";
    } else if (ratio >= 3) {
      level = "weak";
    } else {
      level = "bad";
    }
    return { label, ratio, level };
  });
}

export function randomPalette(kind) {
  const h = Math.random() * 360;
  const bgLight = kind === "light" ? 90 + Math.random() * 8 : 8 + Math.random() * 14;
  const bgSat = kind === "light" ? 6 + Math.random() * 14 : 14 + Math.random() * 22;
  const background = hslToHex(h, bgSat, bgLight);
  const card = hslToHex(
    h,
    Math.min(100, bgSat + 6 + Math.random() * 12),
    kind === "light" ? Math.max(40, bgLight - 14) : Math.min(60, bgLight + 14)
  );
  const text = kind === "light"
    ? hslToHex(h, 12 + Math.random() * 30, 10 + Math.random() * 18)
    : hslToHex(h, 10 + Math.random() * 25, 88 + Math.random() * 10);
  const accentHue = (h + (Math.random() < 0.5 ? -30 : 30) + 360) % 360;
  const accent = hslToHex(accentHue, 55 + Math.random() * 40, 40 + Math.random() * 28);
  const secondaryText = mix(text, background, 0.30);
  const heading = text;
  const subheading =
    kind === "dark"
      ? hslToHex(accentHue, 25 + Math.random() * 35, 85 + Math.random() * 12)
      : accent;
  const buttonText =
    contrast("#FFFFFF", accent) >= contrast("#1A1A1A", accent) ? "#FFFFFF" : "#1A1A1A";
  const border = mix(background, text, 0.45);
  return autoFix({
    background,
    card,
    text,
    secondaryText,
    heading,
    subheading,
    accent,
    buttonText,
    border,
  });
}

const RAW_PRESETS = [
  {
    name: "Midnight Rose",
    colors: {
      background: "#1B121A",
      card: "#2A1F2A",
      text: "#F4E8EE",
      secondaryText: "#D8BFC4",
      heading: "#FFFFFF",
      subheading: "#C04570",
      accent: "#C04570",
      buttonText: "#FFFFFF",
      border: "#6E4056",
    },
  },
  {
    name: "Ocean",
    colors: {
      background: "#E7F1F8",
      card: "#F0F6FA",
      text: "#173A5C",
      secondaryText: "#426A8C",
      heading: "#0E2B44",
      subheading: "#2E86C1",
      accent: "#2E86C1",
      buttonText: "#FFFFFF",
      border: "#A9CBE3",
    },
  },
  {
    name: "Forest",
    colors: {
      background: "#F0F4EC",
      card: "#E7ECE3",
      text: "#1C3322",
      secondaryText: "#556B56",
      heading: "#132A17",
      subheading: "#4E9E63",
      accent: "#4E9E63",
      buttonText: "#FFFFFF",
      border: "#9CB097",
    },
  },
  {
    name: "Lavender Dusk",
    colors: {
      background: "#F2F0F8",
      card: "#E9E6F2",
      text: "#3A2F5C",
      secondaryText: "#6E6294",
      heading: "#2E244A",
      subheading: "#7B6FC4",
      accent: "#7B6FC4",
      buttonText: "#FFFFFF",
      border: "#A89ED4",
    },
  },
  {
    name: "Sunset",
    colors: {
      background: "#FFF5EC",
      card: "#FFEBDC",
      text: "#6F3A18",
      secondaryText: "#9E5E32",
      heading: "#582E0E",
      subheading: "#E87A3C",
      accent: "#E87A3C",
      buttonText: "#1A1A1A",
      border: "#E0A980",
    },
  },
  {
    name: "Mono",
    colors: {
      background: "#F5F5F5",
      card: "#E9E9E9",
      text: "#1A1A1A",
      secondaryText: "#595959",
      heading: "#0D0D0D",
      subheading: "#3D3D3D",
      accent: "#3D3D3D",
      buttonText: "#FFFFFF",
      border: "#A6A6A6",
    },
  },
];

export const PRESETS = RAW_PRESETS.map((p) => ({ name: p.name, colors: autoFix(p.colors) }));

// ─── Two user-made theme defaults ─────────────────────────────────────────

export const DEFAULT_LIGHT = {
  background: "#F0E9E2",
  card: "#E0D4C9",
  text: "#202B3D",
  secondaryText: "#535C69",
  heading: "#202B3D",
  subheading: "#74515D",
  accent: "#966878",
  buttonText: "#FFFFFF",
  border: "#C9C1BB",
}

export const DEFAULT_DARK = {
  background: "#21171D",
  card: "#35232D",
  text: "#F4E8E5",
  secondaryText: "#CDB7B9",
  heading: "#F4E8E5",
  subheading: "#C17D8D",
  accent: "#A95D73",
  buttonText: "#FFFFFF",
  border: "#61404D",
}

function isSafeHex(hex) {
  if (typeof hex !== "string") return false
  let h = hex.startsWith("#") ? hex.slice(1) : hex
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  return h.length === 6 && [...h].every((c) => HEX_CHARS.indexOf(c) !== -1)
}

function normHex(hex) {
  let h = hex.startsWith("#") ? hex.slice(1) : hex
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  return "#" + h
}

function safeName(v) {
  if (typeof v !== "string" || !v.trim()) return null
  return v.trim().slice(0, 40)
}

function safeColor(v, fallback) {
  return isSafeHex(v) ? normHex(v) : fallback
}

export function defaultPrefs() {
  return {
    v: 2,
    active: "light",
    slots: {
      light: { name: "My Light theme", colors: { ...DEFAULT_LIGHT } },
      dark: { name: "My Dark theme", colors: { ...DEFAULT_DARK } },
    },
    presets: [],
    textSize: "medium",
    reduceMotion: false,
  }
}

export function validatePrefs(p) {
  const def = defaultPrefs()
  if (!p || typeof p !== "object" || Array.isArray(p)) return { ...def }

  const active = p.active === "light" || p.active === "dark" ? p.active : def.active

  const slots = {}
  const rawSlots = p.slots && typeof p.slots === "object" && !Array.isArray(p.slots) ? p.slots : {}
  for (const s of ["light", "dark"]) {
    const slot = rawSlots[s] && typeof rawSlots[s] === "object" ? rawSlots[s] : {}
    const base = s === "light" ? DEFAULT_LIGHT : DEFAULT_DARK
    const colors = {}
    const rawColors = slot.colors && typeof slot.colors === "object" ? slot.colors : {}
    ROLES.forEach((role) => {
      colors[role] = safeColor(rawColors[role], base[role])
    })
    slots[s] = {
      name: safeName(slot.name) || def.slots[s].name,
      colors,
    }
  }

  let presets = []
  if (Array.isArray(p.presets)) {
    for (let i = 0; i < Math.min(p.presets.length, 8); i += 1) {
      const pre = p.presets[i]
      if (!pre || typeof pre !== "object") continue
      const rawColors = pre.colors && typeof pre.colors === "object" ? pre.colors : {}
      const colors = {}
      ROLES.forEach((role) => {
        colors[role] = safeColor(rawColors[role], DEFAULT_LIGHT[role])
      })
      presets.push({ name: safeName(pre.name) || "Preset", colors })
    }
  }

  return {
    v: typeof p.v === "number" ? p.v : def.v,
    active,
    slots,
    presets,
    textSize: ["small", "medium", "large"].includes(p.textSize) ? p.textSize : def.textSize,
    reduceMotion: typeof p.reduceMotion === "boolean" ? p.reduceMotion : def.reduceMotion,
  }
}

