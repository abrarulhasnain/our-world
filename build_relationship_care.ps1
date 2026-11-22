# Build RelationshipCare.jsx - clean rewrite
$out = "E:\Our-World\frontend\src\pages\RelationshipCare.jsx"

# Clear any existing content
Set-Content $out "" -Encoding UTF8

# Section 1: Imports and constants
@'
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Heart, MessageCircle, CheckClock, Mail, Users, Phone,
  EyeOff, RefreshCw, AlertTriangle,
} from "lucide-react"

const API = "http://localhost:8000/api/v1"
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990"
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb"
const PARTNER_NAME = "Manahil"
const MY_NAME = "Abrar"

const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

const TABS = [
  { id: "mood", label: "💭 Mood", icon: Heart },
  { id: "talk", label: "🗣 Talk", icon: MessageCircle },
  { id: "checkin", label: "❤️ Check-in", icon: CheckClock },
  { id: "appreciation", label: "🙏 Appreciation", icon: Mail },
  { id: "misunderstanding", label: "🤝 Misunderstanding", icon: Users },
  { id: "bothered", label: "😔 Bothered Me", icon: Phone },
  { id: "apology", label: "📝 Apology", icon: Mail },
  { id: "invisible", label: "🌙 Invisible Mode", icon: EyeOff },
]

const MOOD_EMOJIS = {
  happy: "😊", loved: "💕", peaceful: "😌",
  sad: "😢", frustrated: "😤", anxious: "😰",
  tired: "😴", unwell: "🤒", numb: "😶", excited: "🤩",
}

const MOOD_LIST = Object.entries(MOOD_EMOJIS)

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

const listStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.12, ease: "easeOut" } },
}

const cardItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

function formatLoggedAt(iso) {
  if (!iso) return ""
  try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }
  catch { return "" }
}

function formatDate(iso) {
  if (!iso) return ""
  try { return new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) }
  catch { return "" }
}

function asArray(data) {
  if (!data) return []
  return Array.isArray(data) ? data : (data.data || [])
}

function extractMood(obj) {
  if (!obj || typeof obj !== "object") return null
  return { mood: obj.mood, logged_at: obj.logged_at || obj.created_at || obj.timestamp || null, note: obj.note || null }
}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 1 done"

# Section 2: Component start and state
@'
export default function RelationshipCare() {
  const [activeTab, setActiveTab] = useState("mood")
  const [currentUserId, setCurrentUserId] = useState(CURRENT_USER_ID)

  const [currentMoods, setCurrentMoods] = useState({ my: null, partner: null })
  const [moodHistory, setMoodHistory] = useState([])
  const [talkRequests, setTalkRequests] = useState([])
  const [checkins, setCheckins] = useState([])

  const [appreciations, setAppreciations] = useState([])
  const [misunderstandings, setMisunderstandings] = useState([])
  const [issues, setIssues] = useState([])
  const [apologies, setApologies] = useState([])
  const [drafts, setDrafts] = useState([])

  const [invisibleContent, setInvisibleContent] = useState("")

  const [appForm, setAppForm] = useState({ title: "", message: "", unlock_at: "" })
  const [misForm, setMisForm] = useState({ title: "" })
  const [issueForm, setIssueForm] = useState({ title: "", what_happened: "", how_it_felt: "", what_i_wish: "" })
  const [expandedMisId, setExpandedMisId] = useState(null)
  const [misPerspective, setMisPerspective] = useState("")
  const [showMisPerspective, setShowMisPerspective] = useState(false)
  const [misWhatLearned, setMisWhatLearned] = useState("")
  const [resolvedMisId, setResolvedMisId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [form, setForm] = useState({
    topic: "", description: "", suggested_time: "",
    checkin_date: new Date().toISOString().split("T")[0],
    what_went_well: "", what_bothered: "", what_made_happy: "",
    improvement: "", additional_note: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [selectedMood, setSelectedMood] = useState(null)
  const [moodNote, setMoodNote] = useState("")
  const [expandedCheckin, setExpandedCheckin] = useState(null)
  const [showSentAppreciations, setShowSentAppreciations] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function bootstrap() {
      setLoading(true)
      setError(null)
      try {
        await Promise.all([
          loadMoods(), loadTalks(), loadCheckins(),
          loadAppreciations(), loadMisunderstandings(),
          loadIssues(), loadApologies(), loadDrafts()
        ])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    bootstrap()
    return () => { cancelled = true }
  }, [activeTab, loadMoods, loadTalks, loadCheckins, loadAppreciations, loadMisunderstandings, loadIssues, loadApologies, loadDrafts])

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 2 done"

# Section 3: Handlers - Mood, Talk, Check-in
@'
  /* Mood actions */
  const handleSelectMood = (mood) => setSelectedMood(selectedMood === mood ? null : mood)

  const handleLogMood = async (e) => {
    e.preventDefault()
    if (!selectedMood) return window.alert("Please select a mood")
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/mood`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ mood: selectedMood, note: moodNote.trim() || null }),
      })
      setSelectedMood(null)
      setMoodNote("")
      await loadMoods()
    } catch { window.alert("Couldn't log mood. Try again.") }
    finally { setSubmitting(false) }
  }

  /* Talk actions */
  const isPartnerRequest = (req) => {
    const creator = req.creator_id || req.user_id || req.created_by || req.from_user
    return creator && creator !== currentUserId
  }

  const handleAcknowledge = async (id) => {
    try { await fetch(`${API}/talk/${id}/acknowledge`, { method: "POST", headers: headers() }); await loadTalks() }
    catch { window.alert("Couldn't acknowledge request.") }
  }

  const handleResolve = async (id) => {
    try { await fetch(`${API}/talk/${id}/resolve`, { method: "POST", headers: headers() }); await loadTalks() }
    catch { window.alert("Couldn't mark as discussed.") }
  }

  const handleCreateTalk = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/talk`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ topic: form.topic.trim() || null, description: form.description.trim() || null, suggested_time: form.suggested_time || null }),
      })
      setForm({ ...form, topic: "", description: "", suggested_time: "" })
      await loadTalks()
    } catch { window.alert("Couldn't send talk request.") }
    finally { setSubmitting(false) }
  }

  /* Check-in actions */
  const handleSubmitCheckin = async (e) => {
    e.preventDefault()
    if (!form.what_went_well.trim() || !form.what_made_happy.trim()) {
      return window.alert("Please fill in the required fields")
    }
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/checkins`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          checkin_date: form.checkin_date,
          what_went_well: form.what_went_well.trim(),
          what_bothered: form.what_bothered.trim(),
          what_made_happy: form.what_made_happy.trim(),
          improvement: form.improvement.trim(),
          additional_note: form.additional_note.trim(),
        }),
      })
      setForm({
        ...form, checkin_date: new Date().toISOString().split("T")[0],
        what_went_well: "", what_bothered: "", what_made_happy: "",
        improvement: "", additional_note: "",
      })
      await loadCheckins()
    } catch { window.alert("Couldn't submit check-in.") }
    finally { setSubmitting(false) }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 3 done"

# Section 4a: Handlers - Appreciation
@'
  /* Appreciations */
  const handleSendAppreciation = async (e) => {
    e.preventDefault()
    if (!appForm.title.trim() || !appForm.message.trim()) {
      return window.alert("Please fill in the title and message")
    }
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/appreciations`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          title: appForm.title.trim(),
          message: appForm.message.trim(),
          unlock_at: appForm.unlock_at || null,
        }),
      })
      setAppForm({ title: "", message: "", unlock_at: "" })
      await loadAppreciations()
    } catch { window.alert("Couldn't send appreciation. Try again.") }
    finally { setSubmitting(false) }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 4a done"

