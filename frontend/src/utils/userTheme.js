// frontend/src/utils/userTheme.js
// Per-user theme engine: two user-made slots (light/dark) saved locally and
// synced to the server. Pure logic + DOM, no framework dependencies.

import { applyCustom, clearCustom } from "./customTheme.js"
import {
  defaultPrefs,
  validatePrefs,
  derive,
  luminance,
} from "./customThemeCore.js"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const LAST_USER_KEY = "ow_last_user"
const RESET_FLAG = "ow_reset_pending"
const DEBOUNCE_MS = 800

function themeKey(userId) { return `ow_theme_v2:${userId}` }
function varsKey(userId) { return `ow_vars:${userId}` }

function token() {
  try { return localStorage.getItem("sb_access_token") } catch { return null }
}
function apiHeaders() {
  const t = token()
  return {
    "Content-Type": "application/json",
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
  }
}

// ─── state ────────────────────────────────────────────────────────────────

let prefs = null            // { theme: ThemePrefs, synced_at: string|null, dirty: boolean }
let subs = new Set()
let syncState = "saved"     // "saved" | "saving" | "offline"
let debounceTimer = null
let currentUserId = null

function notify() {
  const p = getPrefs()
  subs.forEach((fn) => { try { fn(p) } catch { void 0 } })
}

function setSyncState(s) {
  if (syncState === s) return
  syncState = s
  notify()
}

// ─── getters / subscription ───────────────────────────────────────────────

export function getPrefs() {
  // Always return a complete, validated theme, even if storage or a server
  // response contained an incomplete object.
  return validatePrefs(prefs ? prefs.theme : undefined)
}

export function subscribe(fn) {
  subs.add(fn)
  return () => { subs.delete(fn) }
}

export function getSyncState() {
  return syncState
}

// ─── local storage ────────────────────────────────────────────────────────

function loadLocal(userId) {
  try {
    const raw = localStorage.getItem(themeKey(userId))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return {
      theme: parsed && parsed.theme ? parsed.theme : null,
      synced_at: parsed && typeof parsed.synced_at === "string" ? parsed.synced_at : null,
      dirty: Boolean(parsed && parsed.dirty),
    }
  } catch { return null }
}

function saveLocal(userId, theme, synced_at, dirty) {
  if (!userId) return
  try {
    localStorage.setItem(themeKey(userId), JSON.stringify({ theme, synced_at, dirty }))
  } catch { void 0 } // storage may be disabled (private mode) or over quota
}

// ─── apply to the page ────────────────────────────────────────────────────

function applySizesAndMotion(prefsObj) {
  const root = document.documentElement
  if (!root) return
  const sizes = { small: "15px", medium: "16px", large: "17.5px" }
  root.style.fontSize = sizes[prefsObj.textSize] || sizes.medium
  root.dataset.motion = prefsObj.reduceMotion ? "reduced" : "normal"
}

export function applyPrefs(prefsObj, origin) {
  const root = document.documentElement
  if (!root) return
  // Validate at the DOM boundary as well as at the callers. This keeps a
  // missing/legacy theme from causing an unhandled `slots` exception.
  const safePrefs = validatePrefs(prefsObj)
  const activeSlot = safePrefs.slots[safePrefs.active]
  if (!activeSlot) return
  const colors = activeSlot.colors
  const { variables, colorScheme } = derive(colors)

  const changeFn = () => {
    applyCustom(colors)                     // CSS variables + data-theme="custom"
    applySizesAndMotion(safePrefs)        // root font size + dataset.motion
    if (currentUserId) {
      try {
        localStorage.setItem(varsKey(currentUserId), JSON.stringify({ variables, colorScheme }))
      } catch { void 0 } // ignore storage errors
    }
  }

  if (safePrefs.reduceMotion || !origin) {
    changeFn()
  } else {
    runThemeTransition(origin, changeFn)
  }
}

function runThemeTransition(origin, changeFn) {
  const root = document.documentElement
  const x = origin.x ?? 0
  const y = origin.y ?? 0
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const o = { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }

  if (typeof document.startViewTransition === "function") {
    const t = document.startViewTransition(() => {
      changeFn()
    })
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { ...o, pseudoElement: "::view-transition-new(root)" })
      root.animate(
        { transform: ["scale(1)", "scale(1.05)"], filter: ["blur(0px)", "blur(5px)"], opacity: [1, 0.55] },
        { ...o, fill: "forwards", pseudoElement: "::view-transition-old(root)" })
    })
    return
  }

  root.classList.add("theme-fading")
  changeFn()
  window.setTimeout(() => {
    root.classList.remove("theme-fading")
  }, 650)
}

// ─── server sync ──────────────────────────────────────────────────────────

async function fetchServerTheme() {
  try {
    const res = await fetch(`${API}/preferences/theme`, { headers: apiHeaders() })
    if (!res.ok) return null
    const json = await res.json()
    return (json && json.data) || null
  } catch { return null } // network failure is silent
}

