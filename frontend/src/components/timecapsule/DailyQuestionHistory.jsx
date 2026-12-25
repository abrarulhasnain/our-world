import { useState, useEffect } from "react"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const PAGE_SIZE = 20
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

function fmtDate(iso) {
  if (!iso) return ""
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  } catch {
    return iso
  }
}

function fmtMonthYear(iso) {
  if (!iso) return "Earlier"
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })
  } catch {
    return "Earlier"
  }
}

function fmtTime(iso) {
  if (!iso) return ""
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  } catch {
    return ""
  }
}

function SkeletonList() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="glass-card"
          style={{
            height: "7.5rem",
            background: "var(--color-blush-light)",
            animation: "pulse 2s infinite",
          }}
        />
      ))}
    </div>
  )
}

function HistoryAnswerCard({ item }) {
  const mine = item.is_me
  return (
    <div
      style={{
        flex: "1 1 220px",
        minWidth: 0,
        background: mine ? "var(--color-blush-light)" : "var(--lav-soft)",
        border: mine ? "1px solid var(--color-blush-mid)" : "1px solid var(--color-lavender)",
        borderRadius: "1rem",
        padding: "0.85rem",
      }}
    >
      <p
        style={{
          fontSize: "0.72rem",
          fontFamily: "var(--font-sans)",
          color: mine ? "rgb(var(--wine-rgb) / 0.6)" : "var(--color-lavender)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          margin: "0 0 0.45rem",
        }}
      >
        {item.name}
      </p>

      {item.selected_option && (
        <div style={{ marginBottom: item.answer ? "0.4rem" : "0.45rem" }}>
          <span
            style={{
              display: "inline-block",
              padding: "0.22rem 0.65rem",
              borderRadius: "999px",
              fontSize: "0.76rem",
              fontFamily: "var(--font-sans)",
              fontWeight: 500,
              background: "rgb(var(--surface-rgb) / 0.85)",
              border: mine ? "1px solid var(--color-blush-mid)" : "1px solid var(--color-lavender)",
              color: "var(--color-wine-deep)",
            }}
          >
            {item.selected_option}
          </span>
        </div>
      )}

      {item.answer && (
        <p
          style={{
            fontStyle: "italic",
            fontFamily: "var(--font-display)",
            color: mine ? "var(--color-wine-deep)" : "rgb(var(--wine-rgb) / 0.9)",
            lineHeight: 1.5,
            margin: "0 0 0.45rem",
            fontSize: "0.92rem",
          }}
        >
          {item.answer}
        </p>
      )}

      {item.updated_at && (
        <p
          style={{
            fontSize: "0.7rem",
            fontFamily: "var(--font-sans)",
            color: "rgb(var(--wine-rgb) / 0.5)",
            margin: 0,
          }}
        >
          {fmtTime(item.updated_at)}
        </p>
      )}
    </div>
  )
}

