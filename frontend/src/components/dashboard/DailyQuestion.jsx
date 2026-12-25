import { useState, useEffect, useRef } from "react"
import { Link } from "react-router-dom"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const CACHE_KEY = "dq_today"
const OPTION_LETTERS = ["A", "B", "C", "D"]
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

function getPktDate() {
  return new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10)
}

function readCachedToday() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.date === getPktDate()) return parsed
    return null
  } catch {
    return null
  }
}

function writeCachedToday(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage errors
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

function PulseDot() {
  return (
    <span
      style={{
        display: "inline-block",
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: "var(--color-rose)",
        animation: "pulse 2s infinite",
      }}
    />
  )
}

function StatusChip({ label, done }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.4rem",
        fontSize: "0.7rem",
        fontFamily: "var(--font-sans)",
        padding: "0.35rem 0.75rem",
        borderRadius: "1rem",
        background: done ? "var(--lav-soft)" : "var(--color-blush-light)",
        color: done ? "var(--color-lavender)" : "rgb(var(--wine-rgb) / 0.6)",
        border: done ? "1px solid var(--color-lavender)" : "1px solid var(--color-blush)",
      }}
    >
      {done && <PulseDot />}
      {label} {done ? "answered" : "waiting"}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div
      className="glass-card"
      style={{
        flex: 1,
        minHeight: "340px",
        padding: "1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.9rem",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "35%",
          height: "0.75rem",
          borderRadius: "0.5rem",
          background: "var(--color-blush-light)",
          animation: "pulse 2s infinite",
        }}
      />
      <div
        style={{
          width: "85%",
          height: "1.5rem",
          borderRadius: "0.75rem",
          background: "var(--color-blush-light)",
          animation: "pulse 2s infinite",
        }}
      />
      <div
        style={{
          width: "100%",
          flex: 1,
          borderRadius: "1rem",
          background: "var(--color-blush-light)",
          animation: "pulse 2s infinite",
        }}
      />
    </div>
  )
}

function OptionRow({ letter, text, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.75rem",
        padding: "0.65rem 0.9rem",
        borderRadius: "0.9rem",
        border: selected ? "1.5px solid var(--color-rose)" : "1px solid var(--color-blush)",
        background: selected ? "var(--color-blush-light)" : "rgb(var(--surface-rgb) / 0.65)",
        color: "var(--color-wine-deep)",
        fontFamily: "var(--font-sans)",
        fontSize: "0.85rem",
        textAlign: "left",
        cursor: "pointer",
        boxSizing: "border-box",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
        <span
          style={{
            width: "1.45rem",
            height: "1.45rem",
            borderRadius: "999px",
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.72rem",
            fontWeight: 600,
            background: selected ? "var(--color-rose)" : "var(--color-blush-light)",
            color: selected ? "rgb(var(--surface-rgb))" : "rgb(var(--wine-rgb) / 0.75)",
          }}
        >
          {letter}
        </span>
        <span style={{ lineHeight: 1.35 }}>{text}</span>
      </span>
      {selected && (
        <span style={{ color: "var(--color-rose)", fontWeight: 700, flexShrink: 0 }}>
          {"\u2713"}
        </span>
      )}
    </button>
  )
}

function AnswerBlock({ item }) {
  const mine = item.is_me
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        background: mine ? "var(--color-blush-light)" : "var(--lav-soft)",
        border: mine ? "1px solid var(--color-blush-mid)" : "1px solid var(--color-lavender)",
        borderRadius: "1rem",
        padding: "0.9rem",
      }}
    >
      <p
        style={{
          fontSize: "0.72rem",
          fontFamily: "var(--font-sans)",
          color: mine ? "rgb(var(--wine-rgb) / 0.6)" : "var(--color-lavender)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          margin: "0 0 0.5rem",
        }}
      >
        {item.name}
      </p>

      {item.selected_option && (
        <div style={{ marginBottom: item.answer ? "0.45rem" : "0.5rem" }}>
          <span
            style={{
              display: "inline-block",
              padding: "0.25rem 0.7rem",
              borderRadius: "999px",
              fontSize: "0.78rem",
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
            margin: "0 0 0.5rem",
          }}
        >
          {item.answer}
        </p>
      )}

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
    </div>
  )
}

