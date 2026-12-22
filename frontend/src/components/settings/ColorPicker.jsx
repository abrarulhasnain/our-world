import { useState, useEffect, useRef, useCallback } from "react"
import { Pipette } from "lucide-react"
import { hexToRgb, rgbToHex } from "../../utils/customThemeCore"

function rgbToHsv(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  const s = max === 0 ? 0 : (d / max) * 100
  const v = max * 100
  return { h, s, v }
}

function hsvToHex(h, s, v) {
  const sn = Math.max(0, Math.min(100, s)) / 100
  const vn = Math.max(0, Math.min(100, v)) / 100
  const c = vn * sn
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = vn - c
  let r
  let g
  let b
  if (h < 60) {
    r = c; g = x; b = 0
  } else if (h < 120) {
    r = x; g = c; b = 0
  } else if (h < 180) {
    r = 0; g = c; b = x
  } else if (h < 240) {
    r = 0; g = x; b = c
  } else if (h < 300) {
    r = x; g = 0; b = c
  } else {
    r = c; g = 0; b = x
  }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

function parseHexToHsv(hex) {
  try {
    const { r, g, b } = hexToRgb(hex)
    return rgbToHsv(r, g, b)
  } catch {
    return { h: 340, s: 50, v: 90 }
  }
}

function isValidHexInput(str) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str.trim())
}

function normalizeFullHex(str) {
  const s = str.trim()
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return ("#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase()
  }
  return s.toUpperCase()
}

