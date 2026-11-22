# Build the file
\ = "E:\Our-World\frontend\src\pages\RelationshipCare.jsx"

# Clear and start fresh
Set-Content \ "" -Encoding UTF8

# Write section by section
function Add-Section {
    param([string[]]\)
    \ | ForEach-Object { Add-Content \ \ }
}

# Section 1: Imports and constants
Add-Section @(
  'import { useState, useEffect } from "react"'
  'import { motion } from "framer-motion"'
  'import {'
  '  Heart, MessageCircle, CheckClock, Mail, Users, Phone,'
  '  EyeOff, RefreshCw, AlertTriangle,'
  '} from "lucide-react"'
  ''
  'const API = "http://localhost:8000/api/v1"'
  'const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990"'
  'const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb"'
  'const PARTNER_NAME = "Manahil"'
  'const MY_NAME = "Abrar"'
  'const token = () => localStorage.getItem("sb_access_token")'
  'const headers = () => ({ Authorization: Bearer \, "Content-Type": "application/json" })'
  'const TABS = ['
  '  { id: "mood", label: "💭 Mood", icon: Heart },'
  '  { id: "talk", label: "🗣 Talk", icon: MessageCircle },'
  '  { id: "checkin", label: "❤️ Check-in", icon: CheckClock },'
  '  { id: "appreciation", label: "🙏 Appreciation", icon: Mail },'
  '  { id: "misunderstanding", label: "🤝 Misunderstanding", icon: Users },'
  '  { id: "bothered", label: "😔 Bothered Me", icon: Phone },'
  '  { id: "apology", label: "📝 Apology", icon: Mail },'
  '  { id: "invisible", label: "🌙 Invisible Mode", icon: EyeOff },'
  ']'
  ''
  'const MOOD_EMOJIS = {'
  '  happy: "😊", loved: "💕", peaceful: "😌",'
  '  sad: "😢", frustrated: "😤", anxious: "😰",'
  '  tired: "😴", unwell: "🤒", numb: "😶", excited: "🤩",'
  '}'
  'const MOOD_LIST = Object.entries(MOOD_EMOJIS)'
  ''
  'const pageVariants = {'
  '  hidden: { opacity: 0, y: 12 },'
  '  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },'
  '}'
  'const listStagger = {'
  '  hidden: { opacity: 0 },'
  '  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.12, ease: "easeOut" } },'
  '}'
  'const cardItem = {'
  '  hidden: { opacity: 0, y: 12 },'
  '  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },'
  '}'
  ''
  'function formatLoggedAt(iso) {'
  '  if (!iso) return ""'
  '  try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }'
  '  catch { return "" }'
  '}'
  'function formatDate(iso) {'
  '  if (!iso) return ""'
  '  try { return new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) }'
  '  catch { return "" }'
  '}'
  'function asArray(data) {'
  '  if (!data) return []'
  '  return Array.isArray(data) ? data : (data.data || [])'
  '}'
  'function extractMood(obj) {'
  '  if (!obj || typeof obj !== "object") return null'
  '  return { mood: obj.mood, logged_at: obj.logged_at || obj.created_at || obj.timestamp || null, note: obj.note || null }'
  '}'
)

