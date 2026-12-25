import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "react-router-dom"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

const TABS = [
  { id: "chat", label: "Chat" },
  { id: "tools", label: "Tools" },
  { id: "insights", label: "Insights" },
  { id: "permissions", label: "Permissions" },
]

const ROSE = "linear-gradient(135deg, var(--btn-from), var(--btn-to))"

const STARTERS = [
  "What should we do this weekend?",
  "What does Manahil love?",
  "Remind me of our plans.",
]



function ChatTab() {
  const [conversations, setConversations] = useState([])
  const [activeConvId, setActiveConvId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    loadConversations()
  }, [])

  async function loadConversations() {
    try {
      const res = await fetch(`${API}/ai/conversations`, { headers: headers() })
      const data = await res.json()
      setConversations(Array.isArray(data.data) ? data.data : [])
    } catch (e) {
      console.error(e)
    }
  }

  async function openConversation(id) {
    try {
      const res = await fetch(`${API}/ai/conversations/${id}`, { headers: headers() })
      const data = await res.json()
      setMessages(Array.isArray(data.data) ? data.data : [])
      setActiveConvId(id)
      setError(null)
    } catch (e) {
      console.error(e)
    }
  }

  async function removeConversation(id, event) {
    event.stopPropagation()
    try {
      await fetch(`${API}/ai/conversations/${id}`, { method: "DELETE", headers: headers() })
      setConversations(prev => prev.filter(c => c.id !== id))
      if (activeConvId === id) {
        setActiveConvId(null)
        setMessages([])
        setError(null)
      }
    } catch (e) {
      console.error(e)
    }
  }

  function newChat() {
    setActiveConvId(null)
    setMessages([])
    setError(null)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages])
  async function handleSend(event) {
    event.preventDefault()
    if (!input.trim() || sending) return

    const text = input
    setInput("")
    setError(null)
    setMessages(prev => [...prev, { role: "user", content: text }])
    setSending(true)

    try {
      const res = await fetch(`${API}/ai/chat`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ message: text, conversation_id: activeConvId }),
      })
      const data = await res.json()

      if (!res.ok || data.detail) {
        setError(data.detail || "Something went wrong.")
      } else if (!data.success) {
        setError(data.message || "Something went wrong.")
      } else {
        const assistant = data.data.response || ""
        setMessages(prev => [...prev, { role: "assistant", content: assistant }])
        if (data.data.conversation_id) setActiveConvId(data.data.conversation_id)
        await loadConversations()
      }
    } catch {
      setError("Failed to send message. Please try again.")
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend(event)
    }
  }

  const empty = !activeConvId || messages.length === 0

  return (
    <div style={{ display: "flex", gap: "1.5rem", height: "100%" }}>
      {/* Conversations sidebar */}
      <aside style={{ width: "260px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
        <button onClick={newChat} className="btn-primary" style={{ fontFamily: "var(--font-sans)" }}>
          + New chat
        </button>
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {conversations.map(conv => (
            <div key={conv.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 0.75rem", borderRadius: "1rem", background: activeConvId === conv.id ? "var(--color-blush-light)" : "transparent", cursor: "pointer" }}>
              <button onClick={() => openConversation(conv.id)} style={{ flex: 1, textAlign: "left", background: "none", border: "none", color: activeConvId === conv.id ? "var(--color-wine-deep)" : "rgb(var(--wine-rgb) / 0.7)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", padding: 0, cursor: "pointer" }}>
                {conv.title || "Conversation"}
              </button>
              <button onClick={event => removeConversation(conv.id, event)} className="btn-ghost" style={{ fontSize: "0.7rem", padding: "0.25rem 0.5rem" }}>
                Delete
              </button>
            </div>
          ))}
          {conversations.length === 0 && (
            <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontFamily: "var(--font-sans)", padding: "0.75rem", textAlign: "center", margin: 0 }}>
              No conversations yet.
            </p>
          )}
        </div>
      </aside>

      {/* Chat area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {empty ? (
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1 }}>
              <p style={{ fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-display)", marginBottom: "1.5rem", marginTop: 0 }}>
                Ask me anything about us.
              </p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center" }}>
                {STARTERS.map(starter => (
                  <button key={starter} onClick={() => setInput(starter)} style={{ padding: "0.6rem 1rem", borderRadius: "2rem", border: "1.5px solid var(--color-blush)", background: "transparent", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontFamily: "var(--font-sans)", fontSize: "0.8rem", cursor: "pointer" }}>
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: "0.2rem", alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
                  <p style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: m.role === "user" ? "var(--accent-text)" : "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)", margin: 0 }}>
                    {m.role === "user" ? "You" : "Assistant"}
                  </p>
                  <div style={{ maxWidth: "75%", padding: "0.75rem 1rem", borderRadius: m.role === "user" ? "1rem 1rem 0 1rem" : "1rem 1rem 1rem 0", background: m.role === "user" ? ROSE : "rgb(var(--surface-rgb))", border: m.role === "user" ? "none" : "1.5px solid var(--color-blush)", color: m.role === "user" ? "white" : "rgb(var(--wine-rgb) / 0.9)", fontFamily: "var(--font-sans)", fontSize: "0.9rem", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                    {m.content}
                  </div>
                </div>
              ))}
              {error && (
                <p style={{ fontSize: "0.8rem", color: "var(--color-rose-deep)", fontFamily: "var(--font-sans)", alignSelf: "flex-start", margin: 0 }}>
                  {error}
                </p>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
        {/* Input row */}
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgb(var(--rose-rgb) / 0.2)", display: "flex", gap: "0.5rem" }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            style={{
              flex: 1,
              minHeight: "2.75rem",
              maxHeight: "120px",
              padding: "0.75rem 1rem",
              borderRadius: "1rem",
              border: "1.5px solid var(--color-blush)",
              outline: "none",
              fontFamily: "var(--font-sans)",
              fontSize: "0.875rem",
              resize: "none",
              boxSizing: "border-box",
              background: "rgb(var(--surface-rgb))",
            }}
          />
          <button onClick={handleSend} disabled={sending} className="btn-primary" style={{ padding: "0.625rem 1.25rem", fontSize: "0.85rem" }}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  )
}
const TOOLS = [
  { feature: "memory_search", title: "Memory Search", desc: "Search what we\u2019ve shared.", resultKey: "result", inputs: [{ key: "notes", type: "text", label: "What are you looking for?", placeholder: "What are you looking for?" }] },
  { feature: "journal", title: "Journal", desc: "Journal entries by month.", resultKey: "content", inputs: [{ key: "year", type: "number", label: "Year" }, { key: "month", type: "number", label: "Month" }] },
  { feature: "conversation_starters", title: "Conversation Starters", desc: "Ideas for what to talk about.", resultKey: "starters", inputs: [] },
  { feature: "gift_planner", title: "Gift Planner", desc: "Gift ideas within your budget.", resultKey: "suggestions", inputs: [{ key: "budget", type: "text", label: "Budget", placeholder: "e.g. $50" }] },
  { feature: "date_planner", title: "Date Planner", desc: "Plan our next outing.", resultKey: "ideas", inputs: [{ key: "budget", type: "text", label: "Budget", placeholder: "e.g. $100" }, { key: "time_available", type: "text", label: "Time available", placeholder: "e.g. Saturday evening" }] },
  { feature: "letter_writer", title: "Letter Writer", desc: "Write a heartfelt letter.", resultKey: "letter", inputs: [{ key: "letter_type", type: "select", label: "Type", options: ["appreciation", "apology", "love", "encouragement"] }, { key: "notes", type: "text", label: "Notes", placeholder: "What should it say?" }] },
  { feature: "mood_analyzer", title: "Mood Analyzer", desc: "Understand our moods.", resultKey: "analysis", inputs: [] },
  { feature: "health_pulse", title: "Health Pulse", desc: "Check in on well-being.", resultKey: "pulse", inputs: [] },
  { feature: "anniversary_planner", title: "Anniversary Planner", desc: "Celebrate our milestones.", resultKey: "plan", inputs: [] },
  { feature: "trivia_generator", title: "Trivia Generator", desc: "How well do we know each other?", resultKey: "raw", inputs: [] },
  { feature: "challenge_generator", title: "Challenge Generator", desc: "Fun challenges for us.", resultKey: "challenges", inputs: [] },
  { feature: "our_story", title: "Our Story", desc: "Write our story together.", resultKey: "continuation", inputs: [{ key: "starter", type: "text", label: "Starter", placeholder: "Once upon a time,", defaultValue: "Once upon a time," }] },
  { feature: "nickname_generator", title: "Nickname Generator", desc: "Cute names for each other.", resultKey: "nicknames", inputs: [] },
  { feature: "this_time_last_year", title: "This Time Last Year", desc: "A look back.", resultKey: "reflection", inputs: [] },
  { feature: "predictions", title: "Predictions", desc: "What\u2019s ahead for us.", resultKey: "predictions", inputs: [] },
  { feature: "what_we_overcame", title: "What We Overcame", desc: "Our toughest moments.", resultKey: "story", inputs: [] },
  { feature: "conflict_analysis", title: "Conflict Analysis", desc: "Patterns and growth.", resultKey: "patterns", inputs: [] },
  { feature: "love_language", title: "Love Language", desc: "How we express love.", resultKey: "insights", inputs: [] },
  { feature: "daily_question_insights", title: "Daily question insights", desc: "What your daily answers say about each of you", resultKey: "insights", inputs: [] },
  { feature: "year_review", title: "Year Review", desc: "Our year in review.", resultKey: "review", inputs: [{ key: "year", type: "number", label: "Year" }] },
]