# Section 4b: Handlers - Misunderstandings
@'
  /* Misunderstandings */
  const handleCreateMisunderstanding = async (e) => {
    e.preventDefault()
    if (!misForm.title.trim()) return window.alert("Please give it a title")
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/misunderstandings`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ title: misForm.title.trim() }),
      })
      setMisForm({ title: "" })
      await loadMisunderstandings()
    } catch { window.alert("Couldn't create misunderstanding. Try again.") }
    finally { setSubmitting(false) }
  }

  const handleSubmitPerspective = async (id) => {
    if (!misPerspective.trim()) return window.alert("Please share your perspective")
    setSubmitting(true)
    try {
      await fetch(`${API}/misunderstandings/${id}/perspective`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ perspective: misPerspective.trim() }),
      })
      setShowMisPerspective(true)
      setMisPerspective("")
      await loadMisunderstandings()
    } catch { window.alert("Couldn't submit perspective.") }
    finally { setSubmitting(false) }
  }

  const handleMarkResolved = async (id) => {
    setSubmitting(true)
    try {
      await fetch(`${API}/misunderstandings/${id}/resolve`, { method: "POST", headers: headers() })
      setResolvedMisId(prev => prev || id)
      await loadMisunderstandings()
    } catch { window.alert("Couldn't mark resolved.") }
    finally { setSubmitting(false) }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 4b done"

# Section 4c: Handlers - Issues
@'
  /* Issues */
  const handleCreateIssue = async (e) => {
    e.preventDefault()
    if (!issueForm.title.trim() || !issueForm.what_happened.trim()) {
      return window.alert("Please fill in the required fields")
    }
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/issues`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ ...issueForm }),
      })
      setIssueForm({ title: "", what_happened: "", how_it_felt: "", what_i_wish: "" })
      await loadIssues()
    } catch { window.alert("Couldn't create issue. Try again.") }
    finally { setSubmitting(false) }
  }

  const handleShareIssue = async (id) => {
    try { await fetch(`${API}/issues/${id}/share`, { method: "POST", headers: headers() }); await loadIssues() }
    catch { window.alert("Couldn't share issue.") }
  }

  const handleResolveIssue = async (id) => {
    try { await fetch(`${API}/issues/${id}/resolve`, { method: "POST", headers: headers() }); await loadIssues() }
    catch { window.alert("Couldn't mark resolved.") }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 4c done"

# Section 4d: Handlers - Apologies
@'
  /* Apologies */
  const handleSaveApology = async (e) => {
    e.preventDefault()
    if (!form.apology_content) return window.alert("Please write an apology")
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/apologies`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          what_happened: form.what_happened,
          my_role: form.my_role,
          perceived_impact: form.perceived_impact,
          apology: form.apology,
          commitment: form.commitment,
          need_from_partner: form.need_from_partner,
        }),
      })
      setForm({
        what_happened: "", my_role: "", perceived_impact: "", apology: "",
        commitment: "", need_from_partner: "",
      })
      await loadApologies()
    } catch { window.alert("Couldn't save apology.") }
    finally { setSubmitting(false) }
  }

  const handleSendApology = async (e) => {
    e.preventDefault()
    if (!form.apology_content) return window.alert("Please write an apology")
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/communication/apologies`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          what_happened: form.what_happened,
          my_role: form.my_role,
          perceived_impact: form.perceived_impact,
          apology: form.apology,
          commitment: form.commitment,
          need_from_partner: form.need_from_partner,
        }),
      })
      const data = await res.json()
      if (data.data?.id) {
        await fetch(`${API}/communication/apologies/${data.data.id}/send`, { method: "POST", headers: headers() })
      }
      setForm({
        what_happened: "", my_role: "", perceived_impact: "", apology: "",
        commitment: "", need_from_partner: "",
      })
      await loadApologies()
    } catch { window.alert("Couldn't send apology.") }
    finally { setSubmitting(false) }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 4d done"