# Section 2: Component function start
Add-Section @(
  "export default function RelationshipCare() {"
  "  const [activeTab, setActiveTab] = useState(""mood"")"
  "  const [currentUserId, setCurrentUserId] = useState(CURRENT_USER_ID)"
  "  const [currentMoods, setCurrentMoods] = useState({ my: null, partner: null })"
  "  const [moodHistory, setMoodHistory] = useState([])"
  "  const [talkRequests, setTalkRequests] = useState([])"
  "  const [checkins, setCheckins] = useState([])"
  "  const [appreciations, setAppreciations] = useState([])"
  "  const [misunderstandings, setMisunderstandings] = useState([])"
  "  const [issues, setIssues] = useState([])"
  "  const [apologies, setApologies] = useState([])"
  "  const [drafts, setDrafts] = useState([])"
  "  const [invisibleContent, setInvisibleContent] = useState("""")"
  "  const [appForm, setAppForm] = useState({ title: """", message: """", unlock_at: """")"
  "  const [misForm, setMisForm] = useState({ title: """")"
  "  const [issueForm, setIssueForm] = useState({ title: """", what_happened: """", how_it_felt: """", what_i_wish: """")"
  "  const [loading, setLoading] = useState(true)"
  "  const [error, setError] = useState(null)"
  "  const [form, setForm] = useState({"
  "    topic: """", description: """", suggested_time: """","
  "    checkin_date: new Date().toISOString().split(""T"")[0],"
  "    what_went_well: """", what_bothered: """", what_made_happy: """","
  "    improvement: """", additional_note: """","
  "  })"
  "  const [submitting, setSubmitting] = useState(false)"
  "  const [selectedMood, setSelectedMood] = useState(null)"
  "  const [moodNote, setMoodNote] = useState("""")"
  "  const [showSentAppreciations, setShowSentAppreciations] = useState(false)"
  "  const [expandedMisId, setExpandedMisId] = useState(null)"
  "  const [misPerspective, setMisPerspective] = useState("""")"
  "  const [showMisPerspective, setShowMisPerspective] = useState(false)"
  "  const [misWhatLearned, setMisWhatLearned] = useState("""")"
  "  const [resolvedMisId, setResolvedMisId] = useState(null)"
  "  const [expandedCheckin, setExpandedCheckin] = useState(null)"
  
  "  useEffect(() => {"
  "    let cancelled = false"
  "    async function bootstrap() {"
  "      setLoading(true)"
  "      setError(null)"
  "      try {"
  "        await Promise.all(["
  "          loadMoods(), loadTalks(), loadCheckins(),"
  "          loadAppreciations(), loadMisunderstandings(),"
  "          loadIssues(), loadApologies(), loadDrafts()"
  "        ])"
  "      } finally {"
  "        if (!cancelled) setLoading(false)"
  "      }"
  "    }"
  "    bootstrap()"
  "    return () => { cancelled = true }"
  "  }, [activeTab, loadMoods, loadTalks, loadCheckins, loadAppreciations, loadMisunderstandings, loadIssues, loadApologies, loadDrafts])"
)

