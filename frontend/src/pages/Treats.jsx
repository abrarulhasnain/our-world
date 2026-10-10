import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, X } from "lucide-react"
import { getCurrentUserName } from "../utils/currentUser"

// ─── API ────────────────────────────────────────────────
const API = "http://localhost:8000/api/v1"
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990" // Abrar
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb" // Manahil
const PARTNER_NAME = "Manahil"
const MY_NAME = "Abrar"
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

const TABS = [
  { value: "gifts", label: "🎁 Gifts" },
  { value: "wishlist", label: "📋 Wishlist" },
  { value: "surprise", label: "🎉 Surprise" },
  { value: "stats", label: "📊 Stats" },
]

// ─── Animations ────────────────────────────────────────
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
}

// ─── Helpers ───────────────────────────────────────────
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
  if (Number.isNaN(n) || n === 0) return ""
  return `PKR ${n.toLocaleString()}`
}

// Converts an ISO timestamp into the value format used by <input type="datetime-local">.
function toLocalInputValue(iso) {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const pad = (n) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function daysUntil(iso) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return Math.ceil((d - new Date()) / 86400000)
}

const emptyGiftForm = {
  title: "", description: "", recipient_id: PARTNER_ID,
  estimated_cost: "", visibility: "secret", unlock_at: "",
  occasion: "", is_wishlist: false,
}
const emptyWishlistForm = { title: "", description: "", priority: 3 }

// Fetches the current user + treats module in parallel (no state — pure fetch helper).
async function fetchTreatsData() {
  const userRes = await fetch(`${API}/auth/me`, { headers: headers() })
  const userData = await userRes.json()
  const uid = userData.data?.id || CURRENT_USER_ID

  const [giftsRes, wishlistRes, statsRes, calendarRes] = await Promise.all([
    fetch(`${API}/treats/gifts`, { headers: headers() }),
    fetch(`${API}/treats/wishlist`, { headers: headers() }),
    fetch(`${API}/treats/stats`, { headers: headers() }),
    fetch(`${API}/treats/calendar`, { headers: headers() }),
  ])
  if (!giftsRes.ok || !wishlistRes.ok || !statsRes.ok || !calendarRes.ok) {
    throw new Error("A treats endpoint failed")
  }
  const [giftsJson, wishlistJson, statsJson, calendarJson] = await Promise.all([
    giftsRes.json(), wishlistRes.json(), statsRes.json(), calendarRes.json(),
  ])
  return {
    uid,
    gifts: Array.isArray(giftsJson.data) ? giftsJson.data : [],
    wishlist: Array.isArray(wishlistJson.data) ? wishlistJson.data : [],
    stats: statsJson.data || {},
    calendar: Array.isArray(calendarJson.data) ? calendarJson.data : [],
  }
}

// ─── Header (same pattern as other pages) ──────────────
function TreatsHeader({ userName = getCurrentUserName() }) {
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
        <p style={{
          fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.4)",
          textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "0.25rem",
        }}>
          {greeting}
        </p>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)",
        }}>
          Treats &amp; Gifts <span style={{ color: "var(--color-rose)" }}>🎁</span>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--color-wine-deep)" }}>
            Our World <span style={{ color: "var(--color-rose)" }}>♡</span>
          </p>
        </div>
        <div style={{
          width: "2.75rem", height: "2.75rem", borderRadius: "0.9rem",
          background: "linear-gradient(135deg, #E889A7, #D66588)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontWeight: 600, fontSize: "1rem", boxShadow: "var(--shadow-soft)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

// ─── Tab bar ───────────────────────────────────────────
function TabBar({ activeTab, onChange }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", padding: "1.25rem 2.5rem 0" }}>
      {TABS.map((t) => {
        const active = activeTab === t.value
        return (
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
              border: "1px solid rgba(214,101,136,0.3)",
              background: active ? "linear-gradient(135deg, #E889A7, #D66588)" : "transparent",
              color: active ? "#fff" : "rgba(113,57,77,0.75)",
              boxShadow: active ? "0 4px 14px rgba(214,101,136,0.3)" : "none",
            }}
          >
            {t.label}
          </motion.button>
        )
      })}
    </div>
  )
}

