import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import { MessageCircle, Calendar, Heart, Sparkles, RefreshCw } from "lucide-react"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

function SkeletonBox({ height = "1rem", width = "100%", radius = "0.75rem" }) {
  return (
    <div
      style={{
        height,
        width,
        borderRadius: radius,
        background: "rgb(var(--wine-rgb) / 0.08)",
      }}
    />
  )
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div
      style={{
        padding: "1.15rem 1.25rem",
        borderRadius: "1.1rem",
        background: "rgb(var(--surface-rgb) / 0.85)",
        border: "1px solid var(--color-blush)",
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "rgb(var(--wine-rgb) / 0.6)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {Icon && <Icon size={14} />}
        <span>{label}</span>
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)", fontWeight: 600 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / 0.65)" }}>
          {sub}
        </div>
      )}
    </div>
  )
}

export default function ChatNumbers() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadStats = useCallback(async () => {
    const res = await fetch(`${API}/chat-import/stats`, { headers: headers() })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || json.success === false) {
      throw new Error(json.detail || json.message || "Could not load chat numbers.")
    }
    return json?.data?.stats || null
  }, [])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    loadStats()
      .then((data) => setStats(data))
      .catch((err) => setError(err?.message || "Could not load chat numbers."))
      .finally(() => setLoading(false))
  }, [loadStats])

  useEffect(() => {
    let active = true
    loadStats()
      .then((data) => {
        if (active) setStats(data)
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not load chat numbers.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [loadStats])

  if (loading) {
    return (
      <div className="glass-card" style={{ padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <SkeletonBox height="2rem" width="60%" />
        <SkeletonBox height="1rem" width="35%" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginTop: "0.5rem" }}>
          <SkeletonBox height="5.5rem" />
          <SkeletonBox height="5.5rem" />
          <SkeletonBox height="5.5rem" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "var(--color-rose-deep)", fontSize: "0.9rem", marginBottom: "1rem" }}>
          {error}
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={handleRetry}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", padding: "0.55rem 1.2rem" }}
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="glass-card" style={{ padding: "2.5rem 2rem", textAlign: "center" }}>
        <p style={{ fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / 0.72)", marginBottom: "1rem" }}>
          Import your chat from Settings, Data to see your numbers here.
        </p>
        <Link
          to="/settings"
          style={{
            display: "inline-block",
            padding: "0.55rem 1.25rem",
            borderRadius: "2rem",
            background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
            color: "var(--btn-text, #fff)",
            textDecoration: "none",
            fontSize: "0.85rem",
            fontWeight: 600,
          }}
        >
          Go to Settings
        </Link>
      </div>
    )
  }

  const totalMessages = Number(stats.total_messages || 0).toLocaleString()
  const activeDays = stats.active_days
  const busiest = stats.busiest_day
  const ilyTotal = Number(stats.i_love_you_total || 0).toLocaleString()
  const avgReplies = stats.average_replies_per_day
  const gapDays = stats.longest_gap_days
  const gapText = stats.longest_gap_text
  const topEmojis = Array.isArray(stats.top_emojis) ? stats.top_emojis : []

  const gapLine =
    gapDays !== undefined && gapDays !== null && Number(gapDays) <= 2 && gapText
      ? `The longest we went without talking was ${gapText}`
      : "We talked almost every single day"

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Hero */}
      <div
        className="glass-card"
        style={{
          padding: "2.25rem 2rem",
          textAlign: "center",
          background: "rgb(var(--surface-rgb) / 0.9)",
          border: "1px solid var(--color-blush-mid)",
        }}
      >
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>
          OUR CHAT
        </p>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.85rem",
            color: "var(--heading-color)",
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          We&apos;ve exchanged {totalMessages} messages together
        </h2>
        {activeDays !== undefined && activeDays !== null && (
          <p
            style={{
              fontSize: "0.95rem",
              color: "rgb(var(--wine-rgb) / 0.68)",
              marginTop: "0.45rem",
              marginBottom: 0,
            }}
          >
            over {Number(activeDays).toLocaleString()} days
          </p>
        )}
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "1rem",
        }}
      >
        {busiest && busiest.date && (
          <StatCard
            icon={Calendar}
            label="Busiest day"
            value={busiest.date}
            sub={`${Number(busiest.message_count || 0).toLocaleString()} messages`}
          />
        )}

        <StatCard
          icon={Heart}
          label="Affection"
          value={`"I love you" said ${ilyTotal} times together`}
        />

        {avgReplies !== undefined && avgReplies !== null && (
          <StatCard
            icon={MessageCircle}
            label="Daily rhythm"
            value={`${Number(avgReplies).toLocaleString()} replies / day`}
            sub="Average replies per day"
          />
        )}

        <StatCard
          icon={Sparkles}
          label="Consistency"
          value={gapLine}
        />
      </div>

      {/* Top emojis */}
      {topEmojis.length > 0 && (
        <div className="glass-card" style={{ padding: "1.25rem 1.5rem" }}>
          <p
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgb(var(--wine-rgb) / 0.6)",
              margin: "0 0 0.75rem",
            }}
          >
            Top emojis together
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {topEmojis.map((item, idx) => (
              <span
                key={idx}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.35rem 0.75rem",
                  borderRadius: "999px",
                  background: "var(--color-blush-light)",
                  border: "1px solid var(--color-blush)",
                  color: "var(--color-wine-deep)",
                  fontSize: "0.85rem",
                }}
              >
                <span>{item.emoji}</span>
                <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / 0.7)" }}>
                  {Number(item.count || 0).toLocaleString()}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {stats.first_message_date && (
        <p
          style={{
            margin: 0,
            fontSize: "0.78rem",
            color: "rgb(var(--wine-rgb) / 0.55)",
            textAlign: "center",
          }}
        >
          From the chat starting {stats.first_message_date}.
        </p>
      )}
    </div>
  )
}
