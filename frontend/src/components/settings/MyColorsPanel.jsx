import { useState, useMemo } from "react"
import { Shuffle, Sparkles, RotateCcw, Copy, ClipboardPaste, Plus, X, Check } from "lucide-react"
import ColorPicker from "./ColorPicker"
import {
  ROLES,
  PRESETS,
  autoFix,
  simpleToFull,
  report,
  randomPalette,
  derive,
} from "../../utils/customThemeCore"

const SIMPLE_ROWS = [
  { role: "background", label: "Background" },
  { role: "card", label: "Cards" },
  { role: "text", label: "Text" },
  { role: "heading", label: "Headings" },
  { role: "accent", label: "Buttons & accent" },
  { role: "border", label: "Borders" },
]

const ADVANCED_ROWS = [
  { role: "background", label: "Background" },
  { role: "card", label: "Cards" },
  { role: "text", label: "Main text" },
  { role: "secondaryText", label: "Secondary text" },
  { role: "heading", label: "Headings" },
  { role: "subheading", label: "Small headings (labels)" },
  { role: "accent", label: "Buttons & accent" },
  { role: "buttonText", label: "Button text" },
  { role: "border", label: "Borders" },
]

const ROLE_PAIRS = {
  background: ["text on background", "heading on background"],
  card: ["text on card", "secondaryText on card"],
  text: ["text on background", "text on card"],
  secondaryText: ["secondaryText on card"],
  heading: ["heading on background"],
  subheading: ["subheading on card"],
  accent: ["buttonText on accent"],
  buttonText: ["buttonText on accent"],
  border: ["border on background"],
}

function isValidHex(str) {
  return typeof str === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str.trim())
}

function normalizeHex(str) {
  const s = str.trim()
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return ("#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase()
  }
  return s.toUpperCase()
}

function badgeStyle(level) {
  if (level === "good") return { background: "#DCFCE7", color: "#166534", border: "1px solid #86EFAC" }
  if (level === "weak") return { background: "#FEF3C7", color: "#92400E", border: "1px solid #FCD34D" }
  return { background: "#FEE2E2", color: "#991B1B", border: "1px solid #FCA5A5" }
}

function badgeText(item) {
  const r = item.ratio.toFixed(1)
  if (item.level === "good") return `${r}:1`
  if (item.level === "weak") return `${r}:1 weak`
  return `${r}:1 hard to read`
}

function getWorstReportForRole(role, reportItems) {
  const labels = ROLE_PAIRS[role] || []
  const matches = reportItems.filter((item) => labels.includes(item.label))
  if (matches.length === 0) return null
  return matches.reduce((worst, cur) => (cur.ratio < worst.ratio ? cur : worst), matches[0])
}

const pillBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.4rem",
  padding: "0.45rem 0.85rem",
  borderRadius: "0.85rem",
  border: "1px solid var(--color-blush-mid)",
  background: "var(--color-blush-light)",
  color: "var(--color-wine-deep)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
}

const smallBtnStyle = { ...pillBtnStyle, padding: "0.28rem 0.55rem", fontSize: "0.72rem" }