// ─── Shared modal UI ───────────────────────────────────
function Modal({ title, eyebrow, onClose, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(84,43,59,0.3)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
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
            border: "none", background: "rgba(255,240,244,0.8)", color: "rgba(113,57,77,0.6)",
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
      <span style={{
        fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500,
        letterSpacing: "0.04em", color: "rgba(113,57,77,0.6)", textTransform: "uppercase",
      }}>
        {label}
      </span>
      {children}
    </label>
  )
}

function PillGroup({ label, value, options, onChange }) {
  return (
    <div>
      <span style={{
        fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500,
        letterSpacing: "0.04em", color: "rgba(113,57,77,0.6)", textTransform: "uppercase",
      }}>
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
                border: "1px solid rgba(214,101,136,0.35)",
                background: active ? "linear-gradient(135deg, #E889A7, #D66588)" : "transparent",
                color: active ? "#fff" : "rgba(113,57,77,0.7)",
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

const inputStyle = {
  width: "100%",
  padding: "0.6rem 0.85rem",
  borderRadius: "0.7rem",
  border: "1.5px solid rgba(255,212,224,0.8)",
  background: "rgba(255,248,250,0.85)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.85rem",
  color: "var(--color-wine-deep)",
  outline: "none",
}

// ─── Gift card (planning + for me) ─────────────────────
function GiftCard({ gift, currentUserId, onEdit, onDelete }) {
  const isPlanning = gift.created_by === currentUserId
  const unlockDate = gift.unlock_at ? new Date(gift.unlock_at) : null
  const revealed = gift.visibility === "visible" || (unlockDate && unlockDate <= new Date())
  const daysLeft = daysUntil(gift.unlock_at)
  const recipient = gift.recipient_id === currentUserId ? `For ${MY_NAME}` : `For ${PARTNER_NAME}`
  const cost = formatPKR(gift.estimated_cost)

  const visibilityBadge =
    gift.visibility === "visible"
      ? { text: "👁 Visible", bg: "#FFD4E0", color: "#71394D" }
      : { text: "🔒 Secret", bg: "#EBDDBB", color: "#7A5B1E" }

  const cardBody = (
    <>
      {/* Top row: emoji + occasion + visibility */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
        <span style={{ fontSize: "1.1rem" }}>🎁</span>
        {gift.occasion && (
          <span style={{
            fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 600, letterSpacing: "0.04em",
            padding: "0.18rem 0.55rem", borderRadius: "999px", background: "rgba(155,145,210,0.18)",
            color: "#5B55A8", textTransform: "uppercase",
          }}>
            {gift.occasion}
          </span>
        )}
        <span style={{
          fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 600, letterSpacing: "0.04em",
          padding: "0.18rem 0.55rem", borderRadius: "999px",
          background: visibilityBadge.bg, color: visibilityBadge.color,
        }}>
          {visibilityBadge.text}
        </span>
        {!isPlanning && revealed && (
          <span style={{
            fontSize: "0.62rem", fontFamily: "var(--font-sans)", fontWeight: 600, letterSpacing: "0.04em",
            padding: "0.18rem 0.55rem", borderRadius: "999px", background: "#DFF2E3", color: "#2F7D4F",
          }}>
            ✨ Revealed
          </span>
        )}
      </div>

      <h4 className="display-heading" style={{ fontSize: "1.15rem", margin: "0.55rem 0 0.3rem", fontWeight: 600 }}>
        {gift.title}
      </h4>

      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgba(113,57,77,0.65)" }}>
        {recipient}
      </p>

      {gift.description && (
        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", marginTop: "0.4rem", lineHeight: 1.5 }}>
          {gift.description}
        </p>
      )}

      {(cost || gift.unlock_at) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center", marginTop: "0.6rem" }}>
          {cost && (
            <span style={{
              fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 600, color: "#C04570",
              background: "rgba(232,137,167,0.14)", padding: "0.2rem 0.6rem", borderRadius: "999px",
            }}>
              {cost}
            </span>
          )}
          {gift.unlock_at && (
            <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.55)" }}>
              🔐 Unlocks on {formatDate(gift.unlock_at)}
            </span>
          )}
        </div>
      )}

      {isPlanning && (
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.8rem" }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem" }}
            onClick={() => onEdit(gift)}
          >
            ✏️ Edit
          </button>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem", color: "#C04570", borderColor: "rgba(192,69,112,0.35)" }}
            onClick={() => onDelete(gift)}
          >
            🗑 Delete
          </button>
        </div>
      )}
    </>
  )

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="glass-card"
      style={{ padding: "1.25rem", display: "flex", flexDirection: "column", height: "100%" }}
    >
      {!isPlanning && !revealed ? (
        <div style={{ position: "relative" }}>
          <div style={{ filter: "blur(8px)", userSelect: "none", pointerEvents: "none", opacity: 0.55 }} aria-hidden="true">
            {cardBody}
          </div>
          <div style={{
            position: "absolute", inset: 0, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: "0.5rem", textAlign: "center", padding: "1rem",
          }}>
            <motion.span
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              style={{ fontSize: "2rem" }}
            >
              🎁
            </motion.span>
            <p style={{
              fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 600,
              color: "var(--color-wine-deep)", textShadow: "0 1px 3px rgba(255,255,255,0.8)",
            }}>
              A surprise awaits...
            </p>
            {daysLeft != null && (
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgba(113,57,77,0.6)" }}>
                {daysLeft <= 0 ? "Reveals today 💝" : daysLeft === 1 ? "Reveals in 1 day" : `Reveals in ${daysLeft} days`}
              </p>
            )}
          </div>
        </div>
      ) : (
        cardBody
      )}
    </motion.div>
  )
}

