import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import DailyQuestionHistory from "../components/timecapsule/DailyQuestionHistory"
import ChatNumbers from "../components/timecapsule/ChatNumbers"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

const TABS = [
  { id: "seasons", label: "Seasons" },
  { id: "challenges", label: "Challenges" },
  { id: "mood", label: "Mood Timeline" },
  { id: "daily", label: "Daily Questions" },
  { id: "chat", label: "Our Chat" },
]

const SEASON_NAMES = ["spring", "summer", "autumn", "winter", "custom"]
const SEASON_EMOJIS = {
  spring: "\uD83C\uDF31",
  summer: "\u2600\uFE0F",
  autumn: "\uD83C\uDF42",
  winter: "\u2744\uFE0F",
  custom: "\u2728",
}
const SEASON_COLORS = {
  spring: "var(--season-spring-bg)",
  summer: "var(--season-summer-bg)",
  autumn: "var(--season-autumn-bg)",
  winter: "var(--season-winter-bg)",
  custom: "var(--season-custom-bg)",
}
const SEASON_BORDER = {
  spring: "var(--season-spring-border)",
  summer: "var(--season-summer-border)",
  autumn: "var(--season-autumn-border)",
  winter: "var(--season-winter-border)",
  custom: "var(--season-custom-border)",
}

const MOOD_EMOJIS = {
  happy: "\uD83D\uDE0A",
  loved: "\uD83D\uDC95",
  peaceful: "\uD83D\uDE0C",
  sad: "\uD83D\uDE22",
  frustrated: "\uD83D\uDE24",
  anxious: "\uD83D\uDE30",
  tired: "\uD83D\uDE34",
  unwell: "\uD83E\uDD12",
  numb: "\uD83D\uDE36",
  excited: "\uD83E\uDD29",
}

const inputStyle = {
  width: "100%",
  padding: "0.875rem 1rem",
  borderRadius: "0.875rem",
  border: "1.5px solid var(--color-blush)",
  outline: "none",
  fontFamily: "var(--font-sans)",
  fontSize: "0.875rem",
  marginBottom: "0.75rem",
  boxSizing: "border-box",
  background: "rgb(var(--surface-rgb))",
}

function isChallengeCompleted(challenge) {
  return Boolean(
    challenge.completed ||
      challenge.status === "completed" ||
      (Array.isArray(challenge.challenge_completions) && challenge.challenge_completions.length > 0)
  )
}

function formatScoreEmoji(score) {
  if (score >= 4.5) return "\uD83D\uDC95"
  if (score >= 3.5) return "\uD83D\uDE0A"
  if (score >= 2.5) return "\uD83D\uDE0C"
  if (score >= 1.5) return "\uD83D\uDE34"
  return "\uD83D\uDE22"
}

