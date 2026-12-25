import { useState, useEffect, useMemo } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet"
import { divIcon } from "leaflet"
import "leaflet/dist/leaflet.css"
import { getCurrentUserName } from "../utils/currentUser"

// ─── API ────────────────────────────────────────────────
const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990" // Abrar
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb" // Manahil
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

// ─── Meta ───────────────────────────────────────────────
const STATUS_META = {
  idea:      { label: "Idea",      bg: "var(--color-blush-light)", color: "var(--accent-text)" },
  saved:     { label: "Saved",     bg: "var(--lav-soft)", color: "var(--color-lavender)" },
  planned:   { label: "Planned",   bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
  booked:    { label: "Booked",    bg: "var(--badge-success-bg)", color: "var(--badge-success-text)" },
  completed: { label: "Completed", bg: "var(--tooltip-bg)", color: "#FFFFFF" },
}

const CATEGORY_META = {
  after_marriage: { emoji: "💍", label: "After Marriage" },
  dream_trip:     { emoji: "✈️", label: "Dream Trip" },
  future_home:    { emoji: "🏠", label: "Future Home" },
  bucket_list:    { emoji: "🌟", label: "Bucket List" },
  custom:         { emoji: "⚙️", label: "Custom" },
}

const TABS = [
  { value: "plans",    label: "🗺 Plans" },
  { value: "savings",  label: "💰 Savings" },
  { value: "map",      label: "📍 Map" },
  { value: "fiveYear", label: "📅 5-Year" },
  { value: "promises", label: "🤝 Promises" },
  { value: "letters",  label: "💌 Letters" },
  { value: "bucket_list", label: "✓ Bucket List" },
]

const FIVE_YEARS = [
  { n: 1, year: 2026 },
  { n: 2, year: 2027 },
  { n: 3, year: 2028 },
  { n: 4, year: 2029 },
  { n: 5, year: 2030 },
]

const inputStyle = {
  width: "100%",
  padding: "0.6rem 0.85rem",
  borderRadius: "0.7rem",
  border: "1.5px solid var(--color-blush-mid)",
  background: "var(--color-blush-light)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.85rem",
  color: "var(--color-wine-deep)",
  outline: "none",
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
}

// ─── Helpers ────────────────────────────────────────────
function pinColor(type) {
  return {
    dream_trip: "var(--color-rose)",
    after_marriage: "#C09A5C",
    bucket_list: "#9B91D2",
    completed: "#4CAF50",
  }[type] || "var(--color-rose)"
}

function pinTypeLabel(type) {
  return {
    dream_trip: "✈️ Dream Trip",
    after_marriage: "💍 After Marriage",
    bucket_list: "🌟 Bucket List",
    completed: "✅ Completed",
  }[type] || type
}

function formatDate(value, opts) {
  if (!value) return ""
  try {
    const raw = String(value)
    const d = new Date(raw.includes("T") ? raw : `${raw}T00:00:00`)
    return d.toLocaleDateString(undefined, opts ?? { year: "numeric", month: "short", day: "numeric" })
  } catch {
    return String(value)
  }
}

function formatPKR(v) {
  const n = Number(v)
  if (Number.isNaN(n)) return "PKR 0"
  return `PKR ${n.toLocaleString()}`
}

function deadlineInfo(deadline) {
  if (!deadline) return null
  const raw = String(deadline)
  const d = new Date(raw.length === 10 ? `${raw}T23:59:59` : raw)
  const days = Math.ceil((d - new Date()) / 86400000)
  if (days < 0) return { text: "Overdue", overdue: true }
  if (days === 0) return { text: "Due today", overdue: false }
  return { text: `${days} day${days !== 1 ? "s" : ""} left`, overdue: false }
}

// ─── Map coordinates & geocoding ────────────────────────
const PAK_LON_MIN = 60.87, PAK_LON_MAX = 77.84
const PAK_LAT_MIN = 23.69, PAK_LAT_MAX = 37.09

function latLonToPakPercent(lat, lon) {
  const x = ((lon - PAK_LON_MIN) / (PAK_LON_MAX - PAK_LON_MIN)) * 100
  const y = ((PAK_LAT_MAX - lat) / (PAK_LAT_MAX - PAK_LAT_MIN)) * 100
  return { x, y }
}

// Pins store their coords as JSON in `note` so both maps can position them.
function getPinCoordsData(pin) {
  try {
    return JSON.parse(pin.note)
  } catch {
    return null
  }
}

function getPakCoords(pin) {
  const data = getPinCoordsData(pin)
  if (data && data.lat && data.lon) {
    return latLonToPakPercent(data.lat, data.lon)
  }
  return { x: pin.x_percent, y: pin.y_percent }
}

// Returns real lat/lon for a pin. Pins store coords as JSON in `note`; newer
// pins also set x_percent/y_percent to lat/lon directly.
function getPinLatLon(pin) {
  const data = getPinCoordsData(pin)
  if (data && data.lat != null && data.lon != null) {
    return { lat: Number(data.lat), lon: Number(data.lon) }
  }
  const lat = Number(pin.x_percent)
  const lon = Number(pin.y_percent)
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    return { lat, lon }
  }
  return null
}

function createPinIcon(type) {
  const color = pinColor(type)
  const size = 14
  return divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.25);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function getPinUserNote(pin) {
  const data = getPinCoordsData(pin)
  if (data) return data.userNote || ""
  return pin.note || ""
}

// ─── Header (same pattern as Love.jsx) ──────────────────
function FuturePlansHeader({ userName = getCurrentUserName() }) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1.5rem 2.5rem",
        borderBottom: "1px solid rgb(var(--rose-rgb) / 0.2)",
      }}
    >
      <div>
        <p style={{
          fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
          textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "0.25rem",
        }}>
          {greeting}
        </p>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)",
        }}>
          Future Plans <span style={{ color: "var(--color-rose)" }}>✨</span>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>
            Our World <span style={{ color: "var(--color-rose)" }}>♡</span>
          </p>
        </div>
        <div style={{
          width: "2.75rem", height: "2.75rem", borderRadius: "0.9rem",
          background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--btn-text)", fontWeight: 600, fontSize: "1rem", boxShadow: "var(--shadow-soft)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

// ─── Tab bar ────────────────────────────────────────────
function TabBar({ activeTab, onChange }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", padding: "1.25rem 2.5rem 0" }}>
      {TABS.map((t) => (
        <motion.button
          key={t.value}
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onChange(t.value)}
          style={{
            padding: "0.5rem 1.1rem",
            borderRadius: "999px",
            fontSize: "0.85rem",
            fontFamily: "var(--font-sans)",
            cursor: "pointer",
            border: "1px solid rgb(var(--rose-rgb) / 0.3)",
            background: activeTab === t.value ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
            color: activeTab === t.value ? "#fff" : "rgb(var(--wine-rgb) / 0.75)",
            boxShadow: activeTab === t.value ? "0 4px 14px rgb(var(--rose-rgb) / 0.3)" : "none",
          }}
        >
          {t.label}
        </motion.button>
      ))}
    </div>
  )
}

// ─── Small shared UI ────────────────────────────────────
function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: "0.85rem" }}>
      <span style={{
        display: "block", fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500,
        letterSpacing: "0.04em", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", textTransform: "uppercase", marginBottom: "0.35rem",
      }}>
        {label}
      </span>
      {children}
    </label>
  )
}

function PillGroup({ options, value, onChange, disabled }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", opacity: disabled ? 0.55 : 1 }}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <motion.button
            key={o.value}
            type="button"
            whileHover={disabled ? undefined : { scale: 1.04 }}
            whileTap={disabled ? undefined : { scale: 0.96 }}
            onClick={disabled ? undefined : () => onChange(o.value)}
            style={{
              padding: "0.3rem 0.8rem",
              borderRadius: "999px",
              fontSize: "0.75rem",
              fontFamily: "var(--font-sans)",
              cursor: disabled ? "default" : "pointer",
              border: "1px solid rgb(var(--rose-rgb) / 0.35)",
              background: active ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
              color: active ? "#fff" : "rgb(var(--wine-rgb) / 0.7)",
            }}
          >
            {o.label}
          </motion.button>
        )
      })}
    </div>
  )
}

function ModalShell({ title, onClose, children }) {
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1.5rem",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-card"
          style={{
            width: "100%", maxWidth: "560px", maxHeight: "88vh", overflowY: "auto",
            padding: "1.5rem 1.75rem", borderRadius: "1.25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--heading-color)" }}>
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              style={{
                width: "2rem", height: "2rem", borderRadius: "50%", border: "none",
                background: "rgb(var(--rose-rgb) / 0.12)", color: "var(--color-wine-deep)",
                fontSize: "1rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              ✕
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META.idea
  return (
    <span style={{
      padding: "0.22rem 0.65rem", borderRadius: "999px", fontSize: "0.65rem",
      fontFamily: "var(--font-sans)", fontWeight: 600, letterSpacing: "0.04em",
      textTransform: "uppercase", background: meta.bg, color: meta.color,
    }}>
      {meta.label}
    </span>
  )
}

// ─── Tab 1: Plans ───────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "idea", label: "Idea" },
  { value: "saved", label: "Saved" },
  { value: "planned", label: "Planned" },
  { value: "booked", label: "Booked" },
  { value: "completed", label: "Completed" },
]

const CATEGORY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "after_marriage", label: "💍 After Marriage" },
  { value: "dream_trip", label: "✈️ Dream Trip" },
  { value: "future_home", label: "🏠 Future Home" },
  { value: "bucket_list", label: "🌟 Bucket List" },
  { value: "custom", label: "⚙️ Custom" },
]