// ─── Wishlist card ─────────────────────────────────────
function WishlistCard({ item, partnerView = false, onDelete, onGifted }) {
  const isGifted = item.status === "gifted" || item.status === "fulfilled"
  const priority = Number(item.priority) || 0
  const stars = Array.from({ length: 5 }, (_, i) => i + 1 <= priority)

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
      className="glass-card"
      style={{ padding: "1.25rem", display: "flex", flexDirection: "column", height: "100%" }}
    >
      <div style={{ display: "flex", gap: "0.2rem", marginBottom: "0.5rem" }}>
        {stars.map((filled, i) => (
          <span key={i} style={{ fontSize: "0.9rem", lineHeight: 1, opacity: filled ? 1 : 0.35 }}>
            {filled ? "⭐" : "☆"}
          </span>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
        <h4 className="display-heading" style={{ fontSize: "1.05rem", fontWeight: 600 }}>{item.title}</h4>
        <span style={{
          fontSize: "0.6rem", fontFamily: "var(--font-sans)", fontWeight: 600, whiteSpace: "nowrap",
          padding: "0.2rem 0.55rem", borderRadius: "999px",
          background: isGifted ? "#DFF2E3" : "#FFD4E0",
          color: isGifted ? "#2F7D4F" : "#71394D",
        }}>
          {isGifted ? "🎁 Gifted!" : "Wished for"}
        </span>
      </div>

      {item.description && (
        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "rgba(113,57,77,0.55)", marginTop: "0.4rem", lineHeight: 1.5 }}>
          {item.description}
        </p>
      )}

      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "auto", paddingTop: "0.8rem" }}>
        {partnerView && !isGifted && (
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem" }}
            onClick={() => onGifted(item)}
          >
            🎀 Mark as Gifted
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: "0.28rem 0.75rem", fontSize: "0.72rem", color: "#C04570", borderColor: "rgba(192,69,112,0.35)", marginLeft: "auto" }}
            onClick={() => onDelete(item)}
          >
            🗑 Delete
          </button>
        )}
      </div>
    </motion.div>
  )
}

