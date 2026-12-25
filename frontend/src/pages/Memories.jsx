import { useState, useEffect, useMemo, useRef } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { X, Camera, Search, FolderHeart } from "lucide-react"
import { getCurrentUserName } from "../utils/currentUser"
import { refreshToken } from "../utils/tokenRefresh"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

const GOOGLE_CLIENT_ID = "331473331852-ie5op72mplc60jbsf9qika8on5atnhqb.apps.googleusercontent.com"
// eslint-disable-next-line no-unused-vars
const GOOGLE_API_KEY = "" // leave empty — not needed for picker with OAuth
const GOOGLE_PICKER_SCOPE = "https://www.googleapis.com/auth/drive.readonly"

// ── Mappings ────────────────────────────────────────────
const TYPE_META = {
  regular: { emoji: "📝", label: "Regular" },
  first:   { emoji: "🌟", label: "First" },
  funny:   { emoji: "😄", label: "Funny" },
  quote:   { emoji: "💬", label: "Quote" },
  voice:   { emoji: "🎙", label: "Voice" },
}

const TYPE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "favorites", label: "♥ Favorites" },
  { value: "regular", label: "Regular" },
  { value: "first", label: "First" },
  { value: "funny", label: "Funny" },
  { value: "quote", label: "Quote" },
  { value: "voice", label: "Voice" },
]

const VISIBILITY_META = {
  shared:    { emoji: "💞", label: "Shared",     bg: "var(--color-blush-light)", color: "var(--accent-text)" },
  private:   { emoji: "🔒", label: "Private",    bg: "var(--lav-soft)", color: "var(--color-lavender)" },
  scheduled: { emoji: "⏳",        label: "Scheduled", bg: "var(--badge-warning-bg)", color: "var(--badge-warning-text)" },
}

const MILESTONE_EMOJI = {
  first_message:    "💬",
  first_call:       "📞",
  first_meeting:    "🤝",
  first_picture:    "📸",
  first_date:       "🌹",
  first_gift:       "🎁",
  first_trip:       "✈️",
  first_i_love_you: "💕",
  custom:           "⭐",
}

const MILESTONE_OPTIONS = Object.entries(MILESTONE_EMOJI).map(([value, emoji]) => {
  const label = value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
  return { value, label: `${emoji} ${label}` }
})

const VISIBILITY_OPTIONS = [
  { value: "shared", label: "Shared" },
  { value: "private", label: "Private" },
  { value: "scheduled", label: "Scheduled" },
]

// Only these hardcoded speaker names are ever sent as said_by — never user IDs.
const QUOTE_SPEAKERS = ["Abrar", "Manahil"]

// Card background gradients per memory type (used when a memory has no image).
const MEMORY_TYPE_GRADIENTS = {
  regular: "linear-gradient(135deg, var(--color-surface), var(--color-blush-light))",
  first: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))",
  funny: "linear-gradient(135deg, var(--color-ivory), var(--color-blush-light))",
  quote: "linear-gradient(135deg, var(--lav-soft), var(--lav-soft-2))",
  voice: "linear-gradient(135deg, var(--coral-soft), var(--coral-soft-2))",
}

// ── Helpers & fetch ─────────────────────────────────────
const todayISO = () => new Date().toISOString().slice(0, 10)

const formatDate = (value, opts) => {
  if (!value) return ""
  try {
    const raw = String(value)
    const d = new Date(raw.includes("T") ? raw : `${raw}T00:00:00`)
    return d.toLocaleDateString(undefined, opts ?? { year: "numeric", month: "short", day: "numeric" })
  } catch {
    return String(value)
  }
}

const apiFetch = (path) => fetch(`${API}${path}`, { headers: headers() })

const apiSend = (method, path, body) =>
  fetch(`${API}${path}`, {
    method,
    headers: headers(),
    body: body === undefined ? undefined : JSON.stringify(body),
  })

// Uploads a file to the Supabase "memories" bucket and returns its public URL.
async function uploadToStorage(file, folder) {
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
  const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  const ext = file.name?.split(".").pop() || "webm"
  const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const url = `${SUPABASE_URL}/storage/v1/object/memories/${filename}`

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token()}`,
      "apikey": SUPABASE_KEY,
      "Content-Type": file.type,
      "x-upsert": "true",
    },
    body: file,
  })

  if (!res.ok) {
    // Try token refresh and retry once
    const refreshed = await refreshToken()
    if (refreshed) {
      const retry = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token()}`,
          "apikey": SUPABASE_KEY,
          "Content-Type": file.type,
          "x-upsert": "true",
        },
        body: file,
      })
      if (retry.ok) {
        return `${SUPABASE_URL}/storage/v1/object/public/memories/${filename}`
      }
    }
    const err = await res.text()
    console.error("Storage upload error:", err)
    throw new Error("Upload failed")
  }

  return `${SUPABASE_URL}/storage/v1/object/public/memories/${filename}`
}

// Fetches every type of memory data at once and returns a normalized object.
const fetchAllData = async () => {
  const [m, d, o, t, c, ms, q] = await Promise.all([
    apiFetch("/memories"),
    apiFetch("/memories/memory-of-the-day"),
    apiFetch("/memories/on-this-day"),
    apiFetch("/memories/tags/all"),
    apiFetch("/memories/collections/all"),
    apiFetch("/memories/milestones/all"),
    apiFetch("/memories/quotes/all"),
  ])
  if (!m.ok || !o.ok || !t.ok || !c.ok || !ms.ok || !q.ok) {
    throw new Error("one request failed")
  }
  const [jm, jd, jo, jt, jc, jms, jq] = await Promise.all([
    m.json(), d.json(), o.json(), t.json(), c.json(), ms.json(), q.json(),
  ])
  return {
    memories: jm.data ?? [],
    motd: jd.data ?? null,
    onThisDay: jo.data ?? [],
    tags: jt.data ?? [],
    collections: jc.data ?? [],
    milestones: jms.data ?? [],
    quotes: jq.data ?? [],
  }
}

// Variants
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

// Shared field styles
const inputStyle = {
  width: "100%",
  padding: "0.6rem 0.8rem",
  borderRadius: "0.7rem",
  border: "1px solid var(--color-blush)",
  background: "rgb(var(--surface-rgb) / 0.6)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.85rem",
  color: "var(--color-wine-deep)",
  outline: "none",
}
// ─── Header (matches Dashboard / Love style) ────────────
function MemoriesHeader({ userName = getCurrentUserName() }) {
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
        borderBottom: "1px solid var(--color-blush-mid)",
      }}
    >
      <div>
        <p style={{
          fontSize: "0.7rem",
          fontFamily: "var(--font-sans)",
          color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
          textTransform: "uppercase",
          letterSpacing: "0.15em",
          marginBottom: "0.25rem",
        }}>
          {greeting}
        </p>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)" }}>
          Our Memories <span style={{ color: "var(--color-rose)" }}>♡</span>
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
          color: "var(--btn-text)", fontWeight: 600, fontSize: "1rem",
          boxShadow: "var(--shadow-soft)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

function StatPill({ emoji, value, label }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: "0.4rem",
      padding: "0.45rem 0.9rem", borderRadius: "0.8rem",
      background: "var(--color-blush-light)", border: "1px solid var(--color-blush)",
      fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.75, var(--min-alpha)))",
    }}>
      <span>{emoji}</span>
      <strong style={{ fontWeight: 600 }}>{value}</strong>
      <span style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>{label}</span>
    </div>
  )
}

