# Theme Spec — Our World

## Goal

Light is the default and must stay pixel-identical. Dark is the same romantic brand at night: warm wine tones, no pure black or white, accents lightened and desaturated, depth from lighter surfaces.

## Tokens

Light values go in `:root`. Dark values go only under `html[data-theme="dark"]`:

```css
:root {
  --wine-rgb: 113 57 77; --surface-rgb: 255 255 255; --min-alpha: 0;
  --lav-soft: #F0EEF8; --lav-soft-2: #E8E4F4;
  --coral-soft: #FEF0EC; --coral-soft-2: #FDDDD6; --tooltip-bg: #542B3B;
}
html[data-theme="dark"] {
  color-scheme: dark;
  --color-ivory: #1A1217; --color-surface: #261A21;
  --color-blush-light: #33222B; --color-blush: #4E3441; --color-blush-mid: #8A5C72;
  --color-rose-soft: #F4A9C2; --color-rose: #F08FB0; --color-rose-deep: #E4739A;
  --color-wine: #EBD0DB; --color-wine-deep: #F6E6EC;
  --color-lavender: #B3A9E8; --color-coral: #F0A090; --color-champagne: #D9B77A;
  --wine-rgb: 246 230 236; --surface-rgb: 43 29 37; --min-alpha: 0.55;
  --lav-soft: #2A2438; --lav-soft-2: #332C45;
  --coral-soft: #2B1D1F; --coral-soft-2: #35221F; --tooltip-bg: #3A2733;
}
html[data-theme="light"][data-accent="lavender"] { --color-rose:#9B91D2; --color-rose-deep:#7B6FC4; --color-rose-soft:#B3ABDF; --color-blush:#E4E0F4; --color-blush-light:#F0EEF8; --color-blush-mid:#C9C3EA; }
html[data-theme="light"][data-accent="champagne"] { --color-rose:#C09A5C; --color-rose-deep:#A07C40; --color-rose-soft:#D4B47E; --color-blush:#F3E6CC; --color-blush-light:#FAF3E4; --color-blush-mid:#E5D0A5; }
html[data-theme="dark"][data-accent="lavender"] { --color-rose:#B8AEF0; --color-rose-deep:#A094E6; --color-rose-soft:#CFC8F5; --color-blush:#3F3656; --color-blush-light:#2F2842; --color-blush-mid:#6E6291; }
html[data-theme="dark"][data-accent="champagne"] { --color-rose:#DDBB7F; --color-rose-deep:#CFA85F; --color-rose-soft:#E8CE9D; --color-blush:#4A3D2A; --color-blush-light:#352C1E; --color-blush-mid:#7D6A45; }
```

## Rules

- Faint text is never below alpha 0.55 in dark (the `max()` clamp in the migration below). Body text must be at least 4.5:1 and borders/UI at least 3:1. The light theme must not change.
- **Migration rules** (applied by script to `frontend/src/**/*.jsx`, skipping `*.bak`, `*damaged-backup*` and `Login.jsx`; processed line by line):
  - `color: "rgba(113,57,77,X)"` becomes `color: "rgb(var(--wine-rgb) / max(X, var(--min-alpha)))"`. Match only lowercase `color:`, not `borderColor` or `backgroundColor`.
  - Any other `rgba(113,57,77,X)` becomes `rgb(var(--wine-rgb) / X)`, except on lines containing `boxShadow`, `textShadow`, `filter` or `drop-shadow`.
  - `background`/`backgroundColor` set to `"white"`, `"#fff"` or `"#FFFFFF"` becomes `"rgb(var(--surface-rgb))"`.
  - `background`/`backgroundColor` set to `rgba(255,255,255,X)` with X from 0.5 to 1 becomes `rgb(var(--surface-rgb) / X)`. Values below 0.5 are left alone (they belong to the dark panels).
  - On lines containing `linear-gradient(` or a background/border/outline property, and not containing `${`, replace hex colors (case-insensitive): `#FFF8FA` gives `var(--color-ivory)`, `#FFF0F4` gives `var(--color-surface)`, `#FFE8EF` gives `var(--color-blush-light)`, `#FFD4E0` gives `var(--color-blush)`, `#F6B5C8` gives `var(--color-blush-mid)` (only on border/outline lines), `#F0EEF8` gives `var(--lav-soft)`, `#E8E4F4` gives `var(--lav-soft-2)`, `#FEF0EC` gives `var(--coral-soft)`, `#FDDDD6` gives `var(--coral-soft-2)`.
  - Never touch `#E889A7` or `#D66588`, or `"white"` used as a text color.
- **Tailwind-class overrides** (dark only): `.bg-white\/80` gets `rgba(43,29,37,0.85)`. `.bg-wine-deep` gets `var(--tooltip-bg)`. `.border-r-wine-deep` gets `border-right-color: var(--tooltip-bg)`.

## Toggle behavior

Light, Dark and System, with the default being Light. Saved in `localStorage.ow_appearance`. A tiny inline script in `index.html` applies the theme before React loads (no flash). Animation is a circular reveal from the click point using View Transitions, a 450ms color fade as fallback, and instant when Reduce motion is on.

## Known leftovers

Pastel status colors (season, green or yellow badges), the Leaflet map tiles, and `Login.jsx` stay as they are.
