const DEFAULTS = { theme: "system", accent: "rose", textSize: "medium", reduceMotion: false }

export function loadAppearance() {
  try {
    const raw = localStorage.getItem("ow_appearance")
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw)
    return { ...DEFAULTS, ...parsed }
  } catch {
    return { ...DEFAULTS }
  }
}

export function applyAppearance(s) {
  const root = document.documentElement
  if (!root || !s) return

  // Theme: resolve "system" through the OS preference, then persist as a data attribute
  let theme = s.theme
  if (theme === "system") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  root.dataset.theme = theme

  // Accent: swaps the rose/blush CSS variable palette
  if (s.accent === "rose" || s.accent === "lavender" || s.accent === "champagne") {
    root.dataset.accent = s.accent
  } else {
    root.dataset.accent = "rose"
  }

  // Text size: root font size
  const sizes = { small: "15px", medium: "16px", large: "17.5px" }
  root.style.fontSize = sizes[s.textSize] || sizes.medium

  // Reduce motion: kills animations and transitions
  root.dataset.motion = s.reduceMotion ? "reduced" : "normal"
}