// ─── Hero strip ─────────────────────────────────────────
function HeroStrip({ memories, collections, milestones, motd, onThisDay }) {
  return (
    <motion.section
      variants={fadeUp}
      className="glass-card"
      style={{ padding: "1.75rem", display: "flex", flexWrap: "wrap", gap: "1.75rem", alignItems: "flex-start", justifyContent: "space-between" }}
    >
      <div style={{ flex: "1 1 300px", minWidth: 260 }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>Our Story</p>
        <h1 className="display-heading" style={{ fontSize: "2.1rem", margin: "0.4rem 0 1.1rem" }}>
          Our Memories
        </h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
          <StatPill emoji="📸" value={memories.length} label="Memories" />
          <StatPill emoji={<FolderHeart size={16} style={{ color: "white" }} />} value={collections.length} label="Collections" />
          <StatPill emoji="🏆" value={milestones.length} label="Milestones" />
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 300, maxWidth: 440, marginLeft: "auto" }}>
        {motd && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              padding: "1.15rem 1.25rem", borderRadius: "1.25rem",
              border: "2px solid transparent",
              backgroundImage: "linear-gradient(var(--color-ivory), var(--color-surface)), linear-gradient(135deg, var(--color-rose-soft), #C09A5C)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <p className="section-eyebrow" style={{ marginBottom: "0.35rem" }}>Memory of the Day ✨</p>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--heading-color)" }}>
              {motd.title}
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.35rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
              {motd.memory_date && <span>{formatDate(motd.memory_date)}</span>}
              {motd.location && <span>📍 {motd.location}</span>}
            </div>
          </motion.div>
        )}

        {onThisDay.length > 0 && (
          <div style={{ marginTop: "1rem" }}>
            <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>On This Day 🗓</p>
            <div style={{ display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.25rem" }}>
              {onThisDay.map((m) => (
                <span
                  key={m.id}
                  style={{
                    flexShrink: 0, whiteSpace: "nowrap", fontSize: "0.72rem", fontFamily: "var(--font-sans)",
                    padding: "0.3rem 0.7rem", borderRadius: "999px",
                    background: "rgb(var(--surface-rgb) / 0.6)", border: "1px solid var(--color-blush)",
                    color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))",
                  }}
                >
                  {(TYPE_META[m.memory_type] ?? TYPE_META.regular).emoji} {m.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  )
}
// ─── At a Glance (right box of the top section) ─────────
function AtAGlance({ milestones, collections, quotes, onAddQuote, onNewCollection }) {
  const navigate = useNavigate()
  const [showAllMilestones, setShowAllMilestones] = useState(false)
  const shown = showAllMilestones ? milestones : milestones.slice(0, 3)
  const latestQuote = quotes.length > 0 ? quotes[0] : null

  return (
    <motion.div variants={fadeUp} className="glass-card" style={{ padding: "1.5rem", height: "100%", display: "flex", flexDirection: "column" }}>
      <p className="section-eyebrow">At a Glance</p>

      {/* Milestones mini timeline (max 3) */}
      <div style={{ marginTop: "0.9rem" }}>
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 500, color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          🏆 Milestones
        </p>
        <div style={{ marginTop: "0.45rem" }}>
          {shown.length === 0 ? (
            <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))" }}>No milestones yet</p>
          ) : (
            shown.map((m) => (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.4rem" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))", flexShrink: 0 }} />
                <span style={{ fontSize: "0.85rem", lineHeight: 1 }}>{MILESTONE_EMOJI[m.category] ?? "⭐"}</span>
                <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.76rem", color: "var(--color-wine-deep)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title}</span>
                <span style={{ marginLeft: "auto", flexShrink: 0, fontSize: "0.65rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}>{formatDate(m.milestone_date)}</span>
              </div>
            ))
          )}
          {milestones.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllMilestones((s) => !s)}
              style={{
                background: "none", border: "none", padding: 0, cursor: "pointer",
                fontFamily: "var(--font-sans)", fontSize: "0.7rem", color: "var(--color-rose)",
                textDecoration: "underline", marginTop: "0.15rem",
              }}
            >
              {showAllMilestones ? "Show less" : "View all"}
            </button>
          )}
        </div>
      </div>

      <div style={{ height: "1px", background: "var(--color-blush)", margin: "0.85rem 0" }} />

      {/* Collections pills */}
      <div>
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 500, color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          <FolderHeart size={16} style={{ color: "white" }} /> Collections
        </p>
        <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", marginTop: "0.45rem", paddingBottom: "0.25rem" }}>
          {collections.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(`/memories/collections/${c.id}`)}
              style={{
                padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.72rem",
                fontFamily: "var(--font-sans)", cursor: "pointer", flexShrink: 0, whiteSpace: "nowrap",
                border: "1px solid rgb(var(--rose-rgb) / 0.25)",
                background: "rgb(var(--surface-rgb) / 0.5)",
                color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))",
              }}
            >
              <FolderHeart size={16} style={{ color: "white" }} /> {c.name}
            </motion.button>
          ))}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={onNewCollection}
            style={{
              padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.72rem",
              fontFamily: "var(--font-sans)", cursor: "pointer", flexShrink: 0, whiteSpace: "nowrap",
              border: "1px dashed rgb(var(--rose-rgb) / 0.45)",
              background: "var(--color-blush-light)",
              color: "var(--color-rose)",
            }}
          >
            + New
          </motion.button>
        </div>
      </div>

      <div style={{ height: "1px", background: "var(--color-blush)", margin: "0.85rem 0" }} />

      {/* Latest quote */}
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 500, color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
          💬 Our Quotes
        </p>
        {latestQuote ? (
          <>
            <p style={{ margin: "0.45rem 0 0", fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: "0.85rem", color: "var(--heading-color)", lineHeight: 1.5 }}>
              “{latestQuote.content}”
            </p>
            <p style={{ margin: "0.35rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
              — {latestQuote.said_by}
            </p>
          </>
        ) : (
          <p style={{ margin: "0.45rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))" }}>No quotes yet</p>
        )}
        <button type="button" onClick={onAddQuote} className="btn-ghost" style={{ marginTop: "0.6rem", padding: "0.28rem 0.75rem", fontSize: "0.72rem" }}>
          + Add Quote
        </button>
      </div>
    </motion.div>
  )
}