# Section 3: Handlers
Add-Section @(
  "  /* Mood actions */"
  "  const handleSelectMood = (mood) => setSelectedMood(selectedMood === mood ? null : mood)"
  "  const handleLogMood = async (e) => {"
  "    e.preventDefault()"
  "    if (!selectedMood) return window.alert(""Please select a mood"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/mood", { method: ""POST"", headers: headers(), body: JSON.stringify({ mood: selectedMood, note: moodNote.trim() || null }) })"
  "      setSelectedMood(null)"
  "      setMoodNote("""")"
  "      await loadMoods()"
  "    } catch { window.alert(""Couldn't log mood. Try again."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleCreateTalk = async (e) => {"
  "    e.preventDefault()"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/talk", { method: ""POST"", headers: headers(), body: JSON.stringify({ topic: form.topic.trim() || null, description: form.description.trim() || null, suggested_time: form.suggested_time || null }) })"
  "      setForm({ ...form, topic: """", description: """", suggested_time: """")"
  "      await loadTalks()"
  "    } catch { window.alert(""Couldn't send talk request."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleSubmitCheckin = async (e) => {"
  "    e.preventDefault()"
  "    if (!form.what_went_well.trim() || !form.what_made_happy.trim()) return window.alert(""Please fill in the required fields"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/checkins", { method: ""POST"", headers: headers(), body: JSON.stringify({ checkin_date: form.checkin_date, what_went_well: form.what_went_well.trim(), what_bothered: form.what_bothered.trim(), what_made_happy: form.what_made_happy.trim(), improvement: form.improvement.trim(), additional_note: form.additional_note.trim() }) })"
  "      setForm({ ...form, checkin_date: new Date().toISOString().split(""T"")[0], what_went_well: """", what_bothered: """", what_made_happy: """", improvement: """", additional_note: """", })"
  "      await loadCheckins()"
  "    } catch { window.alert(""Couldn't submit check-in."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleSendAppreciation = async (e) => {"
  "    e.preventDefault()"
  "    if (!appForm.title.trim() || !appForm.message.trim()) return window.alert(""Please fill in the title and message"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/appreciations", { method: ""POST"", headers: headers(), body: JSON.stringify({ title: appForm.title.trim(), message: appForm.message.trim(), unlock_at: appForm.unlock_at || null }) })"
  "      setAppForm({ title: """", message: """", unlock_at: """")"
  "      await loadAppreciations()"
  "    } catch { window.alert(""Couldn't send appreciation. Try again."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleCreateMisunderstanding = async (e) => {"
  "    e.preventDefault()"
  "    if (!misForm.title.trim()) return window.alert(""Please give it a title"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/misunderstandings", { method: ""POST"", headers: headers(), body: JSON.stringify({ title: misForm.title.trim() }) })"
  "      setMisForm({ title: """")"
  "      await loadMisunderstandings()"
  "    } catch { window.alert(""Couldn't create misunderstanding. Try again."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleSubmitPerspective = async (id) => {"
  "    if (!misPerspective.trim()) return window.alert(""Please share your perspective"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/misunderstandings/" + id + "/perspective", { method: ""POST"", headers: headers(), body: JSON.stringify({ perspective: misPerspective.trim() }) })"
  "      setShowMisPerspective(true)"
  "      setMisPerspective("""")"
  "      await loadMisunderstandings()"
  "    } catch { window.alert(""Couldn't submit perspective."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleMarkResolved = async (id) => {"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/misunderstandings/" + id + "/resolve", { method: ""POST"", headers: headers() })"
  "      setResolvedMisId(prev => prev || id)"
  "      await loadMisunderstandings()"
  "    } catch { window.alert(""Couldn't mark resolved."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleCreateIssue = async (e) => {"
  "    e.preventDefault()"
  "    if (!issueForm.title.trim() || !issueForm.what_happened.trim()) return window.alert(""Please fill in the required fields"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/issues", { method: ""POST"", headers: headers(), body: JSON.stringify({ ...issueForm }) })"
  "      setIssueForm({ title: """", what_happened: """", how_it_felt: """", what_i_wish: """")"
  "      await loadIssues()"
  "    } catch { window.alert(""Couldn't create issue. Try again."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleShareIssue = async (id) => {"
  "    try { await fetch(" + \ + "/issues/" + id + "/share", { method: ""POST"", headers: headers() }); await loadIssues() }"
  "    catch { window.alert(""Couldn't share issue."") }"
  "  }"
  "  const handleResolveIssue = async (id) => {"
  "    try { await fetch(" + \ + "/issues/" + id + "/resolve", { method: ""POST"", headers: headers() }); await loadIssues() }"
  "    catch { window.alert(""Couldn't mark resolved."") }"
  "  }"
  "  const handleSaveApology = async (e) => {"
  "    e.preventDefault()"
  "    if (!form.apology_content) return window.alert(""Please write an apology"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/apologies", { method: ""POST"", headers: headers(), body: JSON.stringify({ what_happened: form.what_happened, my_role: form.my_role, perceived_impact: form.perceived_impact, apology: form.apology, commitment: form.commitment, need_from_partner: form.need_from_partner }) })"
  "      setForm({ what_happened: """", my_role: """", perceived_impact: """", apology: """", commitment: """", need_from_partner: """", })"
  "      await loadApologies()"
  "    } catch { window.alert(""Couldn't save apology."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleSendApology = async (e) => {"
  "    e.preventDefault()"
  "    if (!form.apology_content) return window.alert(""Please write an apology"")"
  "    setSubmitting(true)"
  "    try {"
  "      const res = await fetch(" + \ + "/communication/apologies", { method: ""POST"", headers: headers(), body: JSON.stringify({ what_happened: form.what_happened, my_role: form.my_role, perceived_impact: form.perceived_impact, apology: form.apology, commitment: form.commitment, need_from_partner: form.need_from_partner }) })"
  "      const data = await res.json()"
  "      if (data.data?.id) { await fetch(" + \ + "/communication/apologies/" + data.data.id + "/send", { method: ""POST"", headers: headers() }) }"
  "      setForm({ what_happened: """", my_role: """", perceived_impact: """", apology: """", commitment: """", need_from_partner: """", })"
  "      await loadApologies()"
  "    } catch { window.alert(""Couldn't send apology."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleSaveDraft = async (e) => {"
  "    e.preventDefault()"
  "    if (!invisibleContent.trim()) return window.alert(""Please write something"")"
  "    setSubmitting(true)"
  "    try {"
  "      await fetch(" + \ + "/communication/drafts", { method: ""POST"", headers: headers(), body: JSON.stringify({ content: invisibleContent.trim() }) })"
  "      setInvisibleContent("""")"
  "      await loadDrafts()"
  "    } catch { window.alert(""Couldn't save draft."") }"
  "    finally { setSubmitting(false) }"
  "  }"
  "  const handleShareDraft = async (id) => {"
  "    try { await fetch(" + \ + "/drafts/" + id + "/share", { method: ""POST"", headers: headers() }); await loadDrafts() }"
  "    catch { window.alert(""Couldn't share draft."") }"
  "  }"
  "  const handleDeleteDraft = async (id) => {"
  "    try { await fetch(" + \ + "/drafts/" + id + "", { method: ""DELETE"", headers: headers() }); await loadDrafts() }"
  "    catch { window.alert(""Couldn't delete draft."") }"
  "  }"
)

Write-Host "Sections 1-3 done"