export default function MyColorsPanel({
  slotName,
  colors,
  presets,
  onColorsChange,
  onPresetsChange,
  onApplyPresetToSlot,
  onResetSlot,
  onResetBoth,
}) {
  const [modeState, setModeState] = useState("simple")
  const [openPickerRole, setOpenPickerRole] = useState(null)
  const [hexDrafts, setHexDrafts] = useState({})
  const [randomKind, setRandomKind] = useState("surprise")
  const [copied, setCopied] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState("")
  const [pasteError, setPasteError] = useState(null)
  const [namingPreset, setNamingPreset] = useState(false)
  const [presetName, setPresetName] = useState("")

  const reportItems = useMemo(() => report(colors), [colors])
  const previewVars = useMemo(() => derive(colors).variables, [colors])

  function handleColorChange(role, newHex) {
    const normalized = normalizeHex(newHex)
    let nextColors
    if (modeState === "simple") {
      const simpleInput = {
        background: colors.background,
        card: colors.card,
        text: colors.text,
        heading: colors.heading,
        accent: colors.accent,
        border: colors.border,
        [role]: normalized,
      }
      nextColors = simpleToFull(simpleInput)
    } else {
      nextColors = { ...colors, [role]: normalized }
    }
    setHexDrafts({})
    onColorsChange(nextColors)
  }

  function handleRandomize() {
    const kind =
      randomKind === "surprise"
        ? Math.random() < 0.5
          ? "light"
          : "dark"
        : randomKind
    const nextColors = randomPalette(kind)
    setHexDrafts({})
    onColorsChange(nextColors)
  }

  function handleAutoFix() {
    const fixed = autoFix(colors)
    setHexDrafts({})
    onColorsChange(fixed)
  }

  function handleSavePreset(e) {
    e.preventDefault()
    const trimmed = presetName.trim().slice(0, 40)
    if (!trimmed) return
    const nextPresets = [
      ...presets.slice(0, 7),
      { name: trimmed, colors: { ...colors } },
    ]
    setPresetName("")
    setNamingPreset(false)
    onPresetsChange(nextPresets)
  }

  function handleDeletePreset(index, e) {
    e.stopPropagation()
    const nextPresets = presets.filter((_, i) => i !== index)
    onPresetsChange(nextPresets)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(colors, null, 2))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback: ignore
    }
  }

  function handleApplyPaste() {
    setPasteError(null)
    try {
      const parsed = JSON.parse(pasteText)
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setPasteError("That doesn't look like a theme object. Please paste valid JSON with all 9 color roles.")
        return
      }
      const missingOrBad = ROLES.filter((r) => !isValidHex(parsed[r]))
      if (missingOrBad.length > 0) {
        setPasteError(`Invalid or missing hex color for: ${missingOrBad.join(", ")}.`)
        return
      }
      const clean = {}
      ROLES.forEach((r) => {
        clean[r] = normalizeHex(parsed[r])
      })
      setHexDrafts({})
      onColorsChange(clean)
      setPasteOpen(false)
      setPasteText("")
    } catch {
      setPasteError("Could not read that JSON. Check for missing quotes or commas and try again.")
    }
  }

  const rows = modeState === "simple" ? SIMPLE_ROWS : ADVANCED_ROWS

  return (
    <div className="glass-card" style={{ padding: "2rem", marginTop: "1.25rem" }}>
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>
        My Colors
      </p>
      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.25rem",
          color: "var(--heading-color)",
          marginBottom: "0.4rem",
        }}
      >
        Editing: {slotName}
      </h3>
      <p
        style={{
          fontSize: "0.88rem",
          color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))",
          marginBottom: "1.1rem",
          lineHeight: 1.55,
        }}
      >
        Every change updates this theme live. Readability stays protected automatically.
      </p>

      {/* Live preview scoped to the slot being edited */}
      <div
        style={{
          ...previewVars,
          padding: "1.1rem 1.2rem",
          borderRadius: "1rem",
          background: "var(--color-surface)",
          border: "1px solid var(--color-blush-mid)",
          marginBottom: "1.25rem",
        }}
      >
        <p
          className="section-eyebrow"
          style={{
            margin: "0 0 0.25rem",
            color: "var(--subheading-color)",
          }}
        >
          Small heading label
        </p>
        <h4
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.15rem",
            color: "var(--heading-color)",
            margin: "0 0 0.35rem",
          }}
        >
          Live preview heading
        </h4>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--color-wine-deep)",
            margin: "0 0 0.85rem",
            lineHeight: 1.5,
          }}
        >
          Here is how your cards, text, buttons, and inputs look together right now.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
          <button
            type="button"
            style={{
              background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
              color: "var(--btn-text)",
              border: "none",
              borderRadius: "0.85rem",
              padding: "0.5rem 1rem",
              fontFamily: "var(--font-sans)",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Primary button
          </button>
          <button
            type="button"
            style={{
              background: "var(--color-blush-light)",
              color: "var(--color-wine-deep)",
              border: "1px solid var(--color-blush-mid)",
              borderRadius: "0.85rem",
              padding: "0.5rem 1rem",
              fontFamily: "var(--font-sans)",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Secondary button
          </button>
          <input
            type="text"
            readOnly
            value="Sample input"
            aria-label="Sample preview input"
            style={{
              flex: "1 1 130px",
              minWidth: "120px",
              padding: "0.48rem 0.75rem",
              borderRadius: "0.85rem",
              border: "1px solid var(--color-blush-mid)",
              background: "var(--color-ivory)",
              color: "var(--color-wine-deep)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.82rem",
              outline: "none",
            }}
          />
        </div>
      </div>

      {/* Simple / Advanced switch */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
        <div
          style={{
            display: "inline-flex",
            padding: "3px",
            borderRadius: "0.85rem",
            background: "var(--color-blush-light)",
            border: "1px solid var(--color-blush-mid)",
          }}
        >
          {[
            { id: "simple", label: "Simple (6)" },
            { id: "advanced", label: "Advanced (9)" },
          ].map((tab) => {
            const active = modeState === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setModeState(tab.id)
                  setOpenPickerRole(null)
                }}
                style={{
                  padding: "0.38rem 0.85rem",
                  borderRadius: "0.65rem",
                  border: "none",
                  background: active
                    ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))"
                    : "transparent",
                  color: active ? "var(--btn-text)" : "var(--color-wine-deep)",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Color rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.2rem" }}>
        {rows.map(({ role, label }) => {
          const currentHex = (colors[role] || "#000000").toUpperCase()
          const draft = hexDrafts[role] !== undefined ? hexDrafts[role] : currentHex
          const item = getWorstReportForRole(role, reportItems)
          const isOpen = openPickerRole === role

          return (
            <div
              key={role}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                flexWrap: "wrap",
                padding: "0.5rem 0.7rem",
                borderRadius: "0.85rem",
                background: "var(--color-blush-light)",
                border: "1px solid var(--color-blush)",
              }}
            >
              <span
                style={{
                  flex: "1 1 130px",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "var(--color-wine-deep)",
                }}
              >
                {label}
              </span>

              <button
                type="button"
                aria-label={`Open color picker for ${label}`}
                onClick={() => setOpenPickerRole(isOpen ? null : role)}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: currentHex,
                  border: "2px solid var(--color-blush-mid)",
                  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.15)",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              />

              <input
                type="text"
                value={draft}
                aria-label={`${label} hex code`}
                spellCheck={false}
                onChange={(e) => {
                  const val = e.target.value
                  setHexDrafts((prev) => ({ ...prev, [role]: val }))
                  if (isValidHex(val)) {
                    handleColorChange(role, val)
                  }
                }}
                onBlur={() => {
                  setHexDrafts((prev) => {
                    const copy = { ...prev }
                    delete copy[role]
                    return copy
                  })
                }}
                style={{
                  width: "84px",
                  padding: "0.3rem 0.5rem",
                  borderRadius: "0.55rem",
                  border: "1px solid var(--color-blush-mid)",
                  background: "var(--color-surface)",
                  color: "var(--color-wine-deep)",
                  fontFamily: "monospace",
                  fontSize: "0.8rem",
                  outline: "none",
                }}
              />

              {item && (
                <span
                  style={{
                    ...badgeStyle(item.level),
                    padding: "0.2rem 0.55rem",
                    borderRadius: "999px",
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {badgeText(item)}
                </span>
              )}

              {isOpen && (
                <ColorPicker
                  label={label}
                  value={currentHex}
                  onChange={(hex) => handleColorChange(role, hex)}
                  onClose={() => setOpenPickerRole(null)}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center", marginBottom: "1.25rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
          <button type="button" onClick={handleRandomize} style={pillBtnStyle}>
            <Shuffle size={14} />
            Randomize
          </button>
          <select
            aria-label="Randomize theme style"
            value={randomKind}
            onChange={(e) => setRandomKind(e.target.value)}
            style={{
              padding: "0.43rem 0.55rem",
              borderRadius: "0.85rem",
              border: "1px solid var(--color-blush-mid)",
              background: "var(--color-surface)",
              color: "var(--color-wine-deep)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
              outline: "none",
            }}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="surprise">Surprise me</option>
          </select>
        </div>

        <button type="button" onClick={handleAutoFix} style={pillBtnStyle}>
          <Sparkles size={14} />
          Fix readability
        </button>

        <button
          type="button"
          onClick={onResetSlot}
          style={{
            ...pillBtnStyle,
            border: "1.5px solid var(--color-blush-mid)",
            background: "var(--color-surface)",
          }}
        >
          <RotateCcw size={14} />
          Reset this theme
        </button>

        <button
          type="button"
          onClick={onResetBoth}
          style={{
            ...pillBtnStyle,
            border: "1.5px solid var(--color-blush-mid)",
            background: "var(--color-surface)",
          }}
        >
          <RotateCcw size={14} />
          Reset both themes
        </button>
      </div>

      {/* Presets */}
      <div style={{ marginBottom: "1.25rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "0.55rem",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <span
            style={{
              fontSize: "0.78rem",
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
            }}
          >
            Presets
          </span>
          {!namingPreset && (
            <button
              type="button"
              disabled={presets.length >= 8}
              onClick={() => setNamingPreset(true)}
              style={{
                ...pillBtnStyle,
                padding: "0.3rem 0.65rem",
                fontSize: "0.75rem",
                opacity: presets.length >= 8 ? 0.5 : 1,
                cursor: presets.length >= 8 ? "not-allowed" : "pointer",
              }}
            >
              <Plus size={13} />
              {presets.length >= 8 ? "Max 8 saved" : "Save current as preset"}
            </button>
          )}
        </div>

        {namingPreset && (
          <form
            onSubmit={handleSavePreset}
            style={{ display: "flex", gap: "0.45rem", marginBottom: "0.65rem", flexWrap: "wrap" }}
          >
            <input
              type="text"
              placeholder="Preset name..."
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              maxLength={40}
              autoFocus
              style={{
                flex: "1 1 160px",
                padding: "0.4rem 0.7rem",
                borderRadius: "0.75rem",
                border: "1px solid var(--color-blush-mid)",
                background: "var(--color-surface)",
                color: "var(--color-wine-deep)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.82rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                ...pillBtnStyle,
                background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
                color: "var(--btn-text)",
                border: "none",
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setNamingPreset(false)
                setPresetName("")
              }}
              style={pillBtnStyle}
            >
              Cancel
            </button>
          </form>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
          {PRESETS.map((preset) => (
            <div
              key={preset.name}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.4rem",
                padding: "0.55rem 0.7rem",
                borderRadius: "0.85rem",
                border: "1px solid var(--color-blush-mid)",
                background: "var(--color-surface)",
                color: "var(--color-wine-deep)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.78rem",
                fontWeight: 600,
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ display: "inline-flex", gap: "2px" }}>
                  {[preset.colors.background, preset.colors.card, preset.colors.accent, preset.colors.text].map(
                    (c, idx) => (
                      <span
                        key={idx}
                        style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          background: c,
                          border: "1px solid rgba(128,128,128,0.3)",
                        }}
                      />
                    )
                  )}
                </span>
                <span>{preset.name}</span>
              </div>
              <div style={{ display: "flex", gap: "0.3rem" }}>
                <button
                  type="button"
                  onClick={() => onApplyPresetToSlot("light", preset.colors)}
                  style={smallBtnStyle}
                >
                  To My Light
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPresetToSlot("dark", preset.colors)}
                  style={smallBtnStyle}
                >
                  To My Dark
                </button>
              </div>
            </div>
          ))}

          {presets.map((preset, index) => (
            <div
              key={`${preset.name}-${index}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.4rem",
                padding: "0.55rem 0.7rem",
                borderRadius: "0.85rem",
                border: "1px solid var(--color-blush-mid)",
                background: "var(--color-surface)",
                color: "var(--color-wine-deep)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.78rem",
                fontWeight: 600,
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", justifyContent: "space-between" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <span style={{ display: "inline-flex", gap: "2px" }}>
                    {[preset.colors.background, preset.colors.card, preset.colors.accent, preset.colors.text].map(
                      (c, idx) => (
                        <span
                          key={idx}
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            background: c,
                            border: "1px solid rgba(128,128,128,0.3)",
                          }}
                        />
                      )
                    )}
                  </span>
                  <span>{preset.name}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Delete preset ${preset.name}`}
                  onClick={(e) => handleDeletePreset(index, e)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    border: "none",
                    background: "var(--color-blush-light)",
                    color: "var(--color-wine-deep)",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  <X size={11} />
                </button>
              </div>
              <div style={{ display: "flex", gap: "0.3rem" }}>
                <button
                  type="button"
                  onClick={() => onApplyPresetToSlot("light", preset.colors)}
                  style={smallBtnStyle}
                >
                  To My Light
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPresetToSlot("dark", preset.colors)}
                  style={smallBtnStyle}
                >
                  To My Dark
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Copy / Paste theme code */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center" }}>
        <button type="button" onClick={handleCopy} style={pillBtnStyle}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy theme code"}
        </button>
        <button
          type="button"
          onClick={() => {
            setPasteOpen((prev) => !prev)
            setPasteError(null)
          }}
          style={pillBtnStyle}
        >
          <ClipboardPaste size={14} />
          Paste theme code
        </button>
      </div>

      {pasteOpen && (
        <div style={{ marginTop: "0.75rem" }}>
          <textarea
            rows={5}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder='Paste theme JSON here, e.g. { "background": "#...", ... }'
            style={{
              width: "100%",
              padding: "0.6rem 0.75rem",
              borderRadius: "0.85rem",
              border: "1px solid var(--color-blush-mid)",
              background: "var(--color-surface)",
              color: "var(--color-wine-deep)",
              fontFamily: "monospace",
              fontSize: "0.78rem",
              outline: "none",
              boxSizing: "border-box",
              resize: "vertical",
            }}
          />
          {pasteError && (
            <p
              style={{
                margin: "0.4rem 0 0",
                fontSize: "0.78rem",
                fontFamily: "var(--font-sans)",
                color: "#991B1B",
                background: "#FEE2E2",
                border: "1px solid #FCA5A5",
                borderRadius: "0.65rem",
                padding: "0.4rem 0.65rem",
              }}
            >
              {pasteError}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
            <button
              type="button"
              onClick={handleApplyPaste}
              style={{
                ...pillBtnStyle,
                background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
                color: "var(--btn-text)",
                border: "none",
              }}
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => {
                setPasteOpen(false)
                setPasteError(null)
              }}
              style={pillBtnStyle}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