function PlansTab({ plans, statusFilter, setStatusFilter, categoryFilter, setCategoryFilter, onAdd, onEdit, onDelete }) {
  const filtered = useMemo(() => plans.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false
    if (categoryFilter !== "all" && p.category !== categoryFilter) return false
    return true
  }), [plans, statusFilter, categoryFilter])

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: "1rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <PillGroup options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
          <PillGroup options={CATEGORY_OPTIONS} value={categoryFilter} onChange={setCategoryFilter} />
        </div>
        <button type="button" onClick={onAdd} className="btn-primary" style={{ flexShrink: 0 }}>
          + Add Plan
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyHint text="No plans here yet — dream something up ✨" />
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.5rem" }}
        >
          {filtered.map((plan) => (
            <PlanCard key={plan.id} plan={plan} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </motion.div>
      )}
    </div>
  )
}

function EmptyHint({ text }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="glass-card"
      style={{ padding: "2.5rem 1.5rem", textAlign: "center" }}
    >
      <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
        {text}
      </p>
    </motion.div>
  )
}

function PlanCard({ plan, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const cat = CATEGORY_META[plan.category] ?? CATEGORY_META.custom
  const priority = Math.max(0, Math.min(5, Number(plan.priority) || 0))

  return (
    <motion.div variants={fadeUp} className="glass-card" style={{ padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <span style={{
          padding: "0.2rem 0.6rem", borderRadius: "999px", fontSize: "0.65rem",
          fontFamily: "var(--font-sans)", fontWeight: 500,
          background: "rgb(var(--rose-soft-rgb) / 0.16)", color: "var(--color-rose-deep)",
        }}>
          {cat.emoji} {cat.label}
        </span>
        <StatusBadge status={plan.status} />
      </div>

      <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)", lineHeight: 1.3 }}>
        {plan.title}
      </h3>

      {plan.location && (
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          📍 {plan.location}
        </p>
      )}

      {plan.planned_date && (
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          📅 {formatDate(plan.planned_date)}
        </p>
      )}

      {plan.estimated_cost != null && plan.estimated_cost !== "" && (
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          💰 {formatPKR(plan.estimated_cost)}
        </p>
      )}

      {priority > 0 && (
        <div style={{ fontSize: "0.8rem", letterSpacing: "0.1em" }} title={`Priority ${priority}/5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} style={{ opacity: i < priority ? 1 : 0.25 }}>⭐</span>
          ))}
        </div>
      )}

      {plan.why_we_want_this && (
        <div>
          <p style={{
            margin: 0, fontFamily: "var(--font-sans)", fontStyle: "italic",
            fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", lineHeight: 1.5,
            display: "-webkit-box", WebkitLineClamp: expanded ? "unset" : 2,
            WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {plan.why_we_want_this}
          </p>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            style={{
              marginTop: "0.25rem", border: "none", background: "none", padding: 0,
              fontFamily: "var(--font-sans)", fontSize: "0.7rem", fontWeight: 600,
              color: "var(--color-rose)", cursor: "pointer",
            }}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        </div>
      )}

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", paddingTop: "0.35rem" }}>
        <button type="button" onClick={() => onEdit(plan)} className="btn-ghost" style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem" }}>
          ✏️ Edit
        </button>
        <button type="button" onClick={() => onDelete(plan)} className="btn-ghost" style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem", color: "var(--color-rose-deep)", borderColor: "rgba(192,69,112,0.35)" }}>
          🗑 Delete
        </button>
      </div>
    </motion.div>
  )
}

// ─── Tab 2: Savings ─────────────────────────────────────
function SavingsTab({ savings, plans, onAdd, onUpdateAmount }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
        <button type="button" onClick={onAdd} className="btn-primary">
          + Add Goal
        </button>
      </div>

      {savings.length === 0 ? (
        <EmptyHint text="Start saving for your dreams 💰" />
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.5rem" }}
        >
          {savings.map((goal) => (
            <SavingsCard key={goal.id} goal={goal} plans={plans} onUpdateAmount={onUpdateAmount} />
          ))}
        </motion.div>
      )}
    </div>
  )
}

function SavingsCard({ goal, plans, onUpdateAmount }) {
  const [adding, setAdding] = useState(false)
  const [value, setValue] = useState("")
  const linkedPlan = plans.find((p) => p.id === goal.future_plan_id)
  const saved = Number(goal.saved_amount) || 0
  const target = Number(goal.target_amount) || 0
  const complete = target > 0 && saved >= target
  const pct = complete ? 100 : target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0
  const dl = deadlineInfo(goal.deadline)

  // Adds `value` on top of the current saved amount, capped at the target.
  async function handleSaveAmount() {
    const newAmount = parseFloat(value)

    if (isNaN(newAmount) || newAmount <= 0) {
      alert("Please enter a valid amount")
      return
    }

    const totalSaved = saved + newAmount

    if (totalSaved > target) {
      alert(`Cannot exceed target amount. You can add maximum PKR ${(target - saved).toLocaleString()}`)
      return
    }

    const ok = await onUpdateAmount(goal, totalSaved)
    if (ok === false) return
    setValue("")
    setAdding(false)
  }

  return (
    <motion.div variants={fadeUp} className="glass-card" style={{ padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.05rem", color: "var(--heading-color)" }}>
        {goal.title}
      </h3>

      {linkedPlan && (
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          🗺 For: {linkedPlan.title}
        </p>
      )}

      <div style={{
        height: "0.65rem", borderRadius: "999px", overflow: "hidden",
        background: "var(--color-blush-light)", border: "1px solid var(--color-blush)",
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ height: "100%", borderRadius: "999px", background: complete ? "linear-gradient(90deg, var(--badge-success-text), var(--badge-success-text))" : "linear-gradient(90deg, var(--btn-from), var(--btn-to))" }}
        />
      </div>

      {complete && (
        <span style={{
          alignSelf: "flex-start", padding: "0.22rem 0.65rem", borderRadius: "999px",
          fontSize: "0.68rem", fontFamily: "var(--font-sans)", fontWeight: 600,
          background: "var(--badge-success-bg)", color: "var(--badge-success-text)",
        }}>
          🎉 Goal Complete!
        </span>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>
          {formatPKR(saved)} / {formatPKR(target)}
        </span>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 600, color: "var(--color-rose)" }}>
          {pct}% saved
        </span>
      </div>

      {dl && (
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: dl.overdue ? "var(--color-rose-deep)" : "rgb(var(--wine-rgb) / 0.55)", fontWeight: dl.overdue ? 600 : 400 }}>
          {dl.overdue ? "⏰ " : "⏳ "}{dl.text}{goal.deadline ? ` · ${formatDate(goal.deadline)}` : ""}
        </p>
      )}

      {adding ? (
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
          <input
            type="number"
            min="0"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Amount to add (PKR)"
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            type="button"
            className="btn-primary"
            style={{ padding: "0.35rem 0.8rem", fontSize: "0.75rem" }}
            onClick={handleSaveAmount}
          >
            Save
          </button>
          <button type="button" className="btn-ghost" style={{ padding: "0.35rem 0.7rem", fontSize: "0.75rem" }} onClick={() => { setAdding(false); setValue("") }}>
            Cancel
          </button>
        </div>
      ) : (
        !complete && (
          <button
            type="button"
            onClick={() => { setAdding(true); setValue("") }}
            className="btn-ghost"
            style={{ padding: "0.32rem 0.75rem", fontSize: "0.72rem", alignSelf: "flex-start" }}
          >
            + Add Amount
          </button>
        )
      )}
    </motion.div>
  )
}

// ─── Tab 3: Map ─────────────────────────────────────────
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function MapTab({
  pins, activeMap, setActiveMap, activePinPopup, setActivePinPopup,
  transitioning, locationSearch, setLocationSearch, setLocationError, locationError,
  searchingLocation, onSearch, onPakistanTransition, onMarkComplete, onDeletePin,
  setForm, setActiveModal,
}) {
  const visiblePins = activeMap === "pakistan"
    ? pins.filter((p) => p.map_type === "pakistan")
    : pins
  const activePin = pins.find((p) => p.id === activePinPopup)
  const popupCoords = activePin
    ? (activeMap === "pakistan" ? getPakCoords(activePin) : { x: activePin.x_percent, y: activePin.y_percent })
    : null
  const handleMarkComplete = onMarkComplete
  const handleDeletePin = onDeletePin

  return (
    <div>
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", alignItems: "center" }}>
        <input
          type="text"
          value={locationSearch}
          onChange={(e) => { setLocationSearch(e.target.value); setLocationError("") }}
          placeholder="Search a dream destination... (e.g. London, Karachi, Paris)"
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          style={{
            flex: 1,
            padding: "0.75rem 1rem",
            borderRadius: "1rem",
            border: "1.5px solid var(--color-blush)",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            background: "rgb(var(--surface-rgb))",
            color: "var(--color-wine-deep)",
            outline: "none",
          }}
        />
        <button onClick={onSearch} className="btn-primary" disabled={searchingLocation}>
          {searchingLocation ? "Searching..." : "📍 Pin It"}
        </button>
        {locationError && (
          <span style={{ color: "var(--color-rose)", fontSize: "0.8rem" }}>{locationError}</span>
        )}
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          type="button"
          onClick={() => { setActiveMap("world"); setActivePinPopup(null) }}
          className={activeMap === "world" ? "btn-primary" : "btn-ghost"}
          style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }}
        >
          🌍 World Map
        </button>
        <button
          type="button"
          onClick={() => { setActiveMap("pakistan"); setActivePinPopup(null) }}
          className={activeMap === "pakistan" ? "btn-primary" : "btn-ghost"}
          style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }}
        >
          🇵🇰 Pakistan Map
        </button>
      </div>

      <div className="glass-card" style={{
        background: "var(--color-ivory)",
        borderRadius: "1.5rem",
        overflow: "hidden",
        position: "relative",
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMap}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{ position: "relative", pointerEvents: transitioning ? "none" : "auto" }}
          >
            <div style={{ height: "500px", borderRadius: "1.5rem", overflow: "hidden", border: "1px solid var(--color-blush)" }}>
              <MapContainer
                key={activeMap}
                center={activeMap === "world" ? [20, 0] : [30.3753, 69.3451]}
                zoom={activeMap === "world" ? 2 : 5}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                <MapClickHandler onMapClick={(lat, lon) => {
                  setForm(prev => ({ ...prev, lat, lon, x_percent: lat, y_percent: lon, map_type: activeMap }))
                  setActiveModal("pin")
                }} />
                {pins.map(pin => {
                  const coords = getPinLatLon(pin)
                  if (!coords) return null
                  return (
                    <Marker
                      key={pin.id}
                      position={[coords.lat, coords.lon]}
                      icon={createPinIcon(pin.pin_type)}
                      eventHandlers={{ click: () => setActivePinPopup(pin.id) }}
                    >
                      {activePinPopup === pin.id && (
                        <Popup>
                          <div style={{ fontFamily: "var(--font-sans)", minWidth: "160px" }}>
                            <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", marginBottom: "0.25rem" }}>
                              {pin.place_name}
                            </p>
                            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginBottom: "0.5rem" }}>
                              {getPinUserNote(pin)}
                            </p>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button onClick={() => handleMarkComplete(pin.id)}
                                style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem", borderRadius: "0.5rem",
                                  background: "#4CAF50", color: "white", border: "none", cursor: "pointer" }}>
                                ✓ Complete
                              </button>
                              <button onClick={() => handleDeletePin(pin.id)}
                                style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem", borderRadius: "0.5rem",
                                  background: "var(--badge-error-bg)", color: "var(--badge-error-text)", border: "none", cursor: "pointer" }}>
                                🗑 Delete
                              </button>
                            </div>
                          </div>
                        </Popup>
                      )}
                    </Marker>
                  )
                })}
              </MapContainer>
            </div>

            {visiblePins.map((pin) => {
              const isPakPin = pin.map_type === "pakistan"
              const coords = activeMap === "pakistan" ? getPakCoords(pin) : { x: pin.x_percent, y: pin.y_percent }
              return (
                <div
                  key={pin.id}
                  style={{
                    position: "absolute",
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                    transform: "translate(-50%, -50%)",
                    zIndex: 10,
                  }}
                >
                  {isPakPin && activeMap === "world" && (
                    <span style={{
                      position: "absolute", top: "-14px", left: "50%", transform: "translateX(-50%)",
                      fontSize: "0.6rem", lineHeight: 1, pointerEvents: "none",
                    }}>
                      🇵🇰
                    </span>
                  )}
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      background: pinColor(pin.pin_type),
                      border: "2px solid white",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (activeMap === "world" && isPakPin) {
                        onPakistanTransition(pin)
                        return
                      }
                      setActivePinPopup((prev) => (prev === pin.id ? null : pin.id))
                    }}
                    title={pin.place_name}
                  />
                </div>
              )
            })}

            {activePin && (() => {
              const userNote = getPinUserNote(activePin)
              const completed = activePin.pin_type === "completed"
              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: "absolute",
                    left: `${popupCoords.x}%`,
                    top: `${popupCoords.y}%`,
                    transform: "translate(-50%, calc(-100% - 18px))",
                    width: "220px",
                    zIndex: 20,
                    background: "rgb(var(--surface-rgb) / 0.92)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgb(var(--rose-rgb) / 0.35)",
                    borderRadius: "0.9rem",
                    padding: "0.75rem 0.9rem",
                    boxShadow: "var(--shadow-soft)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                    <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 600, color: "var(--heading-color)" }}>
                      {activePin.place_name}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActivePinPopup(null)}
                      style={{ border: "none", background: "none", cursor: "pointer", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontSize: "0.8rem", padding: 0, lineHeight: 1 }}
                    >
                      ✕
                    </button>
                  </div>
                  <span style={{
                    display: "inline-block", marginTop: "0.3rem", padding: "0.15rem 0.5rem",
                    borderRadius: "999px", fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 500,
                    background: `${pinColor(activePin.pin_type)}22`, color: pinColor(activePin.pin_type),
                  }}>
                    {pinTypeLabel(activePin.pin_type)}
                  </span>
                  {userNote && (
                    <p style={{ margin: "0.4rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.65, var(--min-alpha)))", lineHeight: 1.45 }}>
                      {userNote}
                    </p>
                  )}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.6rem" }}>
                    {!completed && (
                      <button type="button" onClick={() => onMarkComplete(activePin)} className="btn-ghost" style={{ padding: "0.22rem 0.6rem", fontSize: "0.68rem", color: "var(--badge-success-text)", borderColor: "var(--badge-success-text)" }}>
                        ✓ Mark Complete
                      </button>
                    )}
                    <button type="button" onClick={() => onDeletePin(activePin)} className="btn-ghost" style={{ padding: "0.22rem 0.6rem", fontSize: "0.68rem", color: "var(--color-rose-deep)", borderColor: "rgba(192,69,112,0.35)" }}>
                      🗑 Delete
                    </button>
                  </div>
                  {completed && (
                    <p style={{ margin: "0.4rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.66rem", color: "var(--badge-success-text)" }}>
                      ✅ Completed
                    </p>
                  )}
                </div>
              )
            })()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Tab 4: 5-Year Plan ─────────────────────────────────
function FiveYearTab({ entries, onCreate, editingFiveYear, setEditingFiveYear, onUpdate, onDelete, onComplete }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "1rem" }}
    >
      {FIVE_YEARS.map(({ n, year }) => (
        <YearCard
          key={n}
          yearNumber={n}
          displayYear={year}
          items={(entries.find((g) => g.year === n)?.items) || []}
          onCreate={onCreate}
          editingFiveYear={editingFiveYear}
          setEditingFiveYear={setEditingFiveYear}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onComplete={onComplete}
        />
      ))}
    </motion.div>
  )
}

function YearCard({ yearNumber, displayYear, items, onCreate, editingFiveYear, setEditingFiveYear, onUpdate, onDelete, onComplete }) {
  const [adding, setAdding] = useState(false)
  const [addTitle, setAddTitle] = useState("")
  const [addDesc, setAddDesc] = useState("")

  return (
    <motion.div variants={fadeUp} className="glass-card" style={{ padding: "1rem 0.9rem", minHeight: "220px", display: "flex", flexDirection: "column" }}>
      <p className="section-eyebrow" style={{ marginBottom: "0.15rem" }}>Year {yearNumber}</p>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.6rem", color: "var(--heading-color)" }}>
        {displayYear}
      </h3>

      <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.7rem", flex: 1 }}>
        {items.map((item) => (
          editingFiveYear?.id === item.id ? (
            <div key={item.id}>
              <input
                autoFocus
                value={editingFiveYear.title}
                onChange={(e) => setEditingFiveYear((prev) => ({ ...prev, title: e.target.value }))}
                style={{
                  width: "100%", marginBottom: "0.5rem", padding: "0.5rem", borderRadius: "0.5rem",
                  border: "1px solid var(--color-blush)", fontFamily: "var(--font-sans)", fontSize: "0.875rem",
                  outline: "none", color: "var(--color-wine-deep)", background: "var(--color-blush-light)",
                }}
              />
              <textarea
                value={editingFiveYear.description || ""}
                onChange={(e) => setEditingFiveYear((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                style={{
                  width: "100%", marginBottom: "0.5rem", padding: "0.5rem", borderRadius: "0.5rem",
                  border: "1px solid var(--color-blush)", fontFamily: "var(--font-sans)", fontSize: "0.8rem", resize: "none",
                  outline: "none", color: "var(--color-wine-deep)", background: "var(--color-blush-light)",
                }}
              />
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button onClick={() => onUpdate(item.id)} className="btn-primary"
                  style={{ fontSize: "0.75rem", padding: "0.375rem 0.75rem" }}>
                  Save
                </button>
                <button onClick={() => setEditingFiveYear(null)} className="btn-ghost"
                  style={{ fontSize: "0.75rem", padding: "0.375rem 0.75rem" }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setEditingFiveYear(item)}
                style={{
                  display: "block", width: "100%", textAlign: "left", border: "none", background: "none", padding: 0,
                  fontFamily: "var(--font-display)", fontSize: "0.85rem", fontWeight: 600,
                  color: "var(--heading-color)", cursor: "pointer", lineHeight: 1.35,
                }}
                title="Click to edit"
              >
                {item.title}
              </button>
              {item.description && (
                <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", lineHeight: 1.45 }}>
                  {item.description}
                </p>
              )}

              {/* Action buttons row — show on hover */}
              <div style={{
                display: "flex", gap: "0.5rem", marginTop: "0.75rem", paddingTop: "0.75rem",
                borderTop: "1px solid rgb(var(--rose-rgb) / 0.2)",
              }}>
                {/* Edit button */}
                <button
                  onClick={() => setEditingFiveYear(item)}
                  className="btn-ghost"
                  style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}
                >
                  ✏️ Edit
                </button>

                {/* Mark Done button — only if not completed */}
                {item.status !== "completed" && (
                  <button
                    onClick={() => onComplete(item.id)}
                    className="btn-ghost"
                    style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem", color: "var(--color-rose)" }}
                  >
                    ✓ Done
                  </button>
                )}

                {/* Completed badge */}
                {item.status === "completed" && (
                  <span style={{
                    fontSize: "0.7rem", background: "var(--badge-success-bg)", color: "var(--badge-success-text)",
                    padding: "0.2rem 0.6rem", borderRadius: "0.5rem",
                  }}>
                    ✅ Completed
                  </span>
                )}

                {/* Delete button */}
                <button
                  onClick={() => onDelete(item.id)}
                  style={{
                    fontSize: "0.75rem", padding: "0.25rem 0.5rem", background: "none", border: "none",
                    color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", cursor: "pointer", marginLeft: "auto",
                  }}
                >
                  🗑
                </button>
              </div>
            </div>
          )
        ))}

        {items.length === 0 && !adding && (
          <button
            type="button"
            onClick={() => { setAdding(true); setAddTitle(""); setAddDesc("") }}
            className="btn-ghost"
            style={{
              width: "100%", justifyContent: "center", padding: "0.55rem 0.5rem", fontSize: "0.72rem",
              border: "1.5px dashed rgb(var(--rose-rgb) / 0.45)", borderRadius: "0.7rem",
            }}
          >
            + Add Vision
          </button>
        )}

        {adding && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <input
              autoFocus
              value={addTitle}
              onChange={(e) => setAddTitle(e.target.value)}
              placeholder="Vision title"
              style={{ ...inputStyle, padding: "0.4rem 0.6rem", fontSize: "0.78rem" }}
            />
            <textarea
              value={addDesc}
              onChange={(e) => setAddDesc(e.target.value)}
              rows={3}
              placeholder="Describe this vision…"
              style={{ ...inputStyle, padding: "0.4rem 0.6rem", fontSize: "0.72rem", resize: "vertical" }}
            />
            <div style={{ display: "flex", gap: "0.35rem" }}>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: "0.28rem 0.7rem", fontSize: "0.7rem" }}
                onClick={() => {
                  if (!addTitle.trim()) return
                  onCreate(yearNumber, { title: addTitle, description: addDesc })
                  setAdding(false)
                }}
              >
                Save
              </button>
              <button type="button" className="btn-ghost" style={{ padding: "0.28rem 0.7rem", fontSize: "0.7rem" }} onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

// ─── Tab 5: Promises ────────────────────────────────────
function PromisesTab({ promises, currentUserId, onAdd, onFulfill }) {
  const uid = currentUserId || CURRENT_USER_ID
  const mine = promises.filter((p) => p.created_by === uid)
  const theirs = promises.filter((p) => p.created_by !== uid)

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
        <button type="button" onClick={onAdd} className="btn-primary">
          + Add Promise
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.5rem", alignItems: "start" }}>
        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>I Promise You</p>
          {mine.length === 0 ? (
            <EmptyHint text="No promises yet — make one 🤝" />
          ) : (
            <motion.div variants={stagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {mine.map((p) => (
                <PromiseCard key={p.id} promise={p} onFulfill={onFulfill} />
              ))}
            </motion.div>
          )}
        </div>

        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>You Promised Me</p>
          {theirs.length === 0 ? (
            <EmptyHint text="No promises from your partner yet 💞" />
          ) : (
            <motion.div variants={stagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {theirs.map((p) => (
                <PromiseCard key={p.id} promise={p} onFulfill={onFulfill} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

function PromiseCard({ promise, onFulfill }) {
  const fulfilled = promise.status === "fulfilled"
  return (
    <motion.div
      variants={fadeUp}
      className="glass-card"
      style={{
        padding: "1rem 1.15rem", display: "flex", flexDirection: "column", gap: "0.4rem",
        opacity: fulfilled ? 0.75 : 1,
      }}
    >
      <p style={{ margin: 0, fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: "0.88rem", color: "var(--heading-color)", lineHeight: 1.4 }}>
        If {promise.condition}...
      </p>
      <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "rgb(var(--wine-rgb) / max(0.85, var(--min-alpha)))", lineHeight: 1.5 }}>
        → {promise.promise}
      </p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginTop: "0.3rem" }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
          {promise.recipient_id === PARTNER_ID ? "To Manahil" : "To Abrar"}
        </span>
        {fulfilled ? (
          <span style={{
            padding: "0.2rem 0.6rem", borderRadius: "999px", fontSize: "0.65rem",
            fontFamily: "var(--font-sans)", fontWeight: 600, background: "var(--badge-success-bg)", color: "var(--badge-success-text)",
          }}>
            ✅ Fulfilled
          </span>
        ) : (
          <button type="button" onClick={() => onFulfill(promise)} className="btn-primary" style={{ padding: "0.28rem 0.75rem", fontSize: "0.7rem" }}>
            ✓ Fulfill
          </button>
        )}
      </div>
    </motion.div>
  )
}

// ─── Tab 6: Letters ─────────────────────────────────────
function LettersTab({ letters, currentUserId, onAdd, onDelete }) {
  const uid = currentUserId || CURRENT_USER_ID

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
        <button type="button" onClick={onAdd} className="btn-primary">
          + Write Letter
        </button>
      </div>

      {letters.length === 0 ? (
        <EmptyHint text="No letters yet — write one for the future 💌" />
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.5rem" }}
        >
          {letters.map((letter) => (
            <LetterCard key={letter.id} letter={letter} currentUserId={uid} onDelete={onDelete} />
          ))}
        </motion.div>
      )}
    </div>
  )
}

// ─── Tab: Bucket List ─────────────────────────────────────
function BucketListTab({ plans, onToggleComplete, onDelete, setForm, setActiveModal }) {
  const bucketList = plans.filter((p) => p.category === "bucket_list")
  const completedCount = bucketList.filter((p) => p.status === "completed").length

  return (
    <div style={{ padding: "0 2rem 3rem" }}>
      <p className="section-eyebrow">TOGETHER</p>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "1.5rem" }}>
        Things We'll Do Together
      </h2>

      {/* Progress bar */}
      <div className="glass-card" style={{ padding: "1.25rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
          <span style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>Progress</span>
          <span style={{ fontSize: "0.8rem", color: "var(--color-rose)", fontWeight: 600 }}>
            {completedCount} / {bucketList.length} done
          </span>
        </div>
        <div style={{ background: "var(--color-blush-light)", borderRadius: "1rem", height: "8px" }}>
          <div style={{
            width: `${bucketList.length ? (completedCount / bucketList.length) * 100 : 0}%`,
            background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
            height: "100%",
            borderRadius: "1rem",
            transition: "width 0.5s ease",
          }} />
        </div>
      </div>

      {/* Bucket list items */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {bucketList.length === 0 ? (
          <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>✨</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)" }}>
              No bucket list items yet
            </p>
            <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginTop: "0.25rem" }}>
              What do you want to do together?
            </p>
          </div>
        ) : bucketList.map((item) => (
          <motion.div
            key={item.id}
            className="glass-card"
            style={{
              padding: "1rem 1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              opacity: item.status === "completed" ? 0.7 : 1,
            }}
          >
            <button
              onClick={() => onToggleComplete(item)}
              style={{
                width: "24px", height: "24px",
                borderRadius: "50%",
                border: item.status === "completed" ? "none" : "2px solid var(--color-blush-mid)",
                background: item.status === "completed" ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "var(--btn-text)", fontSize: "0.75rem", flexShrink: 0,
              }}
            >
              {item.status === "completed" ? "✓" : ""}
            </button>
            <div style={{ flex: 1 }}>
              <p style={{
                fontFamily: "var(--font-display)",
                fontSize: "0.95rem",
                color: "var(--heading-color)",
                textDecoration: item.status === "completed" ? "line-through" : "none",
              }}>
                {item.title}
              </p>
              {item.description && (
                <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.2rem" }}>
                  {item.description}
                </p>
              )}
            </div>
            {item.estimated_cost && (
              <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                PKR {Number(item.estimated_cost).toLocaleString()}
              </span>
            )}
            <button onClick={() => onDelete(item)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", fontSize: "0.8rem" }}>
              🗑
            </button>
          </motion.div>
        ))}
      </div>

      <button
        onClick={() => { setForm({ category: "bucket_list", status: "idea" }); setActiveModal("plan") }}
        className="btn-primary"
        style={{ marginTop: "1.5rem" }}
      >
        + Add to Bucket List
      </button>
    </div>
  )
}

function LetterCard({ letter, currentUserId, onDelete }) {
  const isCreator = letter.created_by === currentUserId
  const unlockDate = letter.unlock_at ? new Date(letter.unlock_at) : null
  const isUnlocked = unlockDate ? new Date() >= unlockDate : false
  const canRead = isCreator || isUnlocked
  const msLeft = unlockDate ? unlockDate - new Date() : 0
  const daysLeft = Math.max(0, Math.floor(msLeft / (1000 * 60 * 60 * 24)))
  const hoursLeft = Math.max(0, Math.floor((msLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)))
  const minutesLeft = Math.max(0, Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60)))

  const countdown = letter.unlock_at
    ? (daysLeft > 0
        ? `Opens in ${daysLeft} day${daysLeft !== 1 ? "s" : ""} ${hoursLeft}h`
        : `Opens in ${hoursLeft}h ${minutesLeft}m`)
    : "Awaits its moment…"

  // Locked — sealed envelope style
  if (!canRead) {
    return (
      <motion.div
        variants={fadeUp}
        style={{
          position: "relative",
          padding: "1.2rem 1.4rem 1.1rem",
          borderRadius: "6px",
          background: "linear-gradient(160deg, #f6efdf 0%, #efe3c8 60%, #e9d9b4 100%)",
          border: "1px solid rgba(139,90,43,0.22)",
          boxShadow: "0 12px 30px rgba(139,90,43,0.16), inset 0 2px 0 rgba(255,255,255,0.35)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          minHeight: "150px",
        }}
      >
        {/* Envelope flap */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: "72px",
          background: "linear-gradient(180deg, rgba(139,90,43,0.10), rgba(139,90,43,0.02))",
          clipPath: "polygon(50% 55%, 0 0, 100% 0)",
        }} />

        {/* Envelope pocket line */}
        <div style={{
          position: "absolute", bottom: "3.6rem", left: 0, right: 0, height: "1px",
          background: "linear-gradient(90deg, transparent, rgba(139,90,43,0.25), transparent)",
        }} />

        {/* Wax seal with locked letters */}
        <div style={{
          position: "absolute", top: "1.1rem", right: "1.3rem",
          width: "54px", height: "54px", borderRadius: "50%",
          background: "radial-gradient(circle at 40% 40%, var(--color-rose-deep), #8b1a3a)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.1rem",
          boxShadow: "0 4px 12px rgba(139,26,58,0.4)",
          zIndex: 2,
        }}>
          🔒💌
        </div>

        <div style={{ position: "relative", zIndex: 1, paddingRight: "3.6rem" }}>
          <h3 style={{
            margin: 0, fontFamily: "'Playfair Display', serif", fontStyle: "italic",
            fontSize: "1rem", color: "#4a3520", lineHeight: 1.35,
          }}>
            {letter.title}
          </h3>
          <p style={{
            margin: "0.35rem 0 0", fontFamily: "'Playfair Display', serif", fontStyle: "italic",
            fontSize: "0.72rem", color: "rgba(100,70,40,0.55)",
          }}>
            Sealed with love — these words are waiting for the right day…
          </p>
        </div>

        <div style={{ position: "relative", zIndex: 1, marginTop: "auto" }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "0.3rem",
            fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "0.78rem",
            color: "#7a5a30", fontWeight: 600,
            background: "rgba(139,90,43,0.08)", padding: "0.28rem 0.65rem", borderRadius: "999px",
          }}>
            ⏳ {countdown}
          </span>
        </div>
      </motion.div>
    )
  }

  // Unlocked — parchment letter style
  return (
    <motion.div
      variants={fadeUp}
      style={{
        position: "relative",
        padding: "1.3rem 1.5rem 1rem",
        borderRadius: "2px",
        background: "linear-gradient(135deg, #f5f0e8 0%, #ede8d5 30%, #f0ead8 60%, #e8e0c8 100%)",
        border: "1px solid rgba(139,90,43,0.2)",
        boxShadow: "0 12px 30px rgba(139,90,43,0.15), inset 0 0 100px rgba(139,90,43,0.05)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      {/* Torn edge effect top */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: "6px",
        background: "linear-gradient(90deg, #ede8d5 0%, #f5f0e8 20%, #e8e0c8 40%, #f0ead8 60%, #ede8d5 80%, #e8e0c8 100%)",
      }} />

      {/* Red margin line */}
      <div style={{
        position: "absolute", top: 0, bottom: 0, left: "1.5rem", width: "1px",
        background: "rgba(180,60,60,0.2)",
      }} />

      {/* Horizontal ruled lines */}
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} style={{
          position: "absolute", left: 0, right: 0,
          top: `${2.4 + i * 1.5}rem`,
          height: "1px",
          background: "rgba(139,90,43,0.09)",
        }} />
      ))}

      <div style={{ position: "relative", zIndex: 1, paddingLeft: "1.5rem" }}>
        <h3 style={{
          margin: 0, fontFamily: "'Playfair Display', serif", fontStyle: "italic",
          fontSize: "1.05rem", color: "#4a3520", lineHeight: 1.3,
        }}>
          {letter.title}
        </h3>

        {letter.content ? (
          <p style={{
            margin: "0.25rem 0 0", fontFamily: "'Playfair Display', serif", fontStyle: "italic",
            fontSize: "0.82rem", color: "#3a2810", lineHeight: 1.7,
            display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {letter.content}
          </p>
        ) : (
          <p style={{
            margin: "0.2rem 0 0", fontFamily: "'Playfair Display', serif", fontStyle: "italic",
            fontSize: "0.78rem", color: "rgba(100,70,40,0.5)",
          }}>
            An open letter, its words already shared.
          </p>
        )}
        <p style={{
          margin: "0.7rem 0 0", textAlign: "right",
          fontFamily: "'Playfair Display', serif", fontSize: "1.1rem",
          color: "#4a3520", fontWeight: 600,
        }}>
          With love ♡
        </p>
      </div>

      <div style={{
        position: "relative", zIndex: 1, marginTop: "0.4rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: "0.5rem", borderTop: "1px solid rgba(139,90,43,0.18)", paddingTop: "0.55rem",
      }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "0.72rem", color: "rgba(100,70,40,0.6)" }}>
          {letter.unlock_at ? `📅 ${formatDate(letter.unlock_at)}` : "📜 An open letter"}
        </span>
        {isCreator && (
          <button
            type="button"
            onClick={() => onDelete(letter)}
            className="btn-ghost"
            style={{
              padding: "0.24rem 0.6rem", fontSize: "0.68rem", color: "var(--color-rose-deep)",
              borderColor: "rgba(192,69,112,0.35)", background: "rgba(255,255,255,0.4)",
            }}
          >
            🗑 Delete
          </button>
        )}
      </div>
    </motion.div>
  )
}

export default function FuturePlans() {
  const [plans, setPlans] = useState([])
  const [savings, setSavings] = useState([])
  const [pins, setPins] = useState([])
  const [fiveYearEntries, setFiveYearEntries] = useState([])
  const [editingFiveYear, setEditingFiveYear] = useState(null)
  const [promises, setPromises] = useState([])
  const [letters, setLetters] = useState([])
  // Fetched per spec but has no tab yet — kept in state for future use.
  // eslint-disable-next-line no-unused-vars
  const [milestones, setMilestones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [activeTab, setActiveTab] = useState("plans")
  const [activeMap, setActiveMap] = useState("world")
  const [activePinPopup, setActivePinPopup] = useState(null)
  const [activeModal, setActiveModal] = useState(null)
  const [editingPlan, setEditingPlan] = useState(null)
  const [form, setForm] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [transitioning, setTransitioning] = useState(false)
  const [searchingLocation, setSearchingLocation] = useState(false)
  const [locationSearch, setLocationSearch] = useState("")
  const [locationError, setLocationError] = useState("")

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  async function loadPlans() {
    const r = await fetch(`${API}/future-plans`, { headers: headers() })
    setPlans((await r.json()).data || [])
  }
  async function loadSavings() {
    const r = await fetch(`${API}/future-plans/savings/all`, { headers: headers() })
    setSavings((await r.json()).data || [])
  }
  async function loadPins() {
    const r = await fetch(`${API}/future-plans/map/pins`, { headers: headers() })
    setPins((await r.json()).data || [])
  }
  async function loadFiveYear() {
    const r = await fetch(`${API}/future-plans/five-year`, { headers: headers() })
    setFiveYearEntries((await r.json()).data || [])
  }
  async function loadPromises() {
    const r = await fetch(`${API}/future-plans/promises`, { headers: headers() })
    setPromises((await r.json()).data || [])
  }
  async function loadLetters() {
    const r = await fetch(`${API}/future-plans/letters`, { headers: headers() })
    setLetters((await r.json()).data || [])
  }
  // eslint-disable-next-line no-unused-vars
  async function loadMilestones() {
    const r = await fetch(`${API}/future-plans/milestones`, { headers: headers() })
    setMilestones((await r.json()).data || [])
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setLoading(true)
        setError(false)
        // First fetch current user
        const userRes = await fetch(`${API}/auth/me`, { headers: headers() })
        const userData = await userRes.json()
        if (cancelled) return
        setCurrentUserId(userData.data?.id || null)
        // Then fetch all data
        const [p, s, pi, f, pr, l, m] = await Promise.all([
          fetch(`${API}/future-plans`, { headers: headers() }),
          fetch(`${API}/future-plans/savings/all`, { headers: headers() }),
          fetch(`${API}/future-plans/map/pins`, { headers: headers() }),
          fetch(`${API}/future-plans/five-year`, { headers: headers() }),
          fetch(`${API}/future-plans/promises`, { headers: headers() }),
          fetch(`${API}/future-plans/letters`, { headers: headers() }),
          fetch(`${API}/future-plans/milestones`, { headers: headers() }),
        ])
        if (cancelled) return
        setPlans((await p.json()).data || [])
        setSavings((await s.json()).data || [])
        setPins((await pi.json()).data || [])
        setFiveYearEntries((await f.json()).data || [])
        setPromises((await pr.json()).data || [])
        setLetters((await l.json()).data || [])
        setMilestones((await m.json()).data || [])
      } catch (err) {
        console.error("Future plans load error:", err)
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  // ─── Modal openers ──────────────────────────────────────
  function openAddPlan() {
    setEditingPlan(null)
    setForm({
      title: "", description: "", category: "custom", status: "idea",
      estimated_cost: "", currency: "PKR", priority: 3, planned_date: "",
      best_travel_time: "", location: "", why_we_want_this: "",
    })
    setActiveModal("plan")
  }

  function startEditPlan(plan) {
    setEditingPlan(plan)
    setForm({
      id: plan.id,
      title: plan.title || "",
      description: plan.description || "",
      category: plan.category || "custom",
      status: plan.status || "idea",
      estimated_cost: plan.estimated_cost ?? "",
      currency: plan.currency || "PKR",
      priority: plan.priority ?? 3,
      planned_date: plan.planned_date ? String(plan.planned_date).slice(0, 10) : "",
      best_travel_time: plan.best_travel_time || "",
      location: plan.location || "",
      why_we_want_this: plan.why_we_want_this || "",
    })
    setActiveModal("plan")
  }

  function openAddSavings() {
    setForm({ title: "", target_amount: "", saved_amount: "0", currency: "PKR", deadline: "", future_plan_id: "" })
    setActiveModal("savings")
  }

  function openAddPromise() {
    setForm({ condition: "", promise: "", recipient: PARTNER_ID })
    setActiveModal("promise")
  }

  function openAddLetter() {
    setForm({ title: "", content: "", unlock_at: "" })
    setActiveModal("letter")
  }

  function closeModal() {
    setActiveModal(null)
    setEditingPlan(null)
    setForm({})
  }

  async function handleLocationSearch() {
    if (!locationSearch.trim()) return
    setSearchingLocation(true)
    setLocationError("")
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationSearch)}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      )
      const data = await res.json()
      if (!data || data.length === 0) throw new Error("Not found")
      const lat = parseFloat(data[0].lat)
      const lon = parseFloat(data[0].lon)
      setForm({ place_name: locationSearch, map_type: activeMap, x_percent: lat, y_percent: lon, pin_type: "dream_trip", note: "", lat, lon })
      setActiveModal("pin")
    } catch {
      setLocationError("Location not found. Try again.")
    } finally {
      setSearchingLocation(false)
    }
  }

  async function handlePakistanTransition(clickedPin) {
    setTransitioning(true)
    // Small delay for animation
    await new Promise((resolve) => setTimeout(resolve, 400))
    setActiveMap("pakistan")
    setTransitioning(false)
    // Auto show popup for the clicked pin
    setActivePinPopup(clickedPin.id)
  }

  // ─── Mutations ──────────────────────────────────────────
  async function submitForm(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (activeModal === "plan") {
        const payload = {
          title: form.title.trim(),
          description: form.description || null,
          status: form.status,
          estimated_cost: form.estimated_cost === "" ? null : Number(form.estimated_cost),
          currency: form.currency || "PKR",
          priority: Number(form.priority) || 0,
          planned_date: form.planned_date || null,
          best_travel_time: form.best_travel_time || null,
          location: form.location || null,
          why_we_want_this: form.why_we_want_this || null,
        }
        if (form.id) {
          await fetch(`${API}/future-plans/${form.id}`, { method: "PATCH", headers: headers(), body: JSON.stringify(payload) })
        } else {
          await fetch(`${API}/future-plans`, { method: "POST", headers: headers(), body: JSON.stringify({ ...payload, category: form.category }) })
        }
        await loadPlans()
      } else if (activeModal === "savings") {
        await fetch(`${API}/future-plans/savings/create`, {
          method: "POST", headers: headers(),
          body: JSON.stringify({
            title: form.title.trim(),
            target_amount: Number(form.target_amount),
            saved_amount: form.saved_amount === "" ? 0 : Number(form.saved_amount),
            currency: form.currency || "PKR",
            deadline: form.deadline || null,
            future_plan_id: form.future_plan_id || null,
          }),
        })
        await loadSavings()
      } else if (activeModal === "pin") {
        const pinData = {
          place_name: form.place_name,
          map_type: form.map_type || activeMap,
          x_percent: form.lat,
          y_percent: form.lon,
          pin_type: form.pin_type || "dream_trip",
          note: JSON.stringify({ userNote: form.note || "", lat: form.lat, lon: form.lon }),
          future_plan_id: form.future_plan_id || null,
        }
        await fetch(`${API}/future-plans/map/pins`, {
          method: "POST", headers: headers(),
          body: JSON.stringify(pinData),
        })
        await loadPins()
      } else if (activeModal === "promise") {
        await fetch(`${API}/future-plans/promises`, {
          method: "POST", headers: headers(),
          body: JSON.stringify({ condition: form.condition.trim(), promise: form.promise.trim(), recipient_id: form.recipient }),
        })
        await loadPromises()
      }
      closeModal()
    } catch (err) {
      console.error("Save failed:", err)
      window.alert("Couldn't save. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSubmitLetter() {
    setSubmitting(true)
    try {
      await fetch(`${API}/future-plans/letters`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          title: form.title.trim(),
          content: form.content.trim(),
          unlock_at: new Date(form.unlock_at).toISOString(),
        }),
      })
      await loadLetters()
      closeModal()
    } catch (err) {
      console.error("Save failed:", err)
      window.alert("Couldn't save. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function deletePlan(plan) {
    if (!window.confirm(`Delete "${plan.title}"?`)) return
    await fetch(`${API}/future-plans/${plan.id}`, { method: "DELETE", headers: headers() })
    await loadPlans()
  }

  async function handleBucketComplete(item) {
    const newStatus = item.status === "completed" ? "planned" : "completed"
    await fetch(`${API}/future-plans/${item.id}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({ status: newStatus }),
    })
    setPlans((prev) => prev.map((p) => p.id === item.id ? { ...p, status: newStatus } : p))
  }

  async function deletePin(pin) {
    if (!window.confirm(`Remove "${pin.place_name}" from the map?`)) return
    await fetch(`${API}/future-plans/map/pins/${pin.id}`, { method: "DELETE", headers: headers() })
    setActivePinPopup(null)
    await loadPins()
  }

  async function markPinComplete(pin) {
    const res = await fetch(`${API}/future-plans/map/pins/${pin.id}`, {
      method: "PATCH", headers: headers(),
      body: JSON.stringify({ pin_type: "completed" }),
    })
    if (!res.ok) {
      window.alert("Couldn't update pin. Try again.")
      return
    }
    // Instant green dot — no refetch needed.
    setPins((prev) => prev.map((p) => (p.id === pin.id ? { ...p, pin_type: "completed" } : p)))
    setActivePinPopup(null)
  }

  async function deleteLetter(letter) {
    if (!window.confirm("Delete this letter?")) return
    await fetch(`${API}/future-plans/letters/${letter.id}`, { method: "DELETE", headers: headers() })
    await loadLetters()
  }

  async function fulfillPromise(promise) {
    await fetch(`${API}/future-plans/promises/${promise.id}/fulfill`, { method: "POST", headers: headers() })
    await loadPromises()
  }

  async function updateSavingsAmount(goal, totalSaved) {
    const res = await fetch(`${API}/future-plans/savings/${goal.id}`, {
      method: "PATCH", headers: headers(),
      body: JSON.stringify({ saved_amount: totalSaved }),
    })
    if (!res.ok) {
      window.alert("Couldn't update savings. Try again.")
      return false
    }
    // Update local state immediately — no refetch needed.
    setSavings((prev) => prev.map((g) => (g.id === goal.id ? { ...g, saved_amount: totalSaved } : g)))
    return true
  }

  async function createFiveYearEntry(yearNumber, data) {
    await fetch(`${API}/future-plans/five-year`, {
      method: "POST", headers: headers(),
      body: JSON.stringify({ year_number: yearNumber, title: data.title.trim(), description: data.description || null }),
    })
    await loadFiveYear()
  }

  async function handleFiveYearUpdate(entryId) {
    await fetch(`${API}/future-plans/five-year/${entryId}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({
        title: editingFiveYear.title,
        description: editingFiveYear.description
      })
    })
    setFiveYearEntries(prev => prev.map(e =>
      e.id === entryId ? { ...e, ...editingFiveYear } : e
    ))
    setEditingFiveYear(null)
  }

  async function handleFiveYearDelete(entryId) {
    if (!window.confirm("Remove this from your 5-year plan?")) return
    // No delete endpoint exists — remove from local state only
    setFiveYearEntries(prev => prev.filter(e => e.id !== entryId))
  }

  async function handleFiveYearComplete(entryId) {
    await fetch(`${API}/future-plans/five-year/${entryId}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({ status: "completed" })
    })
    setFiveYearEntries(prev => prev.map(e =>
      e.id === entryId ? { ...e, status: "completed" } : e
    ))
  }

  const modalTitle = {
    plan: editingPlan ? "Edit Plan" : "New Plan",
    savings: "New Savings Goal",
    pin: "Add Pin",
    promise: "New Promise",
    letter: "Write a Letter",
  }[activeModal] || ""

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ minHeight: "100vh" }}>
      <FuturePlansHeader />
      <TabBar activeTab={activeTab} onChange={setActiveTab} />

      <main style={{ padding: "1.5rem 2.5rem 3rem" }}>
        {loading ? (
          <p style={{
            textAlign: "center", padding: "3.5rem 0",
            fontFamily: "var(--font-display)", fontSize: "1.05rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))",
          }}>
            Loading your future… ✨
          </p>
        ) : error ? (
          <EmptyHint text="Couldn't load your future plans. Is the backend running? 🛠" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === "plans" && (
                <PlansTab
                  plans={plans}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                  onAdd={openAddPlan}
                  onEdit={startEditPlan}
                  onDelete={deletePlan}
                />
              )}
              {activeTab === "savings" && (
                <SavingsTab savings={savings} plans={plans} onAdd={openAddSavings} onUpdateAmount={updateSavingsAmount} />
              )}
              {activeTab === "map" && (
                <MapTab
                  pins={pins}
                  activeMap={activeMap}
                  setActiveMap={setActiveMap}
                  activePinPopup={activePinPopup}
                  setActivePinPopup={setActivePinPopup}
                  transitioning={transitioning}
                  locationSearch={locationSearch}
                  setLocationSearch={setLocationSearch}
                  setLocationError={setLocationError}
                  locationError={locationError}
                  searchingLocation={searchingLocation}
                  onSearch={handleLocationSearch}
                  onPakistanTransition={handlePakistanTransition}
                  onMarkComplete={markPinComplete}
                  onDeletePin={deletePin}
                  setForm={setForm}
                  setActiveModal={setActiveModal}
                />
              )}
              {activeTab === "fiveYear" && (
                <FiveYearTab
                  entries={fiveYearEntries}
                  onCreate={createFiveYearEntry}
                  editingFiveYear={editingFiveYear}
                  setEditingFiveYear={setEditingFiveYear}
                  onUpdate={handleFiveYearUpdate}
                  onDelete={handleFiveYearDelete}
                  onComplete={handleFiveYearComplete}
                />
              )}
              {activeTab === "promises" && (
                <PromisesTab promises={promises} currentUserId={currentUserId} onAdd={openAddPromise} onFulfill={fulfillPromise} />
              )}
              {activeTab === "letters" && (
                <LettersTab letters={letters} currentUserId={currentUserId} onAdd={openAddLetter} onDelete={deleteLetter} />
              )}
              {activeTab === "bucket_list" && (
                <BucketListTab plans={plans} onToggleComplete={handleBucketComplete} onDelete={deletePlan} setForm={setForm} setActiveModal={setActiveModal} />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {activeModal === "letter" ? (
        createPortal(
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setActiveModal(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(84,43,59,0.4)",
              backdropFilter: "blur(4px)",
              zIndex: 1000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
            }}
          >
            <motion.div
              onClick={e => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "600px",
                maxHeight: "90vh",
                overflowY: "auto",
                // Parchment paper effect
                background: "linear-gradient(135deg, #f5f0e8 0%, #ede8d5 30%, #f0ead8 60%, #e8e0c8 100%)",
                borderRadius: "2px",
                padding: "3rem 3.5rem",
                position: "relative",
                boxShadow: "0 20px 60px rgba(0,0,0,0.3), inset 0 0 100px rgba(139,90,43,0.05)",
                // Paper texture via border
                border: "1px solid rgba(139,90,43,0.2)",
              }}
            >
              {/* Torn edge effect top */}
              <div style={{
                position: "absolute",
                top: 0, left: 0, right: 0,
                height: "8px",
                background: "linear-gradient(90deg, #ede8d5 0%, #f5f0e8 20%, #e8e0c8 40%, #f0ead8 60%, #ede8d5 80%, #e8e0c8 100%)",
                borderRadius: "2px 2px 0 0",
              }} />

              {/* Red margin line */}
              <div style={{
                position: "absolute",
                top: 0, bottom: 0,
                left: "3.5rem",
                width: "1px",
                background: "rgba(180,60,60,0.25)",
              }} />

              {/* Horizontal lines */}
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} style={{
                  position: "absolute",
                  left: 0, right: 0,
                  top: `${5 + i * 2.2}rem`,
                  height: "1px",
                  background: "rgba(139,90,43,0.12)",
                }} />
              ))}

              {/* Wax seal decoration top right */}
              <div style={{
                position: "absolute",
                top: "1rem",
                right: "1.5rem",
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "radial-gradient(circle at 40% 40%, var(--color-rose-deep), #8b1a3a)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.25rem",
                boxShadow: "0 4px 12px rgba(139,26,58,0.4)",
              }}>
                💌
              </div>

              {/* Date top right */}
              <div style={{
                textAlign: "right",
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: "0.875rem",
                color: "rgba(100,70,40,0.7)",
                marginBottom: "1.5rem",
                position: "relative",
                zIndex: 1,
              }}>
                {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </div>

              {/* Title field — "Dear..." style */}
              <div style={{ position: "relative", zIndex: 1, marginBottom: "1rem" }}>
                <input
                  value={form.title || ""}
                  onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Dear Manahil,"
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    borderBottom: "1px solid rgba(139,90,43,0.3)",
                    fontFamily: "'Playfair Display', serif",
                    fontStyle: "italic",
                    fontSize: "1.2rem",
                    color: "#4a3520",
                    outline: "none",
                    padding: "0.25rem 0",
                    caretColor: "#8b3a3a",
                  }}
                />
              </div>
          {/* Content — handwriting style textarea */}
              <textarea
                value={form.content || ""}
                onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Write your heart out..."
                rows={12}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontFamily: "'Playfair Display', serif",
                  fontStyle: "italic",
                  fontSize: "1rem",
                  lineHeight: "2.2rem",
                  color: "#3a2810",
                  resize: "none",
                  position: "relative",
                  zIndex: 1,
                  letterSpacing: "0.02em",
                  caretColor: "#8b3a3a",
                }}
              />

              {/* Signature line */}
              <div style={{ marginTop: "1.5rem", position: "relative", zIndex: 1, textAlign: "right" }}>
                <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "1rem", color: "rgba(100,70,40,0.7)", marginBottom: "0.25rem" }}>
                  With all my love,
                </p>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", color: "#4a3520", fontWeight: 600 }}>
                  Abrar ♡
                </p>
              </div>

              {/* Unlock date field */}
              <div style={{ marginTop: "2rem", paddingTop: "1rem", borderTop: "1px solid rgba(139,90,43,0.2)", position: "relative", zIndex: 1 }}>
                <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: "0.8rem", color: "rgba(100,70,40,0.6)", marginBottom: "0.5rem" }}>
                  🔒 Seal this letter until...
                </p>
                <input
                  type="datetime-local"
                  value={form.unlock_at || ""}
                  onChange={e => setForm(prev => ({ ...prev, unlock_at: e.target.value }))}
                  style={{
                    background: "rgba(139,90,43,0.08)",
                    border: "1px solid rgba(139,90,43,0.25)",
                    borderRadius: "0.5rem",
                    padding: "0.5rem 0.75rem",
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "0.875rem",
                    color: "#4a3520",
                    outline: "none",
                    width: "100%",
                  }}
                />
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", justifyContent: "flex-end", position: "relative", zIndex: 1 }}>
                <button onClick={() => setActiveModal(null)} style={{
                  background: "transparent", border: "1px solid rgba(139,90,43,0.3)",
                  color: "rgba(100,70,40,0.7)", padding: "0.5rem 1.25rem", borderRadius: "0.5rem",
                  fontFamily: "'Playfair Display', serif", fontStyle: "italic", cursor: "pointer", fontSize: "0.875rem",
                }}>
                  Discard
                </button>
                <button onClick={handleSubmitLetter} disabled={submitting} style={{
                  background: "linear-gradient(135deg, #8b1a3a, var(--color-rose-deep))", color: "white", border: "none",
                  padding: "0.5rem 1.5rem", borderRadius: "0.5rem",
                  fontFamily: "'Playfair Display', serif", fontStyle: "italic", cursor: "pointer", fontSize: "0.875rem",
                  boxShadow: "0 4px 12px rgba(139,26,58,0.3)",
                }}>
                  {submitting ? "Sealing..." : "Seal & Send 💌"}
                </button>
              </div>
            </motion.div>
          </motion.div>,
          document.body,
        )
      ) : activeModal && (
        <ModalShell title={modalTitle} onClose={closeModal}>
          <form onSubmit={submitForm}>
            {activeModal === "plan" && (
              <>
                <Field label="Title *">
                  <input style={inputStyle} value={form.title || ""} onChange={(e) => set("title", e.target.value)} placeholder="Where do we go? What do we do?" />
                </Field>
                <Field label="Description">
                  <textarea rows={2} style={{ ...inputStyle, resize: "vertical" }} value={form.description || ""} onChange={(e) => set("description", e.target.value)} />
                </Field>
                <Field label="Category">
                  <PillGroup
                    options={Object.entries(CATEGORY_META).map(([value, m]) => ({ value, label: `${m.emoji} ${m.label}` }))}
                    value={form.category || "custom"}
                    onChange={(v) => set("category", v)}
                    disabled={!!editingPlan}
                  />
                </Field>
                <Field label="Status">
                  <PillGroup
                    options={STATUS_OPTIONS.filter((o) => o.value !== "all")}
                    value={form.status || "idea"}
                    onChange={(v) => set("status", v)}
                  />
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <Field label="Estimated cost">
                    <input type="number" min="0" style={inputStyle} value={form.estimated_cost ?? ""} onChange={(e) => set("estimated_cost", e.target.value)} placeholder="e.g. 250000" />
                  </Field>
                  <Field label="Currency">
                    <input style={inputStyle} value={form.currency || "PKR"} onChange={(e) => set("currency", e.target.value)} />
                  </Field>
                </div>
                <Field label="Priority">
                  <div style={{ display: "flex", gap: "0.25rem", fontSize: "1.1rem" }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => set("priority", n)}
                        style={{ border: "none", background: "none", cursor: "pointer", fontSize: "1.1rem", opacity: n <= (form.priority || 0) ? 1 : 0.25, padding: "0 0.1rem" }}
                      >
                        ⭐
                      </button>
                    ))}
                  </div>
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <Field label="Planned date">
                    <input type="date" style={inputStyle} value={form.planned_date || ""} onChange={(e) => set("planned_date", e.target.value)} />
                  </Field>
                  <Field label="Best travel time">
                    <input style={inputStyle} value={form.best_travel_time || ""} onChange={(e) => set("best_travel_time", e.target.value)} placeholder="e.g. Oct – Mar" />
                  </Field>
                </div>
                <Field label="Location">
                  <input style={inputStyle} value={form.location || ""} onChange={(e) => set("location", e.target.value)} />
                </Field>
                <Field label="Why we want this">
                  <textarea rows={3} style={{ ...inputStyle, resize: "vertical" }} value={form.why_we_want_this || ""} onChange={(e) => set("why_we_want_this", e.target.value)} />
                </Field>
              </>
            )}

            {activeModal === "savings" && (
              <>
                <Field label="Title *">
                  <input style={inputStyle} value={form.title || ""} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Hunza trip fund" />
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <Field label="Target amount *">
                    <input type="number" min="0" style={inputStyle} value={form.target_amount ?? ""} onChange={(e) => set("target_amount", e.target.value)} />
                  </Field>
                  <Field label="Already saved">
                    <input type="number" min="0" style={inputStyle} value={form.saved_amount ?? "0"} onChange={(e) => set("saved_amount", e.target.value)} />
                  </Field>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <Field label="Currency">
                    <input style={inputStyle} value={form.currency || "PKR"} onChange={(e) => set("currency", e.target.value)} />
                  </Field>
                  <Field label="Deadline">
                    <input type="date" style={inputStyle} value={form.deadline || ""} onChange={(e) => set("deadline", e.target.value)} />
                  </Field>
                </div>
                <Field label="Linked plan (optional)">
                  <select style={inputStyle} value={form.future_plan_id || ""} onChange={(e) => set("future_plan_id", e.target.value)}>
                    <option value="">— None —</option>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            {activeModal === "pin" && (
              <>
                <div style={{
                  padding: "0.6rem 0.8rem", borderRadius: "0.7rem", marginBottom: "0.85rem",
                  background: "rgb(var(--rose-soft-rgb) / 0.1)", border: "1px solid rgb(var(--rose-rgb) / 0.25)",
                }}>
                  <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "var(--color-wine-deep)" }}>
                    📍 Will be pinned on the {form.is_pakistan ? "Pakistan" : "World"} map
                  </p>
                  {form.is_pakistan && (
                    <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>
                      🌍 Also visible on the World map ✓
                    </p>
                  )}
                </div>
                <Field label="Place name *">
                  <input style={inputStyle} value={form.place_name || ""} onChange={(e) => set("place_name", e.target.value)} />
                </Field>
                <Field label="Pin type">
                  <PillGroup
                    options={[
                      { value: "dream_trip", label: "✈️ Dream Trip" },
                      { value: "after_marriage", label: "💍 After Marriage" },
                      { value: "bucket_list", label: "🌟 Bucket List" },
                    ]}
                    value={form.pin_type || "dream_trip"}
                    onChange={(v) => set("pin_type", v)}
                  />
                </Field>
                <Field label="Note (optional)">
                  <textarea rows={2} style={{ ...inputStyle, resize: "vertical" }} value={form.note || ""} onChange={(e) => set("note", e.target.value)} placeholder="Why this place?" />
                </Field>
                <Field label="Link to plan (optional)">
                  <select style={inputStyle} value={form.future_plan_id || ""} onChange={(e) => set("future_plan_id", e.target.value)}>
                    <option value="">— None —</option>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            {activeModal === "promise" && (
              <>
                <Field label='Condition * ("If…")'>
                  <input style={inputStyle} value={form.condition || ""} onChange={(e) => set("condition", e.target.value)} placeholder="e.g. we ever move to the mountains…" />
                </Field>
                <Field label='Promise * ("I will…")'>
                  <input style={inputStyle} value={form.promise || ""} onChange={(e) => set("promise", e.target.value)} placeholder="e.g. I will build us a wooden cabin" />
                </Field>
                <Field label="For">
                  <PillGroup
                    options={[
                      { value: PARTNER_ID, label: "To Manahil" },
                      { value: CURRENT_USER_ID, label: "To Me" },
                    ]}
                    value={form.recipient || PARTNER_ID}
                    onChange={(v) => set("recipient", v)}
                  />
                </Field>
              </>
            )}

            <button type="submit" className="btn-primary" disabled={submitting} style={{ width: "100%", justifyContent: "center", marginTop: "0.25rem" }}>
              {submitting ? "Saving..." : "Save"}
            </button>
          </form>
        </ModalShell>
      )}
    </motion.div>
  )
}