import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Heart, Send } from "lucide-react"
import { getCurrentUserName } from "../utils/currentUser"

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const AUTH_HEADERS = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sb_access_token") ?? ""}`,
})

const AFFECTION_TYPES = [
  { value: "kiss", emoji: "💋", label: "Kiss" },
  { value: "hug", emoji: "🤗", label: "Hug" },
  { value: "love", emoji: "💌", label: "Love" },
  { value: "rose", emoji: "🌹", label: "Rose" },
  { value: "compliment", emoji: "✨", label: "Compliment" },
]

const AFFECTION_TYPE_MAP = {
  kiss: { emoji: "💋", label: "Kiss" },
  hug: { emoji: "🤗", label: "Hug" },
  love: { emoji: "💌", label: "Love" },
  rose: { emoji: "🌹", label: "Rose" },
  compliment: { emoji: "✨", label: "Compliment" },
}

// Last-seen received total, persisted per browser. No backend
// "last seen" endpoint yet, so we compare against localStorage.
const RECEIVED_KEY = "ourworld_last_seen_received"

function sumReceived(stats) {
  if (!stats) return 0
  return (
    (stats.kisses_received ?? 0) +
    (stats.hugs_received ?? 0) +
    (stats.loves_received ?? 0) +
    (stats.roses_received ?? 0) +
    (stats.compliments_received ?? 0)
  )
}

function mostIncreasedType(prevStats, nextStats) {
  const types = ["kiss", "hug", "love", "rose", "compliment"]
  const receivedKey = (t) => `${t}s_received`
  let best = null
  let bestDelta = 0
  for (const t of types) {
    const prev = prevStats?.[receivedKey(t)] ?? 0
    const next = nextStats?.[receivedKey(t)] ?? 0
    const delta = next - prev
    if (delta > bestDelta) {
      bestDelta = delta
      best = t
    }
  }
  return best
}

// ─── Header (matches Dashboard style) ───
function LoveHeader({ userName = getCurrentUserName() }) {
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
          fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
          textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "0.25rem",
        }}>
          {greeting}
        </p>
        <h2 style={{
          fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)",
        }}>
          Love &amp; Affection{" "}
          <span style={{ color: "var(--color-rose)" }}>♡</span>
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

