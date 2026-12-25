import { useState, useEffect, useMemo } from "react"
import { Upload, CheckCircle2, AlertTriangle, Info, Database } from "lucide-react"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

const PERSONAL_TOPIC_RE =
  /trust|misunderstand|sorry|fight|larai|cry|hurt|angry|anger|ignore|apolog|leave you|break|toxic|jealous|kiss|intimate|health|sick|caste|ghussa/i

const GENERIC_QUOTE_CONTEXT_RE =
  /^(selected from the whatsapp conversation|from the whatsapp conversation|whatsapp conversation)$/i

const TYPE_ORDER = [
  "milestone",
  "important_date",
  "countdown",
  "memory",
  "quote",
  "dictionary_word",
  "place",
  "future_plan",
  "wishlist",
  "promise",
  "know_me",
]

const TYPE_LABELS = {
  milestone: "Milestones",
  important_date: "Important Dates",
  countdown: "Countdowns",
  memory: "Memories",
  quote: "Quotes",
  dictionary_word: "Dictionary Words",
  place: "Our Places",
  future_plan: "Future Plans",
  wishlist: "Wishlist",
  promise: "Promises",
  know_me: "Know Me",
}

const inputStyle = {
  width: "100%",
  padding: "0.45rem 0.7rem",
  borderRadius: "0.65rem",
  border: "1px solid rgb(var(--rose-rgb) / 0.3)",
  background: "rgb(var(--surface-rgb) / 0.85)",
  color: "var(--color-wine-deep)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.84rem",
  outline: "none",
  boxSizing: "border-box",
}

const labelStyle = {
  display: "block",
  fontSize: "0.68rem",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "rgb(var(--wine-rgb) / 0.65)",
  marginBottom: "0.2rem",
}

function hashId(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(36)
}

function firstNonEmpty(...vals) {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return v
  }
  return ""
}