# Section 4e: Handlers - Drafts
@'
  /* Drafts */
  const handleSaveDraft = async (e) => {
    e.preventDefault()
    if (!invisibleContent.trim()) return window.alert("Please write something")
    setSubmitting(true)
    try {
      await fetch(`${API}/communication/drafts`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ content: invisibleContent.trim() }),
      })
      setInvisibleContent("")
      await loadDrafts()
    } catch { window.alert("Couldn't save draft.") }
    finally { setSubmitting(false) }
  }

  const handleShareDraft = async (id) => {
    try { await fetch(`${API}/drafts/${id}/share`, { method: "POST", headers: headers() }); await loadDrafts() }
    catch { window.alert("Couldn't share draft.") }
  }

  const handleDeleteDraft = async (id) => {
    try { await fetch(`${API}/drafts/${id}`, { method: "DELETE", headers: headers() }); await loadDrafts() }
    catch { window.alert("Couldn't delete draft.") }
  }

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 4e done"

# Section 5a: JSX header, tab bar, loading states
@'
  /* Header */
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-ivory)" }}>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1.5rem 2.5rem", borderBottom: "1px solid rgba(255,212,224,0.4)",
        }}
      >
        <div>
          <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.4)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "0.25rem" }}>
            {greeting}
          </p>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)" }}>
            Relationship Care <span style={{ color: "var(--color-rose)" }}>♡</span>
          </h2>
        </div>
        <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.9rem", background: "linear-gradient(135deg, #E889A7, #D66588)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 600, fontSize: "1rem", boxShadow: "var(--shadow-soft)" }}>
          {MY_NAME[0]?.toUpperCase()}
        </div>
      </motion.header>

      <motion.div
        variants={pageVariants}
        initial="hidden"
        animate="show"
        style={{ padding: "2rem 2.5rem 3rem" }}
      >
        {/* Tab bar */}
        <motion.div
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="glass-card"
          style={{ padding: "0.5rem", marginBottom: "2rem", display: "flex", gap: "0.25rem", overflowX: "auto", scrollbarWidth: "none" }}
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            return (
              <motion.button
                key={id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(id)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.55rem 1rem", borderRadius: "1rem", border: "none",
                  background: isActive
                    ? "linear-gradient(135deg, #E889A7 0%, #D66588 100%)"
                    : "rgba(255,212,224,0.35)",
                  color: isActive ? "white" : "rgba(113,57,77,0.65)",
                  fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 500,
                  cursor: "pointer", whiteSpace: "nowrap",
                  boxShadow: isActive ? "var(--shadow-soft)" : "none",
                }}
              >
                <Icon size={13} strokeWidth={isActive ? 2.2 : 1.6} />
                {label}
              </motion.button>
            )
          })}
        </motion.div>

        {/* Tab content */}
        <motion.div
          key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ minHeight: "560px" }}
        >
          {loading && (
            <motion.div
              variants={cardItem}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "400px", gap: "0.75rem" }}
            >
              <RefreshCw size={20} style={{ color: "var(--color-rose)", animation: "spin 1s linear infinite" }} />
              <p style={{ fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.6)", fontSize: "0.9rem" }}>
                Loading your care space\u2026
              </p>
            </motion.div>
          )}

          {error && (
            <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem 2rem" }}>
              <p style={{ fontFamily: "var(--font-sans)", color: "var(--color-rose-deep)", fontSize: "0.9rem", marginBottom: "0.75rem" }}>
                <AlertTriangle size={16} style={{ display: "inline", verticalAlign: "middle", marginRight: "0.4rem" }} />
                {error}
              </p>
              <button
                onClick={() => { setError(null); window.location.reload() }}
                className="btn-ghost"
                style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}
              >
                Retry
              </button>
            </motion.div>
          )}

          {!loading && !error && (
            <>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5a done"

# Section 5b: Tab 1 - Mood (part 1)
@'
              {/* ================= TAB 1: MOOD ================= */}
              {activeTab === "mood" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <motion.div variants={cardItem} style={{ flex: 1, minWidth: "220px", display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1.25rem", background: "rgba(255,212,224,0.25)", borderRadius: "1rem" }}>
                      <p className="section-eyebrow" style={{ marginBottom: "0.25rem" }}>MY MOOD</p>
                      {currentMoods.my ? (
                        <>
                          <div style={{ fontSize: "2.5rem", lineHeight: 1 }}">{MOOD_EMOJIS[currentMoods.my.mood] || "💭"}</div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-wine-deep)", margin: 0 }}">{String(currentMoods.my.mood).charAt(0).toUpperCase() + String(currentMoods.my.mood).slice(1)}</p>
                          <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: 0 }}">{formatLoggedAt(currentMoods.my.logged_at)}</p>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: "2.5rem", lineHeight: 1, opacity: 0.4 }}">💭</div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-wine-deep)", margin: 0 }}>Not logged yet</p>
                          <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: 0 }}">{MY_NAME} hasn't logged a mood today</p>
                        </>
                      )}
                    </motion.div>
                    <motion.div variants={cardItem} style={{ flex: 1, minWidth: "220px", display: "flex", flexDirection: "column", gap: "0.5rem", padding: "1.25rem", background: "rgba(155,145,210,0.15)", borderRadius: "1rem" }}>
                      <p className="section-eyebrow" style={{ marginBottom: "0.25rem" }}>{PARTNER_NAME.toUpperCase()}\u2019S MOOD</p>
                      {currentMoods.partner ? (
                        <>
                          <div style={{ fontSize: "2.5rem", lineHeight: 1 }}">{MOOD_EMOJIS[currentMoods.partner.mood] || "💭"}</div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-wine-deep)", margin: 0 }}">{String(currentMoods.partner.mood).charAt(0).toUpperCase() + String(currentMoods.partner.mood).slice(1)}</p>
                          <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: 0 }}">{formatLoggedAt(currentMoods.partner.logged_at)}</p>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: "2.5rem", lineHeight: 1, opacity: 0.4 }}">💭</div>
                          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-wine-deep)", margin: 0 }}>Not shared yet</p>
                          <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: 0 }}">{PARTNER_NAME} hasn't shared a mood today</p>
                        </>
                      )}
                    </motion.div>
                  </div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5b part 1 done"