async function pushToServer(userId) {
  if (!userId) return
  setSyncState("saving")
  try {
    const res = await fetch(`${API}/preferences/theme`, {
      method: "PUT",
      headers: apiHeaders(),
      body: JSON.stringify(getPrefs()),
    })
    if (!res.ok) throw new Error("PUT failed")
    const json = await res.json()
    const updated = (json && json.data && json.data.updated_at) || new Date().toISOString()
    prefs = { ...prefs, synced_at: updated, dirty: false }
    saveLocal(userId, prefs.theme, prefs.synced_at, false)
    setSyncState("saved")
  } catch {
    setSyncState("offline")
    // keep local dirty; the next change retries the push
  }
}

async function deleteFromServer(userId) {
  if (!userId) return
  try {
    await fetch(`${API}/preferences/theme`, { method: "DELETE", headers: apiHeaders() })
  } catch { void 0 } // silent
}

// ─── legacy migration (runs once) ─────────────────────────────────────────

function tryLegacyMigration(userId) {
  try {
    const savedRaw = localStorage.getItem("ow_custom_theme")
    if (!savedRaw) return null
    const saved = JSON.parse(savedRaw)
    const colors = saved && saved.colors
    if (!colors || typeof colors !== "object") return null

    let appearance = {}
    try {
      const raw = localStorage.getItem("ow_appearance")
      appearance = raw ? JSON.parse(raw) : {}
    } catch { appearance = {} }

    const targetSlot = luminance(colors.background) < 0.3 ? "dark" : "light"
    const def = defaultPrefs()
    const slots = { ...def.slots }
    slots[targetSlot] = { name: def.slots[targetSlot].name, colors: { ...colors } }

    const theme = validatePrefs({
      v: 2,
      active: targetSlot,
      slots,
      presets: [],
      textSize: ["small", "medium", "large"].includes(appearance.textSize) ? appearance.textSize : "medium",
      reduceMotion: typeof appearance.reduceMotion === "boolean" ? appearance.reduceMotion : false,
    })

    saveLocal(userId, theme, null, true)
    localStorage.removeItem("ow_custom_theme")
    localStorage.removeItem("ow_custom_vars")
    localStorage.removeItem("ow_appearance")

    // Match loadLocal()'s shape: initUserTheme() reads migrated.theme.
    return { theme, synced_at: null, dirty: true }
  } catch { return null }
}

// ─── public API ───────────────────────────────────────────────────────────

export async function initUserTheme(userId) {
  if (!userId) return
  currentUserId = userId
  try { localStorage.setItem(LAST_USER_KEY, userId) } catch { void 0 }

  // index.html ?resetTheme=1 sets this flag before React loads
  try {
    if (localStorage.getItem(RESET_FLAG) === "1") {
      localStorage.removeItem(RESET_FLAG)
      resetTheme()
      return
    }
  } catch { void 0 }

  const local = loadLocal(userId)
  const server = await fetchServerTheme()

  let theme
  let synced_at = null
  let dirty = false

  if (local && local.theme) {
    theme = validatePrefs(local.theme)
    synced_at = local.synced_at
    dirty = local.dirty
  } else if (server && server.theme) {
    theme = validatePrefs(server.theme)
    synced_at = server.updated_at || null
  } else {
    const migrated = tryLegacyMigration(userId)
    if (migrated) {
      theme = migrated.theme
      synced_at = null
      dirty = true
    } else {
      theme = defaultPrefs()
    }
  }

  prefs = { theme, synced_at, dirty }
  applyPrefs(prefs.theme, undefined) // apply at once, no animation

  if (dirty) {
    pushToServer(userId)
    return
  }

  const serverTheme = server && server.theme
  const serverUpdated = server && server.updated_at
  const serverNewer = serverTheme && (
    !synced_at || (serverUpdated && new Date(serverUpdated) > new Date(synced_at))
  )

  if (serverNewer) {
    prefs = { theme: validatePrefs(serverTheme), synced_at: serverUpdated || null, dirty: false }
    applyPrefs(prefs.theme, undefined)
    saveLocal(userId, prefs.theme, prefs.synced_at, false)
  } else if (!serverTheme && local && local.theme) {
    // server has nothing and local exists → seed the server
    pushToServer(userId)
  }
}

export function updatePrefs(mutator, origin) {
  const copy = JSON.parse(JSON.stringify(getPrefs()))
  const next = validatePrefs(mutator(copy))
  prefs = { ...prefs, theme: next }
  applyPrefs(next, origin)
  if (currentUserId) {
    saveLocal(currentUserId, next, prefs.synced_at, true)
  }
  setSyncState("saving")
  notify()
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    pushToServer(currentUserId)
  }, DEBOUNCE_MS)
}

export function setActive(slot, origin) {
  updatePrefs((p) => ({ ...p, active: slot }), origin)
}

export function resetTheme() {
  const d = defaultPrefs()
  prefs = { theme: d, synced_at: null, dirty: false }
  applyPrefs(d, undefined)
  if (currentUserId) {
    saveLocal(currentUserId, d, null, false)
  }
  setSyncState("saved")
  notify()
  deleteFromServer(currentUserId)
}

export function onLogout() {
  clearCustom()
  localStorage.removeItem(LAST_USER_KEY)
  const root = document.documentElement
  if (root) {
    root.style.fontSize = ""
    delete root.dataset.motion
  }
  currentUserId = null
  // per-user caches (ow_theme_v2:*, ow_vars:*) are intentionally kept
}