// Column wrapper for the two side-by-side wishlist lists.
function WishlistColumn({ eyebrow, title, items, partnerView = false, onAdd, onDelete, onGifted }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
        <div>
          {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
          <h3 className="display-heading" style={{ fontSize: "1.25rem", marginTop: "0.2rem" }}>{title}</h3>
        </div>
        {onAdd && (
          <button className="btn-primary" onClick={onAdd} style={{ fontSize: "0.8rem" }}>
            <Plus size={14} /> Add to Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <motion.div variants={fadeUp} className="glass-card" style={{ padding: "2rem 1.25rem", textAlign: "center", border: "2px dashed rgba(246,181,200,0.7)" }}>
          <p style={{ fontSize: "1.6rem" }}>{partnerView ? "🌷" : "✨"}</p>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "rgba(113,57,77,0.55)", marginTop: "0.4rem" }}>
            {partnerView ? "No wishes here yet" : "Your wishlist is empty"}
          </p>
        </motion.div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          {items.map((item) => (
            <WishlistCard key={item.id} item={item} partnerView={partnerView} onDelete={onDelete} onGifted={onGifted} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Surprise tab ──────────────────────────────────────
function SurpriseSection({ items, currentUserId, handleSurprise, surpriseLoading, surpriseMessage }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {/* Surprise button section */}
      <div className="glass-card" style={{
        padding: "3rem 2rem",
        textAlign: "center",
        marginBottom: "2rem",
        background: "linear-gradient(135deg, #FFF0F4, #FFE8EF)",
      }}>
        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🎉</div>
        <h3 style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          color: "var(--color-wine-deep)",
          marginBottom: "0.5rem"
        }}>
          Surprise {currentUserId === CURRENT_USER_ID ? PARTNER_NAME : MY_NAME}!
        </h3>
        <p style={{
          fontSize: "0.875rem",
          color: "rgba(113,57,77,0.5)",
          marginBottom: "1.5rem"
        }}>
          Send a random treat surprise — keep the love alive! 🌹
        </p>
        <button
          onClick={handleSurprise}
          disabled={surpriseLoading}
          className="btn-primary"
          style={{ fontSize: "1rem", padding: "0.75rem 2rem" }}
        >
          {surpriseLoading ? "Sending... 💫" : "🎉 Surprise!"}
        </button>
        {surpriseMessage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: "1.5rem",
              padding: "1rem",
              background: "white",
              borderRadius: "1rem",
              border: "1px solid var(--color-blush)",
              fontSize: "0.875rem",
              color: "var(--color-wine)",
              fontStyle: "italic"
            }}
          >
            {surpriseMessage}
          </motion.div>
        )}
      </div>

      <TreatCalendar items={items} />
    </div>
  )
}

// ─── Treat calendar (history / upcoming treats) ────────
function TreatCalendar({ items }) {
  return (
        <div>
      <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>TREAT HISTORY</p>
      {items && items.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {items.map(treat => (
            <div key={treat.id} className="glass-card" style={{ padding: "1rem", display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{
                width: "40px", height: "40px", borderRadius: "0.75rem",
                background: "var(--color-blush-light)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.25rem"
              }}>
                🍦
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--color-wine-deep)" }}>
                  {treat.title}
                </p>
                <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)" }}>
                  {treat.status === "owed" ? "⏳ Pending" : "✅ Done"} ·{" "}
                  {treat.due_date ? new Date(treat.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "No due date"}
                </p>
              </div>
              <div style={{
                fontSize: "0.7rem",
                padding: "0.2rem 0.6rem",
                borderRadius: "0.5rem",
                background: treat.status === "owed" ? "var(--color-blush-light)" : "#e8f5e9",
                color: treat.status === "owed" ? "var(--color-rose)" : "#2e7d32"
              }}>
                {treat.status}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: "0.875rem", color: "rgba(113,57,77,0.4)", fontStyle: "italic", textAlign: "center" }}>
          No treats yet — be the first to surprise! 🌹
        </p>
      )}
    </div>
  )
}