# Section 5b: Tab 1 - Mood (part 2 - Log My Mood)
@'
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">LOG MY MOOD</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.75rem" }}>
                      {MOOD_LIST.map(([mood, emoji]) => {
                        const selected = selectedMood === mood
                        return (
                          <motion.button key={mood} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={() => handleSelectMood(mood)} style={{
                            display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem", padding: "0.9rem 0.5rem", borderRadius: "1rem",
                            border: selected ? "2px solid var(--color-rose)" : "1px solid rgba(255,212,224,0.6)",
                            background: selected ? "linear-gradient(135deg, #E889A7 0%, #D66588 100%)" : "rgba(255,248,250,0.7)",
                            color: selected ? "white" : "rgba(113,57,77,0.8)", fontFamily: "var(--font-sans)", fontSize: "0.8rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s ease",
                          }}>
                            <span style={{ fontSize: "1.5rem", lineHeight: 1 }}">{emoji}</span>
                            <span>{mood.charAt(0).toUpperCase() + mood.slice(1)}</span>
                          </motion.button>
                        )
                      })}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <label style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.65)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Optional note</label>
                      <textarea value={moodNote} onChange={(e) => setMoodNote(e.target.value)} rows={2} placeholder="How are you feeling, really?" style={{
                        width: "100%", padding: "0.65rem 0.85rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "none",
                      }} />
                    </div>
                    <button onClick={handleLogMood} className="btn-primary" disabled={submitting || !selectedMood} style={{ width: "fit-content", marginTop: "0.5rem", padding: "0.7rem 1.75rem", fontSize: "0.9rem" }}>
                      {submitting ? "Logging\u2026" : `Log Mood ${selectedMood ? MOOD_EMOJIS[selectedMood] : ""}`}
                    </button>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5b part 2 done"

# Section 5b: Tab 1 - Mood (part 3 - Mood History + close Tab 1)
@'
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginTop: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                      <p className="section-eyebrow">MOOD HISTORY \u2014 LAST 7 DAYS</p>
                    </div>
                    {moodHistory.length === 0 ? (
                      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No mood entries yet. Log your first mood above \u2764</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {moodHistory.map((entry) => (
                          <motion.div key={entry.logged_at + entry.mood} variants={cardItem} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.9rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.6)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flex: 1 }}>
                              <span style={{ fontSize: "1.3rem" }}">{MOOD_EMOJIS[entry.mood] || "💭"}</span>
                              <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 500, color: "var(--color-wine-deep)" }}>{String(entry.mood).charAt(0).toUpperCase() + String(entry.mood).slice(1)}</span>
                              <span style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", marginLeft: "auto" }}">{formatDate(entry.logged_at)} \u00B7 {formatLoggedAt(entry.logged_at)}</span>
                            </div>
                            {entry.note && <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", fontStyle: "italic", maxWidth: "340px" }}">{entry.note}</p>}
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5b part 3 done"