function ToolsTab({ initialToolFeature = null }) {
  const [selectedTool, setSelectedTool] = useState(() =>
    initialToolFeature ? TOOLS.find(t => t.feature === initialToolFeature) || null : null
  )
  const [inputValues, setInputValues] = useState(() => {
    const tool = initialToolFeature ? TOOLS.find(t => t.feature === initialToolFeature) : null
    if (!tool) return {}
    const defaults = {}
    const d = new Date()
    for (const input of tool.inputs) {
      if (input.key === "year") defaults[input.key] = String(d.getFullYear())
      else if (input.key === "month") defaults[input.key] = String(d.getMonth() + 1)
      else if (input.defaultValue !== undefined) defaults[input.key] = input.defaultValue
    }
    return defaults
  })
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState(null)
  const [result, setResult] = useState(null)
  const [savedContent, setSavedContent] = useState([])
  const [savedLoading, setSavedLoading] = useState(false)
  const [openId, setOpenId] = useState(null)
  const panelRef = useRef(null)

  const now = new Date()
  const defaultYear = String(now.getFullYear())
  const defaultMonth = String(now.getMonth() + 1)

  useEffect(() => {
    if (initialToolFeature && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [initialToolFeature])

  useEffect(() => {
    loadSavedContent()
  }, [])

  async function loadSavedContent() {
    setSavedLoading(true)
    try {
      const res = await fetch(`${API}/ai/content`, { headers: headers() })
      const data = await res.json()
      setSavedContent(Array.isArray(data.data) ? data.data : [])
    } catch (e) {
      console.error(e)
    } finally {
      setSavedLoading(false)
    }
  }

  function selectTool(tool) {
    setSelectedTool(tool)
    setResult(null)
    setGenerateError(null)
    const defaults = {}
    for (const input of tool.inputs) {
      if (input.key === "year") defaults[input.key] = defaultYear
      else if (input.key === "month") defaults[input.key] = defaultMonth
      else if (input.defaultValue !== undefined) defaults[input.key] = input.defaultValue
    }
    setInputValues(defaults)
  }

  function setInput(key, value) {
    setInputValues(prev => ({ ...prev, [key]: value }))
  }

  function buildPayload() {
    const payload = { feature: selectedTool.feature }
    for (const input of selectedTool.inputs) {
      let value = inputValues[input.key]
      if (value === "" || value === undefined || value === null) continue
      if (input.type === "number") {
        value = Number(value)
        if (!Number.isFinite(value)) continue
      }
      payload[input.key] = value
    }
    return payload
  }

  async function handleGenerate() {
    setGenerateError(null)
    setResult(null)
    setGenerating(true)
    try {
      const res = await fetch(`${API}/ai/generate`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(buildPayload()),
      })
      const data = await res.json()
      if (!res.ok || data.detail) {
        setGenerateError(data.detail || "Something went wrong.")
      } else if (!data.success) {
        setGenerateError(data.message || "Something went wrong.")
      } else {
        const text = String(data.data[selectedTool.resultKey] ?? "")
        setResult({ key: selectedTool.resultKey, text })
        await loadSavedContent()
      }
    } catch {
      setGenerateError("Failed to generate. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  async function handleCopy(text) {
    try {
      await navigator.clipboard.writeText(text)
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", height: "100%" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
        {TOOLS.map(tool => (
          <div
            key={tool.feature}
            className="glass-card"
            style={{
              padding: "1rem",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              border: selectedTool?.feature === tool.feature ? "2px solid var(--color-rose)" : "transparent",
            }}
            onClick={() => selectTool(tool)}
          >
            <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)", margin: 0 }}>{tool.title}</h4>
            <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", margin: 0 }}>{tool.desc}</p>
          </div>
        ))}
      </div>
      {selectedTool && (
        <div ref={panelRef} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)", margin: 0 }}>{selectedTool.title}</h3>
          <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", margin: 0 }}>{selectedTool.desc}</p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {selectedTool.inputs.map(input => (
              <div key={input.key} style={{ display: "flex", flexDirection: "column", gap: "0.35rem", minWidth: "150px" }}>
                <label style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>{input.label}</label>
                {input.type === "select" ? (
                  <select
                    value={inputValues[input.key] ?? ""}
                    onChange={e => setInput(input.key, e.target.value)}
                    style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "1rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", background: "rgb(var(--surface-rgb))" }}
                  >
                    {input.options.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={input.type}
                    value={inputValues[input.key] ?? input.defaultValue ?? ""}
                    onChange={e => setInput(input.key, e.target.value)}
                    placeholder={input.placeholder}
                    style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "1rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", background: "rgb(var(--surface-rgb))" }}
                  />
                )}
              </div>
            ))}
            <button onClick={handleGenerate} disabled={generating} className="btn-primary" style={{ alignSelf: "flex-start", padding: "0.625rem 1.5rem", fontFamily: "var(--font-sans)" }}>
              {generating ? "Thinking..." : "Generate"}
            </button>
          </div>
        </div>
      )}

      {generateError && (
        <div style={{ padding: "0.75rem 1rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", color: "rgb(var(--wine-rgb) / max(0.8, var(--min-alpha)))", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>
          {generateError}
        </div>
      )}

      {result && (
        <div style={{ marginTop: "0.5rem" }}>
          <div className="glass-card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
            <p style={{ whiteSpace: "pre-wrap", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.9, var(--min-alpha)))", fontFamily: "var(--font-sans)", lineHeight: 1.6, margin: 0 }}>{result.text}</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={() => handleCopy(result.text)} className="btn-ghost">Copy</button>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary">Regenerate</button>
          </div>
        </div>
      )}
      <div style={{ marginTop: "2rem" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)", margin: "0 0 1rem" }}>Saved by AI</h3>
        {savedLoading ? (
          <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>Loading...</p>
        ) : savedContent.length === 0 ? (
          <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>Nothing saved yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {savedContent.map(item => (
              <div key={item.id || item.content_type + item.title} className="glass-card" style={{ padding: "1rem" }}>
                <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)", margin: "0 0 0.25rem" }}>{item.content_type}</p>
                {item.title && <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)", margin: 0 }}>{item.title}</p>}
                <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", margin: "0.25rem 0 0.5rem" }}>{item.date || ""}</p>
                <button onClick={() => setOpenId(openId === item.id ? null : item.id)} className="btn-ghost" style={{ padding: "0.4rem 0.9rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)" }}>
                  {openId === item.id ? "Hide preview" : "Show preview"}
                </button>
                {openId === item.id && item.content && (
                  <p style={{ whiteSpace: "pre-wrap", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontFamily: "var(--font-sans)", marginTop: "0.5rem" }}>{item.content}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function InsightsTab() {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const res = await fetch(`${API}/ai/insights`, { headers: headers() })
        const data = await res.json()
        setInsights(Array.isArray(data.data) ? data.data : [])
      } catch {
        setError("Failed to load insights. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function dismissInsight(id) {
    try {
      const res = await fetch(`${API}/ai/insights/${id}/dismiss`, {
        method: "POST",
        headers: headers(),
      })
      const data = await res.json()
      if (!data.success) {
        setError(data.message || "Failed to dismiss.")
        return
      }
      setInsights(prev => prev.filter(i => i.id !== id))
    } catch {
      setError("Failed to dismiss insight.")
    }
  }

  const readableLabel = (type) => String(type).replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())

  if (loading) {
    return <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>Loading...</p>
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {error && (
        <p style={{ color: "var(--color-rose-deep)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>{error}</p>
      )}
      {insights.length === 0 ? (
        <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>
          Nothing noticed yet. Insights appear after you use mood, conflict or love-language tools.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {insights.map(insight => (
            <div key={insight.id} className="glass-card" style={{ padding: "1rem" }}>
              <p style={{ fontSize: "0.75rem", color: "var(--color-rose)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 0.5rem" }}>{readableLabel(insight.insight_type)}</p>
              <p style={{ whiteSpace: "pre-wrap", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.9, var(--min-alpha)))", fontFamily: "var(--font-sans)", lineHeight: 1.6, margin: "0 0 0.5rem" }}>{insight.content}</p>
              <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", margin: 0 }}>{insight.date || ""}</p>
              <button onClick={() => dismissInsight(insight.id)} className="btn-ghost" style={{ marginTop: "0.5rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)" }}>Dismiss</button>
            </div>
          ))}
        </div>
      )}
      <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic", fontFamily: "var(--font-sans)", marginTop: "1rem" }}>
        These are gentle observations from what you've logged, not diagnoses.
      </p>
    </div>
  )
}

function PermissionsTab({ permissions, setPermissions }) {
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const FEATURES = [
    { key: "feature_journal", label: "Journal", desc: "Save and review journal entries." },
    { key: "feature_insights", label: "Insights", desc: "Receive gentle observations." },
    { key: "feature_conflict_analysis", label: "Conflict Analysis", desc: "Identify patterns in disagreements." },
    { key: "feature_love_language", label: "Love Language", desc: "Understand how you express love." },
    { key: "feature_conversation_starters", label: "Conversation Starters", desc: "Get ideas for what to talk about." },
    { key: "feature_daily_needs", label: "Daily Needs", desc: "Track day-to-day needs." },
    { key: "feature_daily_questions", label: "Daily question answers", desc: "Let AI read answers you've both given" },
    { key: "feature_gift_planner", label: "Gift Planner", desc: "Plan gifts within your budget." },
    { key: "feature_date_planner", label: "Date Planner", desc: "Plan outings together." },
    { key: "feature_memory_search", label: "Memory Search", desc: "Search shared memories." },
    { key: "feature_letter_writer", label: "Letter Writer", desc: "Write heartfelt letters." },
    { key: "feature_mood_analyzer", label: "Mood Analyzer", desc: "Understand your moods." },
    { key: "feature_anniversary_planner", label: "Anniversary Planner", desc: "Celebrate milestones." },
    { key: "feature_trivia_generator", label: "Trivia Generator", desc: "Test how well you know each other." },
    { key: "feature_predictions", label: "Predictions", desc: "See what's ahead." },
    { key: "feature_year_review", label: "Year Review", desc: "Review your year together." },
  ]

  async function toggleFeature(key, value) {
    const next = { ...permissions, [key]: value }
    setPermissions(next)
    setSaveError(null)
    setSaving(true)
    try {
      const res = await fetch(`${API}/ai/permissions`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ [key]: value }),
      })
      const data = await res.json()
      if (!data.success) {
        setPermissions(permissions)
        setSaveError(data.message || "Failed to update permission.")
      }
    } catch {
      setPermissions(permissions)
      setSaveError("Failed to update permission.")
    } finally {
      setSaving(false)
    }
  }

  async function toggleMaster(value) {
    const next = { ...permissions, ai_enabled: value }
    setPermissions(next)
    setSaveError(null)
    setSaving(true)
    try {
      const res = await fetch(`${API}/ai/permissions`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ ai_enabled: value }),
      })
      const data = await res.json()
      if (!data.success) {
        setPermissions(permissions)
        setSaveError(data.message || "Failed to update permission.")
      }
    } catch {
      setPermissions(permissions)
      setSaveError("Failed to update permission.")
    } finally {
      setSaving(false)
    }
  }

  const aiEnabled = permissions?.ai_enabled ?? false

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)", lineHeight: 1.5 }}>
        AI only sees what you allow here. You can turn anything off anytime.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)" }}>
        <div style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.8, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>{saving ? "Saving..." : "Enable AI"}</div>
        <div
          style={{
            position: "relative",
            width: "44px",
            height: "24px",
            borderRadius: "12px",
            background: aiEnabled ? ROSE : "var(--color-blush)",
            display: "flex",
            alignItems: "center",
            padding: "2px",
            cursor: saving ? "not-allowed" : "pointer",
            transition: "background 0.2s",
          }}
          onClick={() => !saving && toggleMaster(!aiEnabled)}
        >
          <div
            style={{
              width: "20px",
              height: "20px",
              borderRadius: "10px",
              background: "rgb(var(--surface-rgb))",
              transform: `translateX(${aiEnabled ? 20 : 0}px)`,
              transition: "transform 0.2s",
            }}
          />
        </div>
      </div>
      {saveError && (
        <p style={{ color: "var(--color-rose-deep)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }}>{saveError}</p>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {FEATURES.map(f => {
          const val = permissions?.[f.key] ?? false
          const disabled = !aiEnabled
          return (
            <div
              key={f.key}
              style={{ display: "flex", alignItems: "center", gap: "0.75rem", opacity: disabled ? 0.5 : 1 }}
            >
              <div style={{ fontSize: "0.85rem", color: disabled ? "rgb(var(--wine-rgb) / 0.3)" : "rgb(var(--wine-rgb) / 0.8)", fontFamily: "var(--font-sans)", flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{f.label}</div>
                <div style={{ fontSize: "0.75rem", marginTop: "0.1rem" }}>{f.desc}</div>
              </div>
              <div
                style={{
                  position: "relative",
                  width: "44px",
                  height: "24px",
                  borderRadius: "12px",
                  background: val ? ROSE : "var(--color-blush)",
                  display: "flex",
                  alignItems: "center",
                  padding: "2px",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.6 : 1,
                  transition: "background 0.2s",
                }}
                onClick={() => !disabled && toggleFeature(f.key, !val)}
              >
                <div
                  style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "10px",
                    background: "rgb(var(--surface-rgb))",
                    transform: `translateX(${val ? 20 : 0}px)`,
                    transition: "transform 0.2s",
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function AI() {
  const [searchParams] = useSearchParams()
  const toolParam = searchParams.get("tool")
  const matchedToolFeature = toolParam && TOOLS.some(t => t.feature === toolParam) ? toolParam : null

  const [activeTab, setActiveTab] = useState(() => (matchedToolFeature ? "tools" : "chat"))
  const [permissions, setPermissions] = useState(null)
  const [permissionsError, setPermissionsError] = useState(null)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  async function loadPermissions() {
    try {
      const res = await fetch(`${API}/ai/permissions`, { headers: headers() })
      const data = await res.json()
      if (data.data) {
        setPermissions(data.data)
        setPermissionsError(null)
      } else {
        setPermissions(null)
        setPermissionsError("Couldn't load permissions")
      }
    } catch {
      setPermissions(null)
      setPermissionsError("Couldn't load permissions")
    }
  }

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const res = await fetch(`${API}/ai/permissions`, { headers: headers() })
        const data = await res.json()
        if (cancelled) return
        if (data.success) { setPermissions(data.data); setPermissionsError(null) }
        else setPermissionsError(data.message || "Failed")
      } catch {
        if (!cancelled) setPermissionsError("Failed")
      }
    }
    init()
    return () => { cancelled = true }
  }, [])

  const aiDisabled = permissions?.ai_enabled === false

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid rgb(var(--rose-rgb) / 0.2)" }}>
        <div>
          <p className="section-eyebrow">{greeting}</p>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--heading-color)", margin: 0 }}>
            Our AI {"\u2728"}
          </h1>
          <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic", margin: "0.25rem 0 0" }}>
            Gentle, private, only with your permission.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", margin: 0 }}>
              Our World {"\u2665"}
            </p>
            <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", margin: 0 }}>Private & just for us</p>
          </div>
          <div style={{ width: "2.5rem", height: "2.5rem", borderRadius: "0.75rem", background: ROSE, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 600, fontSize: "0.875rem" }}>
            A
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: "0.5rem", padding: "1.25rem 2rem", borderBottom: "1px solid rgb(var(--rose-rgb) / 0.14)" }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "2rem",
              border: activeTab === tab.id ? "none" : "1px solid var(--color-blush)",
              background: activeTab === tab.id ? ROSE : "transparent",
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

      {/* AI disabled banner */}
      {aiDisabled && (
        <div style={{ margin: "0 2rem 1rem", padding: "1rem 1.25rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", display: "flex", alignItems: "center", gap: "1rem" }}>
          <p style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.8, var(--min-alpha)))", fontFamily: "var(--font-sans)", margin: 0 }}>
            AI is turned off. Enable it in the Permissions tab.
          </p>
          <button onClick={() => setActiveTab("permissions")} className="btn-primary">
            Open Permissions
          </button>
        </div>
      )}

      {permissionsError && (
        <div style={{ margin: "0 2rem 1rem", padding: "1rem 1.25rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush-mid)", color: "var(--color-rose-deep)", display: "flex", alignItems: "center", gap: "1rem" }}>
          <p style={{ fontSize: "0.9rem", color: "var(--color-rose-deep)", fontFamily: "var(--font-sans)", margin: 0 }}>
            Couldn't load permissions.
          </p>
          <button onClick={loadPermissions} className="btn-ghost">
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ padding: "2rem" }}>
        {activeTab === "chat" && <ChatTab />}
        {activeTab === "tools" && <ToolsTab initialToolFeature={matchedToolFeature} />}
        {activeTab === "insights" && <InsightsTab />}
        {activeTab === "permissions" && <PermissionsTab permissions={permissions} setPermissions={setPermissions} />}
      </div>
    </div>
  )
}