// ─── Filter bar ─────────────────────────────────────────
function FilterBar({
  searchTerm, onSearchChange,
  activeType, onTypeChange,
  tags, activeTags, onToggleTag,
  onAddMemory,
}) {
  return (
    <motion.div
      variants={fadeUp}
      className="glass-card"
      style={{ position: "sticky", top: "1rem", zIndex: 10, padding: "1rem 2rem", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}
    >
      {/* Search + Add Memory */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "0.7rem", top: "50%", transform: "translateY(-50%)", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))", pointerEvents: "none" }}
          />
          <input
            type="text"
            placeholder="Search by title, tag or location..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{ ...inputStyle, paddingLeft: "2.1rem" }}
          />
        </div>
        <button className="btn-primary" onClick={onAddMemory}>+ Add Memory</button>
      </div>

      {/* Type filter pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
        {TYPE_OPTIONS.map((t) => {
          const isActive = activeType === t.value
          return (
            <motion.button
              key={t.value}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onTypeChange(t.value)}
              style={{
                padding: "0.4rem 0.9rem", borderRadius: "999px", fontSize: "0.78rem",
                fontFamily: "var(--font-sans)", fontWeight: 500, cursor: "pointer",
                border: "1px solid rgb(var(--rose-rgb) / 0.35)", transition: "all 0.2s ease",
                background: isActive ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
                color: isActive ? "#fff" : "rgb(var(--wine-rgb) / 0.7)",
              }}
            >
              {t.label}
            </motion.button>
          )
        })}
      </div>

      {/* Tag filter pills — horizontal scroll */}
      {tags.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid var(--color-blush)" }}>
          {tags.map((tag) => {
            const isActive = activeTags.has(tag.id)
            return (
              <motion.button
                key={tag.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onToggleTag(tag.id)}
                style={{
                  padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.72rem",
                  fontFamily: "var(--font-sans)", cursor: "pointer", flexShrink: 0, whiteSpace: "nowrap",
                  border: "1px solid rgb(var(--rose-rgb) / 0.25)",
                  background: isActive ? "var(--color-rose)" : "rgb(var(--surface-rgb) / 0.65)",
                  color: isActive ? "#fff" : "rgb(var(--wine-rgb) / 0.6)",
                }}
              >
                #{tag.name}
              </motion.button>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
// ─── Memory card (masonry) ──────────────────────────────

export function MemoryCard({
  memory,
  onEdit,
  onDelete,
  currentUserId,
  onToggleFavorite,
}) {
  const [hovered, setHovered] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const info = TYPE_META[memory.memory_type] ?? TYPE_META.regular
  const vis = VISIBILITY_META[memory.visibility] ?? VISIBILITY_META.shared

  const mediaUrls = Array.isArray(memory.media_urls) ? memory.media_urls : []
  const mediaTypes = Array.isArray(memory.media_types) ? memory.media_types : []
  const firstImage =
    mediaUrls.find((u, i) => (mediaTypes[i] || "").startsWith("image")) ||
    mediaUrls.find((u) => /\.(png|jpe?g|gif|webp|avif|bmp)$/i.test(u)) ||
    null

  // Every image attached to the memory (powers the gallery + lightbox).
  const imageUrls = mediaUrls.filter(
    (u, i) => (mediaTypes[i] || "").startsWith("image") || /\.(png|jpe?g|gif|webp|avif|bmp)$/i.test(u),
  )

  // Scheduled-visibility helpers.
  const isScheduled = memory.visibility === "scheduled"
  const isCreator = memory.created_by === currentUserId
  const unlockDate = memory.unlock_at ? new Date(memory.unlock_at) : null
  const isUnlocked = unlockDate ? new Date() >= unlockDate : true
  const msLeft = unlockDate ? unlockDate - new Date() : 0
  const hoursLeft = Math.floor(msLeft / (1000 * 60 * 60))
  const minutesLeft = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60))
  const daysLeft = Math.floor(msLeft / (1000 * 60 * 60 * 24))

  const countdownText = msLeft <= 0
    ? "Unlocking..."
    : daysLeft > 0
      ? `Unlocks in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}`
      : hoursLeft > 0
        ? `Unlocks in ${hoursLeft}h ${minutesLeft}m`
        : `Unlocks in ${minutesLeft} minute${minutesLeft !== 1 ? "s" : ""}`
  const lockedForPartner = isScheduled && !isUnlocked && !isCreator
  const showUnlockBadge = isScheduled && !isUnlocked && isCreator
  const showUnlockedBadge = isScheduled && isUnlocked
  const unlockLabel = unlockDate
    ? unlockDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : ""

  // Keyboard navigation for the lightbox (Escape / arrow keys).
  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIndex(null)
      else if (e.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % imageUrls.length)
      else if (e.key === "ArrowLeft") setLightboxIndex((i) => (i - 1 + imageUrls.length) % imageUrls.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightboxIndex, imageUrls.length])

  // Opens the lightbox at a given index (never on a locked partner card).
  const openLightbox = (index) => {
    if (lockedForPartner) return
    setLightboxIndex(index)
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="glass-card"
      style={{
        breakInside: "avoid",
        marginBottom: "1rem",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
        position: "relative",
        background: firstImage ? undefined : MEMORY_TYPE_GRADIENTS[memory.memory_type] ?? MEMORY_TYPE_GRADIENTS.regular,
      }}
    >
      <div style={lockedForPartner ? { filter: "blur(6px)", userSelect: "none" } : undefined}>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(memory)
          }}
          style={{
            position: "absolute",
            top: "0.5rem",
            left: "0.5rem",
            background: "rgb(var(--surface-rgb) / 0.8)",
            border: "none",
            borderRadius: "50%",
            width: "28px",
            height: "28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "0.9rem",
            zIndex: 5,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            color: memory.is_favorite ? "var(--color-rose-deep)" : "rgb(var(--wine-rgb) / 0.5)",
          }}
        >
          {memory.is_favorite ? "♥" : "♡"}
        </button>
        {/* ── Image gallery ── */}
        {imageUrls.length === 1 && (
          <img
            src={imageUrls[0]}
            alt={memory.title}
            loading="lazy"
            onClick={() => openLightbox(0)}
            style={{
              width: "100%",
              maxWidth: "100%",
              height: "auto",
              display: "block",
              objectFit: "cover",
              cursor: "zoom-in",
            }}
          />
        )}

        {imageUrls.length === 2 && (
          <div style={{ display: "flex", height: 160 }}>
            {imageUrls.map((url, i) => (
              <img
                key={i}
                src={url}
                alt={memory.title}
                loading="lazy"
                onClick={() => openLightbox(i)}
                style={{
                  width: "50%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  cursor: "zoom-in",
                  borderRight: i === 0 ? "2px solid rgb(var(--surface-rgb) / 0.9)" : "none",
                }}
              />
            ))}
          </div>
        )}

        {imageUrls.length >= 3 && (
          <>
            <img
              src={imageUrls[0]}
              alt={memory.title}
              loading="lazy"
              onClick={() => openLightbox(0)}
              style={{ width: "100%", height: 120, objectFit: "cover", display: "block", cursor: "zoom-in" }}
            />
            <div style={{ display: "flex", gap: "0.25rem", overflowX: "auto", padding: "0.35rem 0.4rem 0.4rem" }}>
              {imageUrls.slice(1).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={memory.title}
                  loading="lazy"
                  onClick={() => openLightbox(i + 1)}
                  style={{
                    height: 60,
                    width: 86,
                    objectFit: "cover",
                    flexShrink: 0,
                    display: "block",
                    cursor: "zoom-in",
                    borderRadius: "0.45rem",
                  }}
                />
              ))}
            </div>
          </>
        )}

        <div style={{ padding: firstImage ? "0.75rem 0.95rem 0.95rem" : "1rem" }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 500, color: "var(--heading-color)", lineHeight: 1.3 }}>
          {memory.title}
        </h3>
        <p style={{ margin: "0.25rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))" }}>
          {formatDate(memory.memory_date)}
        </p>
        {memory.voice_url && (
          <audio controls src={memory.voice_url} style={{ width: "100%", height: "30px", marginTop: "0.55rem" }} />
        )}
      </div>

      {/* Hover overlay: rose gradient + detail popup (hidden on locked partner cards) */}
      {hovered && !lockedForPartner && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgb(var(--rose-rgb) / 0.12), rgba(84,43,59,0.55))", pointerEvents: "none" }}
          />
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{
              position: "absolute", left: 0, right: 0, bottom: 0,
              padding: "0.85rem 1rem",
              background: "rgb(var(--surface-rgb) / 0.96)",
              borderTop: "1px solid var(--color-blush)",
              pointerEvents: "none",
            }}
          >
            <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.82rem", fontWeight: 700, color: "var(--color-wine-deep)" }}>
              {memory.title}
            </p>
            <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-sans)", fontSize: "0.68rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>
              📅 {formatDate(memory.memory_date)}{memory.location ? ` · 📍 ${memory.location}` : ""}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.45rem" }}>
              <span style={{ fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 500, letterSpacing: "0.03em", padding: "0.18rem 0.5rem", borderRadius: "999px", background: "rgb(var(--rose-soft-rgb) / 0.18)", color: "var(--color-rose-deep)" }}>
                {info.emoji} {info.label}
              </span>
              <span style={{ fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 500, padding: "0.18rem 0.5rem", borderRadius: "999px", background: vis.bg, color: vis.color }}>
                {vis.emoji} {vis.label}
              </span>
            </div>
            {(onEdit || onDelete) && (
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.6rem", pointerEvents: "auto" }}>
                {onEdit && (
                  <button type="button" onClick={() => onEdit(memory)} className="btn-ghost" style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem" }}>
                    ✏️ Edit
                  </button>
                )}
                {onDelete && (
                  <button type="button" onClick={() => onDelete(memory)} className="btn-ghost" style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem", color: "var(--color-rose-deep)", borderColor: "rgba(192,69,112,0.35)" }}>
                    🗑 Delete
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
      </div>

      {/* Scheduled badges */}
      {(showUnlockBadge || showUnlockedBadge) && (
        <div
          style={{
            position: "absolute",
            top: "0.6rem",
            right: "0.6rem",
            zIndex: 5,
            maxWidth: "calc(100% - 1.2rem)",
            padding: "0.28rem 0.65rem",
            borderRadius: "999px",
            fontFamily: "var(--font-sans)",
            fontSize: "0.66rem",
            fontWeight: 600,
            boxShadow: "var(--shadow-soft)",
            pointerEvents: "none",
            ...(showUnlockBadge
              ? { background: "var(--badge-warning-bg)", border: "1px solid var(--color-champagne)", color: "var(--badge-warning-text)" }
              : { background: "var(--badge-success-bg)", border: "1px solid var(--badge-success-text)", color: "var(--badge-success-text)" }),
          }}
        >
          {showUnlockBadge ? `🔒 Unlocks on ${unlockLabel}` : "✨ Unlocked"}
        </div>
      )}

      {/* Locked overlay for partner (blurred card + lock message) */}
      {lockedForPartner && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgb(var(--surface-rgb) / 0.72)", backdropFilter: "blur(2px)", borderRadius: "inherit", zIndex: 2 }}>
          <div style={{ fontSize: "2rem" }}>🔒</div>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)", fontWeight: 600, marginTop: "0.5rem", textShadow: "0 1px 3px rgb(var(--surface-rgb) / 0.8)", textAlign: "center", padding: "0 1rem" }}>
            {countdownText}
          </p>
          <p style={{ fontSize: "0.75rem", color: "var(--color-wine)", marginTop: "0.25rem", textShadow: "0 1px 2px rgb(var(--surface-rgb) / 0.8)", fontWeight: 500 }}>
            {unlockDate?.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
      )}

      {/* Lightbox (rendered via portal so the fixed overlay always covers the viewport) */}
      {createPortal(
        <AnimatePresence>
          {lightboxIndex !== null && imageUrls[lightboxIndex] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setLightboxIndex(null)}
              style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.9)", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLightboxIndex(null)}
                style={{ position: "absolute", top: "1.25rem", right: "1.25rem", zIndex: 5, width: "2.5rem", height: "2.5rem", borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", fontSize: "1.05rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                ✕
              </button>

              {imageUrls.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i - 1 + imageUrls.length) % imageUrls.length) }}
                  style={{ position: "absolute", left: "1.25rem", top: "50%", transform: "translateY(-50%)", zIndex: 5, width: "2.75rem", height: "2.75rem", borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  ‹
                </button>
              )}

              <motion.img
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                src={imageUrls[lightboxIndex]}
                alt={memory.title}
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain", borderRadius: "0.5rem", boxShadow: "0 1rem 3rem rgba(0,0,0,0.5)" }}
              />

              {imageUrls.length > 1 && (
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i + 1) % imageUrls.length) }}
                  style={{ position: "absolute", right: "1.25rem", top: "50%", transform: "translateY(-50%)", zIndex: 5, width: "2.75rem", height: "2.75rem", borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  ›
                </button>
              )}

              {imageUrls.length > 1 && (
                <p style={{ position: "absolute", bottom: "1.25rem", left: "50%", transform: "translateX(-50%)", fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgba(255,255,255,0.7)", margin: 0 }}>
                  {lightboxIndex + 1} / {imageUrls.length}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </motion.div>
  )
}
// ─── Empty state ────────────────────────────────────────
function EmptyState({ hasMemories, onAdd }) {
  return (
    <motion.div
      variants={fadeUp}
      className="glass-card"
      style={{ padding: "2.5rem 1.5rem", textAlign: "center", border: "2px dashed var(--color-blush)" }}
    >
      <div style={{ width: "3rem", height: "3rem", borderRadius: "1rem", background: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
        <Camera size={20} style={{ color: "var(--color-rose)" }} />
      </div>
      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginBottom: "0.25rem" }}>
        {hasMemories ? "No memories match this filter" : "No memories yet"}
      </p>
      <p style={{ fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginBottom: "1.1rem" }}>
        {hasMemories ? "Try another type or deselect tags" : "Your story starts with a single moment"}
      </p>
      <button className="btn-primary" onClick={onAdd}>Add First Memory</button>
    </motion.div>
  )
}

// ─── Modal shell + form primitives ──────────────────────
function Modal({ title, eyebrow, onClose, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(84,43,59,0.3)",
        backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card"
        style={{ width: "100%", maxWidth: "34rem", maxHeight: "90vh", overflowY: "auto", padding: "1.75rem", position: "relative" }}
      >
        <motion.button
          whileHover={{ scale: 1.08, rotate: 90 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute", top: "1rem", right: "1rem",
            width: "1.9rem", height: "1.9rem", borderRadius: "0.6rem",
            border: "none", background: "var(--color-blush-light)", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <X size={16} />
        </motion.button>
        {eyebrow && <p className="section-eyebrow" style={{ marginBottom: "0.3rem" }}>{eyebrow}</p>}
        <h3 className="display-heading" style={{ fontSize: "1.5rem", marginBottom: "1.1rem", paddingRight: "2rem" }}>{title}</h3>
        {children}
      </motion.div>
    </motion.div>
  )
}

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
      <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, letterSpacing: "0.04em", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", textTransform: "uppercase" }}>
        {label}
      </span>
      {children}
    </label>
  )
}

function PillGroup({ label, value, options, onChange }) {
  return (
    <div>
      <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, letterSpacing: "0.04em", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", textTransform: "uppercase" }}>
        {label}
      </span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.35rem" }}>
        {options.map((o) => {
          const active = o.value === value
          return (
            <motion.button
              key={o.value}
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(o.value)}
              style={{
                padding: "0.35rem 0.85rem", borderRadius: "999px", fontSize: "0.78rem",
                fontFamily: "var(--font-sans)", cursor: "pointer",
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
    </div>
  )
}

function SubmitRow({ label, submitting, onCancel }) {
  return (
    <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.5rem" }}>
      <button type="submit" className="btn-primary" style={{ justifyContent: "center", flex: 1 }} disabled={submitting}>
        {submitting ? "Saving..." : label}
      </button>
      <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
    </div>
  )
}
// ─── Add / Edit Memory modal ────────────────────────────
function MemoryModal({
  form, setForm, tags, collections, onSubmit, submitting, onClose, onTagCreated,
  selectedFiles, voiceBlob, isRecording, recordingSeconds, fileInputRef,
  onFileSelect, onRemoveFile, onStartRecording, onStopRecording, onClearVoice,
  onCreateCollection, openDrivePicker, existingMediaUrls, setExistingMediaUrls,
}) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const [newTag, setNewTag] = useState("")
  const [creatingCollection, setCreatingCollection] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const toggleTag = (id) =>
    setForm((f) => {
      const has = f.tag_ids && f.tag_ids.includes(id)
      return { ...f, tag_ids: has ? f.tag_ids.filter((t) => t !== id) : [...(f.tag_ids || []), id] }
    })

  const createTag = async () => {
    const name = newTag.trim()
    if (!name) return
    const tag = await onTagCreated(name)
    if (tag && tag.id) {
      toggleTag(tag.id)
      setNewTag("")
    } else {
      window.alert("Couldn't create the tag. Try again.")
    }
  }

  const handleCreateCollection = async () => {
    const name = newCollectionName.trim()
    if (!name) return
    const col = await onCreateCollection(name)
    if (col && col.id) {
      set("collection_id", col.id)
      setCreatingCollection(false)
      setNewCollectionName("")
    } else {
      window.alert("Couldn't create the collection. Try again.")
    }
  }

  return (
    <Modal title={form.id ? "Edit Memory" : "Add Memory"} eyebrow="Capture the moment" onClose={onClose}>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Title *">
          <input style={inputStyle} value={form.title || ""} onChange={(e) => set("title", e.target.value)} placeholder="A day we won't forget" />
        </Field>

        <Field label="Description">
          <textarea rows={3} style={inputStyle} value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="What happened that made it special..." />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <Field label="Date *">
            <input type="date" style={inputStyle} value={form.memory_date || ""} onChange={(e) => set("memory_date", e.target.value)} />
          </Field>
          <Field label="Location">
            <input style={inputStyle} value={form.location || ""} onChange={(e) => set("location", e.target.value)} placeholder="Where?" />
          </Field>
        </div>

        <PillGroup label="Memory Type" value={form.memory_type || "regular"} onChange={(v) => set("memory_type", v)} options={TYPE_OPTIONS.filter((o) => o.value !== "all").map((o) => ({ value: o.value, label: `${TYPE_META[o.value].emoji} ${o.label}` }))} />

        <PillGroup label="Visibility" value={form.visibility || "shared"} onChange={(v) => set("visibility", v)} options={VISIBILITY_OPTIONS} />

        {form.visibility === "scheduled" && (
          <Field label="Unlock At *">
            <input type="datetime-local" style={inputStyle} value={form.unlock_at || ""} onChange={(e) => set("unlock_at", e.target.value)} />
          </Field>
        )}

        <Field label="Tags">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
            {tags.map((tag) => {
              const on = form.tag_ids && form.tag_ids.includes(tag.id)
              return (
                <motion.button
                  key={tag.id}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  onClick={() => toggleTag(tag.id)}
                  style={{
                    padding: "0.3rem 0.7rem", borderRadius: "999px", fontSize: "0.72rem",
                    fontFamily: "var(--font-sans)", cursor: "pointer",
                    border: "1px solid rgb(var(--rose-rgb) / 0.25)",
                    background: on ? "#F6B5C8" : "rgba(255,255,255,0.4)",
                    color: on ? "#fff" : "rgb(var(--wine-rgb) / 0.6)",
                  }}
                >
                  #{tag.name}
                </motion.button>
              )
            })}

            <div
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.3rem",
                padding: "0.3rem 0.7rem", borderRadius: "999px",
                border: "1px dashed rgb(var(--rose-rgb) / 0.45)",
                background: "var(--color-blush-light)",
                color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
              }}
            >
              <span style={{ fontSize: "0.72rem", color: "var(--color-rose)", lineHeight: 1 }}>+</span>
              <input
                type="text"
                placeholder="New tag... press Enter"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    createTag()
                  }
                }}
                style={{
                  border: "none", outline: "none", background: "transparent", width: "9rem",
                  fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "var(--color-wine-deep)",
                }}
              />
            </div>
          </div>
        </Field>

        <Field label="Collection (optional)">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
            {collections.map((c) => {
              const active = form.collection_id === c.id
              return (
                <motion.button
                  key={c.id}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => set("collection_id", active ? null : c.id)}
                  style={{
                    padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.72rem",
                    fontFamily: "var(--font-sans)", cursor: "pointer",
                    border: "1px solid rgb(var(--rose-rgb) / 0.25)",
                    background: active ? "linear-gradient(135deg, #E889A7, #D66588)" : "rgba(255,255,255,0.4)",
                    color: active ? "#fff" : "rgb(var(--wine-rgb) / 0.6)",
                  }}
                >
                  <FolderHeart size={16} style={{ color: "white" }} /> {c.name}
                </motion.button>
              )
            })}

            {!creatingCollection ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setCreatingCollection(true)}
                style={{
                  padding: "0.3rem 0.75rem", borderRadius: "999px", fontSize: "0.72rem",
                  fontFamily: "var(--font-sans)", cursor: "pointer",
                  border: "1px dashed rgb(var(--rose-rgb) / 0.45)",
                  background: "var(--color-blush-light)",
                  color: "var(--color-rose)",
                }}
              >
                + Create new collection
              </motion.button>
            ) : (
              <div
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.3rem",
                  padding: "0.3rem 0.75rem", borderRadius: "999px",
                  border: "1px dashed rgb(var(--rose-rgb) / 0.45)",
                  background: "var(--color-blush-light)",
                  color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
                }}
              >
                <span style={{ fontSize: "0.72rem", color: "var(--color-rose)", lineHeight: 1 }}>+</span>
                <input
                  type="text"
                  autoFocus
                  placeholder="Collection name... press Enter"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      await handleCreateCollection()
                    }
                    if (e.key === "Escape") {
                      setCreatingCollection(false)
                      setNewCollectionName("")
                    }
                  }}
                  style={{
                    border: "none", outline: "none", background: "transparent", width: "11rem",
                    fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "var(--color-wine-deep)",
                  }}
                />
              </div>
            )}
          </div>
        </Field>

        <p className="section-eyebrow">MEDIA (optional)</p>

        {existingMediaUrls.length > 0 && (
          <div style={{ marginBottom: "0.75rem" }}>
            <p style={{
              fontSize: "0.7rem",
              color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
              marginBottom: "0.5rem",
              textTransform: "uppercase",
              letterSpacing: "0.1em"
            }}>
              Existing Images
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {existingMediaUrls.map((url, i) => (
                <div key={i} style={{ position: "relative" }}>
                  <img
                    src={url}
                    style={{
                      width: "72px",
                      height: "72px",
                      objectFit: "cover",
                      borderRadius: "0.5rem",
                      border: "1px solid var(--color-blush)"
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setExistingMediaUrls(prev => prev.filter((_, idx) => idx !== i))}
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "-6px",
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      background: "var(--color-rose)",
                      color: "white",
                      border: "none",
                      fontSize: "10px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Images & Videos */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          marginTop: "0.5rem"
        }}>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            style={{ display: "none" }}
            ref={fileInputRef}
            onChange={onFileSelect}
          />
          {/* Row 1: Add Photos + Import from Drive */}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={selectedFiles.length >= 5}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                padding: "0.625rem 1rem",
                border: "1.5px dashed var(--color-blush-mid)",
                borderRadius: "0.75rem",
                background: "var(--color-blush-light)",
                color: "var(--color-wine)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                cursor: "pointer",
              }}
            >
              📎 Add Photos/Videos
            </button>

            <button
              type="button"
              onClick={openDrivePicker}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                padding: "0.625rem 1rem",
                border: "1.5px dashed var(--color-blush-mid)",
                borderRadius: "0.75rem",
                background: "rgb(var(--surface-rgb))",
                color: "var(--color-wine)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                cursor: "pointer",
              }}
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg"
                style={{ width: "16px", height: "16px" }}
                alt="Drive"
              />
              Import from Drive
            </button>
          </div>
          {selectedFiles.length >= 5 && (
            <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "var(--color-rose-deep)" }}>
              Max 5 files
            </p>
          )}

          {selectedFiles.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
              {selectedFiles.map((file, index) => (
                <motion.div
                  key={`${file.name}-${index}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: "relative",
                    borderRadius: "0.75rem",
                    overflow: "hidden",
                    border: "1px solid rgb(var(--rose-rgb) / 0.3)",
                    background: "#241d29",
                  }}
                >
                  {file.type.startsWith("image") ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt=""
                      style={{ width: "100%", maxWidth: "100%", height: "80px", objectFit: "cover", display: "block", boxSizing: "border-box" }}
                    />
                  ) : (
                    <div
                      style={{
                        height: "80px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.2rem",
                      }}
                    >
                      <span style={{ fontSize: "1.3rem", lineHeight: 1 }}>🎬</span>
                      <span
                        style={{
                          maxWidth: "92%",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          fontFamily: "var(--font-sans)",
                          fontSize: "0.55rem",
                          color: "rgba(255,255,255,0.85)",
                        }}
                      >
                        {file.name}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveFile(index)}
                    aria-label="Remove file"
                    style={{
                      position: "absolute",
                      top: "0.25rem",
                      right: "0.25rem",
                      width: "1.1rem",
                      height: "1.1rem",
                      borderRadius: "50%",
                      border: "none",
                      background: "rgba(84,43,59,0.78)",
                      color: "#fff",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 0,
                      fontSize: "0.6rem",
                      lineHeight: 1,
                    }}
                  >
                    ✕
                  </button>
                </motion.div>
              ))}
            </div>
          )}
          {/* Row 2: Record Voice */}
          <div>
            {!isRecording && !voiceBlob && (
              <button
                type="button"
                onClick={onStartRecording}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  padding: "0.625rem 1rem",
                  border: "1.5px dashed var(--color-blush-mid)",
                  borderRadius: "0.75rem",
                  background: "var(--color-blush-light)",
                  color: "var(--color-wine)",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  cursor: "pointer",
                }}
              >
                🎙 Record Voice
              </button>
            )}
            {isRecording && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <span style={{ color: "var(--color-rose)", fontSize: "0.875rem" }}>
                  🔴 Recording... {recordingSeconds}s
                </span>
                <button type="button" onClick={onStopRecording} className="btn-ghost">⏹ Stop</button>
              </div>
            )}
            {voiceBlob && !isRecording && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <audio controls src={URL.createObjectURL(voiceBlob)} style={{ flex: 1, height: "32px" }} />
                <button type="button" onClick={onClearVoice} className="btn-ghost">🗑</button>
              </div>
            )}
          </div>
        </div>

        <SubmitRow label={form.id ? "Save Changes" : "Add Memory"} submitting={submitting} onCancel={onClose} />
      </form>
    </Modal>
  )
}
// ─── Add Milestone modal ────────────────────────────────
function MilestoneModal({ form, setForm, onSubmit, submitting, onClose }) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Modal title="Add Milestone" eyebrow="Our Journey" onClose={onClose}>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Title *">
          <input style={inputStyle} value={form.title || ""} onChange={(e) => set("title", e.target.value)} placeholder="The first time we..." />
        </Field>

        <Field label="Description">
          <textarea rows={3} style={inputStyle} value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="A little about the moment..." />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <Field label="Date *">
            <input type="date" style={inputStyle} value={form.milestone_date || ""} onChange={(e) => set("milestone_date", e.target.value)} />
          </Field>
          <Field label="Category">
            <select style={inputStyle} value={form.category || "custom"} onChange={(e) => set("category", e.target.value)}>
              {MILESTONE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        </div>

        <SubmitRow label="Add Milestone" submitting={submitting} onCancel={onClose} />
      </form>
    </Modal>
  )
}

// ─── Add Collection modal ───────────────────────────────
function CollectionModal({ form, setForm, onSubmit, submitting, onClose }) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Modal title="New Collection" eyebrow="Curated" onClose={onClose}>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Name *">
          <input style={inputStyle} value={form.name || ""} onChange={(e) => set("name", e.target.value)} placeholder="Sunset walks" />
        </Field>

        <Field label="Description">
          <textarea rows={3} style={inputStyle} value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="What belongs here..." />
        </Field>

        <SubmitRow label="Add Collection" submitting={submitting} onCancel={onClose} />
      </form>
    </Modal>
  )
}

// ─── Add Quote modal ────────────────────────────────────
function QuoteModal({ form, setForm, onSubmit, submitting, onClose }) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Modal title="Add Quote" eyebrow="Words" onClose={onClose}>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Quote *">
          <textarea rows={3} style={inputStyle} value={form.content || ""} onChange={(e) => set("content", e.target.value)} placeholder="Something one of you said..." />
        </Field>

        <Field label="Said By *">
          <PillGroup label="" value={form.said_by || QUOTE_SPEAKERS[0]} onChange={(v) => set("said_by", v)} options={QUOTE_SPEAKERS.map((n) => ({ value: n, label: n }))} />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <Field label="Context">
            <input style={inputStyle} value={form.context || ""} onChange={(e) => set("context", e.target.value)} placeholder="Where / when it was said" />
          </Field>
          <Field label="Date">
            <input type="date" style={inputStyle} value={form.quote_date || ""} onChange={(e) => set("quote_date", e.target.value)} />
          </Field>
        </div>

        <SubmitRow label="Add Quote" submitting={submitting} onCancel={onClose} />
      </form>
    </Modal>
  )
}
// ─── Main page ──────────────────────────────────────────
const FORM_DEFAULTS = {
  memory: () => ({
    id: null, title: "", description: "", memory_date: todayISO(), location: "",
    memory_type: "regular", visibility: "shared", unlock_at: "", tag_ids: [],
    collection_id: null,
  }),
  milestone: () => ({ title: "", description: "", milestone_date: todayISO(), category: "first_message" }),
  collection: () => ({ name: "", description: "" }),
  quote: () => ({ content: "", said_by: "Abrar", context: "", quote_date: "" }),
}

export default function Memories() {
  const [currentUserId, setCurrentUserId] = useState(null)
  const [memories, setMemories] = useState([])
  const [motd, setMotd] = useState(null)
  const [onThisDay, setOnThisDay] = useState([])
  const [tags, setTags] = useState([])
  const [collections, setCollections] = useState([])
  const [milestones, setMilestones] = useState([])
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [activeType, setActiveType] = useState("all")
  const [viewMode, setViewMode] = useState("grid")
  const [activeTags, setActiveTags] = useState(() => new Set())
  const [searchTerm, setSearchTerm] = useState("")
  const [activeModal, setActiveModal] = useState(null)
  const [form, setForm] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [todayKey] = useState(() => new Date().toDateString())
  const [selectedFiles, setSelectedFiles] = useState([]) // File objects
  const [existingMediaUrls, setExistingMediaUrls] = useState([]) // URLs already saved on the memory (edit mode)
  const [voiceBlob, setVoiceBlob] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const recorderRef = useRef(null)
  const recordingTimerRef = useRef(null)
  const fileInputRef = useRef(null)
  const googleTokenRef = useRef(null)

  // ─── Google Drive import ────────────────────────────────
  function loadGooglePicker(callback) {
    window.gapi.load("picker", callback)
  }

  function openDrivePicker() {
    // Step 1: Get OAuth token
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_PICKER_SCOPE,
      callback: (tokenResponse) => {
        if (tokenResponse.error) return
        googleTokenRef.current = tokenResponse.access_token
        // Step 2: Load picker
        loadGooglePicker(() => {
          const picker = new window.google.picker.PickerBuilder()
            .addView(window.google.picker.ViewId.DOCS_IMAGES)
            .addView(window.google.picker.ViewId.DOCS_VIDEOS)
            .setOAuthToken(tokenResponse.access_token)
            .setCallback(onDrivePickerCallback)
            .setTitle("Select from Google Drive")
            .build()
          picker.setVisible(true)
        })
      }
    })
    client.requestAccessToken()
  }

  async function onDrivePickerCallback(data) {
    if (data.action !== window.google.picker.Action.PICKED) return

    const files = data.docs
    setSubmitting(true)

    try {
      for (const driveFile of files) {
        // Download from Drive
        const driveRes = await fetch(
          `https://www.googleapis.com/drive/v3/files/${driveFile.id}?alt=media`,
          { headers: { Authorization: `Bearer ${googleTokenRef.current}` } }
        )
        const blob = await driveRes.blob()
        const file = new File([blob], driveFile.name, { type: driveFile.mimeType })

        // Add to selectedFiles preview — uploaded to Supabase by the
        // existing submit flow (submitMemory → uploadToStorage).
        setSelectedFiles(prev => [...prev, file].slice(0, 5))
      }
    } catch (err) {
      console.error("Drive import error:", err)
    } finally {
      setSubmitting(false)
    }
  }

  // Runs once on mount only — fetches everything via the shared helper.
  // A cancelled flag short-circuits state updates if the component unmounts.
  // No useCallback / setTimeout, so this never triggers a reload loop.
  useEffect(() => {
    let cancelled = false

    async function fetchAll() {
      try {
        setError(false)
        // Fetch current user
        const userRes = await fetch(`${API}/auth/me`, { headers: headers() })
        const userData = await userRes.json()
        setCurrentUserId(userData.data?.id || null)
        const data = await fetchAllData()
        if (cancelled) return
        setMemories(data.memories)
        setMotd(data.motd)
        setOnThisDay(data.onThisDay)
        setTags(data.tags)
        setCollections(data.collections)
        setMilestones(data.milestones)
        setQuotes(data.quotes)
      } catch (err) {
        if (!cancelled) {
          console.error(err)
          setError(true)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAll()
    return () => { cancelled = true }
  }, [])

  // Plain refetch helper used after a create / update / delete succeeds.
  // Only called from event handlers, so it can't start a render loop.
  const refresh = async () => {
    try {
      setError(false)
      const data = await fetchAllData()
      setMemories(data.memories)
      setMotd(data.motd)
      setOnThisDay(data.onThisDay)
      setTags(data.tags)
      setCollections(data.collections)
      setMilestones(data.milestones)
      setQuotes(data.quotes)
    } catch (err) {
      console.error(err)
      setError(true)
    }
  }
const openModal = (name, prefill) => {
    setForm({ ...FORM_DEFAULTS[name](), ...(prefill || {}) })
    setActiveModal(name)
  }

  const closeModal = () => {
    if (submitting) return
    setActiveModal(null)
    setForm(null)
    setExistingMediaUrls([])
    resetMedia()
  }

  const startEdit = (memory) => {
    setSelectedFiles([]) // can't pre-populate File objects, show count instead
    setExistingMediaUrls(memory.media_urls || [])
    openModal("memory", {
      id: memory.id,
      title: memory.title,
      description: memory.description || "",
      memory_date: (memory.memory_date || todayISO()).slice(0, 10),
      location: memory.location || "",
      memory_type: memory.memory_type || "regular",
      visibility: memory.visibility || "shared",
      unlock_at: memory.unlock_at ? String(memory.unlock_at).slice(0, 16) : "",
      tag_ids: Array.isArray(memory.tag_ids) ? memory.tag_ids : [],
      media_urls: Array.isArray(memory.media_urls) ? memory.media_urls : [],
      media_types: Array.isArray(memory.media_types) ? memory.media_types : [],
    })
  }

  // ── Media handlers (photos / videos / voice) ──
  function handleFileSelect(e) {
    const files = Array.from(e.target.files)
    setSelectedFiles(prev => [...prev, ...files].slice(0, 5))
  }

  function removeFile(index) {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream)
    const chunks = []
    recorder.ondataavailable = e => chunks.push(e.data)
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/webm" })
      setVoiceBlob(blob)
      setIsRecording(false)
      setRecordingSeconds(0)
      clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
      stream.getTracks().forEach((t) => t.stop())
    }
    recorder.start()
    recorderRef.current = recorder
    setIsRecording(true)
    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds(s => s + 1)
    }, 1000)
  }

  function stopRecording() {
    recorderRef.current?.stop()
  }

  // Clears media state; also releases mic + timer if a recording is live.
  function resetMedia() {
    if (recorderRef.current) {
      recorderRef.current.onstop = null
      try {
        if (recorderRef.current.state !== "inactive") recorderRef.current.stop()
        if (recorderRef.current.stream) recorderRef.current.stream.getTracks().forEach((t) => t.stop())
      } catch {
        /* noop */
      }
      recorderRef.current = null
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
    }
    setSelectedFiles([])
    setVoiceBlob(null)
    setIsRecording(false)
    setRecordingSeconds(0)
  }

  const submitMemory = async (e) => {
    e.preventDefault()
    if (!form.title || !form.title.trim() || !form.memory_date) return
    if (form.visibility === "scheduled" && !form.unlock_at) {
      window.alert("Please set an unlock time for scheduled memories.")
      return
    }
    const body = {
      title: form.title.trim(),
      description: form.description?.trim() || null,
      memory_date: form.memory_date,
      location: form.location?.trim() || null,
      visibility: form.visibility,
      unlock_at: form.visibility === "scheduled" && form.unlock_at ? new Date(form.unlock_at).toISOString() : null,
      memory_type: form.memory_type,
      tag_ids: form.tag_ids || [],
    }
    setSubmitting(true)
    try {
      // Upload media first, then create/update the memory with the URLs.
      const uploadedUrls = []
      const uploadedTypes = []
      for (const file of selectedFiles) {
        const folder = file.type.startsWith("image") ? "images" : "videos"
        const url = await uploadToStorage(file, folder)
        uploadedUrls.push(url)
        uploadedTypes.push(file.type.startsWith("image") ? "image" : "video")
      }
      let voiceUrl = null
      if (voiceBlob) {
        const voiceFile = new File([voiceBlob], `voice-${Date.now()}.webm`, { type: "audio/webm" })
        voiceUrl = await uploadToStorage(voiceFile, "voice")
      }
      if (existingMediaUrls.length > 0 || uploadedUrls.length > 0 || voiceUrl) {
        body.media_urls = [...existingMediaUrls, ...uploadedUrls]
        body.media_types = [...(form.media_types || []).slice(0, existingMediaUrls.length), ...uploadedTypes]
        body.voice_url = voiceUrl
      }
      const res = form.id
        ? await apiSend("PATCH", `/memories/${form.id}`, body)
        : await apiSend("POST", "/memories", body)
      if (!res.ok) throw new Error("save failed")

      // Link the newly created memory to a selected collection (create only).
      if (!form.id && form.collection_id) {
        try {
          const j = await res.json()
          const newMemoryId = j?.data?.id ?? null
          if (newMemoryId) {
            await fetch(
              `${API}/memories/collections/${form.collection_id}/items`,
              {
                method: "POST",
                headers: headers(),
                body: JSON.stringify({ resource_type: "memory", resource_id: newMemoryId }),
              },
            )
          }
        } catch (linkErr) {
          console.error(linkErr)
        }
      }

      setSubmitting(false)
      setActiveModal(null)
      // refetch memories
      const memRes = await fetch(`${API}/memories`, { headers: headers() })
      const data = await memRes.json()
      setMemories(data.data || [])
      // reset form state
      setForm({})
      setSelectedFiles([])
      setExistingMediaUrls([])
      setVoiceBlob(null)
      setIsRecording(false)
      setRecordingSeconds(0)
    } catch (err) {
      console.error(err)
      window.alert("Couldn't save the memory. Try again.")
      setSubmitting(false)
    }
  }

  const submitMilestone = async (e) => {
    e.preventDefault()
    if (!form.title || !form.title.trim() || !form.milestone_date) return
    const body = {
      title: form.title.trim(),
      description: form.description?.trim() || null,
      milestone_date: form.milestone_date,
      category: form.category,
    }
    setSubmitting(true)
    try {
      const res = await apiSend("POST", "/memories/milestones/create", body)
      if (!res.ok) throw new Error("save failed")
      await refresh()
      setActiveModal(null)
      setForm(null)
    } catch (err) {
      console.error(err)
      window.alert("Couldn't save the milestone. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const submitCollection = async (e) => {
    e.preventDefault()
    if (!form.name || !form.name.trim()) return
    const body = { name: form.name.trim(), description: form.description?.trim() || null }
    setSubmitting(true)
    try {
      const res = await apiSend("POST", "/memories/collections/create", body)
      if (!res.ok) throw new Error("save failed")
      await refresh()
      setActiveModal(null)
      setForm(null)
    } catch (err) {
      console.error(err)
      window.alert("Couldn't save the collection. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const submitQuote = async (e) => {
    e.preventDefault()
    if (!form.content || !form.content.trim() || !form.said_by) return
    const body = {
      content: form.content.trim(),
      said_by: QUOTE_SPEAKERS.includes(form.said_by) ? form.said_by : QUOTE_SPEAKERS[0],
      context: form.context?.trim() || null,
      quote_date: form.quote_date || null,
    }
    setSubmitting(true)
    try {
      const res = await apiSend("POST", "/memories/quotes/create", body)
      if (!res.ok) throw new Error("save failed")
      await refresh()
      setActiveModal(null)
      setForm(null)
    } catch (err) {
      console.error(err)
      window.alert("Couldn't save the quote. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const deleteMemory = async (memory) => {
    if (!window.confirm(`Delete "${memory.title}"?`)) return
    try {
      const res = await apiSend("DELETE", `/memories/${memory.id}`)
      if (!res.ok) throw new Error("delete failed")
      await refresh()
    } catch (err) {
      console.error(err)
      window.alert("Couldn't delete the memory. Try again.")
    }
  }

  const handleToggleFavorite = async (memory) => {
    try {
      const res = await apiSend("PATCH", `/memories/${memory.id}`, {
        is_favorite: !memory.is_favorite,
      })
      if (!res.ok) throw new Error("toggle favorite failed")
      setMemories((prev) =>
        prev.map((m) =>
          m.id === memory.id ? { ...m, is_favorite: !m.is_favorite } : m
        )
      )
    } catch (err) {
      console.error(err)
      window.alert("Couldn't update favorite. Try again.")
    }
  }

  const toggleTag = (id) =>
    setActiveTags((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  // Creates a tag via API (or finds the existing one on a 409 conflict) and
  // returns the resolved tag object so the caller can auto-select it.
  const ensureTag = async (name) => {
    try {
      const res = await apiSend("POST", "/memories/tags/create", { name })
      if (res.ok) {
        const data = await res.json()
        const tag = data?.data ?? null
        if (tag && tag.id) {
          setTags((prev) => (prev.some((t) => t.id === tag.id) ? prev : [...prev, tag]))
          return tag
        }
        return null
      }
      if (res.status === 409) {
        // Tag already exists — find it by name and select it instead.
        const lower = name.toLowerCase()
        const found = tags.find((t) => String(t.name || "").toLowerCase() === lower)
        if (found) return found
        // Not in local cache yet — refresh the tag list, then find.
        const tRes = await apiFetch("/memories/tags/all")
        if (tRes.ok) {
          const j = await tRes.json()
          const fresh = (j.data ?? []).find((t) => String(t.name || "").toLowerCase() === lower)
          if (fresh) {
            setTags(j.data ?? [])
            return fresh
          }
        }
        return null
      }
      throw new Error("create tag failed")
    } catch (err) {
      console.error(err)
      return null
    }
  }

  // Creates a collection via API (or reuses an existing one with the same
  // name) and returns the resolved collection object for auto-selection.
  const ensureCollection = async (name) => {
    try {
      const lower = name.toLowerCase()
      const existing = collections.find((c) => String(c.name || "").toLowerCase() === lower)
      if (existing) return existing
      const res = await apiSend("POST", "/memories/collections/create", { name })
      if (!res.ok) throw new Error("create failed")
      const j = await res.json()
      const col = j?.data ?? null
      if (col && col.id) {
        setCollections((prev) => (prev.some((c) => c.id === col.id) ? prev : [...prev, col]))
        return col
      }
      return null
    } catch (err) {
      console.error(err)
      return null
    }
  }

  // Type filter, tag-pill filter (via tag_ids returned by the API), and live
  // search across title + tag names.
  const filteredMemories = useMemo(() => memories.filter((memory) => {
    // Type filter
    if (activeType === "favorites") return memory.is_favorite === true
    if (activeType !== "all" && memory.memory_type !== activeType) return false

    // Tag pill filter (activeTags set)
    if (activeTags.size > 0) {
      const hasTag = [...activeTags].some(tagId => memory.tag_ids?.includes(tagId))
      if (!hasTag) return false
    }

    // Search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      const titleMatch = memory.title?.toLowerCase().includes(term)
      const memoryTags = tags.filter(t => memory.tag_ids?.includes(t.id))
      const tagMatch = memoryTags.some(t => t.name?.toLowerCase().includes(term))
      const locationMatch = memory.location?.toLowerCase().includes(term)
      if (!titleMatch && !tagMatch && !locationMatch) return false
    }

    return true
  }), [memories, activeType, activeTags, searchTerm, tags])

  // Daily shuffle — Math.random() lives inside useMemo keyed on a stable todayKey
  // so it never runs during an unrelated render.
  const shuffledMilestones = useMemo(
    () => [...milestones].sort(() => Math.random() - 0.5), // eslint-disable-line react-hooks/purity
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [milestones, todayKey],
  )
if (loading) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <MemoriesHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <Camera size={30} style={{ color: "var(--color-rose)", margin: "0 auto 0.75rem" }} />
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
              Gathering our memories...
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <MemoriesHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginBottom: "1.25rem" }}>
              Couldn&apos;t load data. Try again.
            </p>
            <button onClick={() => refresh()} className="btn-ghost">Try again</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ minHeight: "100vh", overflowX: "hidden", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
      <MemoriesHeader />

      <main style={{ padding: "2rem 2.5rem 3rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Top section: Our Story + At a Glance */}
        <motion.div
          variants={fadeUp}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", alignItems: "stretch", width: "100%", maxWidth: "100%", boxSizing: "border-box", overflowX: "hidden", padding: "1.5rem 2rem" }}
        >
          <HeroStrip
            memories={memories}
            collections={collections}
            milestones={milestones}
            motd={motd}
            onThisDay={onThisDay}
          />
          <AtAGlance
            milestones={shuffledMilestones}
            collections={collections}
            quotes={quotes}
            onAddQuote={() => openModal("quote")}
            onNewCollection={() => openModal("collection")}
          />
        </motion.div>

        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          activeType={activeType}
          onTypeChange={setActiveType}
          tags={tags}
          activeTags={activeTags}
          onToggleTag={toggleTag}
          onAddMemory={() => openModal("memory")}
        />

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", paddingLeft: "2rem" }}>
          <button
            onClick={() => setViewMode("grid")}
            className={viewMode === "grid" ? "btn-primary" : "btn-ghost"}
            style={{ fontSize: "0.8rem", padding: "0.4rem 0.9rem" }}
          >
            ▦ Grid
          </button>
          <button
            onClick={() => setViewMode("timeline")}
            className={viewMode === "timeline" ? "btn-primary" : "btn-ghost"}
            style={{ fontSize: "0.8rem", padding: "0.4rem 0.9rem" }}
          >
            ↕ Timeline
          </button>
        </div>

        {viewMode === "timeline" ? (
          <div style={{ position: "relative", paddingLeft: "2rem", paddingRight: "2rem" }}>
            <div style={{
              position: "absolute",
              left: "0.5rem",
              top: 0, bottom: 0,
              width: "2px",
              background: "linear-gradient(to bottom, var(--color-blush-mid), transparent)",
            }} />
            {Object.entries(
              filteredMemories.reduce((acc, m) => {
                const year = new Date(m.memory_date).getFullYear()
                if (!acc[year]) acc[year] = []
                acc[year].push(m)
                return acc
              }, {})
            ).sort(([a], [b]) => b - a).map(([year, mems]) => (
              <div key={year} style={{ marginBottom: "2rem" }}>
                <div style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.5rem",
                  color: "var(--heading-color)",
                  marginBottom: "1rem",
                  fontWeight: 600,
                }}>
                  {year}
                </div>
                {mems.map(memory => (
                  <div key={memory.id} style={{
                    display: "flex",
                    gap: "1rem",
                    marginBottom: "1rem",
                    position: "relative",
                  }}>
                    <div style={{
                      position: "absolute",
                      left: "-1.6rem",
                      top: "1rem",
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "var(--color-rose)",
                      border: "2px solid white",
                      boxShadow: "0 0 0 2px var(--color-blush-mid)",
                    }} />
                    <div className="glass-card" style={{ flex: 1, padding: "1rem" }}>
                      {memory.media_urls?.[0] && (
                        <img src={memory.media_urls[0]} style={{
                          width: "100%", height: "120px", objectFit: "cover",
                          borderRadius: "0.75rem", marginBottom: "0.75rem"
                        }} />
                      )}
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)" }}>
                        {memory.title}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.25rem" }}>
                        {new Date(memory.memory_date).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
                        {memory.location && ` · 📍 ${memory.location}`}
                      </p>
                      {memory.description && (
                        <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginTop: "0.5rem" }}>
                          {memory.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          filteredMemories.length === 0 ? (
          <EmptyState hasMemories={memories.length > 0} onAdd={() => openModal("memory")} />
        ) : (
          <div style={{ columnWidth: "260px", columns: "260px", columnGap: "1rem", width: "100%", maxWidth: "100%", boxSizing: "border-box", overflowX: "hidden", padding: "0 2rem" }}>
            {filteredMemories.map((m) => (
              <MemoryCard
                key={m.id}
                memory={m}
                currentUserId={currentUserId}
                onEdit={startEdit}
                onDelete={deleteMemory}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ))}
      </main>

      <AnimatePresence>
        {activeModal === "memory" && form && (
          <MemoryModal
            form={form}
            setForm={setForm}
            tags={tags}
            collections={collections}
            onSubmit={submitMemory}
            submitting={submitting}
            onClose={closeModal}
            onTagCreated={ensureTag}
            onCreateCollection={ensureCollection}
            openDrivePicker={openDrivePicker}
            existingMediaUrls={existingMediaUrls}
            setExistingMediaUrls={setExistingMediaUrls}
            selectedFiles={selectedFiles}
            voiceBlob={voiceBlob}
            isRecording={isRecording}
            recordingSeconds={recordingSeconds}
            fileInputRef={fileInputRef}
            onFileSelect={handleFileSelect}
            onRemoveFile={removeFile}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            onClearVoice={() => setVoiceBlob(null)}
          />
        )}
        {activeModal === "milestone" && form && (
          <MilestoneModal form={form} setForm={setForm} onSubmit={submitMilestone} submitting={submitting} onClose={closeModal} />
        )}
        {activeModal === "collection" && form && (
          <CollectionModal form={form} setForm={setForm} onSubmit={submitCollection} submitting={submitting} onClose={closeModal} />
        )}
        {activeModal === "quote" && form && (
          <QuoteModal form={form} setForm={setForm} onSubmit={submitQuote} submitting={submitting} onClose={closeModal} />
        )}
      </AnimatePresence>
    </motion.div>
  )
}