# Section 5c: Tab 2 - Talk (part 1)
@'
              {/* ================= TAB 2: TALK ================= */}
              {activeTab === "talk" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">NEW TALK REQUEST</p>
                    <form onSubmit={handleCreateTalk} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <input type="text" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="Topic for the conversation" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                      }} />
                      <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="A little context or what's on your mind\u2026" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <input type="date" value={form.suggested_time} onChange={(e) => setForm({ ...form, suggested_time: e.target.value })} style={{
                          padding: "0.6rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                        <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: "0.7rem 1.5rem", fontSize: "0.9rem" }}>
                          {submitting ? "Sending\u2026" : "Send Request"}
                        </button>
                      </div>
                    </form>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5c part 1 done"

# Section 5c: Tab 2 - Talk (part 2 - Talk Requests list + close Tab 2)
@'
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                      <p className="section-eyebrow">TALK REQUESTS</p>
                      <span style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", fontFamily: "var(--font-sans)" }}>{talkRequests.length} pending</span>
                    </div>
                    {talkRequests.length === 0 ? (
                      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No pending talk requests right now \u2014 check back soon \u2764</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {talkRequests.map((req) => {
                          const isPartner = isPartnerRequest(req)
                          return (
                            <motion.div key={req.id} variants={cardItem} style={{ padding: "1rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.7)", borderLeft: isPartner ? "3px solid var(--color-rose)" : "3px solid var(--color-sky)" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{req.topic || "Untitled"}</h4>
                                <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", background: "rgba(255,212,224,0.2)", padding: "0.15rem 0.5rem", borderRadius: "0.5rem" }}>{formatDate(req.created_at || req.created_at)}</span>
                              </div>
                              {req.description && <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", margin: "0.5rem 0", fontStyle: "italic" }}>{req.description}</p>}
                              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                                <button onClick={() => handleAcknowledge(req.id)} className="btn-ghost" style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem" }}>Acknowledge</button>
                                {isPartner && <button onClick={() => handleResolve(req.id)} className="btn-ghost" style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem", background: "linear-gradient(135deg, #E889A7, #D66588)", color: "white", border: "none", borderRadius: "0.7rem" }}>Mark Discussed</button>}
                              </div>
                            </motion.div>
                          )
                        })}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5c part 2 done"

# Section 5d: Tab 3 - Check-in (part 1 - form)
@'
              {/* ================= TAB 3: CHECK-IN ================= */}
              {activeTab === "checkin" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">NEXT CHECK-IN</p>
                    <form onSubmit={handleSubmitCheckin} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                        <input type="date" value={form.checkin_date} onChange={(e) => setForm({ ...form, checkin_date: e.target.value })} style={{
                          padding: "0.6rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                        <input type="time" value={form.suggested_time} onChange={(e) => setForm({ ...form, suggested_time: e.target.value })} style={{
                          padding: "0.6rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                        <input type="text" value={form.what_went_well} onChange={(e) => setForm({ ...form, what_went_well: e.target.value })} placeholder="What went well?" style={{
                          padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                        <input type="text" value={form.what_bothered} onChange={(e) => setForm({ ...form, what_bothered: e.target.value })} placeholder="What bothered you?" style={{
                          padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                        <input type="text" value={form.what_made_happy} onChange={(e) => setForm({ ...form, what_made_happy: e.target.value })} placeholder="What made you happy?" style={{
                          padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                        <input type="text" value={form.improvement} onChange={(e) => setForm({ ...form, improvement: e.target.value })} placeholder="What could improve?" style={{
                          padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                      </div>
                      <textarea value={form.additional_note} onChange={(e) => setForm({ ...form, additional_note: e.target.value })} rows={3} placeholder="Anything else to share?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <button type="submit" className="btn-primary" disabled={submitting} style={{ flex: 1, padding: "0.7rem", fontSize: "0.9rem" }}>
                          {submitting ? "Sending\u2026" : "Submit Check-in"}
                        </button>
                      </div>
                    </form>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5d part 1 done"

# Section 5d: Tab 3 - Check-in (part 2 - Past Check-ins + close Tab 3)
@'
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                      <p className="section-eyebrow">PAST CHECK-INS</p>
                      <span style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", fontFamily: "var(--font-sans)" }}>{checkins.length} total</span>
                    </div>
                    {checkins.length === 0 ? (
                      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No check-ins yet \u2014 submit one above \u2764</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {checkins.map((ci) => (
                          <motion.div key={ci.id} variants={cardItem} style={{ padding: "1rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.7)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                              <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{ci.checkin_date}</h4>
                              <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", background: "rgba(255,212,224,0.2)", padding: "0.15rem 0.5rem", borderRadius: "0.5rem" }}>{formatDate(ci.checkin_date)}</span>
                              {ci.suggested_time && <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)" }}>\u23F0 {ci.suggested_time}</span>}
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "0.5rem" }}>
                              <div>
                                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Went Well</p>
                                <p style={{ fontSize: "0.85rem", color: "var(--color-wine-deep)", margin: 0 }}">{ci.what_went_well || "—"}</p>
                              </div>
                              <div>
                                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Made Happy</p>
                                <p style={{ fontSize: "0.85rem", color: "var(--color-wine-deep)", margin: 0 }}">{ci.what_made_happy || "—"}</p>
                              </div>
                            </div>
                            {ci.what_bothered && (
                              <div style={{ marginTop: "0.5rem" }}>
                                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Bothered</p>
                                <p style={{ fontSize: "0.85rem", color: "var(--color-wine-deep)", margin: 0 }}">{ci.what_bothered}</p>
                              </div>
                            )}
                            {ci.improvement && (
                              <div style={{ marginTop: "0.5rem" }}>
                                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Improvement</p>
                                <p style={{ fontSize: "0.85rem", color: "var(--color-wine-deep)", margin: 0 }}">{ci.improvement}</p>
                              </div>
                            )}
                            {ci.additional_note && (
                              <div style={{ marginTop: "0.5rem" }}>
                                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Note</p>
                                <p style={{ fontSize: "0.85rem", color: "var(--color-wine-deep)", margin: 0 }}">{ci.additional_note}</p>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5d part 2 done"

# Section 5e: Tab 4 - Appreciation
@'
              {/* ================= TAB 4: APPRECIATION ================= */}
              {activeTab === "appreciation" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                      <p className="section-eyebrow">SEND APPRECIATION</p>
                      <button onClick={() => setShowSentAppreciations(!showSentAppreciations)} className="btn-ghost" style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem" }}>
                        {showSentAppreciations ? "Hide Sent" : "View Sent"}
                      </button>
                    </div>
                    <form onSubmit={handleSendAppreciation} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <input type="text" value={appForm.title} onChange={(e) => setAppForm({ ...appForm, title: e.target.value })} placeholder="Title" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                      }} />
                      <textarea value={appForm.message} onChange={(e) => setAppForm({ ...appForm, message: e.target.value })} rows={4} placeholder="Your heartfelt message..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <label style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.65)" }}>Schedule unlock</label>
                        <input type="datetime-local" value={appForm.unlock_at} onChange={(e) => setAppForm({ ...appForm, unlock_at: e.target.value })} style={{
                          padding: "0.6rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                        }} />
                      </div>
                      <button type="submit" className="btn-primary" disabled={submitting} style={{ width: "fit-content", padding: "0.7rem 1.5rem", fontSize: "0.9rem" }}>
                        {submitting ? "Sending\u2026" : "Send Appreciation"}
                      </button>
                    </form>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5e part 1 done"

# Section 5e: Tab 4 - Appreciation (part 2 - received/sent lists)
@'
                  {showSentAppreciations && (
                    <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <p className="section-eyebrow">SENT APPRECIATIONS</p>
                      {appreciations.filter(a => a.from_user_id === currentUserId || a.sender_id === currentUserId).length === 0 ? (
                        <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No sent appreciations yet.</p>
                      ) : (
                        <motion.div variants={listStagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                          {asArray(appreciations).filter(a => a.from_user_id === currentUserId || a.sender_id === currentUserId).map((a) => (
                            <motion.div key={a.id} variants={cardItem} style={{ padding: "0.9rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.7)" }}>
                              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                                <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{a.title}</h4>
                                <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)" }}>to {PARTNER_NAME}</span>
                              </div>
                              <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", margin: "0.5rem 0 0 0", fontStyle: "italic" }}>{a.message}</p>
                              {a.unlock_at && new Date(a.unlock_at) > new Date() && (
                                <div style={{ marginTop: "0.5rem" }}>
                                  <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Unlocks at</p>
                                  <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: 0 }}">{formatLoggedAt(a.unlock_at)}</p>
                                </div>
                              )}
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {/* Received Appreciations */}
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <p className="section-eyebrow">RECEIVED APPRECIATIONS</p>
                    {asArray(appreciations).filter(a => a.to_user_id === currentUserId || a.recipient_id === currentUserId).length === 0 ? (
                      <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No received appreciations yet.</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {asArray(appreciations).filter(a => a.to_user_id === currentUserId || a.recipient_id === currentUserId).map((a) => {
                          const isLocked = a.unlock_at && new Date(a.unlock_at) > new Date()
                          return (
                            <motion.div key={a.id} variants={cardItem} style={{ padding: "0.9rem", borderRadius: "0.8rem", background: isLocked ? "rgba(200,200,210,0.2)" : "rgba(255,248,250,0.7)", opacity: isLocked ? 0.6 : 1, filter: isLocked ? "blur(4px)" : "none" }}>
                              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                                <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: isLocked ? "rgba(113,57,77,0.4)" : "var(--color-wine-deep)" }}>{isLocked ? "\u2022\u2022\u2022 Locked \u2022\u2022\u2022" : a.title}</h4>
                                <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)" }}>from {PARTNER_NAME}</span>
                              </div>
                              {isLocked ? (
                                <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.3rem", alignItems: "center", justifyContent: "center", padding: "1rem", color: "rgba(113,57,77,0.4)" }}>
                                  <span style={{ fontSize: "2rem" }}>🔒</span>
                                  <p style={{ fontSize: "0.8rem", margin: 0 }}>This appreciation is locked</p>
                                  <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.4)", margin: "0.25rem 0 0 0" }}>{formatLoggedAt(a.unlock_at)}</p>
                                </div>
                              ) : (
                                <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", margin: "0.5rem 0 0 0", fontStyle: "italic" }}>{a.message}</p>
                              )}
                            </motion.div>
                          )
                        })}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5e part 2 done"

# Section 5f: Tab 5 - Misunderstanding (part 1 - create form)
@'
              {/* ================= TAB 5: MISUNDERSTANDING ================= */}
              {activeTab === "misunderstanding" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">NEW MISUNDERSTANDING</p>
                    <form onSubmit={handleCreateMisunderstanding} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <input type="text" value={misForm.title} onChange={(e) => setMisForm({ ...misForm, title: e.target.value })} placeholder="What's this misunderstanding about?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                      }} />
                      <button type="submit" className="btn-primary" disabled={submitting || !misForm.title.trim()} style={{ width: "fit-content", padding: "0.7rem 1.5rem", fontSize: "0.9rem" }}>
                        {submitting ? "Creating\u2026" : "Create Misunderstanding"}
                      </button>
                    </form>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5f part 1 done"

# Section 5f: Tab 5 - Misunderstanding (part 2 - list header + open status)
@'
                  {asArray(misunderstandings).length === 0 ? (
                    <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No misunderstandings yet. Create one above to start resolving together \u2764</p>
                  ) : (
                    <motion.div variants={listStagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                      {asArray(misunderstandings).map((m) => {
                        const status = m.status || "open"
                        const isResolved = status === "resolved"
                        return (
                          <motion.div key={m.id} variants={cardItem} style={{ padding: "1rem", borderRadius: "0.8rem", background: isResolved ? "rgba(200,230,200,0.3)" : "rgba(255,248,250,0.7)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                              <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{m.title}</h4>
                              <span style={{ fontSize: "0.68rem", padding: "0.15rem 0.5rem", borderRadius: "0.5rem", background: isResolved ? "rgba(40,167,69,0.2)" : "rgba(232,137,167,0.2)", color: isResolved ? "#28a745" : "#e889a7", fontWeight: 600 }}>
                                {status.replace(/_/g, " ").toUpperCase()}
                              </span>
                            </div>
                            <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: "0 0 0.75rem 0", fontStyle: "italic" }}>{formatLoggedAt(m.created_at || m.created_at)}</p>

                            {/* Open: prompt to submit perspective */}
                            {status === "open" && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.6)", marginBottom: "0.5rem" }}>Share your perspective to begin resolution.</p>
                                <textarea value={misPerspective} onChange={(e) => setMisPerspective(e.target.value)} rows={3} placeholder="Your perspective on this misunderstanding..." style={{
                                  width: "100%", padding: "0.65rem 0.85rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                                }} />
                                <button onClick={() => handleSubmitPerspective(m.id)} disabled={submitting || !misPerspective.trim()} className="btn-primary" style={{ width: "fit-content", padding: "0.5rem 1.25rem", fontSize: "0.85rem" }}>
                                  {submitting ? "Submitting\u2026" : "Submit Perspective"}
                                </button>
                              </div>
                            )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5f part 2 done"

# Section 5f: Tab 5 - Misunderstanding (part 3 - perspectives submitted + resolved + close)
@'
                            {/* Perspectives submitted: show both sides */}
                            {status === "perspectives_submitted" && (
                              <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem" }}>
                                <div style={{ flex: 1, padding: "0.75rem", borderRadius: "0.7rem", background: "rgba(255,248,250,0.6)" }}>
                                  <p style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{MY_NAME}</p>
                                  <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0.3rem 0 0 0" }}>{m.my_perspective || "No perspective shared yet."}</p>
                                </div>
                                <div style={{ flex: 1, padding: "0.75rem", borderRadius: "0.7rem", background: "rgba(200,210,230,0.6)" }}>
                                  <p style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{PARTNER_NAME}</p>
                                  <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0.3rem 0 0 0" }}>{m.partner_perspective || "No perspective shared yet."}</p>
                                </div>
                              </div>
                              <button onClick={() => handleMarkResolved(m.id)} disabled={submitting} className="btn-ghost" style={{ width: "fit-content", padding: "0.5rem 1.25rem", fontSize: "0.85rem", background: "linear-gradient(135deg, #E889A7, #D66588)", color: "white", border: "none", borderRadius: "0.7rem" }}>
                                {submitting ? "Resolving\u2026" : "Mark Resolved"}
                              </button>
                            )}

                            {/* Revealed: both perspectives visible, can resolve */}
                            {status === "revealed" && (
                              <div style={{ marginBottom: "0.75rem" }}>
                                <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.55)", marginBottom: "0.5rem", fontStyle: "italic" }}>{m.combined_perspective || "Both perspectives have been revealed."}</p>
                              </div>
                              <button onClick={() => handleMarkResolved(m.id)} disabled={submitting} className="btn-ghost" style={{ width: "fit-content", padding: "0.5rem 1.25rem", fontSize: "0.85rem", background: "linear-gradient(135deg, #E889A7, #D66588)", color: "white", border: "none", borderRadius: "0.7rem" }}>
                                {submitting ? "Resolving\u2026" : "Mark Resolved"}
                              </button>
                            )}

                            {/* Resolved: show resolved state */}
                            {isResolved && (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <span style={{ fontSize: "1rem", color: "#28a745" }}>✓</span>
                                <p style={{ fontSize: "0.8rem", color: "#28a745", fontWeight: 500, margin: 0 }}>Resolved together</p>
                              </div>
                            )}
                          </motion.div>
                        )
                      })}
                    </motion.div>
                  )}
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5f part 3 done"

# Section 5g: Tab 6 - Issues / Bothered Me (part 1 - create form)
@'
              {/* ================= TAB 6: ISSUES (BOTHERED ME) ================= */}
              {activeTab === "bothered" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">WHAT'S BOTHERING YOU?</p>
                    <form onSubmit={handleCreateIssue} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <input type="text" value={issueForm.title} onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })} placeholder="Brief title" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none",
                      }} />
                      <textarea value={issueForm.what_happened} onChange={(e) => setIssueForm({ ...issueForm, what_happened: e.target.value })} rows={3} placeholder="What happened?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <textarea value={issueForm.how_it_felt} onChange={(e) => setIssueForm({ ...issueForm, how_it_felt: e.target.value })} rows={3} placeholder="How did it feel?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <textarea value={issueForm.what_i_wish} onChange={(e) => setIssueForm({ ...issueForm, what_i_wish: e.target.value })} rows={3} placeholder="What do you wish had happened instead?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <button type="submit" className="btn-primary" disabled={submitting || !issueForm.title.trim() || !issueForm.what_happened.trim()} style={{ width: "fit-content", padding: "0.7rem 1.5rem", fontSize: "0.9rem" }}>
                        {submitting ? "Creating\u2026" : "Create Issue"}
                      </button>
                    </form>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5g part 1 done"

# Section 5g: Tab 6 - Issues (part 2 - issues list + close Tab 6)
@'
                  {asArray(issues).length === 0 ? (
                    <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No issues yet. Share something that's bothering you above \u2764</p>
                  ) : (
                    <motion.div variants={listStagger} initial="hidden" animate="show" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                      {asArray(issues).map((issue) => {
                        const isResolved = issue.status === "resolved"
                        const isShared = issue.status === "shared"
                        return (
                          <motion.div key={issue.id} variants={cardItem} style={{ padding: "1rem", borderRadius: "0.8rem", background: isResolved ? "rgba(200,230,200,0.3)" : "rgba(255,248,250,0.7)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                              <h4 style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", fontWeight: 600, color: "var(--color-wine-deep)" }}>{issue.title}</h4>
                              <span style={{ fontSize: "0.68rem", padding: "0.15rem 0.5rem", borderRadius: "0.5rem", background: isResolved ? "rgba(40,167,69,0.2)" : "rgba(232,137,167,0.2)", color: isResolved ? "#28a745" : "#e889a7", fontWeight: 600 }}>
                                {isResolved ? "RESOLVED" : isShared ? "SHARED" : "OPEN"}
                              </span>
                            </div>
                            <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.5)", margin: "0 0 0.5rem 0" }}>{issue.what_happened}</p>
                            <div style={{ marginBottom: "0.75rem" }}>
                              <p style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{MY_NAME}'s feeling</p>
                              <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0.25rem 0 0 0", fontStyle: "italic" }}>{issue.how_it_felt}</p>
                            </div>
                            <div style={{ marginBottom: "0.75rem" }}>
                              <p style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>What I wish</p>
                              <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0.25rem 0 0 0", fontStyle: "italic" }}>{issue.what_i_wish}</p>
                            </div>
                            {!isResolved && (
                              <div style={{ display: "flex", gap: "0.5rem" }}>
                                {!isShared && (
                                  <button onClick={() => handleShareIssue(issue.id)} disabled={submitting} className="btn-ghost" style={{ flex: 1, padding: "0.5rem 1rem", fontSize: "0.85rem", background: "linear-gradient(135deg, #E889A7, #D66588)", color: "white", border: "none", borderRadius: "0.7rem" }}>
                                    {submitting ? "Sharing\u2026" : "Share with Partner"}
                                  </button>
                                )}
                                <button onClick={() => handleResolveIssue(issue.id)} disabled={submitting} className="btn-ghost" style={{ flex: 1, padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
                                  {submitting ? "Resolving\u2026" : "Mark Resolved"}
                                </button>
                              </div>
                            )}
                            {isResolved && (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <span style={{ fontSize: "1rem", color: "#28a745" }}>✓</span>
                                <p style={{ fontSize: "0.8rem", color: "#28a745", fontWeight: 500, margin: 0 }}>Resolved together</p>
                              </div>
                            )}
                          </motion.div>
                        )
                      })}
                    </motion.div>
                  )}
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5g part 2 done"

# Section 5h: Tab 7 - Apology (part 1 - apology writer)
@'
              {/* ================= TAB 7: APOLOGY ================= */}
              {activeTab === "apology" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">APOLOGY WRITER</p>
                    <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <button onClick={() => {}} className="btn-ghost" style={{ flex: 1, padding: "0.5rem", fontSize: "0.8rem" }}>Save Draft</button>
                      <button onClick={() => {}} className="btn-primary" style={{ flex: 1, padding: "0.5rem", fontSize: "0.8rem" }}>Send Apology</button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <textarea value={form.what_happened || ""} onChange={(e) => setForm({ ...form, what_happened: e.target.value })} rows={3} placeholder="What happened?" style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <textarea value={form.my_role || ""} onChange={(e) => setForm({ ...form, my_role: e.target.value })} rows={3} placeholder="My role in this..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <textarea value={form.perceived_impact || ""} onChange={(e) => setForm({ ...form, perceived_impact: e.target.value })} rows={3} placeholder="Perceived impact on partner..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <textarea value={form.apology || ""} onChange={(e) => setForm({ ...form, apology: e.target.value })} rows={3} placeholder="Your apology..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                      <textarea value={form.commitment || ""} onChange={(e) => setForm({ ...form, commitment: e.target.value })} rows={3} placeholder="My commitment going forward..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                      <textarea value={form.need_from_partner || ""} onChange={(e) => setForm({ ...form, need_from_partner: e.target.value })} rows={3} placeholder="What I need from my partner..." style={{
                        padding: "0.7rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                      }} />
                    </div>
                    <button onClick={handleSaveApology} disabled={submitting} className="btn-ghost" style={{ width: "fit-content", padding: "0.5rem 1.25rem", fontSize: "0.85rem" }}>
                      {submitting ? "Saving\u2026" : "Save Apology Draft"}
                    </button>
                    <button onClick={handleSendApology} disabled={submitting || !form.apology?.trim()} className="btn-primary" style={{ width: "fit-content", padding: "0.7rem 1.75rem", fontSize: "0.9rem" }}>
                      {submitting ? "Sending\u2026" : "Send Apology"}
                    </button>
                  </motion.div>

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5h part 1 done"

# Section 5h: Tab 7 - Apology (part 2 - apologies list + close Tab 7)
@'
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                    <p className="section-eyebrow">SENT APOLOGIES</p>
                    {asArray(apologies).length === 0 ? (
                      <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No apologies yet. Write one above \u2764</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {asArray(apologies).map((a) => (
                          <motion.div key={a.id} variants={cardItem} style={{ padding: "1rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.7)" }}>
                            <div style={{ marginBottom: "0.5rem" }}>
                              <p style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", fontWeight: 500, color: "rgba(113,57,77,0.6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{a.title || "Apology"}</p>
                              <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0.25rem 0 0 0", fontStyle: "italic" }}>{a.apology}</p>
                            </div>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                              <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)" }}>{formatLoggedAt(a.sent_at || a.created_at || a.logged_at)}</span>
                              <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)" }}>to {PARTNER_NAME}</span>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5h part 2 done"

# Section 5i: Tab 8 - Invisible Mode
@'
              {/* ================= TAB 8: INVISIBLE MODE ================= */}
              {activeTab === "invisible" && (
                <motion.div variants={listStagger} initial="hidden" animate="show">
                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <p className="section-eyebrow">INVISIBLE DRAFTS</p>
                    <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.5)", marginBottom: "0.75rem", fontStyle: "italic" }}>
                      Write something private here. It won't be shared until you choose to.
                    </p>
                    <textarea value={invisibleContent} onChange={(e) => setInvisibleContent(e.target.value)} rows={6} placeholder="Write your thoughts here... (only you can see this until you share)" style={{
                      width: "100%", padding: "0.75rem 0.9rem", borderRadius: "0.7rem", border: "1.5px solid rgba(255,212,224,0.8)", background: "rgba(255,248,250,0.85)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "var(--color-wine-deep)", outline: "none", resize: "vertical",
                    }} />
                    <button onClick={handleSaveDraft} disabled={submitting || !invisibleContent.trim()} className="btn-primary" style={{ width: "fit-content", padding: "0.7rem 1.75rem", fontSize: "0.9rem" }}>
                      {submitting ? "Saving\u2026" : "Save Draft"}
                    </button>
                  </motion.div>

                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                    <p className="section-eyebrow">SAVED DRAFTS</p>
                    {asArray(drafts).length === 0 ? (
                      <p style={{ fontSize: "0.85rem", color: "rgba(113,57,77,0.45)", marginTop: "0.75rem", textAlign: "center" }}>No saved drafts yet.</p>
                    ) : (
                      <motion.div variants={listStagger} initial="hidden" animate="show" style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {asArray(drafts).map((d) => (
                          <motion.div key={d.id} variants={cardItem} style={{ padding: "0.9rem", borderRadius: "0.8rem", background: "rgba(255,248,250,0.7)" }}>
                            <div style={{ marginBottom: "0.5rem" }}>
                              <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)", margin: "0 0 0.5rem 0", fontStyle: "italic" }}>{d.content}</p>
                            </div>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button onClick={() => handleShareDraft(d.id)} disabled={submitting} className="btn-ghost" style={{ flex: 1, padding: "0.4rem 0.8rem", fontSize: "0.8rem", background: "linear-gradient(135deg, #E889A7, #D66588)", color: "white", border: "none", borderRadius: "0.7rem" }}>
                                Share with Partner
                              </button>
                              <button onClick={() => handleDeleteDraft(d.id)} disabled={submitting} className="btn-ghost" style={{ flex: 1, padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>
                                Delete
                              </button>
                            </div>
                            <span style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.45)", display: "block", marginTop: "0.5rem" }}>{formatLoggedAt(d.created_at || d.logged_at)}</span>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  )
}

'@ | Add-Content $out -Encoding UTF8

Write-Host "Section 5i done - ALL SECTIONS COMPLETE"

