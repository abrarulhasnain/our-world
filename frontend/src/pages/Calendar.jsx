import { useState, useEffect, useCallback, useMemo } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Clock, MapPin, CalendarDays } from "lucide-react"
import { getCurrentUserName } from "../utils/currentUser"

// ─── API ────────────────────────────────────────────────
const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

// ─── Meta ───────────────────────────────────────────────
const EVENT_CATEGORIES = [
  { value: "anniversary", label: "Anniversary" },
  { value: "birthday", label: "Birthday" },
  { value: "trip", label: "Trip" },
  { value: "university", label: "University" },
  { value: "personal", label: "Personal" },
  { value: "treat", label: "Treat" },
  { value: "gift", label: "Gift" },
  { value: "custom", label: "Custom" },
]

const IMPORTANT_CATEGORIES = [
  { value: "anniversary", label: "Anniversary", emoji: "💍" },
  { value: "birthday", label: "Birthday", emoji: "🎂" },
  { value: "first_date", label: "First Date", emoji: "🌹" },
  { value: "first_meeting", label: "First Meeting", emoji: "🤝" },
  { value: "first_message", label: "First Message", emoji: "💬" },
  { value: "first_call", label: "First Call", emoji: "📞" },
  { value: "first_gift", label: "First Gift", emoji: "🎁" },
  { value: "first_trip", label: "First Trip", emoji: "✈️" },
  { value: "custom", label: "Custom", emoji: "⭐" },
]

const IMPORTANT_EMOJI = Object.fromEntries(IMPORTANT_CATEGORIES.map((c) => [c.value, c.emoji]))

const COUNTDOWN_CATEGORIES = [
  { value: "anniversary", label: "Anniversary" },
  { value: "birthday", label: "Birthday" },
  { value: "trip", label: "Trip" },
  { value: "graduation", label: "Graduation" },
  { value: "custom", label: "Custom" },
]

const COUNTDOWN_LABEL = Object.fromEntries(COUNTDOWN_CATEGORIES.map((c) => [c.value, c.label]))

const EVENT_COLOR_PRESETS = ["#E889A7", "#D66588", "#C09A5C", "#9B91D2", "#7CB9D4", "#E89282"]
const COUNTDOWN_EMOJI_GRID = ["🎂", "🎉", "💍", "✈️", "🎓", "🌹", "💝", "🎁", "🏠", "👶", "🎊", "⭐"]

// ─── Helpers ────────────────────────────────────────────
function getCategoryColor(category) {
  return {
    anniversary: "#C09A5C",
    birthday: "#9B91D2",
    trip: "var(--color-rose-soft)",
    university: "#7CB9D4",
    personal: "var(--color-rose)",
    treat: "#E89282",
    gift: "var(--color-rose-deep)",
    custom: "#F6B5C8",
  }[category] || "#F6B5C8"
}

function buildCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = []
  for (let i = 0; i < firstDay; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)
  return days
}