// ─── Section 1: Hero banner ───
function HeroBanner({ stats, streak, delay = 0 }) {
  const sent = (stats?.kisses_sent ?? 0) + (stats?.hugs_sent ?? 0) + (stats?.loves_sent ?? 0) + (stats?.roses_sent ?? 0) + (stats?.compliments_sent ?? 0)
  const received = (stats?.kisses_received ?? 0) + (stats?.hugs_received ?? 0) + (stats?.loves_received ?? 0) + (stats?.roses_received ?? 0) + (stats?.compliments_received ?? 0)
  const days = streak ?? stats?.current_streak ?? 0

  const statCards = [
    { icon: "💋", label: "Kisses Sent", value: stats?.kisses_sent ?? 0 },
    { icon: "🤗", label: "Hugs Sent", value: stats?.hugs_sent ?? 0 },
    { icon: "💌", label: "Love Sent", value: stats?.loves_sent ?? 0 },
    { icon: "🌹", label: "Roses Sent", value: stats?.roses_sent ?? 0 },
    { icon: "✨", label: "Compliments Sent", value: stats?.compliments_sent ?? 0 },
    { icon: "⭐", label: "XP Earned", value: stats?.total_xp ?? 0 },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="glass-card"
      style={{
        padding: "2.5rem 2rem",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "2rem",
        background: "radial-gradient(circle at 100% 0%, rgb(var(--rose-soft-rgb) / 0.2), transparent 55%)",
      }}
    >
      <div style={{ maxWidth: "380px" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>Our little world of love</p>
        <h1 style={{
          fontFamily: "var(--font-display)", fontSize: "2.6rem", lineHeight: 1.1,
          color: "var(--heading-color)", marginBottom: "0.75rem",
        }}>
          Love &amp; Affection
        </h1>
        <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", fontStyle: "italic" }}>
          Every little thing counts.
        </p>
      </div>

      <div style={{ textAlign: "right" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-end", gap: "0.35rem" }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "4rem", fontWeight: 600, color: "var(--heading-color)", lineHeight: 1 }}>
            {days}
          </span>
          <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            day streak 🔥
          </span>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.9rem" }}>
          <span className="glass-card" style={{ padding: "0.4rem 0.9rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>
            💌 {sent} sent
          </span>
          <span className="glass-card" style={{ padding: "0.4rem 0.9rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>
            💝 {received} received
          </span>
        </div>
      </div>

      {/* Small stat cards */}
      <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem", marginTop: "1.25rem" }}>
        {statCards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
            style={{
              background: "rgb(var(--surface-rgb) / 0.6)",
              borderRadius: "1rem",
              padding: "0.75rem 1rem",
              border: "1px solid rgb(var(--rose-rgb) / 0.2)",
            }}
          >
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginBottom: "0.15rem" }}>
              {card.icon} {card.label}
            </p>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)", fontWeight: 600, lineHeight: 1 }}>
              {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Section 2: Send affection ───
function SendAffection({ onSent, onSentType, delay = 0 }) {
  const [selected, setSelected] = useState("kiss")
  const [message, setMessage] = useState("")
  const [toast, setToast] = useState(false)
  const [sending, setSending] = useState(false)
  const [focused, setFocused] = useState(false)
  const toastTimer = useRef(null)

  const showToast = () => {
    setToast(true)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(false), 2000)
  }

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const handleSend = async () => {
    setSending(true)
    try {
      const res = await fetch(`${API_BASE}/affection/send`, {
        method: "POST",
        headers: AUTH_HEADERS(),
        body: JSON.stringify({
          affection_type: selected,
          quantity: 1,
          message: message.trim() || undefined,
        }),
      })
      if (!res.ok) throw new Error("send failed")
      setMessage("")
      showToast()
      onSentType?.(selected)
      onSent?.()
    } catch (err) {
      console.error(err)
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{ position: "relative" }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay, ease: "easeOut" }}
        className="glass-card"
        style={{ padding: "1.75rem" }}
      >
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--heading-color)", marginBottom: "1.1rem" }}>
          Send Something Sweet
        </h2>

        {/* Affection type pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.1rem" }}>
          {AFFECTION_TYPES.map((t) => {
            const active = selected === t.value
            return (
              <motion.button
                key={t.value}
                layout
                layoutId={active ? "affection-pill" : undefined}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelected(t.value)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.35rem",
                  padding: "0.5rem 0.9rem", borderRadius: "999px",
                  fontFamily: "var(--font-sans)", fontSize: "0.82rem",
                  cursor: "pointer", border: "1px solid var(--color-blush)",
                  background: active ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "rgb(var(--surface-rgb) / 0.6)",
                  color: active ? "#FFFFFF" : "rgb(var(--wine-rgb) / 0.7)",
                  boxShadow: active ? "var(--shadow-soft)" : "none",
                }}
              >
                <span>{t.emoji}</span>
                {t.label}
              </motion.button>
            )
          })}
        </div>

        {/* Message textarea */}
        <motion.textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Add a little note..."
          rows={3}
          animate={{
            borderColor: focused ? "var(--color-rose)" : "var(--color-blush-mid)",
            boxShadow: focused
              ? "0 0 0 4px rgb(var(--rose-rgb) / 0.15)"
              : "0 0 0 0px rgb(var(--rose-rgb) / 0)",
          }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          style={{
            width: "100%",
            resize: "none",
            borderRadius: "0.9rem",
            border: "1px solid var(--color-blush)",
            padding: "0.8rem",
            fontFamily: "var(--font-sans)",
            fontSize: "0.85rem",
            color: "var(--color-wine-deep)",
            marginBottom: "1rem",
            background: "rgb(var(--surface-rgb) / 0.6)",
            outline: "none",
          }}
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSend}
          disabled={sending}
          className="btn-primary"
          style={{ opacity: sending ? 0.7 : 1, cursor: sending ? "not-allowed" : "pointer" }}
        >
          <Send size={15} />
          {sending ? "Sending..." : "Send with Love ♡"}
        </motion.button>
      </motion.div>

      {/* Success toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="glass-card"
            style={{
              position: "absolute", top: -14, right: 0, zIndex: 10,
              padding: "0.6rem 1.2rem", borderRadius: "0.9rem",
              fontFamily: "var(--font-display)", fontSize: "0.9rem",
              color: "var(--heading-color)", boxShadow: "var(--shadow-glow)",
            }}
          >
            Sent! 💕
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Section 3: Affection Debts ───
function groupDebtsByType(list) {
  const groups = {}
  for (const debt of list) {
    const type = debt.affection_type
    if (!groups[type]) groups[type] = []
    groups[type].push(debt)
  }
  // Oldest first, so the group always acts on the earliest-sent one
  Object.values(groups).forEach((arr) =>
    arr.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  )
  return groups
}

function DebtsCard({ debts, onChanged, delay = 0 }) {
  const [busy, setBusy] = useState(null)
  const [toast, setToast] = useState(null) // { text, key } or null
  const toastTimer = useRef(null)
  const toastKeyRef = useRef(0)
  const [daringDebtId, setDaringDebtId] = useState(null)
  const [dareText, setDareText] = useState("")
  const [sendingFine, setSendingFine] = useState(null)

  const showToast = (text) => {
    setToast({ text, key: ++toastKeyRef.current })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const act = async (debtId, kind, typeLabel) => {
    setBusy(`${kind}-${debtId}`)
    try {
      const res = await fetch(`${API_BASE}/affection/debts/${debtId}/${kind}`, {
        method: "POST",
        headers: AUTH_HEADERS(),
      })
      if (!res.ok) throw new Error(kind)
      showToast(
        kind === "deliver"
          ? `${typeLabel} marked delivered ✓`
          : `Fine charged for ${typeLabel} 💸`
      )
      onChanged?.()
    } catch (err) {
      console.error(err)
      showToast("Something went wrong, try again")
    } finally {
      setBusy(null)
    }
  }

  const submitFine = async (debtId, dare) => {
    setSendingFine(debtId)
    try {
      const res = await fetch(`${API_BASE}/affection/debts/${debtId}/fine`, {
        method: "POST",
        headers: AUTH_HEADERS(),
        body: JSON.stringify({ dare: dare.trim() }),
      })
      if (!res.ok) throw new Error("fine")
      showToast("Fine charged! 🔥 Dare sent to partner!")
      setDaringDebtId(null)
      setDareText("")
      onChanged?.()
    } catch (err) {
      console.error(err)
      showToast("Something went wrong, try again")
    } finally {
      setSendingFine(null)
    }
  }

  const renderGroupCard = (type, debtsOfType, showActions) => {
    const info = AFFECTION_TYPE_MAP[type] ?? { emoji: "💌", label: type }
    const oldest = debtsOfType[0]
    const count = debtsOfType.length
    const soonestDeadline = debtsOfType
      .map((d) => d.due_date ?? d.deadline)
      .filter(Boolean)
      .sort()[0]

    return (
      <motion.div
        key={type}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="glass-card"
        style={{ padding: "1rem", border: "1px solid var(--color-blush-mid)" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
            <span style={{ fontSize: "1.3rem" }}>{info.emoji}</span>
            <div>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)" }}>
                {info.label}
              </span>
              {soonestDeadline && (
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))" }}>
                  Next due {soonestDeadline}
                </p>
              )}
            </div>
          </div>
          <motion.span
            key={`${type}-${count}`}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="glass-card"
            style={{
              fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 600,
              color: "var(--color-rose-deep)", padding: "0.3rem 0.7rem", borderRadius: "999px",
              minWidth: "2.5rem", textAlign: "center",
            }}
          >
            ×{count}
          </motion.span>
        </div>

        {showActions && (
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.85rem" }}>
            <button
              onClick={() => act(oldest.id, "deliver", info.label)}
              disabled={busy !== null}
              className="btn-primary"
              style={{ fontSize: "0.8rem", padding: "0.45rem 0.9rem", opacity: busy === `deliver-${oldest.id}` ? 0.7 : 1 }}
            >
              {busy === `deliver-${oldest.id}` ? "Marking..." : "Delivered ✓"}
            </button>
            <button
              onClick={() => {
                if (daringDebtId === oldest.id) {
                  setDaringDebtId(null)
                } else {
                  setDareText("")
                  setDaringDebtId(oldest.id)
                }
              }}
              disabled={busy !== null}
              className="btn-ghost"
              style={{ fontSize: "0.8rem", padding: "0.45rem 0.9rem", color: "var(--color-rose-deep)", borderColor: "rgba(192,69,112,0.35)", opacity: busy === `fine-${oldest.id}` ? 0.7 : 1 }}
            >
              Charge Fine
            </button>
          </div>
        )}

        {showActions && daringDebtId === oldest.id && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{
              marginTop: "0.75rem", paddingTop: "0.75rem",
              borderTop: "1px solid var(--color-blush-mid)",
              display: "flex", flexDirection: "column", gap: "0.5rem",
            }}
          >
            <input
              type="text"
              placeholder="Write a dare... optional"
              value={dareText}
              onChange={(e) => setDareText(e.target.value)}
              style={{
                borderRadius: "0.7rem", border: "1px solid rgba(192,69,112,0.3)",
                padding: "0.5rem 0.7rem", fontFamily: "var(--font-sans)", fontSize: "0.82rem",
                color: "var(--color-wine-deep)", background: "rgb(var(--surface-rgb) / 0.6)", outline: "none",
              }}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => submitFine(oldest.id, dareText)}
                disabled={sendingFine === oldest.id || busy !== null}
                className="btn-primary"
                style={{ fontSize: "0.8rem", padding: "0.45rem 0.9rem", opacity: sendingFine === oldest.id ? 0.7 : 1 }}
              >
                {sendingFine === oldest.id ? "Sending..." : "Send Fine 🔥"}
              </button>
              <button
                onClick={() => { setDaringDebtId(null); setDareText("") }}
                className="btn-ghost"
                style={{ fontSize: "0.8rem", padding: "0.45rem 0.9rem", color: "var(--color-rose-deep)", borderColor: "rgba(192,69,112,0.35)" }}
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    )
  }

  const iOwe = useMemo(() => (debts?.i_owe ?? []).filter((d) => d.status !== "fined"), [debts])
  const owedToMe = useMemo(() => (debts?.owed_to_me ?? []).filter((d) => d.status !== "fined"), [debts])
  const isEmpty = iOwe.length === 0 && owedToMe.length === 0
  const iOweGroups = useMemo(() => groupDebtsByType(iOwe), [iOwe])
  const owedToMeGroups = useMemo(() => groupDebtsByType(owedToMe), [owedToMe])

  return (
    <div style={{ position: "relative" }}>
      {/* Success / error toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="glass-card"
            style={{
              position: "absolute", top: -14, right: 0, zIndex: 10,
              padding: "0.6rem 1.2rem", borderRadius: "0.9rem",
              fontFamily: "var(--font-display)", fontSize: "0.9rem",
              color: "var(--heading-color)", boxShadow: "var(--shadow-glow)",
            }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay, ease: "easeOut" }}
        className="glass-card"
        style={{ padding: "1.75rem" }}
      >
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>Things owed</p>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--heading-color)", marginBottom: "1.1rem" }}>
        Affection Debts
      </h2>

      {isEmpty ? (
        <div style={{ textAlign: "center", padding: "2.5rem 1rem" }}>
          <Heart size={28} style={{ color: "var(--color-rose)", fill: "rgb(var(--rose-soft-rgb) / 0.2)", marginBottom: "0.75rem" }} />
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
            No pending debts 💕
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {/* You Owe section */}
          <div>
            <p style={{
              fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
              textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.7rem",
            }}>
              You Owe
            </p>
            {Object.keys(iOweGroups).length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {Object.entries(iOweGroups).map(([type, debtsOfType]) =>
                  renderGroupCard(type, debtsOfType, false)
                )}
              </div>
            ) : (
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic" }}>
                Nothing owed right now 💕
              </p>
            )}
          </div>

          {/* Owed to You section */}
          <div>
            <p style={{
              fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
              textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.7rem",
            }}>
              Owed to You
            </p>
            {Object.keys(owedToMeGroups).length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {Object.entries(owedToMeGroups).map(([type, debtsOfType]) =>
                  renderGroupCard(type, debtsOfType, true)
                )}
              </div>
            ) : (
              <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic" }}>
                Nothing owed to you yet
              </p>
            )}
          </div>
        </div>
      )}
    </motion.div>
    </div>
  )
}

// ─── Section 4: Dares & Penalties ───
function formatFinedDate(value) {
  if (!value) return ""
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  } catch {
    return value
  }
}

function DaresPenalties({ debts, delay = 0 }) {
  const fined = useMemo(() => {
    const owed = (debts?.owed_to_me ?? [])
      .filter((d) => d.status === "fined")
      .map((d) => ({ ...d, missedByMe: false }))
    const mine = (debts?.i_owe ?? [])
      .filter((d) => d.status === "fined")
      .map((d) => ({ ...d, missedByMe: true }))
    return [...owed, ...mine]
  }, [debts])

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="glass-card"
      style={{ padding: "1.75rem" }}
    >
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>Accountability</p>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--heading-color)", marginBottom: "1.1rem" }}>
        Dares &amp; Penalties
      </h2>

      {fined.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2.5rem 1rem" }}>
          <span style={{ fontSize: "1.6rem" }}>🎉</span>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.5rem" }}>
            No penalties yet 🎉
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          {fined.map((d, index) => {
            const info = AFFECTION_TYPE_MAP[d.affection_type] ?? { emoji: "💌", label: d.affection_type }
            return (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
                style={{
                  border: "1px solid var(--color-blush)",
                  borderRadius: "1rem",
                  padding: "0.9rem 1rem",
                  background: "rgb(var(--surface-rgb) / 0.5)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>
                    {info.emoji} {info.label} missed
                  </span>
                  <span
                    className="glass-card"
                    style={{
                      fontSize: "0.65rem", fontFamily: "var(--font-sans)",
                      color: d.missedByMe ? "var(--color-rose-deep)" : "var(--color-wine-deep)",
                      padding: "0.25rem 0.6rem", borderRadius: "999px", whiteSpace: "nowrap",
                    }}
                  >
                    {d.missedByMe ? "You missed this" : "Partner missed this"}
                  </span>
                </div>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginTop: "0.45rem" }}>
                  Fine: <span style={{ fontWeight: 600 }}>{d.fine_text}</span>
                </p>
                {d.dare && (
                  <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginTop: "0.2rem" }}>
                    Dare: <span style={{ fontWeight: 600, fontStyle: "italic" }}>{d.dare}</span>
                  </p>
                )}
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginTop: "0.3rem" }}>
                  Fined on: {formatFinedDate(d.fined_at)}
                </p>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

// Build a burst object with pre-computed particles so Math.random()
// runs when the burst is set (event handler / async), not during render.
function makeBurst(type) {
  const key = Date.now()
  return {
    type,
    key,
    particles: Array.from({ length: 6 }).map((_, i) => ({
      id: `${key}-${i}`,
      top: `${10 + Math.random() * 65}%`,
      left: `${5 + Math.random() * 80}%`,
      size: 48 + Math.random() * 56,
      delay: Math.random() * 0.35,
      rotate: Math.random() * 50 - 25,
    })),
  }
}

function AffectionBurst({ burst }) {
  const emoji = AFFECTION_TYPE_MAP[burst?.type]?.emoji ?? "💕"

  const particles = useMemo(() => burst?.particles ?? [], [burst])

  return (
    <AnimatePresence>
      {burst && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none", overflow: "hidden" }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle at 50% 50%, rgb(var(--rose-soft-rgb) / 0.18), transparent 70%)",
            }}
          />
          {particles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0, scale: 0.3, y: 30, rotate: p.rotate }}
              animate={{ opacity: 0.8, scale: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: -40 }}
              transition={{ duration: 0.6, delay: p.delay, ease: "easeOut" }}
              style={{
                position: "absolute",
                top: p.top,
                left: p.left,
                fontSize: p.size,
                filter: "drop-shadow(0 4px 12px rgb(var(--wine-rgb) / 0.15))",
              }}
            >
              {emoji}
            </motion.span>
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}

// ─── Main page ───
export default function Love() {
  const [stats, setStats] = useState(null)
  const [streak, setStreak] = useState(null)
  const [debts, setDebts] = useState({ i_owe: [], owed_to_me: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [burst, setBurst] = useState(null)

  // Latest committed stats, so loadData (memoized with []) can compare
  // against the previous stats on background refreshes.
  const statsRef = useRef(null)
  useEffect(() => {
    statsRef.current = stats
  }, [stats])

  // Auto-clear the burst after 3 seconds
  useEffect(() => {
    if (!burst) return
    const t = setTimeout(() => setBurst(null), 3000)
    return () => clearTimeout(t)
  }, [burst])

  const loadData = useCallback(async (isInitial = false) => {
    try {
      const [statsRes, streakRes, debtsRes] = await Promise.all([
        fetch(`${API_BASE}/affection/stats`, { headers: AUTH_HEADERS() }),
        fetch(`${API_BASE}/affection/streak`, { headers: AUTH_HEADERS() }),
        fetch(`${API_BASE}/affection/debts`, { headers: AUTH_HEADERS() }),
      ])
      // Cleared after the await: every setState in loadData is async, so the
      // mount effect never triggers a synchronous cascading render.
      // (Initial `loading` is already true from useState.)
      setError(false)
      if (!statsRes.ok || !streakRes.ok || !debtsRes.ok) {
        throw new Error("one request failed")
      }
      const [s, st, d] = await Promise.all([
        statsRes.json(),
        streakRes.json(),
        debtsRes.json(),
      ])
      console.log("debts response:", d)
      const newStats = s?.data ?? null
      if (!isInitial) {
        const prevTotal = Number(localStorage.getItem(RECEIVED_KEY) ?? sumReceived(newStats))
        const nextTotal = sumReceived(newStats)
        if (nextTotal > prevTotal) {
          const type = mostIncreasedType(statsRef.current, newStats) ?? "love"
          setBurst(makeBurst(type))
        }
      }
      localStorage.setItem(RECEIVED_KEY, String(sumReceived(newStats)))
      setStats(newStats)
      setStreak(st?.data?.current_streak ?? st?.data?.streak ?? null)
      setDebts({
        i_owe: d?.data?.i_owe ?? [],
        owed_to_me: d?.data?.owed_to_me ?? [],
      })
    } catch (err) {
      console.error(err)
      setError(true)
    } finally {
      if (isInitial) setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Deferred past the synchronous effect phase so the fetch's state
    // updates don't register as sync setState-in-effect cascades.
    const t = setTimeout(() => loadData(true), 0)
    return () => clearTimeout(t)
  }, [loadData])

  if (loading) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <LoveHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <Heart size={30} style={{ color: "var(--color-rose)", margin: "0 auto 0.75rem" }} />
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
              Gathering the love...
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <LoveHeader />
        <div style={{ padding: "2rem 2.5rem" }}>
          <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", marginBottom: "1.25rem" }}>
              Couldn&apos;t load data. Try again.
            </p>
            <button onClick={() => loadData()} className="btn-ghost">Try again</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <LoveHeader />
      <AffectionBurst burst={burst} />

      <main style={{ padding: "2rem 2.5rem 3rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <HeroBanner stats={stats} streak={streak} delay={0} />
        <SendAffection
          onSent={loadData}
          onSentType={(type) => setBurst(makeBurst(type))}
          delay={0.1}
        />

        <DebtsCard debts={debts} onChanged={loadData} delay={0.2} />
        <DaresPenalties debts={debts} delay={0.3} />
      </main>
    </div>
  )
}