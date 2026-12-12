const DEFAULTS = { theme: "light", accent: "rose", textSize: "medium", reduceMotion: false }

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

let busy = false

export function applyTheme(theme, origin) {
  const root = document.documentElement
  if (!root) return

  let resolved = theme || "light"
  if (resolved === "system") {
    resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  if (resolved !== "dark") resolved = "light"

  if (root.dataset.theme === resolved) return
  if (busy) return

  // Instant switch: startup and the OS dark-mode listener call with no origin
  if (root.dataset.motion === "reduced") {
    root.dataset.theme = resolved
    return
  }

  if (origin === undefined) {
    root.dataset.theme = resolved
    return
  }

  if (typeof document.startViewTransition === "function") {
    busy = true
    const x = origin.x ?? 0
    const y = origin.y ?? 0
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const t = document.startViewTransition(() => {
      root.dataset.theme = resolved
    })
    const o = { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { ...o, pseudoElement: "::view-transition-new(root)" })
      root.animate(
        { transform: ["scale(1)", "scale(1.05)"], filter: ["blur(0px)", "blur(5px)"], opacity: [1, 0.55] },
        { ...o, fill: "forwards", pseudoElement: "::view-transition-old(root)" })
    })
    t.finished.finally(() => {
      busy = false
    })
    return
  }

  root.classList.add("theme-fading")
  root.dataset.theme = resolved
  window.setTimeout(() => {
    root.classList.remove("theme-fading")
  }, 650)
}

export function applyAppearance(s, origin) {
  const root = document.documentElement
  if (!root || !s) return

  // Reduce motion: set before applyTheme so theme switch respects it immediately
  root.dataset.motion = s.reduceMotion ? "reduced" : "normal"

  applyTheme(s.theme, origin)

  // Accent: swaps the rose/blush CSS variable palette
  if (s.accent === "rose" || s.accent === "lavender" || s.accent === "champagne") {
    root.dataset.accent = s.accent
  } else {
    root.dataset.accent = "rose"
  }

  // Text size: root font size
  const sizes = { small: "15px", medium: "16px", large: "17.5px" }
  root.style.fontSize = sizes[s.textSize] || sizes.medium
}