function calcTimeTogether(sinceDate, now = new Date()) {
  if (!sinceDate) return null
  const diff = now - new Date(sinceDate)
  if (diff < 0) return { days: 0, months: 0, years: 0 }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const months = Math.floor(days / 30.44)
  const years = Math.floor(days / 365.25)
  return { days, months, years }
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

function formatTime(value) {
  if (!value) return ""
  try {
    return new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
  } catch {
    return ""
  }
}

function toDateTimeLocal(year, month, day, time = "09:00") {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}T${time}`
}

function humanLabel(value) {
  if (!value) return "Custom"
  return String(value).split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
}

// ─── Animation variants ─────────────────────────────────
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
}

const monthSlide = {
  enter: (dir) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir * -48 }),
}

// ─── Shared styles ──────────────────────────────────────
const labelStyle = {
  fontSize: "0.7rem",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))",
  fontFamily: "var(--font-sans)",
  fontWeight: 500,
}

const inputStyle = {
  width: "100%",
  padding: "0.55rem 0.8rem",
  borderRadius: "0.7rem",
  border: "1.5px solid rgba(255,212,224,0.8)",
  background: "rgba(255,248,250,0.85)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.85rem",
  color: "var(--color-wine-deep)",
  outline: "none",
}
// ─── Small UI atoms ─────────────────────────────────────
function Field({ label, required, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginBottom: "0.85rem" }}>
      <span style={labelStyle}>
        {label}
        {required && <span style={{ color: "var(--color-rose)" }}> *</span>}
      </span>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: "2.5rem",
        height: "1.4rem",
        borderRadius: "999px",
        border: "none",
        cursor: "pointer",
        background: checked ? "var(--color-rose)" : "rgb(var(--rose-rgb) / 0.25)",
        position: "relative",
        transition: "background 0.2s ease",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: checked ? 21 : 3,
          width: "1rem",
          height: "1rem",
          borderRadius: "50%",
          background: "rgb(var(--surface-rgb))",
          transition: "left 0.2s ease",
          boxShadow: "var(--shadow-soft)",
        }}
      />
    </button>
  )
}

function PillSelector({ options, value, onChange, render }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      {options.map((opt) => {
        const val = typeof opt === "string" ? opt : opt.value
        const label = typeof opt === "string" ? opt : render ? render(opt) : opt.label
        const active = value === val
        return (
          <button
            key={val}
            type="button"
            onClick={() => onChange(val)}
            style={{
              padding: "0.35rem 0.75rem",
              borderRadius: "999px",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
              fontSize: "0.72rem",
              fontWeight: 500,
              border: "1.5px solid",
              borderColor: active ? "var(--color-rose)" : "rgba(255,212,224,0.9)",
              background: active ? "var(--color-blush-light)" : "rgba(255,248,250,0.8)",
              color: active ? "var(--color-rose-deep)" : "rgb(var(--wine-rgb) / 0.6)",
              transition: "all 0.2s ease",
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

// ─── Modal shell (portal + spring scale) ────────────────
function ModalShell({ title, onClose, children }) {
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          background: "rgba(84,43,59,0.4)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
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
            width: "100%",
            maxWidth: "560px",
            maxHeight: "88vh",
            overflowY: "auto",
            padding: "1.5rem 1.75rem",
            borderRadius: "1.25rem",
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
                width: "2rem",
                height: "2rem",
                borderRadius: "50%",
                border: "none",
                background: "rgb(var(--rose-rgb) / 0.12)",
                color: "var(--color-wine-deep)",
                fontSize: "1rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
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
// ─── Header ─────────────────────────────────────────────
function CalendarHeader({ userName = getCurrentUserName() }) {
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
        borderBottom: "1px solid rgba(255,212,224,0.4)",
      }}
    >
      <div>
        <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "0.25rem" }}>
          {greeting}
        </p>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)" }}>
          Our Calendar <span style={{ color: "var(--color-rose)" }}>♡</span>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>
            Our World <span style={{ color: "var(--color-rose)" }}>♡</span>
          </p>
          <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))", marginTop: "0.25rem" }}>
            Every moment counts
          </p>
        </div>
        <div
          style={{
            width: "2.75rem",
            height: "2.75rem",
            borderRadius: "0.9rem",
            background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--btn-text)",
            fontWeight: 600,
            fontSize: "1rem",
            boxShadow: "var(--shadow-soft)",
          }}
        >
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}
// ─── Top strip cards ────────────────────────────────────
const pillStyle = {
  padding: "0.25rem 0.7rem",
  borderRadius: "999px",
  fontSize: "0.72rem",
  fontFamily: "var(--font-sans)",
  fontWeight: 600,
  background: "rgb(var(--rose-soft-rgb) / 0.14)",
  color: "var(--color-rose-deep)",
}

function TimeTogetherCard({ timeTogether, now, onSetDate, setForm, setActiveModal }) {
  const stats = calcTimeTogether(timeTogether?.together_since, now)
  return (
    <section className="glass-card" style={{ padding: "1.5rem" }}>
      <p className="section-eyebrow">Our Journey</p>
      {stats ? (
        <>
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginTop: "0.6rem" }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "3rem", color: "var(--color-rose)", lineHeight: 1 }}>
              {stats.days}
            </span>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
              days together
            </span>
          </div>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", margin: "0.8rem 0 0.4rem" }}>
            <span style={pillStyle}>{stats.months} months</span>
            <span style={pillStyle}>{stats.years} years</span>
          </div>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
            Since {formatDate(timeTogether?.together_since)}{" "}
            <button
              onClick={() => { setForm({ together_since: timeTogether?.together_since || "" }); setActiveModal("together") }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-rose)", fontSize: "0.75rem" }}
            >
              ✏️
            </button>
          </p>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.75rem", marginTop: "1rem" }}>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", lineHeight: 1.55 }}>
            Every love story has a beginning — set yours and watch the days add up.
          </p>
          <button type="button" className="btn-ghost" onClick={onSetDate} style={{ fontSize: "0.8rem" }}>
            Set your start date
          </button>
        </div>
      )}
    </section>
  )
}

function OnThisDayCard({ onThisDay }) {
  const memories = onThisDay?.memories ?? []
  const important = onThisDay?.important_dates ?? []
  const total = memories.length + important.length

  return (
    <section className="glass-card" style={{ padding: "1.5rem" }}>
      <p className="section-eyebrow">On This Day</p>
      <h3 className="display-heading" style={{ fontSize: "1.05rem", margin: "0.25rem 0 0.75rem" }}>
        {formatDate(onThisDay?.date, { month: "long", day: "numeric" })}
      </h3>
      {total === 0 ? (
        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", lineHeight: 1.55 }}>
          Nothing yet — make today memorable! 💕
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {important.map((d) => (
            <div key={`imp-${d.id}`} style={{ background: "rgba(255,240,244,0.55)", borderRadius: "0.75rem", padding: "0.55rem 0.8rem" }}>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>
                {IMPORTANT_EMOJI[d.category] || "⭐"} {d.title}
              </p>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                {d.years_ago > 0 ? `${d.years_ago} ${d.years_ago === 1 ? "year" : "years"} ago` : "This year"}
              </p>
            </div>
          ))}
          {memories.map((m) => (
            <div key={`mem-${m.id}`} style={{ background: "rgba(255,240,244,0.55)", borderRadius: "0.75rem", padding: "0.55rem 0.8rem" }}>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>
                {m.title}
              </p>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                {m.memory_date ? new Date(m.memory_date).getFullYear() : "—"}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
export default function Calendar() {
  const [events, setEvents] = useState([])
  const [importantDates, setImportantDates] = useState([])
  const [countdowns, setCountdowns] = useState([])
  const [timeTogether, setTimeTogether] = useState(null)
  const [onThisDay, setOnThisDay] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth())
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear())
  const [selectedDay, setSelectedDay] = useState(null)
  const [direction, setDirection] = useState(1)

  const [activeModal, setActiveModal] = useState(null)
  const [form, setForm] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [editingCountdown, setEditingCountdown] = useState(null)
  const [editingDate, setEditingDate] = useState(null)

  // Live tick — recalculates the time-together counter every minute.
  const [now, setNow] = useState(() => new Date())

  const loadData = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    setError(false)
    try {
      const [eventsRes, importantRes, countdownsRes, togetherRes, todayRes] = await Promise.all([
        fetch(`${API}/calendar/events`, { headers: headers() }),
        fetch(`${API}/calendar/important-dates`, { headers: headers() }),
        fetch(`${API}/calendar/countdowns`, { headers: headers() }),
        fetch(`${API}/calendar/time-together`, { headers: headers() }),
        fetch(`${API}/calendar/on-this-day`, { headers: headers() }),
      ])
      if (!eventsRes.ok || !importantRes.ok || !countdownsRes.ok || !togetherRes.ok || !todayRes.ok) {
        throw new Error("one request failed")
      }
      const [eventsJson, importantJson, countdownsJson, togetherJson, todayJson] = await Promise.all([
        eventsRes.json(), importantRes.json(), countdownsRes.json(), togetherRes.json(), todayRes.json(),
      ])
      setEvents(eventsJson?.data ?? [])
      setImportantDates(importantJson?.data ?? [])
      setCountdowns(countdownsJson?.data ?? [])
      setTimeTogether(togetherJson?.data ?? null)
      setOnThisDay(todayJson?.data ?? null)
    } catch (err) {
      console.error(err)
      setError(true)
    } finally {
      if (!quiet) setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Deferred so the initial fetch state updates don't cascade synchronously.
    const t = setTimeout(() => loadData(), 0)
    return () => clearTimeout(t)
  }, [loadData])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  // ─── Helpers (closures over current calendar view + data) ───
  function getEventsForDay(day) {
    if (!day) return []
    return events.filter((ev) => {
      const evDate = new Date(ev.start_at)
      return (
        evDate.getFullYear() === currentYear &&
        evDate.getMonth() === currentMonth &&
        evDate.getDate() === day
      )
    })
  }

  function hasImportantDate(day) {
    if (!day) return false
    return importantDates.some(d => {
      if (!d.date) return false
      const dDate = new Date(d.date + "T00:00:00")
      if (d.is_recurring) {
        return dDate.getMonth() === currentMonth && dDate.getDate() === day
      }
      return (
        dDate.getFullYear() === currentYear &&
        dDate.getMonth() === currentMonth &&
        dDate.getDate() === day
      )
    })
  }

  function isCurrentDay(day) {
    if (!day) return false
    const t = new Date()
    return t.getFullYear() === currentYear && t.getMonth() === currentMonth && t.getDate() === day
  }

  // ─── Derived values ───────────────────────────────────
  const calendarDays = useMemo(() => buildCalendarDays(currentYear, currentMonth), [currentYear, currentMonth])
  const monthName = new Date(currentYear, currentMonth, 1).toLocaleString("en-US", { month: "long" })
  const selectedEvents = getEventsForDay(selectedDay)

  const sortedCountdowns = useMemo(
    () =>
      [...countdowns].sort((a, b) => {
        const aExpired = a.expired ? 1 : 0
        const bExpired = b.expired ? 1 : 0
        if (aExpired !== bExpired) return aExpired - bExpired
        return (a.days_remaining ?? 0) - (b.days_remaining ?? 0)
      }),
    [countdowns],
  )

  // Upcoming events — always derived from events state
  const upcomingEvents = events
    .filter(ev => new Date(ev.start_at) >= new Date())
    .sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
    .slice(0, 5)
// ─── Navigation & modals ─────────────────────────────
  function prevMonth() {
    setDirection(-1)
    setSelectedDay(null)
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((y) => y - 1)
    } else {
      setCurrentMonth((m) => m - 1)
    }
  }

  function nextMonth() {
    setDirection(1)
    setSelectedDay(null)
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((y) => y + 1)
    } else {
      setCurrentMonth((m) => m + 1)
    }
  }

  function openModal(kind) {
    setFormError("")
    setEditingCountdown(null)
    setEditingDate(null)
    setForm({
      title: "", description: "", start_at: "", end_at: "", all_day: false,
      location: "", category: "custom", date: "", is_recurring: false, memory_id: "",
      target_date: "", emoji: "🎯", together_since: "", color: EVENT_COLOR_PRESETS[0],
    })
    if (kind === "event" && selectedDay) {
      setForm((f) => ({ ...f, start_at: toDateTimeLocal(currentYear, currentMonth, selectedDay) }))
    } else if (kind === "important" && selectedDay) {
      setForm((f) => ({
        ...f,
        date: `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`,
      }))
    } else if (kind === "together") {
      setForm((f) => ({ ...f, together_since: timeTogether?.together_since ?? "" }))
    }
    setActiveModal(kind)
  }

  function closeModal() {
    setActiveModal(null)
    setFormError("")
    setForm({})
  }

  async function submitHelper(url, method, body) {
    setSubmitting(true)
    setFormError("")
    try {
      const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(body) })
      if (!res.ok) {
        let message = "Something went wrong — please try again."
        try {
          const j = await res.json()
          const detail = j?.detail
          if (typeof detail === "string") message = detail
          else if (Array.isArray(detail) && detail[0]?.msg) message = detail[0].msg
        } catch { /* ignore */ }
        throw new Error(message)
      }
      await loadData(true)
      closeModal()
    } catch (err) {
      setFormError(err.message || "Could not save. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSubmit() {
    if (activeModal === "event") {
      if (!form.title?.trim()) { setFormError("Please add a title."); return }
      if (!form.start_at) { setFormError("Please pick a start time."); return }
      await submitHelper(`${API}/calendar/events`, "POST", {
        title: form.title.trim(),
        description: form.description || null,
        start_at: new Date(form.start_at).toISOString(),
        end_at: form.end_at ? new Date(form.end_at).toISOString() : null,
        all_day: form.all_day,
        location: form.location || null,
        category: form.category || "custom",
        color: form.color || null,
      })
    } else if (activeModal === "important") {
      if (!form.title?.trim()) { setFormError("Please add a title."); return }
      if (!form.date) { setFormError("Please pick a date."); return }
      if (editingDate) {
        await fetch(`${API}/calendar/important-dates/${editingDate.id}`, {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ title: form.title, description: form.description, date: form.date, category: form.category, is_recurring: form.is_recurring })
        })
        setImportantDates(prev => prev.map(d => d.id === editingDate.id ? { ...d, ...form } : d))
        setEditingDate(null)
        setActiveModal(null)
        return
      }
      await submitHelper(`${API}/calendar/important-dates`, "POST", {
        title: form.title.trim(),
        description: form.description || null,
        date: form.date,
        category: form.category || "custom",
        is_recurring: form.is_recurring,
        memory_id: form.memory_id || null,
      })
    } else if (activeModal === "countdown") {
      if (!form.title?.trim()) { setFormError("Please add a title."); return }
      if (!form.target_date) { setFormError("Please pick a target date."); return }
      if (editingCountdown) {
        await fetch(`${API}/calendar/countdowns/${editingCountdown.id}`, {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ title: form.title, target_date: new Date(form.target_date).toISOString(), category: form.category, emoji: form.emoji })
        })
        setCountdowns(prev => prev.map(c => c.id === editingCountdown.id ? { ...c, ...form, target_date: new Date(form.target_date).toISOString() } : c))
        setEditingCountdown(null)
        setActiveModal(null)
        return
      }
      if (new Date(form.target_date) <= new Date()) { setFormError("Target date must be in the future."); return }
      await submitHelper(`${API}/calendar/countdowns`, "POST", {
        title: form.title.trim(),
        target_date: new Date(form.target_date).toISOString(),
        category: form.category || "custom",
        is_recurring: form.is_recurring,
        emoji: form.emoji || "🎯",
      })
    } else if (activeModal === "together") {
      if (!form.together_since) { setFormError("Please pick a date."); return }
      await submitHelper(`${API}/calendar/time-together`, "PATCH", {
        together_since: form.together_since,
      })
      setTimeTogether(prev => ({ ...prev, together_since: form.together_since }))
    }
  }

  async function handleDeleteCountdown(id) {
    if (!window.confirm("Delete this countdown?")) return
    await fetch(`${API}/calendar/countdowns/${id}`, { method: "DELETE", headers: headers() })
    setCountdowns(prev => prev.filter(c => c.id !== id))
  }

  async function handleDeleteImportantDate(id) {
    if (!window.confirm("Delete this date?")) return
    await fetch(`${API}/calendar/important-dates/${id}`, { method: "DELETE", headers: headers() })
    setImportantDates(prev => prev.filter(d => d.id !== id))
  }

  async function handleDeleteEvent(id) {
    if (!window.confirm("Delete this event?")) return
    await fetch(`${API}/calendar/events/${id}`, { method: "DELETE", headers: headers() })
    setEvents(prev => prev.filter(e => e.id !== id))
    // Also clear selected day if no events left
    const remaining = events.filter(e => e.id !== id)
    const dayHasEvents = remaining.some(ev => {
      const evDate = new Date(ev.start_at)
      return evDate.getDate() === selectedDay &&
             evDate.getMonth() === currentMonth &&
             evDate.getFullYear() === currentYear
    })
    if (!dayHasEvents) setSelectedDay(null)
  }

  function jumpToEvent(ev) {
    const d = new Date(ev.start_at)
    setDirection(0)
    setCurrentYear(d.getFullYear())
    setCurrentMonth(d.getMonth())
    setSelectedDay(d.getDate())
  }

  const modalTitle =
    activeModal === "event" ? "Add Event"
    : activeModal === "important" ? "Add Important Date"
    : activeModal === "countdown" ? "Add Countdown"
    : "Set Together Since"
// ─── Render ─────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <CalendarHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <CalendarDays size={30} style={{ color: "var(--color-rose)", margin: "0 auto 0.75rem" }} />
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
              Setting up the calendar...
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <CalendarHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginBottom: "1.25rem" }}>
              Couldn&apos;t load the calendar. Try again.
            </p>
            <button onClick={() => loadData()} className="btn-ghost">Try again</button>
          </div>
        </div>
      </div>
    )
  }
return (
    <div style={{ minHeight: "100vh" }}>
      <CalendarHeader />

      <motion.main variants={stagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        {/* Top strip — time together + on this day */}
        <motion.div variants={fadeUp} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", padding: "1.5rem 2rem 0" }}>
          <TimeTogetherCard timeTogether={timeTogether} now={now} onSetDate={() => openModal("together")} setForm={setForm} setActiveModal={setActiveModal} />
          <OnThisDayCard onThisDay={onThisDay} />
        </motion.div>

        {/* Main two-column content */}
        <motion.div variants={fadeUp} style={{ display: "grid", gridTemplateColumns: "65% 35%", gap: "2rem", padding: "0 2rem 3rem", alignItems: "start" }}>
          {/* ── Left column — calendar grid ── */}
          <div className="glass-card" style={{ padding: "1.25rem 1.5rem" }}>
            {/* Month navigation */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <button onClick={prevMonth} className="btn-ghost" style={{ fontSize: "1.1rem", padding: "0.3rem 0.9rem" }} aria-label="Previous month">‹</button>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)" }}>
                {monthName} {currentYear}
              </h3>
              <button onClick={nextMonth} className="btn-ghost" style={{ fontSize: "1.1rem", padding: "0.3rem 0.9rem" }} aria-label="Next month">›</button>
            </div>

            {/* Day headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "4px" }}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} style={{ textAlign: "center", fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", padding: "0.5rem" }}>{d}</div>
              ))}
            </div>

            {/* Calendar grid with month-change slide */}
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={`${currentYear}-${currentMonth}`}
                custom={direction}
                variants={monthSlide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: "easeOut" }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
                  {calendarDays.map((day, i) => {
                    const isToday = isCurrentDay(day)
                    const isSelected = selectedDay === day
                    const dayEvents = getEventsForDay(day)
                    const hasEvents = dayEvents.length > 0
                    const eventColor = hasEvents ? (dayEvents[0].color || getCategoryColor(dayEvents[0].category)) : null

                    return (
                      <motion.div
                        key={i}
                        whileHover={day ? { scale: 1.05 } : {}}
                        onClick={() => day && setSelectedDay(day)}
                        style={{
                          aspectRatio: "1",
                          borderRadius: "0.75rem",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: day ? "pointer" : "default",
                          background: isToday
                            ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))"
                            : isSelected
                              ? "var(--color-blush-light)"
                              : hasEvents && eventColor
                                ? `${eventColor}22`
                                : "transparent",
                          border: hasEvents && !isToday && !isSelected
                            ? `1.5px solid ${eventColor}66`
                            : "none",
                          color: isToday ? "white" : "var(--color-wine-deep)",
                          fontSize: "0.875rem",
                          fontWeight: isToday ? 600 : 400,
                          position: "relative",
                          minHeight: "44px",
                        }}
                      >
                        {day}
                        {hasImportantDate(day) && (
                          <div style={{
                            position: "absolute",
                            top: "2px",
                            right: "3px",
                            fontSize: "10px",
                            color: "var(--color-champagne)",
                            lineHeight: 1,
                            textShadow: "0 1px 3px rgba(0,0,0,0.2)",
                            fontWeight: 700,
                          }}>
                            ★
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
{/* Selected day events */}
            {selectedDay && (
              <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid rgba(255,212,224,0.4)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.75rem" }}>
                  <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)" }}>
                    Events on {new Date(currentYear, currentMonth, selectedDay).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
                  </h4>
                  <button type="button" className="btn-primary" style={{ fontSize: "0.75rem", padding: "0.4rem 0.85rem", flexShrink: 0 }} onClick={() => openModal("event")}>
                    <Plus size={13} /> Add Event
                  </button>
                </div>

                {selectedEvents.length === 0 ? (
                  <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                    Nothing planned for this day yet 🕊
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {selectedEvents.map((ev) => (
                      <div key={ev.id} style={{ borderLeft: `3px solid ${ev.color || getCategoryColor(ev.category)}`, background: "rgba(255,248,250,0.7)", borderRadius: "0.75rem", padding: "0.6rem 0.85rem" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{ev.title}</p>
                          <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            {ev.all_day ? "All day" : (<><Clock size={11} /> {formatTime(ev.start_at)}</>)}
                          </span>
                          <button
                            onClick={() => handleDeleteEvent(ev.id)}
                            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}
                          >🗑</button>
                        </div>
                        {ev.location && (
                          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", marginTop: "0.2rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            <MapPin size={11} /> {ev.location}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
{/* ── Right column ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Countdowns */}
            <motion.section variants={fadeUp} className="glass-card" style={{ padding: "1.25rem" }}>
              <p className="section-eyebrow">Counting Down</p>
              <h3 className="display-heading" style={{ fontSize: "1.1rem", margin: "0.25rem 0 0.85rem" }}>Upcoming</h3>
              {sortedCountdowns.length === 0 ? (
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", lineHeight: 1.5 }}>
                  No countdowns yet — is there something to look forward to? ✨
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", maxHeight: "260px", overflowY: "auto" }}>
                  {sortedCountdowns.map((c, i) => (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.06, duration: 0.35 }}
                      style={{ display: "flex", alignItems: "center", gap: "0.7rem", padding: "0.6rem 0.7rem", background: "rgb(var(--surface-rgb) / 0.6)", border: "1px solid rgba(255,212,224,0.4)", borderRadius: "0.9rem" }}
                    >
                      <span style={{ fontSize: "1.4rem", lineHeight: 1 }}>{c.emoji || "🎯"}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: "0.8rem", color: "var(--color-wine-deep)", fontFamily: "var(--font-sans)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {c.title}
                        </p>
                        <span style={{ fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-rose-deep)", background: "var(--color-blush-light)", padding: "0.15rem 0.5rem", borderRadius: "999px" }}>
                          {COUNTDOWN_LABEL[c.category] || humanLabel(c.category)}
                        </span>
                      </div>
                      <div style={{ textAlign: "right", minWidth: "2.4rem" }}>
                        {c.expired ? (
                          <span style={{ fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontWeight: 600 }}>✓ Done</span>
                        ) : c.days_remaining === 0 ? (
                          <span style={{ fontSize: "0.72rem", color: "var(--color-rose)", fontWeight: 600 }}>🎉 Today!</span>
                        ) : (
                          <>
                            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-rose)", lineHeight: 1 }}>{c.days_remaining}</p>
                            <p style={{ fontSize: "0.6rem", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "var(--font-sans)" }}>days</p>
                          </>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.5rem" }}>
                        <button
                          onClick={() => { setEditingCountdown(c); setForm({ title: c.title, target_date: c.target_date?.slice(0,16), category: c.category, emoji: c.emoji }); setActiveModal("countdown") }}
                          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", color: "var(--color-rose)" }}
                        >✏️</button>
                        <button
                          onClick={() => handleDeleteCountdown(c.id)}
                          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}
                        >🗑</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              <button type="button" className="btn-ghost" style={{ width: "100%", justifyContent: "center", marginTop: "0.9rem", fontSize: "0.8rem" }} onClick={() => openModal("countdown")}>
                <Plus size={14} /> Add Countdown
              </button>
            </motion.section>
{/* Important dates */}
            <motion.section variants={fadeUp} className="glass-card" style={{ padding: "1.25rem" }}>
              <p className="section-eyebrow">Special Dates</p>
              <h3 className="display-heading" style={{ fontSize: "1.1rem", margin: "0.25rem 0 0.85rem" }}>Mark Your Calendar</h3>
              {importantDates.length === 0 ? (
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", lineHeight: 1.5 }}>
                  No special dates yet — save the moments that matter 🌷
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "260px", overflowY: "auto" }}>
                  {importantDates.map((d) => (
                    <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.5rem 0.65rem", background: "rgba(255,240,244,0.5)", borderRadius: "0.75rem" }}>
                      <span style={{ fontSize: "1.05rem", flexShrink: 0 }}>{IMPORTANT_EMOJI[d.category] || "⭐"}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine-deep)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {d.title}
                        </p>
                        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                          {formatDate(d.date)}{d.is_recurring ? " · 🔄 Yearly" : ""}
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          onClick={() => { setEditingDate(d); setForm({ title: d.title, description: d.description, date: d.date, category: d.category, is_recurring: d.is_recurring }); setActiveModal("important") }}
                          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", color: "var(--color-rose)" }}
                        >✏️</button>
                        <button
                          onClick={() => handleDeleteImportantDate(d.id)}
                          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}
                        >🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" className="btn-ghost" style={{ width: "100%", justifyContent: "center", marginTop: "0.9rem", fontSize: "0.8rem" }} onClick={() => openModal("important")}>
                <Plus size={14} /> Add Important Date
              </button>
            </motion.section>

            {/* Upcoming events */}
            <motion.section variants={fadeUp} className="glass-card" style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <div>
                  <p className="section-eyebrow">COMING UP</p>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)" }}>
                    Next Events
                  </h3>
                </div>
                <button
                  onClick={() => { setForm({}); setActiveModal("event") }}
                  className="btn-primary"
                  style={{ fontSize: "0.8rem", padding: "0.4rem 0.9rem" }}
                >
                  + Add Event
                </button>
              </div>
              {upcomingEvents.length === 0 ? (
                <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic" }}>
                  No upcoming events — add something to look forward to! 🎉
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {upcomingEvents.map((ev) => (
                    <motion.div
                      key={ev.id}
                      onClick={() => jumpToEvent(ev)}
                      whileHover={{ background: "var(--color-blush-light)" }}
                      style={{ display: "flex", alignItems: "center", cursor: "pointer", gap: "0.6rem", textAlign: "left", background: "none", padding: "0.45rem 0.3rem", borderRadius: "0.6rem" }}
                    >
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: getCategoryColor(ev.category), flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine-deep)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {ev.title}
                        </p>
                        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                          {formatDate(ev.start_at)} · {ev.all_day ? "All day" : formatTime(ev.start_at)}
                        </p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteEvent(ev.id) }}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
                          marginLeft: "auto",
                          padding: "0.2rem"
                        }}
                      >
                        🗑
                      </button>
                    </motion.div>
                    ))}
                </div>
              )}
            </motion.section>
          </div>
        </motion.div>
      </motion.main>
{/* ── Modals ── */}
      {activeModal && (
        <ModalShell title={modalTitle} onClose={closeModal}>
          {formError && (
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--color-rose-deep)", margin: "0 0 0.75rem", background: "rgba(255,212,224,0.4)", padding: "0.4rem 0.6rem", borderRadius: "0.5rem" }}>
              {formError}
            </p>
          )}

          {activeModal === "event" && (
            <div>
              <Field label="Title" required>
                <input type="text" value={form.title || ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Movie night 🌙" style={inputStyle} />
              </Field>
              <Field label="Description">
                <textarea rows={2} value={form.description || ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="A little note about this moment..." style={{ ...inputStyle, resize: "vertical" }} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <Field label="Starts" required>
                  <input type="datetime-local" value={form.start_at || ""} onChange={(e) => setForm((f) => ({ ...f, start_at: e.target.value }))} style={inputStyle} />
                </Field>
                <Field label="Ends">
                  <input type="datetime-local" value={form.end_at || ""} onChange={(e) => setForm((f) => ({ ...f, end_at: e.target.value }))} style={inputStyle} />
                </Field>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
                <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>All day</span>
                <Toggle checked={!!form.all_day} onChange={(v) => setForm((f) => ({ ...f, all_day: v }))} />
              </div>
              <Field label="Location">
                <input type="text" value={form.location || ""} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Café, rooftop, home..." style={inputStyle} />
              </Field>
              <Field label="Category">
                <PillSelector options={EVENT_CATEGORIES} value={form.category || "custom"} onChange={(v) => setForm((f) => ({ ...f, category: v }))} />
              </Field>
              <Field label="Color">
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {EVENT_COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color: c }))}
                      aria-label={`Color ${c}`}
                      style={{
                        width: 24, height: 24, borderRadius: "50%", background: c,
                        border: "2px solid #fff", cursor: "pointer",
                        boxShadow: form.color === c ? `0 0 0 2px ${c}` : "0 2px 8px rgba(113,57,77,0.15)",
                        transition: "box-shadow 0.2s ease",
                      }}
                    />
                  ))}
                </div>
              </Field>
            </div>
          )}
{activeModal === "important" && (
            <div>
              <Field label="Title" required>
                <input type="text" value={form.title || ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Our first kiss 💋" style={inputStyle} />
              </Field>
              <Field label="Description">
                <textarea rows={2} value={form.description || ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Why this day matters..." style={{ ...inputStyle, resize: "vertical" }} />
              </Field>
              <Field label="Date" required>
                <input type="date" value={form.date || ""} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} style={inputStyle} />
              </Field>
              <Field label="Category">
                <PillSelector options={IMPORTANT_CATEGORIES} value={form.category || "custom"} onChange={(v) => setForm((f) => ({ ...f, category: v }))} render={(opt) => `${opt.emoji} ${opt.label}`} />
              </Field>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
                <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>Repeats every year 🔄</span>
                <Toggle checked={!!form.is_recurring} onChange={(v) => setForm((f) => ({ ...f, is_recurring: v }))} />
              </div>
              <Field label="Linked memory ID">
                <input type="text" value={form.memory_id || ""} onChange={(e) => setForm((f) => ({ ...f, memory_id: e.target.value }))} placeholder="Optional memory id" style={inputStyle} />
              </Field>
            </div>
          )}

          {activeModal === "countdown" && (
            <div>
              <Field label="Title" required>
                <input type="text" value={form.title || ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Our graduation 🎓" style={inputStyle} />
              </Field>
              <Field label="Target date & time" required>
                <input type="datetime-local" value={form.target_date || ""} onChange={(e) => setForm((f) => ({ ...f, target_date: e.target.value }))} style={inputStyle} />
              </Field>
              <Field label="Category">
                <PillSelector options={COUNTDOWN_CATEGORIES} value={form.category || "custom"} onChange={(v) => setForm((f) => ({ ...f, category: v }))} />
              </Field>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
                <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>Repeats every year 🔄</span>
                <Toggle checked={!!form.is_recurring} onChange={(v) => setForm((f) => ({ ...f, is_recurring: v }))} />
              </div>
              <Field label="Emoji">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "0.4rem" }}>
                  {COUNTDOWN_EMOJI_GRID.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, emoji: em }))}
                      style={{
                        fontSize: "1.2rem", padding: "0.3rem 0", borderRadius: "0.6rem",
                        border: "1.5px solid",
                        borderColor: form.emoji === em ? "var(--color-rose)" : "rgba(255,212,224,0.9)",
                        background: form.emoji === em ? "var(--color-blush-light)" : "rgba(255,248,250,0.8)",
                        cursor: "pointer", transition: "all 0.2s ease",
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}
{activeModal === "together" && (
            <div>
              <Field label="Together since" required>
                <input type="date" value={form.together_since || ""} onChange={(e) => setForm((f) => ({ ...f, together_since: e.target.value }))} style={inputStyle} />
              </Field>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", lineHeight: 1.5 }}>
                The day your story together began — every counter will start from here. 💞
              </p>
            </div>
          )}

          <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,212,224,0.4)" }}>
            <button type="button" className="btn-ghost" onClick={closeModal} style={{ fontSize: "0.8rem" }}>Cancel</button>
            <button type="button" className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ fontSize: "0.8rem" }}>
              {submitting ? "Saving…" : "Save"}
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  )
}