function HistoryItemCard({ item }) {
  const options = Array.isArray(item.options) && item.options.length > 0 ? item.options : null
  const myAnswer = item.my_answer

  return (
    <div className="glass-card" style={{ padding: "1.25rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "0.75rem",
          marginBottom: "0.4rem",
        }}
      >
        <span
          style={{
            fontSize: "0.78rem",
            fontFamily: "var(--font-sans)",
            fontWeight: 600,
            color: "rgb(var(--wine-rgb) / 0.65)",
          }}
        >
          {fmtDate(item.date)}
        </span>
        {!item.revealed && (
          <span
            style={{
              fontSize: "0.72rem",
              fontFamily: "var(--font-sans)",
              color: "rgb(var(--wine-rgb) / 0.55)",
            }}
          >
            Not answered together
          </span>
        )}
      </div>

      <h4
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.05rem",
          color: "var(--heading-color)",
          margin: "0 0 0.75rem",
          lineHeight: 1.4,
        }}
      >
        {item.question}
      </h4>

      {options && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.85rem" }}>
          {options.map((opt) => (
            <span
              key={opt}
              style={{
                fontSize: "0.72rem",
                fontFamily: "var(--font-sans)",
                padding: "0.2rem 0.6rem",
                borderRadius: "999px",
                background: "rgb(var(--surface-rgb) / 0.6)",
                border: "1px solid var(--color-blush)",
                color: "rgb(var(--wine-rgb) / 0.6)",
              }}
            >
              {opt}
            </span>
          ))}
        </div>
      )}

      {item.revealed ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          {(item.answers ?? []).map((a) => (
            <HistoryAnswerCard key={a.user_id} item={a} />
          ))}
        </div>
      ) : (
        <div
          style={{
            background: "var(--color-blush-light)",
            border: "1px solid var(--color-blush-mid)",
            borderRadius: "0.9rem",
            padding: "0.75rem 0.9rem",
          }}
        >
          <p
            style={{
              margin: "0 0 0.35rem",
              fontSize: "0.7rem",
              fontFamily: "var(--font-sans)",
              color: "rgb(var(--wine-rgb) / 0.6)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Your answer
          </p>
          {myAnswer ? (
            <>
              {myAnswer.selected_option && (
                <div style={{ marginBottom: myAnswer.answer ? "0.35rem" : 0 }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "0.22rem 0.65rem",
                      borderRadius: "999px",
                      fontSize: "0.76rem",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 500,
                      background: "rgb(var(--surface-rgb) / 0.85)",
                      border: "1px solid var(--color-blush-mid)",
                      color: "var(--color-wine-deep)",
                    }}
                  >
                    {myAnswer.selected_option}
                  </span>
                </div>
              )}
              {myAnswer.answer && (
                <p
                  style={{
                    margin: 0,
                    fontStyle: "italic",
                    fontFamily: "var(--font-display)",
                    color: "var(--heading-color)",
                    fontSize: "0.92rem",
                    lineHeight: 1.45,
                  }}
                >
                  {myAnswer.answer}
                </p>
              )}
            </>
          ) : (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-sans)",
                fontSize: "0.82rem",
                color: "rgb(var(--wine-rgb) / 0.5)",
              }}
            >
              {"\u2014"}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function matchesSearch(item, q) {
  if (!q) return true
  const needle = q.toLowerCase()
  if ((item.question || "").toLowerCase().includes(needle)) return true
  if (item.my_answer) {
    if ((item.my_answer.answer || "").toLowerCase().includes(needle)) return true
    if ((item.my_answer.selected_option || "").toLowerCase().includes(needle)) return true
  }
  for (const a of item.answers || []) {
    if ((a.answer || "").toLowerCase().includes(needle)) return true
    if ((a.selected_option || "").toLowerCase().includes(needle)) return true
  }
  return false
}

export default function DailyQuestionHistory() {
  const [items, setItems] = useState([])
  const [hasMore, setHasMore] = useState(false)
  const [answeredTogether, setAnsweredTogether] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState("")

  async function fetchPage(offset, append, signal) {
    try {
      const res = await fetch(
        `${API}/daily-question/history?limit=${PAGE_SIZE}&offset=${offset}`,
        { headers: headers(), signal }
      )
      const data = await res.json()
      if (!res.ok || data.detail) {
        throw new Error(data.detail || "Couldn't load daily question history")
      }
      if (!data.success) {
        throw new Error(data.message || "Couldn't load daily question history")
      }
      const payload = data.data || {}
      const pageItems = Array.isArray(payload.items) ? payload.items : []
      setItems((prev) => (append ? [...prev, ...pageItems] : pageItems))
      setHasMore(Boolean(payload.has_more))
      setAnsweredTogether(Number(payload.answered_together ?? 0))
      setError(null)
    } catch (err) {
      if (err.name === "AbortError") return
      setError(err.message || "Couldn't load daily question history")
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    async function init() {
      try {
        const res = await fetch(
          `${API}/daily-question/history?limit=${PAGE_SIZE}&offset=0`,
          { headers: headers(), signal: controller.signal }
        )
        const data = await res.json()
        if (controller.signal.aborted) return
        if (!res.ok || data.detail) {
          throw new Error(data.detail || "Couldn't load daily question history")
        }
        if (!data.success) {
          throw new Error(data.message || "Couldn't load daily question history")
        }
        const payload = data.data || {}
        const pageItems = Array.isArray(payload.items) ? payload.items : []
        setItems(pageItems)
        setHasMore(Boolean(payload.has_more))
        setAnsweredTogether(Number(payload.answered_together ?? 0))
        setError(null)
      } catch (err) {
        if (err.name === "AbortError") return
        if (!controller.signal.aborted) {
          setError(err.message || "Couldn't load daily question history")
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }
    init()
    return () => controller.abort()
  }, [])

  function handleRetry() {
    setLoading(true)
    setError(null)
    fetchPage(0, false)
  }

  function handleLoadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    fetchPage(items.length, true)
  }

  const filteredItems = items.filter((item) => matchesSearch(item, search.trim()))
  const grouped = filteredItems.reduce((acc, item) => {
    const label = fmtMonthYear(item.date)
    if (!acc[label]) acc[label] = []
    acc[label].push(item)
    return acc
  }, {})

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {loading && <SkeletonList />}

      {!loading && error && items.length === 0 && (
        <div
          className="glass-card"
          style={{
            padding: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            color: "var(--color-rose-deep)",
            fontFamily: "var(--font-sans)",
            fontSize: "0.85rem",
          }}
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="btn-ghost"
            style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && (!error || items.length > 0) && (
        <>
          <div
            className="glass-card"
            style={{
              padding: "1.25rem 1.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <p className="section-eyebrow" style={{ marginBottom: "0.25rem" }}>
                Daily Questions
              </p>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.3rem",
                  color: "var(--heading-color)",
                  margin: 0,
                }}
              >
                {answeredTogether} questions answered together
              </p>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or answers..."
              style={{
                width: "260px",
                maxWidth: "100%",
                padding: "0.65rem 0.95rem",
                borderRadius: "1rem",
                border: "1.5px solid var(--color-blush)",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: "0.85rem",
                background: "rgb(var(--surface-rgb))",
                color: "var(--color-wine-deep)",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <div
              className="glass-card"
              style={{
                padding: "0.85rem 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                color: "var(--color-rose-deep)",
                fontFamily: "var(--font-sans)",
                fontSize: "0.82rem",
              }}
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={handleRetry}
                className="btn-ghost"
                style={{ padding: "0.35rem 0.85rem", fontSize: "0.78rem" }}
              >
                Retry
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div
              className="glass-card"
              style={{
                padding: "2.5rem 1.5rem",
                textAlign: "center",
                fontFamily: "var(--font-sans)",
                fontSize: "0.9rem",
                color: "rgb(var(--wine-rgb) / 0.55)",
              }}
            >
              Your daily answers will collect here.
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              className="glass-card"
              style={{
                padding: "2rem 1.5rem",
                textAlign: "center",
                fontFamily: "var(--font-sans)",
                fontSize: "0.88rem",
                color: "rgb(var(--wine-rgb) / 0.55)",
              }}
            >
              No matching questions or answers.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {Object.entries(grouped).map(([monthLabel, monthItems]) => (
                <div key={monthLabel} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <p className="section-eyebrow" style={{ margin: 0 }}>
                    {monthLabel}
                  </p>
                  {monthItems.map((item) => (
                    <HistoryItemCard key={item.date} item={item} />
                  ))}
                </div>
              ))}
            </div>
          )}

          {hasMore && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: "0.25rem" }}>
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn-ghost"
                style={{ padding: "0.6rem 1.4rem", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