export default function TimeCapsule() {
  const [activeTab, setActiveTab] = useState("seasons")
  const [seasons, setSeasons] = useState([])
  const [challenges, setChallenges] = useState([])
  const [moodTimeline, setMoodTimeline] = useState([])
  const [moodSummary, setMoodSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  useEffect(() => {
    async function load() {
      try {
        const [s, c, m] = await Promise.all([
          fetch(`${API}/seasons`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/challenges`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/mood-timeline`, { headers: headers() }).then(r => r.json()),
        ])
        setSeasons(Array.isArray(s.data) ? s.data : [])
        setChallenges(Array.isArray(c.data) ? c.data : [])

        if (Array.isArray(m.data)) {
          setMoodTimeline(m.data)
        } else if (m.data && typeof m.data === "object") {
          setMoodSummary(m.data)
          try {
            const histRes = await fetch(`${API}/communication/mood/history`, { headers: headers() })
            const histJson = await histRes.json()
            if (Array.isArray(histJson.data)) {
              setMoodTimeline(histJson.data)
            }
          } catch (histErr) {
            console.error(histErr)
          }
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleDeleteSeason(id) {
    try {
      await fetch(`${API}/seasons/${id}`, { method: "DELETE", headers: headers() })
      setSeasons(prev => prev.filter(s => s.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  async function handleCompleteChallenge(id) {
    try {
      await fetch(`${API}/challenges/${id}/complete`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ note: "" }),
      })
      setChallenges(prev => prev.map(c => (c.id === id ? { ...c, completed: true } : c)))
    } catch (e) {
      console.error(e)
    }
  }

  function openModal(type) {
    setFormError("")
    if (type === "season") {
      setForm({ season_name: "spring" })
    } else if (type === "challenge") {
      setForm({ source: "custom" })
    } else {
      setForm({})
    }
    setModal(type)
  }

  async function handleSubmit() {
    if (submitting) return
    setFormError("")

    if (modal === "season" && !form.start_date) {
      setFormError("Please select a start date.")
      return
    }
    if (modal === "challenge" && (!form.title?.trim() || !form.week_start || !form.week_end)) {
      setFormError("Please fill in title, week start, and week end.")
      return
    }

    setSubmitting(true)
    try {
      if (modal === "season") {
        const payload = {
          season_name: form.season_name || "spring",
          custom_name: form.season_name === "custom" && form.custom_name ? form.custom_name : undefined,
          description: form.description || undefined,
          start_date: form.start_date,
          end_date: form.end_date || undefined,
        }
        const res = await fetch(`${API}/seasons`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (data.data) {
          setSeasons(prev => [...prev, data.data])
        } else if (data.message) {
          setFormError(data.message)
          return
        }
      } else if (modal === "challenge") {
        const payload = {
          title: (form.title || "").trim(),
          description: form.description || undefined,
          week_start: form.week_start,
          week_end: form.week_end,
          source: form.source || "custom",
        }
        const res = await fetch(`${API}/challenges`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        if (data.data) {
          setChallenges(prev => [data.data, ...prev])
        } else if (data.message) {
          setFormError(data.message)
          return
        }
      }
      setModal(null)
      setForm({})
    } catch (e) {
      console.error(e)
      setFormError("Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const moodCounts = moodTimeline.reduce((acc, entry) => {
    const key = entry.mood || "happy"
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})

  const groupedMoods = moodTimeline.reduce((acc, entry) => {
    const rawDate = entry.created_at || entry.logged_at || entry.date
    const d = rawDate ? new Date(rawDate) : new Date()
    const month = d.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    if (!acc[month]) acc[month] = []
    acc[month].push({ ...entry, _displayDate: d })
    return acc
  }, {})

  const summaryMonths = moodSummary && moodSummary.timeline ? Object.entries(moodSummary.timeline) : []

  const completedCount = challenges.filter(isChallengeCompleted).length
  const activeCount = challenges.filter(c => !isChallengeCompleted(c)).length

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1.5rem 2rem",
          borderBottom: "1px solid var(--color-blush-mid)",
        }}
      >
        <div>
          <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.15em" }}>
            {greeting}
          </p>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--heading-color)" }}>
            Time Capsule {"\u231B"}
          </h1>
          <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic" }}>
            Moments sealed in time.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Our World {"\u2665"}</p>
            <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))" }}>Private & just for us</p>
          </div>
          <div
            style={{
              width: "2.5rem",
              height: "2.5rem",
              borderRadius: "0.75rem",
              background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--btn-text)",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            A
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: "0.5rem", padding: "1.25rem 2rem", borderBottom: "1px solid var(--color-blush-mid)" }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "2rem",
              border: activeTab === tab.id ? "none" : "1px solid var(--color-blush)",
              background: activeTab === tab.id ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
              color: activeTab === tab.id ? "white" : "rgb(var(--wine-rgb) / 0.6)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.8rem",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? 500 : 400,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "2rem" }}>
        {loading ? (
          <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textAlign: "center", padding: "3rem" }}>Loading...</p>
        ) : (
          <AnimatePresence mode="wait">
            {/* TAB 1 — SEASONS */}
            {activeTab === "seasons" && (
              <motion.div
                key="seasons"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <div>
                    <p className="section-eyebrow">OUR TIMELINE</p>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>
                      Relationship Seasons
                    </h3>
                  </div>
                  <button onClick={() => openModal("season")} className="btn-primary">
                    + Add Season
                  </button>
                </div>

                <div style={{ position: "relative", paddingLeft: "2rem" }}>
                  {/* Vertical line */}
                  {seasons.length > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        left: "0.5rem",
                        top: 0,
                        bottom: 0,
                        width: "2px",
                        background: "linear-gradient(to bottom, var(--color-blush-mid), transparent)",
                      }}
                    />
                  )}

                  {seasons.map((season, i) => (
                    <motion.div
                      key={season.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: i * 0.04 }}
                      style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem", position: "relative" }}
                    >
                      {/* Timeline dot */}
                      <div
                        style={{
                          position: "absolute",
                          left: "-1.65rem",
                          top: "1.25rem",
                          width: "12px",
                          height: "12px",
                          borderRadius: "50%",
                          background: SEASON_BORDER[season.season_name] || "var(--color-blush-mid)",
                          border: `2px solid ${SEASON_BORDER[season.season_name] || "var(--color-blush-mid)"}`,
                          boxShadow: `0 0 0 2px ${SEASON_BORDER[season.season_name] || "var(--color-blush-mid)"}`,
                        }}
                      />

                      {/* Season card */}
                      <div
                        style={{
                          flex: 1,
                          background: SEASON_COLORS[season.season_name] || "var(--color-blush-light)",
                          borderRadius: "1.25rem",
                          padding: "1.5rem",
                          border: `1.5px solid ${SEASON_BORDER[season.season_name] || "var(--color-blush)"}`,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                              <span style={{ fontSize: "1.5rem" }}>{SEASON_EMOJIS[season.season_name] || "\u2728"}</span>
                              <p
                                style={{
                                  fontFamily: "var(--font-display)",
                                  fontSize: "1.1rem",
                                  color: "var(--heading-color)",
                                  textTransform: "capitalize",
                                }}
                              >
                                {season.custom_name || season.season_name}
                              </p>
                            </div>
                            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                              {new Date(season.start_date).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              })}
                              {season.end_date &&
                                ` \u2014 ${new Date(season.end_date).toLocaleDateString("en-US", {
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                })}`}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteSeason(season.id)}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))",
                              fontSize: "0.75rem",
                              fontFamily: "var(--font-sans)",
                            }}
                          >
                            Remove
                          </button>
                        </div>
                        {season.description && (
                          <p style={{ fontSize: "0.875rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", marginTop: "0.75rem", fontStyle: "italic" }}>
                            {season.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {seasons.length === 0 && (
                    <div style={{ textAlign: "center", padding: "3rem", border: "2px dashed var(--color-blush)", borderRadius: "1.5rem" }}>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginBottom: "1rem" }}>
                        No seasons yet. When did your story begin?
                      </p>
                      <button onClick={() => openModal("season")} className="btn-primary">
                        + Add First Season
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 2 — CHALLENGES */}
            {activeTab === "challenges" && (
              <motion.div
                key="challenges"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <div>
                    <p className="section-eyebrow">WEEKLY ACTS</p>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>
                      Relationship Challenges
                    </h3>
                  </div>
                  <button onClick={() => openModal("challenge")} className="btn-primary">
                    + Add Challenge
                  </button>
                </div>

                {/* Stats row */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
                  {[
                    { label: "Total", value: challenges.length },
                    { label: "Completed", value: completedCount },
                    { label: "This Week", value: activeCount },
                  ].map((s, i) => (
                    <div key={i} className="glass-card" style={{ padding: "1rem", textAlign: "center" }}>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--heading-color)" }}>{s.value}</p>
                      <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>{s.label}</p>
                    </div>
                  ))}
                </div>

                {challenges.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "3rem", border: "2px dashed var(--color-blush)", borderRadius: "1.5rem" }}>
                    <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginBottom: "1rem" }}>
                      No challenges yet. Ready to start something together?
                    </p>
                    <button onClick={() => openModal("challenge")} className="btn-primary">
                      + Add Challenge
                    </button>
                  </div>
                ) : (
                  challenges.map(challenge => {
                    const done = isChallengeCompleted(challenge)
                    return (
                      <div
                        key={challenge.id}
                        className="glass-card"
                        style={{ padding: "1.5rem", marginBottom: "0.75rem", display: "flex", alignItems: "flex-start", gap: "1rem" }}
                      >
                        {/* Complete button */}
                        <button
                          onClick={() => !done && handleCompleteChallenge(challenge.id)}
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            flexShrink: 0,
                            border: done ? "none" : "2px solid var(--color-blush-mid)",
                            background: done ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
                            cursor: done ? "default" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--btn-text)",
                            fontSize: "0.75rem",
                          }}
                        >
                          {done ? "\u2713" : ""}
                        </button>

                        <div style={{ flex: 1 }}>
                          <p
                            style={{
                              fontFamily: "var(--font-display)",
                              fontSize: "1rem",
                              color: "var(--heading-color)",
                              textDecoration: done ? "line-through" : "none",
                              opacity: done ? 0.6 : 1,
                            }}
                          >
                            {challenge.title}
                          </p>
                          {challenge.description && (
                            <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.25rem" }}>
                              {challenge.description}
                            </p>
                          )}
                          {(challenge.week_start || challenge.week_end) && (
                            <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", marginTop: "0.25rem" }}>
                              {challenge.week_start
                                ? new Date(challenge.week_start).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : ""}
                              {challenge.week_start && challenge.week_end ? " \u2014 " : ""}
                              {challenge.week_end
                                ? new Date(challenge.week_end).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : ""}
                            </p>
                          )}
                        </div>

                        {done && (
                          <span
                            style={{
                              fontSize: "0.7rem",
                              padding: "0.2rem 0.6rem",
                              borderRadius: "1rem",
                              background: "var(--badge-success-bg)",
                              color: "var(--badge-success-text)",
                            }}
                          >
                            Done
                          </span>
                        )}
                      </div>
                    )
                  })
                )}
              </motion.div>
            )}

            {/* TAB 3 — MOOD TIMELINE */}
            {activeTab === "mood" && (
              <motion.div
                key="mood"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div style={{ marginBottom: "1.5rem" }}>
                  <p className="section-eyebrow">EMOTIONAL ARCHIVE</p>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>
                    Mood Timeline
                  </h3>
                </div>

                {moodTimeline.length === 0 && summaryMonths.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "3rem", border: "2px dashed var(--color-blush)", borderRadius: "1.5rem" }}>
                    <p style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>{"\uD83D\uDC95"}</p>
                    <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}>
                      No mood history yet. Start logging your moods in Relationship Care.
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Summary card showing mood distribution */}
                    <div className="glass-card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
                      <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>
                        MOOD DISTRIBUTION
                        {moodSummary?.year ? ` \u2022 ${moodSummary.year}` : ""}
                      </p>
                      {moodTimeline.length > 0 ? (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                          {Object.entries(moodCounts)
                            .sort((a, b) => b[1] - a[1])
                            .map(([mood, count]) => (
                              <div
                                key={mood}
                                style={{
                                  padding: "0.5rem 1rem",
                                  borderRadius: "1rem",
                                  background: "var(--color-blush-light)",
                                  border: "1px solid var(--color-blush)",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <span style={{ fontSize: "1.1rem" }}>{MOOD_EMOJIS[mood] || "\uD83D\uDE0A"}</span>
                                <span style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", textTransform: "capitalize", fontWeight: 500 }}>
                                  {mood}
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "var(--color-rose)",
                                    fontWeight: 600,
                                    background: "rgb(var(--surface-rgb))",
                                    padding: "0.1rem 0.5rem",
                                    borderRadius: "1rem",
                                  }}
                                >
                                  {count}
                                </span>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: "0.875rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>
                          {moodSummary?.total_logs || 0} mood logs recorded across {summaryMonths.length}{" "}
                          {summaryMonths.length === 1 ? "month" : "months"}.
                        </p>
                      )}
                    </div>

                    {/* Timeline list grouped by month */}
                    {moodTimeline.length > 0
                      ? Object.entries(groupedMoods).map(([month, entries]) => (
                          <div key={month} style={{ marginBottom: "2rem" }}>
                            <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>
                              {month}
                            </p>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                              {entries.map((entry, idx) => (
                                <div
                                  key={entry.id || `${month}-${idx}`}
                                  style={{
                                    padding: "0.5rem 0.875rem",
                                    borderRadius: "2rem",
                                    background: "var(--color-blush-light)",
                                    border: "1px solid var(--color-blush)",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.4rem",
                                  }}
                                >
                                  <span style={{ fontSize: "1rem" }}>{MOOD_EMOJIS[entry.mood] || "\uD83D\uDE0A"}</span>
                                  <span style={{ fontSize: "0.75rem", color: "var(--color-wine)", textTransform: "capitalize" }}>
                                    {entry.mood}
                                  </span>
                                  <span style={{ fontSize: "0.65rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}>
                                    {entry._displayDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      : summaryMonths.map(([monthKey, userScores]) => {
                          const [yr, mo] = monthKey.split("-")
                          const label = new Date(Number(yr), Number(mo) - 1, 1).toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                          })
                          const scores = Object.values(userScores || {})
                          const avg = scores.length
                            ? (scores.reduce((sum, v) => sum + Number(v || 0), 0) / scores.length).toFixed(1)
                            : "0.0"
                          return (
                            <div key={monthKey} style={{ marginBottom: "1.5rem" }}>
                              <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>
                                {label}
                              </p>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                                <div
                                  style={{
                                    padding: "0.5rem 0.875rem",
                                    borderRadius: "2rem",
                                    background: "var(--color-blush-light)",
                                    border: "1px solid var(--color-blush)",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                  }}
                                >
                                  <span style={{ fontSize: "1rem" }}>{formatScoreEmoji(Number(avg))}</span>
                                  <span style={{ fontSize: "0.75rem", color: "var(--color-wine)" }}>
                                    Average Mood: {avg} / 5
                                  </span>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                  </div>
                )}
              </motion.div>
            )}
            {activeTab === "daily" && (
              <motion.div key="daily" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <DailyQuestionHistory />
              </motion.div>
            )}
            {activeTab === "chat" && (
              <motion.div key="chat" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <ChatNumbers />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* MODALS */}
      {modal && (
        <div
          onClick={() => setModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(84,43,59,0.3)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            onClick={e => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "500px",
              background: "rgb(var(--surface-rgb))",
              borderRadius: "1.5rem",
              padding: "2rem",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
            }}
          >
            <button
              onClick={() => setModal(null)}
              aria-label="Close modal"
              style={{
                position: "absolute",
                top: "1.25rem",
                right: "1.25rem",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
                fontSize: "1.25rem",
                lineHeight: 1,
              }}
            >
              &times;
            </button>

            {modal === "season" && (
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>
                  Add a Season
                </h3>

                {/* Season name pills */}
                <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem" }}>Season</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  {SEASON_NAMES.map(s => (
                    <button
                      key={s}
                      onClick={() => setForm(p => ({ ...p, season_name: s }))}
                      style={{
                        padding: "0.4rem 0.9rem",
                        borderRadius: "2rem",
                        border: form.season_name === s ? "none" : "1px solid var(--color-blush)",
                        background: form.season_name === s ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
                        color: form.season_name === s ? "white" : "rgb(var(--wine-rgb) / 0.6)",
                        fontSize: "0.8rem",
                        cursor: "pointer",
                        textTransform: "capitalize",
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      {SEASON_EMOJIS[s]} {s}
                    </button>
                  ))}
                </div>

                {form.season_name === "custom" && (
                  <input
                    value={form.custom_name || ""}
                    onChange={e => setForm(p => ({ ...p, custom_name: e.target.value }))}
                    placeholder="Custom name..."
                    style={inputStyle}
                  />
                )}

                <textarea
                  value={form.description || ""}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Describe this season... (optional)"
                  rows={2}
                  style={{ ...inputStyle, resize: "none" }}
                />

                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", display: "block", marginBottom: "0.4rem" }}>
                  Start Date *
                </label>
                <input
                  type="date"
                  value={form.start_date || ""}
                  onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))}
                  style={inputStyle}
                />

                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", display: "block", marginBottom: "0.4rem" }}>
                  End Date (optional)
                </label>
                <input
                  type="date"
                  value={form.end_date || ""}
                  onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            )}

            {modal === "challenge" && (
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>
                  Add a Challenge
                </h3>
                <input
                  value={form.title || ""}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Challenge title *"
                  style={inputStyle}
                />
                <textarea
                  value={form.description || ""}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Description (optional)"
                  rows={2}
                  style={{ ...inputStyle, resize: "none" }}
                />
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", display: "block", marginBottom: "0.4rem" }}>
                  Week Start *
                </label>
                <input
                  type="date"
                  value={form.week_start || ""}
                  onChange={e => setForm(p => ({ ...p, week_start: e.target.value }))}
                  style={inputStyle}
                />
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", display: "block", marginBottom: "0.4rem" }}>
                  Week End *
                </label>
                <input
                  type="date"
                  value={form.week_end || ""}
                  onChange={e => setForm(p => ({ ...p, week_end: e.target.value }))}
                  style={inputStyle}
                />

                <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem" }}>Source</p>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                  {["custom", "system"].map(src => {
                    const active = (form.source || "custom") === src
                    return (
                      <button
                        key={src}
                        onClick={() => setForm(p => ({ ...p, source: src }))}
                        style={{
                          padding: "0.4rem 0.9rem",
                          borderRadius: "2rem",
                          border: active ? "none" : "1px solid var(--color-blush)",
                          background: active ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent",
                          color: active ? "white" : "rgb(var(--wine-rgb) / 0.6)",
                          fontSize: "0.8rem",
                          cursor: "pointer",
                          textTransform: "capitalize",
                          fontFamily: "var(--font-sans)",
                        }}
                      >
                        {src}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {formError && (
              <p style={{ fontSize: "0.8rem", color: "var(--color-rose-deep)", marginBottom: "0.75rem" }}>{formError}</p>
            )}

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
              <button onClick={() => setModal(null)} className="btn-ghost">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