export default function DailyQuestion() {
  const [today, setToday] = useState(() => readCachedToday())
  const [loading, setLoading] = useState(() => !readCachedToday())
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState("")
  const [selectedOption, setSelectedOption] = useState(null)
  const [editing, setEditing] = useState(false)
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 519px)").matches : false
  )
  const dateRef = useRef(getPktDate())
  const abortRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 519px)")
    const onChange = (e) => setIsNarrow(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  async function fetchToday(signal) {
    try {
      const res = await fetch(`${API}/daily-question/today`, { headers: headers(), signal })
      const data = await res.json()
      if (!res.ok || data.detail) throw new Error(data.detail || "Couldn't load today's question")
      if (!data.success) throw new Error(data.message || "Couldn't load today's question")
      writeCachedToday(data.data)
      setToday(data.data)
      setError(null)
    } catch (err) {
      if (err.name === "AbortError") return
      setError(err.message || "Couldn't load today's question")
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }

  function handleRetry() {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setLoading(true)
    setError(null)
    fetchToday(controller.signal)
  }

  useEffect(() => {
    const controller = new AbortController()
    abortRef.current = controller

    async function init() {
      try {
        const res = await fetch(`${API}/daily-question/today`, {
          headers: headers(),
          signal: controller.signal,
        })
        const data = await res.json()
        if (controller.signal.aborted) return
        if (!res.ok || data.detail) throw new Error(data.detail || "Couldn't load today's question")
        if (!data.success) throw new Error(data.message || "Couldn't load today's question")
        writeCachedToday(data.data)
        setToday(data.data)
        setError(null)
      } catch (err) {
        if (err.name === "AbortError") return
        if (!controller.signal.aborted) {
          setError(err.message || "Couldn't load today's question")
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    init()

    const refreshIfVisible = () => {
      if (document.visibilityState !== "visible") return
      const now = getPktDate()
      if (now !== dateRef.current) {
        dateRef.current = now
      }
      fetchToday(controller.signal)
    }

    const intervalId = setInterval(refreshIfVisible, 60000)

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshIfVisible()
      }
    }
    const onFocus = () => {
      const now = getPktDate()
      if (now !== dateRef.current) {
        dateRef.current = now
      }
      fetchToday(controller.signal)
    }

    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("focus", onFocus)

    return () => {
      controller.abort()
      clearInterval(intervalId)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("focus", onFocus)
    }
  }, [])

  const options = Array.isArray(today?.options) && today.options.length > 0 ? today.options : null
  const hasOptions = Boolean(options)
  const canSave = hasOptions ? Boolean(selectedOption) && !saving : Boolean(draft.trim()) && !saving

  async function handleSave() {
    if (!canSave) return
    setSaving(true)
    setError(null)
    try {
      const payload = hasOptions
        ? { selected_option: selectedOption, answer: draft.trim() }
        : { selected_option: null, answer: draft.trim() }

      const res = await fetch(`${API}/daily-question/today/answer`, {
        method: "PUT",
        headers: headers(),
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.status === 409) {
        setError("Already revealed, answers are locked.")
        return
      }
      if (!res.ok || data.detail) {
        setError(data.detail || "Could not save answer")
        return
      }
      if (!data.success) throw new Error(data.message || "Could not save answer")
      writeCachedToday(data.data)
      setToday(data.data)
      setDraft("")
      setSelectedOption(null)
      setEditing(false)
    } catch (err) {
      setError(err.message || "Could not save answer")
    } finally {
      setSaving(false)
    }
  }

  const revealed = today?.revealed ?? false
  const partnerName = today?.partner_name || "Partner"
  const myAnswer = today?.my_answer
  const partnerAnswered = today?.partner_answered ?? false
  const myAnswered = !!myAnswer

  function renderInputForm(showCancel = false) {
    return (
      <>
        {hasOptions ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.75rem" }}>
            {options.map((opt, idx) => (
              <OptionRow
                key={opt}
                letter={OPTION_LETTERS[idx] || String.fromCharCode(65 + idx)}
                text={opt}
                selected={selectedOption === opt}
                onSelect={() => setSelectedOption(opt)}
              />
            ))}
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="Want to add why? (optional)"
              style={{
                width: "100%",
                padding: "0.65rem 0.9rem",
                borderRadius: "0.9rem",
                border: "1.5px solid var(--color-blush)",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: "0.85rem",
                background: "rgb(var(--surface-rgb))",
                color: "var(--color-wine-deep)",
                resize: "none",
                boxSizing: "border-box",
                marginTop: "0.25rem",
              }}
            />
          </div>
        ) : (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={2000}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "1rem",
              border: "1.5px solid var(--color-blush)",
              outline: "none",
              fontFamily: "var(--font-sans)",
              fontSize: "0.875rem",
              background: "rgb(var(--surface-rgb))",
              color: "var(--color-wine-deep)",
              resize: "none",
              boxSizing: "border-box",
              marginBottom: "0.75rem",
            }}
          />
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="btn-primary"
            style={{ padding: "0.6rem 1.25rem", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
          {showCancel && (
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setDraft("")
                setSelectedOption(null)
              }}
              className="btn-ghost"
              style={{ padding: "0.6rem 1rem", fontSize: "0.8rem", fontFamily: "var(--font-sans)" }}
            >
              Cancel
            </button>
          )}
        </div>
      </>
    )
  }

  return (
    <section style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {loading && <SkeletonCard />}

      {!loading && error && !today && (
        <div
          className="glass-card"
          style={{
            flex: 1,
            minHeight: "340px",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: "0.75rem",
            textAlign: "center",
            color: "var(--color-rose-deep)",
            fontSize: "0.85rem",
            fontFamily: "var(--font-sans)",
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

      {!loading && today && (
        <div
          className="glass-card"
          style={{
            flex: 1,
            minHeight: "340px",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
          }}
        >
          {/* Top zone */}
          <div>
            <p className="section-eyebrow" style={{ marginBottom: "0.45rem" }}>
              TODAY{"\u2019"}S QUESTION
            </p>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.15rem",
                color: "var(--heading-color)",
                margin: "0 0 0.85rem",
                lineHeight: 1.4,
              }}
            >
              {today.question}
            </h3>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "0.9rem" }}>
              <StatusChip label="You" done={myAnswered} />
              <StatusChip label={partnerName} done={partnerAnswered} />
            </div>

            {error && (
              <div
                style={{
                  marginBottom: "0.75rem",
                  padding: "0.6rem 0.85rem",
                  borderRadius: "0.85rem",
                  background: "var(--color-blush-light)",
                  border: "1px solid var(--color-blush-mid)",
                  color: "var(--color-rose-deep)",
                  fontSize: "0.8rem",
                  fontFamily: "var(--font-sans)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                }}
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-ghost"
                  style={{ padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
                >
                  Retry
                </button>
              </div>
            )}

            {revealed ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  fontSize: "0.75rem",
                  fontFamily: "var(--font-sans)",
                  color: "var(--color-lavender)",
                  background: "var(--lav-soft)",
                  padding: "0.4rem 0.85rem",
                  borderRadius: "1rem",
                  border: "1px solid var(--color-lavender)",
                }}
              >
                <span>{"\u2705"}</span> Revealed
              </div>
            ) : myAnswered ? (
              <>
                <div
                  style={{
                    background: "var(--color-blush-light)",
                    border: "1px solid var(--color-blush-mid)",
                    borderRadius: "1rem",
                    padding: "0.85rem",
                    marginBottom: "0.75rem",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 0.4rem",
                      fontSize: "0.7rem",
                      fontFamily: "var(--font-sans)",
                      color: "rgb(var(--wine-rgb) / 0.6)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Your answer
                  </p>
                  {myAnswer.selected_option && (
                    <div style={{ marginBottom: myAnswer.answer ? "0.4rem" : "0.45rem" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "0.25rem 0.7rem",
                          borderRadius: "999px",
                          fontSize: "0.78rem",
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
                        lineHeight: 1.5,
                      }}
                    >
                      {myAnswer.answer}
                    </p>
                  )}
                  <p
                    style={{
                      margin: "0.45rem 0 0",
                      fontSize: "0.7rem",
                      fontFamily: "var(--font-sans)",
                      color: "rgb(var(--wine-rgb) / 0.5)",
                    }}
                  >
                    {fmtTime(myAnswer.updated_at)}
                  </p>
                </div>

                {editing ? (
                  renderInputForm(true)
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOption(myAnswer.selected_option || null)
                      setDraft(myAnswer.answer || "")
                      setEditing(true)
                    }}
                    className="btn-ghost"
                    style={{ padding: "0.5rem 0.95rem", fontSize: "0.8rem", fontFamily: "var(--font-sans)" }}
                  >
                    Edit
                  </button>
                )}

                <p
                  style={{
                    marginTop: "0.65rem",
                    marginBottom: 0,
                    fontSize: "0.8rem",
                    fontFamily: "var(--font-sans)",
                    color: "rgb(var(--wine-rgb) / 0.6)",
                  }}
                >
                  Waiting for {partnerName} to answer. Answers appear once you{"\u2019"}ve both answered.
                </p>
              </>
            ) : (
              renderInputForm(false)
            )}
          </div>

          {/* Bottom zone */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              marginTop: "1rem",
              paddingTop: "1rem",
              borderTop: "1px solid rgb(var(--wine-rgb) / 0.1)",
            }}
          >
            <p className="section-eyebrow" style={{ marginBottom: "0.65rem" }}>
              Answers
            </p>
            {!revealed ? (
              <div
                style={{
                  background: "var(--lav-soft)",
                  borderRadius: "1rem",
                  padding: "1rem",
                  textAlign: "center",
                  color: "var(--color-lavender)",
                  fontSize: "0.85rem",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {"\u2728"} Your answers will appear here once you both answer.
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: isNarrow ? "column" : "row",
                  gap: "0.9rem",
                }}
              >
                {(today.answers ?? []).map((a) => (
                  <AnswerBlock key={a.user_id} item={a} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginTop: "0.55rem", textAlign: "right" }}>
        <Link
          to="/ai?tool=daily_question_insights"
          style={{
            fontSize: "0.78rem",
            fontFamily: "var(--font-sans)",
            color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))",
            textDecoration: "none",
          }}
        >
          What does AI notice in our answers?
        </Link>
      </div>
    </section>
  )
}