function normText(v) {
  return String(v || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
}

function toCountdownIso(rawDate) {
  const s = String(rawDate || "").trim()
  if (!s) return ""
  if (s.includes("T")) return s
  return `${s.slice(0, 10)}T00:00:00Z`
}

function resolveRecurring(val, category) {
  if (val !== null && val !== undefined) return Boolean(val)
  const cat = normText(category)
  return cat === "birthday" || cat === "anniversary"
}

function getMainText(type, data) {
  switch (type) {
    case "quote":
      return data.content || ""
    case "dictionary_word":
      return `${data.term || ""} ${data.meaning || ""}`
    case "place":
      return `${data.our_name || ""} ${data.real_name || ""} ${data.meaning || ""}`
    case "promise":
      return `${data.condition || ""} ${data.promise || ""}`
    case "know_me":
      return `${data.about || ""} ${data.category || ""} ${data.item || ""}`
    default:
      return `${data.title || ""} ${data.description || ""}`
  }
}

function getCandidateDate(type, data) {
  switch (type) {
    case "milestone":
      return data.milestone_date || ""
    case "important_date":
      return data.date || ""
    case "countdown":
      return String(data.target_date || "").slice(0, 10)
    case "memory":
      return data.memory_date || ""
    case "quote":
      return data.quote_date || ""
    case "dictionary_word":
      return data.origin_date || ""
    default:
      return ""
  }
}

function isCandidateDisabled(candidate) {
  if (candidate.type === "milestone" && !String(candidate.data.milestone_date || "").trim()) {
    return true
  }
  if (candidate.type === "dictionary_word" && !String(candidate.data.meaning || "").trim()) {
    return true
  }
  return false
}

function buildStatsPayload(rawStats) {
  if (!rawStats || typeof rawStats !== "object") return null

  const totalMessages = Number(
    rawStats.total_messages ?? rawStats.totalMessages ?? rawStats.message_count ?? 0
  )

  const firstMessageDate = firstNonEmpty(
    rawStats.first_message_date,
    rawStats.firstMessageDate,
    rawStats.start_date
  )

  let busiestDay = null
  const bd = rawStats.busiest_day || rawStats.busiestDay
  if (bd && typeof bd === "object") {
    busiestDay = {
      date: String(bd.date || bd.day || ""),
      message_count: Number(bd.message_count ?? bd.count ?? bd.messages ?? 0),
    }
  }

  const longestGapText = firstNonEmpty(
    rawStats.longest_gap_text,
    rawStats.longestGapText,
    rawStats.longest_gap
  )
  const longestGapDays =
    rawStats.longest_gap_days ?? rawStats.longestGapDays ?? undefined

  const avgRepliesPerDay =
    rawStats.average_replies_per_day ??
    rawStats.avg_replies_per_day ??
    rawStats.averageRepliesPerDay ??
    undefined

  let iLoveYouTotal = 0
  if (typeof rawStats.i_love_you_total === "number") {
    iLoveYouTotal = rawStats.i_love_you_total
  } else {
    const ilyObj =
      rawStats.i_love_you ||
      rawStats.i_love_you_counts ||
      rawStats.i_love_you_by_person ||
      rawStats.love_you_counts
    if (ilyObj && typeof ilyObj === "object") {
      iLoveYouTotal = Object.values(ilyObj).reduce(
        (sum, val) => sum + (Number(val) || 0),
        0
      )
    }
  }

  const avgMsgsPerActiveDay = Number(
    rawStats.average_messages_per_active_day ??
      rawStats.avg_messages_per_active_day ??
      rawStats.messages_per_active_day ??
      0
  )
  let activeDays =
    rawStats.active_days !== undefined && rawStats.active_days !== null
      ? Number(rawStats.active_days)
      : undefined
  if (
    (activeDays === undefined || Number.isNaN(activeDays)) &&
    totalMessages > 0 &&
    avgMsgsPerActiveDay > 0
  ) {
    activeDays = Math.round(totalMessages / avgMsgsPerActiveDay)
  }

  const rawEmojis = Array.isArray(rawStats.top_emojis)
    ? rawStats.top_emojis
    : Array.isArray(rawStats.topEmojis)
      ? rawStats.topEmojis
      : []
  const topEmojis = rawEmojis
    .slice(0, 10)
    .map((e) => {
      if (Array.isArray(e)) {
        return { emoji: String(e[0] || ""), count: Number(e[1] || 0) }
      }
      if (e && typeof e === "object") {
        return {
          emoji: String(e.emoji || e.char || ""),
          count: Number(e.count ?? e.uses ?? 0),
        }
      }
      return null
    })
    .filter((x) => x && x.emoji)

  const out = {}
  if (firstMessageDate) out.first_message_date = String(firstMessageDate)
  if (totalMessages > 0) out.total_messages = totalMessages
  if (activeDays !== undefined && !Number.isNaN(activeDays)) out.active_days = activeDays
  if (busiestDay && busiestDay.date) out.busiest_day = busiestDay
  if (longestGapText) out.longest_gap_text = String(longestGapText)
  if (longestGapDays !== undefined && !Number.isNaN(Number(longestGapDays))) {
    out.longest_gap_days = Number(longestGapDays)
  }
  out.i_love_you_total = iLoveYouTotal
  if (avgRepliesPerDay !== undefined && !Number.isNaN(Number(avgRepliesPerDay))) {
    out.average_replies_per_day = Number(avgRepliesPerDay)
  }
  if (topEmojis.length > 0) out.top_emojis = topEmojis
  return out
}

function parseExtractedJson(json) {
  const candidates = []

  const togetherRaw = json.together_since
  let togetherSince = null
  if (togetherRaw) {
    const dateVal =
      typeof togetherRaw === "string"
        ? togetherRaw
        : togetherRaw.date || togetherRaw.together_since || ""
    if (dateVal) {
      togetherSince = {
        id: `together_since_${hashId(`together_since|${dateVal}`)}`,
        type: "together_since",
        date: String(dateVal).slice(0, 10),
        selected: true,
      }
    }
  }

  const mapList = (arr, type, mapFn) => {
    if (!Array.isArray(arr)) return
    for (const raw of arr) {
      if (!raw || typeof raw !== "object") continue
      const data = mapFn(raw)
      const mainText = getMainText(type, data)
      const dateStr = getCandidateDate(type, data)
      const id = `${type}_${hashId(`${type}|${dateStr}|${normText(mainText).slice(0, 80)}`)}`
      const evidenceDate = firstNonEmpty(raw.evidence_date, dateStr)
      const evidence = firstNonEmpty(raw.evidence, raw.source_text, raw.excerpt)
      const confidence = raw.confidence ? normText(raw.confidence) : null
      const fullText = `${mainText} ${evidence}`.trim()

      const isPersonal = PERSONAL_TOPIC_RE.test(fullText)
      const isLongQuote = type === "quote" && (data.content || "").length > 300

      if (isPersonal && type === "memory") {
        data.visibility = "private"
      }

      const badges = []
      if (isPersonal) badges.push({ label: "Personal topic", tone: "amber" })
      if (isLongQuote) badges.push({ label: "Long", tone: "muted" })

      let selected = true
      if (confidence && confidence !== "high") selected = false
      if (isPersonal) selected = false
      if (type === "promise") selected = false
      if (isLongQuote) selected = false
      if (type === "milestone" && !String(data.milestone_date || "").trim()) selected = false
      if (type === "dictionary_word" && !String(data.meaning || "").trim()) selected = false

      candidates.push({
        id,
        type,
        data,
        evidenceDate: String(evidenceDate || ""),
        evidence: String(evidence || "").slice(0, 120),
        badges,
        selected,
        _normMain: normText(mainText),
      })
    }
  }

  mapList(json.milestones, "milestone", (r) => ({
    title: r.title || "",
    description: r.description || "",
    milestone_date: r.milestone_date || r.date || "",
    category: r.category || "custom",
  }))

  mapList(json.important_dates, "important_date", (r) => {
    const category = r.category || "custom"
    return {
      title: r.title || "",
      description: r.description || "",
      date: r.date || "",
      category,
      is_recurring: resolveRecurring(r.is_recurring, category),
    }
  })

  mapList(json.countdowns, "countdown", (r) => {
    const category = r.category || "custom"
    return {
      title: r.title || "",
      target_date: toCountdownIso(r.target_date || r.date),
      category,
      is_recurring: resolveRecurring(r.is_recurring, category),
      emoji: r.emoji || "",
    }
  })

  mapList(json.memories, "memory", (r) => ({
    title: r.title || "",
    description: r.description || "",
    memory_date: r.memory_date || r.date || "",
    memory_type: r.memory_type || "regular",
    visibility: r.visibility === "private" ? "private" : "shared",
    tags: Array.isArray(r.tags) ? r.tags.slice(0, 2) : [],
  }))

  mapList(json.quotes, "quote", (r) => {
    const rawCtx = String(r.context || "").trim()
    return {
      content: r.content || r.quote || "",
      said_by: r.said_by || "Us",
      context: GENERIC_QUOTE_CONTEXT_RE.test(rawCtx) ? "" : rawCtx,
      quote_date: r.quote_date || r.date || "",
    }
  })

  mapList(json.dictionary_words, "dictionary_word", (r) => ({
    term: r.term || r.word || "",
    meaning: r.meaning || "",
    origin_story: r.origin_story || "",
    origin_date: r.origin_date || "",
    category: r.category || "phrase",
  }))

  mapList(json.places, "place", (r) => ({
    our_name: r.our_name || r.name || "",
    real_name: r.real_name || "",
    meaning: r.meaning || "",
    location: r.location || "",
  }))

  mapList(json.future_plans, "future_plan", (r) => ({
    title: r.title || "",
    description: r.description || "",
    category: r.category || "custom",
    status: r.status || "idea",
    location: r.location || "",
    estimated_cost: r.estimated_cost ?? "",
    why_we_want_this: r.why_we_want_this || "",
  }))

  mapList(json.wishlist, "wishlist", (r) => ({
    title: r.title || "",
    description: r.description || "",
    priority: r.priority || "medium",
    wanted_by: r.wanted_by || "Both",
  }))

  mapList(json.promises, "promise", (r) => ({
    condition: r.condition || "",
    promise: r.promise || "",
    made_by: r.made_by || "",
  }))

  mapList(json.know_me, "know_me", (r) => ({
    about: r.about || "",
    category: r.category || "",
    item: r.item || r.value || "",
  }))

  // Mark similar items (same evidence_date and first 40 chars match, or exact same main text)
  const seenText = new Set()
  const seenDatePrefix = new Set()
  for (const c of candidates) {
    const prefix40 = c._normMain.slice(0, 40)
    const datePrefixKey = `${c.evidenceDate}|${prefix40}`
    const isSimilar =
      (c._normMain && seenText.has(c._normMain)) ||
      (c.evidenceDate && prefix40 && seenDatePrefix.has(datePrefixKey))

    if (isSimilar) {
      c.badges.push({ label: "Similar to another item", tone: "muted" })
      c.selected = false
    } else {
      if (c._normMain) seenText.add(c._normMain)
      if (c.evidenceDate && prefix40) seenDatePrefix.add(datePrefixKey)
    }
  }

  return {
    togetherSince,
    candidates,
    hasCalendarEvents: Array.isArray(json.calendar_events) && json.calendar_events.length > 0,
    needsMyReview: Array.isArray(json.needs_my_review) ? json.needs_my_review : [],
    skippedSummary: json.skipped_summary && typeof json.skipped_summary === "object" ? json.skipped_summary : null,
    statsPayload: buildStatsPayload(json.chat_stats),
  }
}

function Badge({ label, tone }) {
  const isAmber = tone === "amber"
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "0.18rem 0.55rem",
        borderRadius: "999px",
        fontSize: "0.7rem",
        fontWeight: 600,
        background: isAmber ? "rgb(var(--rose-rgb) / 0.14)" : "rgb(var(--wine-rgb) / 0.08)",
        color: isAmber ? "var(--color-rose-deep)" : "rgb(var(--wine-rgb) / 0.72)",
        border: isAmber ? "1px solid rgb(var(--rose-rgb) / 0.3)" : "1px solid rgb(var(--wine-rgb) / 0.15)",
      }}
    >
      {label}
    </span>
  )
}

