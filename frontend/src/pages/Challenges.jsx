import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Trophy, CheckCircle2, Plus } from "lucide-react"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

const sectionEyebrow = {
  fontSize: "0.7rem",
  fontFamily: "var(--font-sans)",
  color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
  textTransform: "uppercase",
  letterSpacing: "0.15em",
  marginBottom: "0.25rem",
}

const headerGreeting = {
  fontSize: "0.7rem",
  fontFamily: "var(--font-sans)",
  color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
  textTransform: "uppercase",
  letterSpacing: "0.15em",
  marginBottom: "0.25rem",
}

export default function Challenges() {
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openModal, setOpenModal] = useState(false)
  const [form, setForm] = useState({ title: "", description: "" })
  const [submitting, setSubmitting] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)

  const fetchChallenges = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/challenges`, { headers: headers() })
      const data = await res.json()
      setChallenges(data.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setLoading(true)
        const res = await fetch(`${API}/challenges`, { headers: headers() })
        const data = await res.json()
        if (!cancelled) setChallenges(data.data || [])
        if (!cancelled) setLoading(false)
      } catch {
        if (!cancelled) setError("Failed to load challenges")
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    fetch(`${API}/auth/me`, { headers: headers() })
      .then((r) => r.json())
      .then((d) => setCurrentUserId(d.data?.id || null))
      .catch(() => {})
  }, [])

  const handleComplete = async (id) => {
    try {
      await fetch(`${API}/challenges/${id}/complete`, {
        method: "POST",
        headers: headers(),
      })
      await fetchChallenges()
    } catch {
      window.alert("Couldn't complete challenge. Try again.")
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await fetch(`${API}/challenges`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description || null,
        }),
      })
      setForm({ title: "", description: "" })
      setOpenModal(false)
      await fetchChallenges()
    } catch {
      window.alert("Couldn't create challenge. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveAsMemory = (challenge) => {
    const params = new URLSearchParams({
      title: challenge.title,
      description: challenge.description || "",
      memory_type: "regular",
    })
    window.location.href = `/memories?${params.toString()}`
  }

  const total = challenges.length
  const completed = challenges.filter((c) => c.status === "completed").length
  const streak = challenges.filter((c) => c.status === "completed").length

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>Loading challenges...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ minHeight: "100vh" }}
    >
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1.5rem 2rem",
          borderBottom: "1px solid rgb(var(--rose-rgb) / 0.2)",
        }}
      >
        <div>
          <p style={headerGreeting}>
            {new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}
          </p>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.75rem",
            color: "var(--heading-color)",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            margin: 0,
          }}>
            Challenges <span style={{ color: "var(--color-rose)", fontSize: "1.25rem" }}>{"\u2665"}</span>
          </h1>
          <p style={{
            fontSize: "0.8rem",
            color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
            marginTop: "0.25rem",
            fontStyle: "italic",
          }}>
            Small acts, big love.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Our World \u2665</p>
            <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))" }}>Private & just for us</p>
          </div>
          <div style={{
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
            boxShadow: "var(--shadow-soft)"
          }}>
            {(currentUserId ? "A" : "M")}
          </div>
        </div>
      </motion.header>

      <main style={{ padding: "2rem 2.5rem 3rem" }}>
        {/* Hero card */}
        <div className="glass-card" style={{
          padding: "2rem",
          background: "linear-gradient(135deg, var(--color-surface), var(--color-blush-light))",
          marginBottom: "1.5rem",
          textAlign: "center",
        }}>
          <p className="section-eyebrow" style={sectionEyebrow}>THIS WEEK</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", margin: 0 }}>
            Relationship Challenges
          </h2>
          <p style={{ fontSize: "0.875rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.5rem" }}>
            Small acts, big love. 💕
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
          <div className="glass-card" style={{ flex: 1, padding: "1.25rem", textAlign: "center" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
              Total Challenges
            </p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)", margin: "0.25rem 0 0" }}>
              {total}
            </p>
          </div>
          <div className="glass-card" style={{ flex: 1, padding: "1.25rem", textAlign: "center" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
              Completed
            </p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-rose)", margin: "0.25rem 0 0" }}>
              {completed}
            </p>
          </div>
          <div className="glass-card" style={{ flex: 1, padding: "1.25rem", textAlign: "center" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
              Streak
            </p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)", margin: "0.25rem 0 0" }}>
              {streak}
            </p>
          </div>
        </div>

        {/* Challenges list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {challenges.length === 0 ? (
            <div className="glass-card" style={{ padding: "3rem", textAlign: "center" }}>
              <Trophy size={48} style={{ color: "rgb(var(--rose-rgb) / 0.3)", marginBottom: "1rem" }} />
              <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)" }}>
                No challenges yet
              </p>
              <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginTop: "0.25rem" }}>
                Create your first challenge together.
              </p>
            </div>
          ) : challenges.map((challenge) => (
            <motion.div
              key={challenge.id}
              className="glass-card"
              style={{
                padding: "1rem 1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
                opacity: challenge.status === "completed" ? 0.7 : 1,
                transition: { duration: 0.3 },
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1rem",
                  color: "var(--heading-color)",
                  margin: "0 0 0.25rem",
                  textDecoration: challenge.status === "completed" ? "line-through" : "none",
                }}>
                  {challenge.title}
                </p>
                {challenge.description && (
                  <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", margin: 0 }}>
                    {challenge.description}
                  </p>
                )}
              </div>
              {challenge.status === "pending" ? (
                <button
                  onClick={() => handleComplete(challenge.id)}
                  className="btn-primary"
                  style={{ padding: "0.4rem 1rem", fontSize: "0.8rem", fontWeight: 600 }}
                >
                  Accept
                </button>
              ) : (
                <span style={{
                  display: "flex", alignItems: "center", gap: "0.3rem",
                  fontSize: "0.8rem", color: "var(--badge-success-text)", fontWeight: 600,
                }}>
                  <CheckCircle2 size={16} /> Done
                </span>
              )}
              {challenge.status === "completed" && (
                <button
                  onClick={() => handleSaveAsMemory(challenge)}
                  className="btn-ghost"
                  style={{ padding: "0.4rem 1rem", fontSize: "0.8rem", color: "var(--color-rose)" }}
                >
                  Save as Memory
                </button>
              )}
            </motion.div>
          ))}
        </div>

        <button
          onClick={() => setOpenModal(true)}
          className="btn-primary"
          style={{ marginTop: "2rem", display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1.5rem" }}
        >
          <Plus size={16} /> + Add Challenge
        </button>
      </main>

      {/* Add Challenge Modal */}
      {openModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(0,0,0,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "1.5rem",
          }}
          onClick={() => setOpenModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card"
            style={{
              width: "100%", maxWidth: "560px", padding: "1.5rem 1.75rem", borderRadius: "1.25rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--heading-color)" }}>
                New Challenge
              </h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                style={{
                  width: "2rem", height: "2rem", borderRadius: "50%", border: "none",
                  background: "rgb(var(--rose-rgb) / 0.12)", color: "var(--color-wine-deep)",
                  fontSize: "1rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, letterSpacing: "0.04em", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", textTransform: "uppercase", marginBottom: "0.35rem" }}>
                  Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  autoFocus
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem", borderRadius: "0.7rem",
                    border: "1.5px solid var(--color-blush-mid)", background: "var(--color-blush-light)",
                    fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                  }}
                />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, letterSpacing: "0.04em", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", textTransform: "uppercase", marginBottom: "0.35rem" }}>
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem", borderRadius: "0.7rem",
                    border: "1.5px solid var(--color-blush-mid)", background: "var(--color-blush-light)",
                    fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "none",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitting}
                  style={{ flex: 1, padding: "0.75rem", fontSize: "0.9rem" }}
                >
                  {submitting ? "Creating..." : "Create Challenge"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="btn-ghost"
                  style={{ padding: "0.75rem 1.5rem", fontSize: "0.9rem" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}