// ─── Stats tab ─────────────────────────────────────────
function StatsGrid({ cards }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1rem" }}>
      {cards.map((s, i) => (
        <div key={i} className="glass-card" style={{ padding: "1.5rem", textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{s.emoji}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "2.5rem", color: "var(--color-wine-deep)", fontWeight: 600 }}>
            {s.value}
          </div>
          <div style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", marginTop: "0.25rem" }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Gift modal (add / edit) ───────────────────────────
function GiftModal({ form, set, editingGift, currentUserId, submitting, formError, onSubmit, onClose }) {
  return (
    <Modal title={editingGift ? "Edit Gift" : "Add a Gift"} eyebrow="Treats & Gifts" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Title *">
          <input
            style={inputStyle}
            value={form.title || ""}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Something they'd love..."
          />
        </Field>

        <Field label="Description">
          <textarea
            rows={3}
            style={inputStyle}
            value={form.description || ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Why this gift? When did you get the idea?"
          />
        </Field>

        <PillGroup
          label="Recipient"
          value={form.recipient_id}
          onChange={(v) => set("recipient_id", v)}
          options={[
            { value: PARTNER_ID, label: `For ${PARTNER_NAME}` },
            { value: currentUserId, label: `For ${MY_NAME}` },
          ]}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <Field label="Estimated Cost (PKR)">
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={form.estimated_cost || ""}
              onChange={(e) => set("estimated_cost", e.target.value)}
              placeholder="e.g. 5000"
            />
          </Field>
          <Field label="Occasion">
            <input
              style={inputStyle}
              value={form.occasion || ""}
              onChange={(e) => set("occasion", e.target.value)}
              placeholder="Birthday, Anniversary..."
            />
          </Field>
        </div>

        <PillGroup
          label="Visibility"
          value={form.visibility}
          onChange={(v) => set("visibility", v)}
          options={[
            { value: "secret", label: "🔒 Secret" },
            { value: "visible", label: "👁 Visible" },
          ]}
        />

        {form.visibility === "secret" && (
          <Field label="Unlock Date (optional)">
            <input
              type="datetime-local"
              style={inputStyle}
              value={form.unlock_at || ""}
              onChange={(e) => set("unlock_at", e.target.value)}
            />
          </Field>
        )}
{!editingGift && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => set("is_wishlist", !form.is_wishlist)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0.6rem 0.85rem", borderRadius: "0.7rem",
              border: form.is_wishlist ? "1.5px solid var(--color-rose)" : "1.5px solid rgba(255,212,224,0.8)",
              background: form.is_wishlist ? "rgba(232,137,167,0.14)" : "rgba(255,248,250,0.85)",
              cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "0.82rem", color: "var(--color-wine-deep)",
            }}
          >
            <span>📋 Also add to my wishlist</span>
            <span style={{
              width: "1.4rem", height: "1.4rem", borderRadius: "999px",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: form.is_wishlist ? "linear-gradient(135deg, #E889A7, #D66588)" : "rgba(255,212,224,0.8)",
              color: form.is_wishlist ? "#fff" : "transparent", fontSize: "0.7rem",
            }}>
              {form.is_wishlist ? "✓" : ""}
            </span>
          </motion.button>
        )}

        {formError && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#C04570", margin: 0 }}>⚠️ {formError}</p>}

        <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="btn-primary"
            disabled={submitting}
            onClick={onSubmit}
            style={submitting ? { opacity: 0.6 } : undefined}
          >
            {submitting ? "Saving..." : editingGift ? "Save Changes" : "Add Gift"}
          </motion.button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Wishlist modal ────────────────────────────────────
function WishlistModal({ form, set, submitting, formError, onSubmit, onClose }) {
  return (
    <Modal title="Add to Wishlist" eyebrow="Treats & Gifts" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Field label="Title *">
          <input
            style={inputStyle}
            value={form.title || ""}
            onChange={(e) => set("title", e.target.value)}
            placeholder="What do you dream of?"
          />
        </Field>

        <Field label="Description">
          <textarea
            rows={3}
            style={inputStyle}
            value={form.description || ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="A little note for your partner..."
          />
        </Field>

        <Field label="Priority">
          <div style={{ display: "flex", gap: "0.3rem", marginTop: "0.15rem" }}>
            {[1, 2, 3, 4, 5].map((n) => {
              const on = form.priority >= n
              return (
                <motion.button
                  key={n}
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => set("priority", n)}
                  style={{
                    fontSize: "1.3rem", background: "none", border: "none",
                    cursor: "pointer", lineHeight: 1,
                    filter: on ? "none" : "grayscale(0.5)",
                    opacity: on ? 1 : 0.4,
                  }}
                >
                  ⭐
                </motion.button>
              )
            })}
          </div>
        </Field>

        {formError && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.78rem", color: "#C04570", margin: 0 }}>⚠️ {formError}</p>}

        <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="btn-primary"
            disabled={submitting}
            onClick={onSubmit}
            style={submitting ? { opacity: 0.6 } : undefined}
          >
            {submitting ? "Adding..." : "Add to Wishlist"}
          </motion.button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Main page ─────────────────────────────────────────
export default function Treats() {
  const [gifts, setGifts] = useState([])
  const [wishlist, setWishlist] = useState([])
      const [stats, setStats] = useState(null)
  const [treatCalendar, setTreatCalendar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [activeTab, setActiveTab] = useState("gifts")
  const [activeModal, setActiveModal] = useState(null)
  const [editingGift, setEditingGift] = useState(null)
  const [form, setForm] = useState(null)
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [surpriseLoading, setSurpriseLoading] = useState(false)
  const [surpriseMessage, setSurpriseMessage] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(CURRENT_USER_ID)
    const surpriseTimer = useRef(null)

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  async function loadData() {
    setLoading(true)
    setError(false)
    try {
      const data = await fetchTreatsData()
      setCurrentUserId(data.uid)
      setGifts(data.gifts)
      setWishlist(data.wishlist)
      setStats(data.stats)
      setTreatCalendar(data.calendar)
    } catch (err) {
      console.error("Treats load failed:", err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  // Initial load on mount (cancelled flag short-circuits state updates if the component unmounts).
  useEffect(() => {
    let cancelled = false

    async function initialLoad() {
      setLoading(true)
      setError(false)
      try {
        const data = await fetchTreatsData()
        if (cancelled) return
        setCurrentUserId(data.uid)
        setGifts(data.gifts)
        setWishlist(data.wishlist)
        setStats(data.stats)
        setTreatCalendar(data.calendar)
      } catch (err) {
        if (!cancelled) {
          console.error("Treats load failed:", err)
          setError(true)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    initialLoad()
    return () => { cancelled = true }
  }, [])

  // Auto-dismiss the surprise toast after a few seconds.
  useEffect(() => {
    if (!surpriseMessage) return undefined
    surpriseTimer.current = setTimeout(() => setSurpriseMessage(null), 5000)
    return () => clearTimeout(surpriseTimer.current)
  }, [surpriseMessage])

  useEffect(() => () => {
    if (surpriseTimer.current) clearTimeout(surpriseTimer.current)
  }, [])

  function openAddGift() {
    setEditingGift(null)
    setForm({ ...emptyGiftForm })
    setFormError(null)
    setActiveModal("gift")
  }

  function startEditGift(gift) {
    setEditingGift(gift)
    setForm({
      title: gift.title || "",
      description: gift.description || "",
      recipient_id: gift.recipient_id || PARTNER_ID,
      estimated_cost: gift.estimated_cost != null ? String(gift.estimated_cost) : "",
      visibility: gift.visibility || "secret",
      unlock_at: toLocalInputValue(gift.unlock_at),
      occasion: gift.occasion || "",
      is_wishlist: !!gift.is_wishlist,
    })
    setFormError(null)
    setActiveModal("gift")
  }

  function openAddWishlist() {
    setForm({ ...emptyWishlistForm })
    setFormError(null)
    setActiveModal("wishlist")
  }

  function closeModal() {
    setActiveModal(null)
    setEditingGift(null)
    setForm(null)
    setFormError(null)
  }

  async function submitGift() {
    if (!form?.title?.trim()) { setFormError("Please add a title."); return }
    if (!form?.recipient_id) { setFormError("Please pick a recipient."); return }
    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        recipient_id: form.recipient_id,
        estimated_cost: form.estimated_cost ? Number(form.estimated_cost) : null,
        visibility: form.visibility,
        unlock_at: form.visibility === "secret" && form.unlock_at ? new Date(form.unlock_at).toISOString() : null,
        occasion: form.occasion || null,
        is_wishlist: !!form.is_wishlist,
      }
      if (editingGift) {
        // PATCH only accepts updatable gift fields (no recipient / is_wishlist).
        const patch = {
          title: payload.title,
          description: payload.description,
          estimated_cost: payload.estimated_cost,
          visibility: payload.visibility,
          unlock_at: payload.unlock_at,
          occasion: payload.occasion,
        }
        const res = await fetch(`${API}/treats/gifts/${editingGift.id}`, {
          method: "PATCH", headers: headers(), body: JSON.stringify(patch),
        })
        if (!res.ok) throw new Error("update failed")
        const json = await res.json()
        setGifts((prev) => prev.map((g) => (g.id === editingGift.id ? (json.data || { ...g, ...patch }) : g)))
      } else {
        const res = await fetch(`${API}/treats/gifts`, {
          method: "POST", headers: headers(), body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error("create failed")
        const json = await res.json()
        if (json.data) setGifts((prev) => [json.data, ...prev])
      }
      closeModal()
    } catch (err) {
      console.error(err)
      setFormError("Couldn't save the gift. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function submitWishlist() {
    if (!form?.title?.trim()) { setFormError("Please add a title."); return }
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/treats/wishlist`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description || null,
          priority: Number(form.priority) || 0,
        }),
      })
      if (!res.ok) throw new Error("create failed")
      const json = await res.json()
      if (json.data) setWishlist((prev) => [json.data, ...prev])
      closeModal()
    } catch (err) {
      console.error(err)
      setFormError("Couldn't add to wishlist. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteGift(gift) {
    if (!window.confirm("Delete this gift?")) return
    try {
      await fetch(`${API}/treats/gifts/${gift.id}`, { method: "DELETE", headers: headers() })
      setGifts((prev) => prev.filter((g) => g.id !== gift.id))
    } catch (err) {
      console.error(err)
    }
  }

  async function deleteWishlist(item) {
    if (!window.confirm("Remove this wishlist item?")) return
    try {
      await fetch(`${API}/treats/wishlist/${item.id}`, { method: "DELETE", headers: headers() })
      setWishlist((prev) => prev.filter((w) => w.id !== item.id))
    } catch (err) {
      console.error(err)
    }
  }

  async function markGifted(item) {
    try {
      // The API reads `status` from the query string and accepts active | fulfilled | archived.
      // "fulfilled" is the value the UI renders as "🎁 Gifted!".
      const res = await fetch(`${API}/treats/wishlist/${item.id}/status?status=fulfilled`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ status: "fulfilled" }),
      })
      if (!res.ok) throw new Error("status update failed")
      const json = await res.json()
      setWishlist((prev) => prev.map((w) => (w.id === item.id ? (json.data || { ...w, status: "fulfilled" }) : w)))
    } catch (err) {
      console.error(err)
    }
  }

    async function handleSurprise() {
    setSurpriseLoading(true)
    try {
      const partnerId = currentUserId === CURRENT_USER_ID ? PARTNER_ID : CURRENT_USER_ID
      const res = await fetch(`${API}/treats/surprise`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ target_user_id: partnerId }),
      })
      const data = await res.json()
      setSurpriseMessage(data.data?.message || data.message || "Surprise sent! 💕")
      // Refetch calendar
      const calRes = await fetch(`${API}/treats/calendar`, { headers: headers() })
      const calData = await calRes.json()
      setTreatCalendar(calData.data || [])
    } catch {
      setSurpriseMessage("Something went wrong. Try again!")
    } finally {
      setSurpriseLoading(false)
    }
  }

  const myGifts = gifts.filter((g) => g.created_by === currentUserId)
  const giftsForMe = gifts.filter((g) => g.recipient_id === currentUserId)
  const myWishlist = wishlist.filter((w) => w.created_by === currentUserId)
  const partnerWishlist = wishlist.filter((w) => w.created_by !== currentUserId)

    const statCards = [
    { emoji: "🎁", label: "Treats Given", value: stats?.treats_given ?? 0 },
    { emoji: "💝", label: "Treats Received", value: stats?.treats_received ?? 0 },
    { emoji: "⏳", label: "Pending Treats", value: stats?.pending ?? 0 },
    { emoji: "⚡", label: "Spontaneous", value: stats?.spontaneous_given ?? 0 },
  ]

  if (loading) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <TreatsHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <p style={{ fontSize: "2rem", marginBottom: "0.6rem" }}>🎁</p>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgba(113,57,77,0.6)" }}>
              Loading your treats...
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <TreatsHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgba(113,57,77,0.6)", marginBottom: "1.25rem" }}>
              Couldn&apos;t load data. Is the backend running? 🛠
            </p>
            <button onClick={() => loadData()} className="btn-ghost">Try again</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ minHeight: "100vh", overflowX: "hidden", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
      <TreatsHeader />
      <TabBar activeTab={activeTab} onChange={setActiveTab} />

      <main style={{ padding: "1.75rem 2.5rem 3rem", display: "flex", flexDirection: "column", gap: "1.5rem", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "gifts" && (
              <motion.div variants={stagger} initial="hidden" animate="show">
                {/* Gifts I'm Planning */}
                <motion.div variants={fadeUp} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.9rem" }}>
                  <div>
                    <p className="section-eyebrow">Gifts</p>
                    <h3 className="display-heading" style={{ fontSize: "1.4rem", marginTop: "0.2rem" }}>Gifts I&apos;m Planning</h3>
                  </div>
                  <button className="btn-primary" onClick={openAddGift} style={{ fontSize: "0.85rem" }}>
                    <Plus size={15} /> Add Gift
                  </button>
                </motion.div>

                {myGifts.length === 0 ? (
                  <motion.div variants={fadeUp} className="glass-card" style={{ padding: "2.5rem 1.5rem", textAlign: "center", border: "2px dashed rgba(246,181,200,0.7)" }}>
                    <p style={{ fontSize: "2rem", margin: 0 }}>🎁</p>
                    <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgba(113,57,77,0.55)", marginTop: "0.5rem" }}>
                      No gifts planned yet — surprise someone special!
                    </p>
                  </motion.div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
                    {myGifts.map((g) => (
                      <GiftCard key={g.id} gift={g} currentUserId={currentUserId} onEdit={startEditGift} onDelete={deleteGift} />
                    ))}
                  </div>
                )}

                {/* Gifts For Me */}
                <motion.div variants={fadeUp} style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem", marginTop: "0.5rem" }}>
                  <p className="section-eyebrow">Surprises</p>
                  <span style={{ fontSize: "0.68rem", fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.5)" }}>
                    — what {PARTNER_NAME} is planning for you
                  </span>
                </motion.div>
                <motion.h3 variants={fadeUp} className="display-heading" style={{ fontSize: "1.4rem", marginBottom: "0.9rem" }}>
                  Gifts For Me
                </motion.h3>

                {giftsForMe.length === 0 ? (
                  <motion.div variants={fadeUp} className="glass-card" style={{ padding: "2.5rem 1.5rem", textAlign: "center", border: "2px dashed rgba(246,181,200,0.7)" }}>
                    <p style={{ fontSize: "2rem", margin: 0 }}>💝</p>
                    <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgba(113,57,77,0.55)", marginTop: "0.5rem" }}>
                      Nothing headed your way yet — the best surprises are worth waiting for.
                    </p>
                  </motion.div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                    {giftsForMe.map((g) => (
                      <GiftCard key={g.id} gift={g} currentUserId={currentUserId} onEdit={startEditGift} onDelete={deleteGift} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "wishlist" && (
              <motion.div variants={stagger} initial="hidden" animate="show" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem", alignItems: "start" }}>
                <WishlistColumn
                  eyebrow="My Wishlist"
                  title="My Wishlist"
                  items={myWishlist}
                  onAdd={openAddWishlist}
                  onDelete={deleteWishlist}
                />
                <WishlistColumn
                  eyebrow="Partner's Wishlist"
                  title={`${PARTNER_NAME}'s Wishlist`}
                  items={partnerWishlist}
                  partnerView
                  onGifted={markGifted}
                />
              </motion.div>
            )}
            {activeTab === "surprise" && (
                            <SurpriseSection
                items={treatCalendar}
                currentUserId={currentUserId}
                handleSurprise={handleSurprise}
                surpriseLoading={surpriseLoading}
                surpriseMessage={surpriseMessage}
              />
            )}

            {activeTab === "stats" && (
              <div style={{ padding: "0 2rem 3rem" }}>
                <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>OVERVIEW</p>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)", marginBottom: "1.5rem" }}>
                  Treat Statistics
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1rem" }}>
                  {[
                    { emoji: "🎁", label: "Treats Given", value: stats?.treats_given ?? 0 },
                    { emoji: "💝", label: "Treats Received", value: stats?.treats_received ?? 0 },
                    { emoji: "⏳", label: "Pending Treats", value: stats?.pending ?? 0 },
                    { emoji: "⚡", label: "Spontaneous", value: stats?.spontaneous_given ?? 0 },
                  ].map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="glass-card"
                      style={{ padding: "1.5rem", textAlign: "center" }}
                    >
                      <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{s.emoji}</div>
                      <div style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "2.5rem",
                        color: "var(--color-wine-deep)",
                        fontWeight: 600,
                        lineHeight: 1
                      }}>
                        {s.value}
                      </div>
                      <div style={{
                        fontSize: "0.75rem",
                        color: "rgba(113,57,77,0.5)",
                        marginTop: "0.5rem",
                        fontFamily: "var(--font-sans)"
                      }}>
                        {s.label}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === "gift" && form && (
          <GiftModal
            form={form}
            set={set}
            editingGift={editingGift}
            currentUserId={currentUserId}
            submitting={submitting}
            formError={formError}
            onSubmit={submitGift}
            onClose={closeModal}
          />
        )}
        {activeModal === "wishlist" && form && (
          <WishlistModal
            form={form}
            set={set}
            submitting={submitting}
            formError={formError}
            onSubmit={submitWishlist}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}