function CandidateFields({ item, onChangeData }) {
  const { type, data } = item
  const set = (key, val) => onChangeData(item.id, { ...data, [key]: val })

  if (type === "milestone") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 150px 140px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Date *</label>
          <input type="date" style={inputStyle} value={data.milestone_date || ""} onChange={(e) => set("milestone_date", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <input style={inputStyle} value={data.category || ""} onChange={(e) => set("category", e.target.value)} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Description</label>
          <input style={inputStyle} value={data.description || ""} onChange={(e) => set("description", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "important_date") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 150px 130px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input type="date" style={inputStyle} value={data.date || ""} onChange={(e) => set("date", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <input style={inputStyle} value={data.category || ""} onChange={(e) => set("category", e.target.value)} />
        </div>
        <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <label style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input type="checkbox" checked={Boolean(data.is_recurring)} onChange={(e) => set("is_recurring", e.target.checked)} />
            Recurring yearly
          </label>
        </div>
      </div>
    )
  }

  if (type === "countdown") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 150px 130px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Target Date</label>
          <input
            type="date"
            style={inputStyle}
            value={String(data.target_date || "").slice(0, 10)}
            onChange={(e) => set("target_date", toCountdownIso(e.target.value))}
          />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <input style={inputStyle} value={data.category || ""} onChange={(e) => set("category", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "memory") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 145px 120px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input type="date" style={inputStyle} value={data.memory_date || ""} onChange={(e) => set("memory_date", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Visibility</label>
          <select style={inputStyle} value={data.visibility || "shared"} onChange={(e) => set("visibility", e.target.value)}>
            <option value="shared">Shared</option>
            <option value="private">Private</option>
          </select>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Description</label>
          <input style={inputStyle} value={data.description || ""} onChange={(e) => set("description", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "quote") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 130px 140px", gap: "0.5rem" }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Quote</label>
          <input style={inputStyle} value={data.content} onChange={(e) => set("content", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Context</label>
          <input style={inputStyle} value={data.context || ""} onChange={(e) => set("context", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Said By</label>
          <input style={inputStyle} value={data.said_by || ""} onChange={(e) => set("said_by", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input type="date" style={inputStyle} value={data.quote_date || ""} onChange={(e) => set("quote_date", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "dictionary_word") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Term</label>
          <input style={inputStyle} value={data.term} onChange={(e) => set("term", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Meaning *</label>
          <input style={inputStyle} value={data.meaning || ""} onChange={(e) => set("meaning", e.target.value)} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Origin Story</label>
          <input style={inputStyle} value={data.origin_story || ""} onChange={(e) => set("origin_story", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "place") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Our Name</label>
          <input style={inputStyle} value={data.our_name} onChange={(e) => set("our_name", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Real Name</label>
          <input style={inputStyle} value={data.real_name || ""} onChange={(e) => set("real_name", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Meaning</label>
          <input style={inputStyle} value={data.meaning || ""} onChange={(e) => set("meaning", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Location</label>
          <input style={inputStyle} value={data.location || ""} onChange={(e) => set("location", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "future_plan") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <input style={inputStyle} value={data.category || ""} onChange={(e) => set("category", e.target.value)} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Description</label>
          <input style={inputStyle} value={data.description || ""} onChange={(e) => set("description", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "wishlist") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input style={inputStyle} value={data.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Priority</label>
          <select style={inputStyle} value={data.priority || "medium"} onChange={(e) => set("priority", e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Wanted By</label>
          <input style={inputStyle} value={data.wanted_by || ""} onChange={(e) => set("wanted_by", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "promise") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>Promise</label>
          <input style={inputStyle} value={data.promise} onChange={(e) => set("promise", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Made By</label>
          <input style={inputStyle} value={data.made_by || ""} onChange={(e) => set("made_by", e.target.value)} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Condition</label>
          <input style={inputStyle} value={data.condition || ""} onChange={(e) => set("condition", e.target.value)} />
        </div>
      </div>
    )
  }

  if (type === "know_me") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "120px 160px 1fr", gap: "0.5rem" }}>
        <div>
          <label style={labelStyle}>About</label>
          <input style={inputStyle} value={data.about || ""} onChange={(e) => set("about", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <input style={inputStyle} value={data.category || ""} onChange={(e) => set("category", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Item</label>
          <input style={inputStyle} value={data.item || ""} onChange={(e) => set("item", e.target.value)} />
        </div>
      </div>
    )
  }

  return null
}

export default function ChatImport({ showToast }) {
  const [parsed, setParsed] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [togetherSince, setTogetherSince] = useState(null)
  const [currentTogetherSince, setCurrentTogetherSince] = useState(null)
  const [statsSelected, setStatsSelected] = useState(true)
  const [parseError, setParseError] = useState(null)
  const [importing, setImporting] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    fetch(`${API}/calendar/time-together`, { headers: headers() })
      .then((r) => r.json())
      .then((json) => {
        const val = json?.data?.together_since || null
        setCurrentTogetherSince(val)
      })
      .catch(() => {})
  }, [])

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setParseError(null)
    setSummary(null)
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      const result = parseExtractedJson(json)
      setParsed(result)
      setCandidates(result.candidates)
      setTogetherSince(result.togetherSince)
      setStatsSelected(Boolean(result.statsPayload))
    } catch (err) {
      setParseError(err?.message || "Could not parse JSON file.")
      setParsed(null)
      setCandidates([])
      setTogetherSince(null)
    }
  }

  const grouped = useMemo(() => {
    const map = {}
    for (const t of TYPE_ORDER) map[t] = []
    for (const c of candidates) {
      if (!map[c.type]) map[c.type] = []
      map[c.type].push(c)
    }
    return TYPE_ORDER.filter((t) => map[t].length > 0).map((t) => ({
      type: t,
      label: TYPE_LABELS[t] || t,
      items: map[t],
    }))
  }, [candidates])

  const selectedItems = useMemo(() => {
    const list = []
    if (togetherSince && togetherSince.selected) {
      list.push({
        id: togetherSince.id,
        type: "together_since",
        data: { date: togetherSince.date },
      })
    }
    for (const c of candidates) {
      if (c.selected && !isCandidateDisabled(c)) {
        list.push({ id: c.id, type: c.type, data: c.data })
      }
    }
    return list
  }, [togetherSince, candidates])

  const totalSelectedCount =
    selectedItems.length + (parsed?.statsPayload && statsSelected ? 1 : 0)

  function toggleItem(id) {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== id || isCandidateDisabled(c)) return c
        return { ...c, selected: !c.selected }
      })
    )
  }

  function updateItemData(id, nextData) {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, data: nextData } : c))
    )
  }

  function selectSection(type, value) {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.type !== type) return c
        if (value && isCandidateDisabled(c)) return c
        return { ...c, selected: value }
      })
    )
  }

  async function handleImport() {
    if (importing || totalSelectedCount === 0) return
    setImporting(true)
    setSummary(null)

    const batches = []
    for (let i = 0; i < selectedItems.length; i += 25) {
      batches.push(selectedItems.slice(i, i + 25))
    }

    const totalSteps = batches.length + (parsed?.statsPayload && statsSelected ? 1 : 0)
    let doneSteps = 0
    setProgress({ done: 0, total: totalSteps })

    let created = 0
    let skipped = 0
    const failedList = []
    const succeededIds = new Set()

    for (const batch of batches) {
      try {
        const res = await fetch(`${API}/chat-import/apply`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({ items: batch }),
        })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || json.success === false) {
          const msg = json.detail || json.message || json.error || `Request failed (${res.status})`
          for (const it of batch) {
            failedList.push({ id: it.id, error: msg })
          }
        } else {
          const results = Array.isArray(json.data) ? json.data : []
          for (const r of results) {
            if (r.status === "created") {
              created += 1
              succeededIds.add(r.id)
            } else if (r.status === "skipped_duplicate") {
              skipped += 1
              succeededIds.add(r.id)
            } else {
              failedList.push({ id: r.id, error: r.error || "Failed" })
            }
          }
        }
      } catch (err) {
        const msg = err?.message || "Network error"
        for (const it of batch) {
          failedList.push({ id: it.id, error: msg })
        }
      }
      doneSteps += 1
      setProgress({ done: doneSteps, total: totalSteps })
    }

    let statsError = null
    if (parsed?.statsPayload && statsSelected) {
      try {
        const res = await fetch(`${API}/chat-import/stats`, {
          method: "PUT",
          headers: headers(),
          body: JSON.stringify({ stats: parsed.statsPayload }),
        })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || json.success === false) {
          statsError = json.detail || json.message || json.error || `Stats save failed (${res.status})`
        }
      } catch (err) {
        statsError = err?.message || "Network error saving stats"
      }
      doneSteps += 1
      setProgress({ done: doneSteps, total: totalSteps })
    }

    // Unselect succeeded items; keep failed items selected for retry
    setCandidates((prev) =>
      prev.map((c) => (succeededIds.has(c.id) ? { ...c, selected: false } : c))
    )
    if (togetherSince && succeededIds.has(togetherSince.id)) {
      setTogetherSince((prev) => (prev ? { ...prev, selected: false } : null))
    }

    setImporting(false)
    setSummary({
      created,
      skipped,
      failed: failedList,
      statsError,
    })
    if (showToast) {
      showToast(`Import finished: ${created} created, ${skipped} skipped.`)
    }
  }

  return (
    <div className="glass-card" style={{ padding: "2rem" }}>
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>
        Import
      </p>
      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem", color: "var(--heading-color)", margin: "0 0 0.4rem" }}>
        Import from chat data
      </h3>
      <p style={{ fontSize: "0.86rem", color: "rgb(var(--wine-rgb) / 0.72)", margin: "0 0 1.1rem", lineHeight: 1.55 }}>
        Pick the extracted chat file. It stays on this device. Only the items you approve are sent.
      </p>

      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.55rem 1.15rem",
          borderRadius: "0.9rem",
          background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
          color: "var(--btn-text, #fff)",
          fontSize: "0.85rem",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        <Upload size={16} />
        Choose .json file
        <input type="file" accept=".json,application/json" onChange={handleFileChange} style={{ display: "none" }} />
      </label>

      {parseError && (
        <p
          style={{
            marginTop: "0.85rem",
            padding: "0.65rem 0.9rem",
            borderRadius: "0.8rem",
            background: "var(--color-blush-light)",
            border: "1px solid var(--color-blush-mid)",
            color: "var(--color-rose-deep)",
            fontSize: "0.82rem",
          }}
        >
          {parseError}
        </p>
      )}

      {parsed && (
        <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          {parsed.hasCalendarEvents && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / 0.65)" }}>
              <Info size={15} />
              <span>Calendar events were ignored because they duplicated the important dates.</span>
            </div>
          )}

          {parsed.needsMyReview.length > 0 && (
            <div
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "0.9rem",
                background: "rgb(var(--surface-rgb) / 0.7)",
                border: "1px solid var(--color-blush)",
                fontSize: "0.82rem",
                color: "var(--color-wine-deep)",
              }}
            >
              <strong>Needs your review ({parsed.needsMyReview.length}):</strong>{" "}
              {parsed.needsMyReview
                .slice(0, 5)
                .map((x) => (typeof x === "string" ? x : x.title || x.reason || JSON.stringify(x)))
                .join(" | ")}
            </div>
          )}

          {parsed.skippedSummary && (
            <div
              style={{
                padding: "0.75rem 1rem",
                borderRadius: "0.9rem",
                background: "rgb(var(--wine-rgb) / 0.05)",
                border: "1px solid rgb(var(--wine-rgb) / 0.14)",
                fontSize: "0.8rem",
                color: "rgb(var(--wine-rgb) / 0.78)",
              }}
            >
              Left out for privacy:{" "}
              {Object.entries(parsed.skippedSummary)
                .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
                .join(", ")}
            </div>
          )}

          {togetherSince && (
            <div
              style={{
                padding: "1rem 1.15rem",
                borderRadius: "1rem",
                background: "rgb(var(--surface-rgb) / 0.85)",
                border: "1px solid var(--color-blush-mid)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <label style={{ display: "flex", alignItems: "center", gap: "0.65rem", cursor: "pointer", fontSize: "0.9rem", color: "var(--color-wine-deep)", fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={togetherSince.selected}
                  onChange={() =>
                    setTogetherSince((prev) => (prev ? { ...prev, selected: !prev.selected } : null))
                  }
                />
                Set &apos;together since&apos; to {togetherSince.date}
              </label>
              <span style={{ fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / 0.65)" }}>
                Current: {currentTogetherSince || "Not set"}
              </span>
            </div>
          )}

          {parsed.statsPayload && (
            <div
              style={{
                padding: "1rem 1.15rem",
                borderRadius: "1rem",
                background: "rgb(var(--surface-rgb) / 0.85)",
                border: "1px solid var(--color-blush-mid)",
              }}
            >
              <label style={{ display: "flex", alignItems: "center", gap: "0.65rem", cursor: "pointer", fontSize: "0.9rem", color: "var(--color-wine-deep)", fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={statsSelected}
                  onChange={() => setStatsSelected((v) => !v)}
                />
                <Database size={16} />
                Import chat numbers ({(parsed.statsPayload.total_messages || 0).toLocaleString()} messages)
              </label>
              <p style={{ fontSize: "0.78rem", color: "rgb(var(--wine-rgb) / 0.65)", margin: "0.35rem 0 0 1.65rem" }}>
                Per-person counts are not imported.
              </p>
            </div>
          )}

          {/* Count chip row per type */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {grouped.map((g) => {
              const selCount = g.items.filter((i) => i.selected && !isCandidateDisabled(i)).length
              return (
                <span
                  key={g.type}
                  style={{
                    padding: "0.28rem 0.7rem",
                    borderRadius: "999px",
                    fontSize: "0.76rem",
                    background: "rgb(var(--wine-rgb) / 0.06)",
                    color: "var(--color-wine-deep)",
                    border: "1px solid rgb(var(--wine-rgb) / 0.14)",
                  }}
                >
                  {g.label}: {selCount}/{g.items.length}
                </span>
              )
            })}
          </div>

          {/* Sections per type */}
          {grouped.map((section) => (
            <div key={section.type} style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "0.4rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)", margin: 0 }}>
                  {section.label} ({section.items.length})
                </h4>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => selectSection(section.type, true)}
                    style={{ padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => selectSection(section.type, false)}
                    style={{ padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
                  >
                    Select none
                  </button>
                </div>
              </div>

              {section.type === "promise" && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.65rem 0.9rem",
                    borderRadius: "0.8rem",
                    background: "rgb(var(--rose-rgb) / 0.08)",
                    border: "1px solid rgb(var(--rose-rgb) / 0.22)",
                    fontSize: "0.8rem",
                    color: "var(--color-rose-deep)",
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>Some promises come from hard moments. Import only the ones you both want to see here.</span>
                </div>
              )}

              {section.items.map((item) => {
                const disabled = isCandidateDisabled(item)
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: "0.9rem 1rem",
                      borderRadius: "0.95rem",
                      background: "rgb(var(--surface-rgb) / 0.85)",
                      border: item.selected && !disabled ? "1px solid var(--color-rose-soft)" : "1px solid var(--color-blush)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.65rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: disabled ? "not-allowed" : "pointer", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>
                        <input
                          type="checkbox"
                          checked={item.selected && !disabled}
                          disabled={disabled}
                          onChange={() => toggleItem(item.id)}
                        />
                        {disabled ? "Fill required field to select" : "Include"}
                      </label>
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        {item.badges.map((b, idx) => (
                          <Badge key={idx} label={b.label} tone={b.tone} />
                        ))}
                      </div>
                    </div>

                    <CandidateFields item={item} onChangeData={updateItemData} />

                    {(item.evidenceDate || item.evidence) && (
                      <p style={{ margin: 0, fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / 0.55)" }}>
                        from {item.evidenceDate || "chat"}: {item.evidence}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ))}

          {/* Summary */}
          {summary && (
            <div
              style={{
                padding: "1rem",
                borderRadius: "0.95rem",
                background: "rgb(var(--surface-rgb))",
                border: "1px solid var(--color-blush-mid)",
                fontSize: "0.85rem",
                color: "var(--color-wine-deep)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                <CheckCircle2 size={16} />
                <span>
                  Created: {summary.created} | Skipped (already there): {summary.skipped} | Failed: {summary.failed.length}
                </span>
              </div>
              {summary.statsError && (
                <p style={{ margin: "0.25rem 0", color: "var(--color-rose-deep)" }}>
                  Stats error: {summary.statsError}
                </p>
              )}
              {summary.failed.length > 0 && (
                <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.2rem", color: "var(--color-rose-deep)", fontSize: "0.8rem" }}>
                  {summary.failed.map((f, idx) => (
                    <li key={idx}>
                      {f.id}: {f.error}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Sticky footer */}
          <div
            style={{
              position: "sticky",
              bottom: "1rem",
              padding: "0.9rem 1.15rem",
              borderRadius: "1rem",
              background: "rgb(var(--surface-rgb))",
              border: "1px solid var(--color-blush-mid)",
              boxShadow: "var(--shadow-soft)",
              display: "flex",
              flexDirection: "column",
              gap: "0.55rem",
              zIndex: 10,
            }}
          >
            {importing && progress.total > 0 && (
              <div style={{ width: "100%", height: "6px", borderRadius: "999px", background: "var(--color-blush-light)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.round((progress.done / progress.total) * 100)}%`,
                    height: "100%",
                    background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
                    transition: "width 0.2s ease",
                  }}
                />
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
              <span style={{ fontSize: "0.82rem", color: "rgb(var(--wine-rgb) / 0.72)" }}>
                {importing ? `Importing batch ${progress.done} of ${progress.total}...` : `${totalSelectedCount} item(s) ready`}
              </span>
              <button
                type="button"
                className="btn-primary"
                disabled={importing || totalSelectedCount === 0}
                onClick={handleImport}
                style={{ padding: "0.6rem 1.35rem" }}
              >
                {importing ? "Importing..." : `Import ${totalSelectedCount} selected`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