export default function ColorPicker({ value, onChange, onClose, label }) {
  const [hsv, setHsv] = useState(() => parseHexToHsv(value))
  const [hexText, setHexText] = useState(() => (value || "#000000").toUpperCase())
  const containerRef = useRef(null)
  const svRef = useRef(null)
  const hueRef = useRef(null)
  const draggingRef = useRef(null) // "sv" | "hue" | null
  const rafRef = useRef(null)
  const pendingHexRef = useRef(null)

  useEffect(() => {
    if (draggingRef.current) return
    setHsv(parseHexToHsv(value))
    setHexText((value || "#000000").toUpperCase())
  }, [value])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  useEffect(() => {
    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onClose()
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose()
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  const emitThrottled = useCallback(
    (nextHex) => {
      pendingHexRef.current = nextHex
      if (rafRef.current !== null) return
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null
        if (pendingHexRef.current) {
          onChange(pendingHexRef.current)
        }
      })
    },
    [onChange]
  )

  const updateSvFromPointer = useCallback(
    (clientX, clientY) => {
      const el = svRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const s = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
      const v = Math.max(0, Math.min(100, (1 - (clientY - rect.top) / rect.height) * 100))
      setHsv((prev) => {
        const next = { ...prev, s, v }
        const hex = hsvToHex(next.h, next.s, next.v).toUpperCase()
        setHexText(hex)
        emitThrottled(hex)
        return next
      })
    },
    [emitThrottled]
  )

  const updateHueFromPointer = useCallback(
    (clientX) => {
      const el = hueRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      const h = ratio * 360
      setHsv((prev) => {
        const next = { ...prev, h }
        const hex = hsvToHex(next.h, next.s, next.v).toUpperCase()
        setHexText(hex)
        emitThrottled(hex)
        return next
      })
    },
    [emitThrottled]
  )

  const canEyeDropper = typeof window !== "undefined" && typeof window.EyeDropper === "function"

  async function handleEyeDropper() {
    if (!canEyeDropper) return
    try {
      const dropper = new window.EyeDropper()
      const res = await dropper.open()
      if (res && res.sRGBHex) {
        const hex = normalizeFullHex(res.sRGBHex)
        setHsv(parseHexToHsv(hex))
        setHexText(hex)
        onChange(hex)
      }
    } catch {
      // User cancelled eyedropper
    }
  }

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label={label ? `Pick color for ${label}` : "Color picker"}
      style={{
        position: "absolute",
        top: "calc(100% + 8px)",
        left: 0,
        zIndex: 60,
        width: "240px",
        padding: "0.85rem",
        borderRadius: "1rem",
        background: "var(--color-surface)",
        border: "1px solid var(--color-blush-mid)",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.22)",
        color: "var(--color-wine-deep)",
        userSelect: "none",
      }}
    >
      {label && (
        <div
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            marginBottom: "0.5rem",
            color: "var(--color-wine-deep)",
            fontFamily: "var(--font-sans)",
          }}
        >
          {label}
        </div>
      )}

      {/* Saturation / Brightness square */}
      <div
        ref={svRef}
        onPointerDown={(e) => {
          e.preventDefault()
          draggingRef.current = "sv"
          e.currentTarget.setPointerCapture(e.pointerId)
          updateSvFromPointer(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (draggingRef.current !== "sv") return
          updateSvFromPointer(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (draggingRef.current === "sv") {
            draggingRef.current = null
            e.currentTarget.releasePointerCapture(e.pointerId)
          }
        }}
        style={{
          position: "relative",
          width: "100%",
          height: "150px",
          borderRadius: "0.65rem",
          backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
          backgroundImage:
            "linear-gradient(to top, #000000, rgba(0,0,0,0)), linear-gradient(to right, #ffffff, rgba(255,255,255,0))",
          cursor: "crosshair",
          touchAction: "none",
          marginBottom: "0.7rem",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            width: "14px",
            height: "14px",
            borderRadius: "50%",
            border: "2px solid #ffffff",
            boxShadow: "0 0 0 1px rgba(0,0,0,0.45)",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Hue slider */}
      <div
        ref={hueRef}
        onPointerDown={(e) => {
          e.preventDefault()
          draggingRef.current = "hue"
          e.currentTarget.setPointerCapture(e.pointerId)
          updateHueFromPointer(e.clientX)
        }}
        onPointerMove={(e) => {
          if (draggingRef.current !== "hue") return
          updateHueFromPointer(e.clientX)
        }}
        onPointerUp={(e) => {
          if (draggingRef.current === "hue") {
            draggingRef.current = null
            e.currentTarget.releasePointerCapture(e.pointerId)
          }
        }}
        style={{
          position: "relative",
          width: "100%",
          height: "14px",
          borderRadius: "7px",
          background:
            "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
          cursor: "ew-resize",
          touchAction: "none",
          marginBottom: "0.7rem",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${(hsv.h / 360) * 100}%`,
            top: "50%",
            width: "16px",
            height: "16px",
            borderRadius: "50%",
            background: `hsl(${hsv.h}, 100%, 50%)`,
            border: "2px solid #ffffff",
            boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Hex input & EyeDropper */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <input
          type="text"
          value={hexText}
          onChange={(e) => {
            const val = e.target.value
            setHexText(val)
            if (isValidHexInput(val)) {
              const full = normalizeFullHex(val)
              setHsv(parseHexToHsv(full))
              onChange(full)
            }
          }}
          spellCheck={false}
          style={{
            flex: 1,
            minWidth: 0,
            padding: "0.35rem 0.55rem",
            borderRadius: "0.55rem",
            border: "1px solid var(--color-blush-mid)",
            background: "var(--color-blush-light)",
            color: "var(--color-wine-deep)",
            fontFamily: "monospace",
            fontSize: "0.8rem",
            outline: "none",
          }}
        />
        {canEyeDropper && (
          <button
            type="button"
            onClick={handleEyeDropper}
            title="Pick from screen"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.35rem 0.55rem",
              borderRadius: "0.55rem",
              border: "1px solid var(--color-blush-mid)",
              background: "var(--color-blush-light)",
              color: "var(--color-wine-deep)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.75rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <Pipette size={13} />
            Pick from screen
          </button>
        )}
      </div>
    </div>
  )
}
