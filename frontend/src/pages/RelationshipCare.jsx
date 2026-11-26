import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const API = "http://localhost:8000/api/v1";
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990";
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb";
const PARTNER_NAME = "Manahil";

const token = () => {
  return localStorage.getItem("sb_access_token");
};

const headers = () => {
  return {
    Authorization: `Bearer ${token()}`,
  };
};

const MOOD_EMOJIS = {
  happy: "😊",
  loved: "🥰",
  peaceful: "😌",
  sad: "😢",
  frustrated: "😤",
  anxious: "😰",
  tired: "😫",
  unwell: "🤒",
  numb: "😐",
  excited: "🤩",
};

const TABS = ["mood", "talk", "checkin", "appreciation", "misunderstanding", "bothered", "apology", "invisible"];

const MoodTab = ({
  currentMoods,
  moodHistory,
  selectedMood,
  setSelectedMood,
  moodNote,
  setMoodNote,
  currentUserId,
  setCurrentMoods,
  setMoodHistory,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const userMood =
    currentMoods && currentMoods[currentUserId]
      ? currentMoods[currentUserId]
      : null;
  const partnerMood =
    currentMoods && currentMoods[PARTNER_ID]
      ? currentMoods[PARTNER_ID]
      : null;

  const handleLogMood = async () => {
    if (!selectedMood) return;
    setSubmitting(true);
    setError("");
    try {
      await fetch(`${API}/communication/mood`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ mood: selectedMood, note: moodNote }),
      });
      setSelectedMood(null);
      setMoodNote("");
      // Fetch updated current mood
      const res = await fetch(`${API}/communication/mood/current`, {
        headers: headers(),
      });
      const data = await res.json();
      setCurrentMoods(data);
      if (setMoodHistory) {
        const histRes = await fetch(`${API}/communication/mood/history`, {
          headers: headers(),
        });
        const histData = await histRes.json();
        setMoodHistory(histData);
      }
    } catch {
      setError("Failed to log mood");
    } finally {
      setSubmitting(false);
    }
  };

  // Format date function
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
  };

  return (
    <motion.div>
      <section className="mb-8">
        <p className="section-eyebrow text-gray-500 text-sm">Mood</p>
        <div className="grid grid-cols-2 gap-6 mt-4">
          {/* My Mood Card */}
          <div className="glass-card p-6">
            <p className="text-sm text-gray-400">My Mood</p>
            {userMood
              ? (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-2xl">{MOOD_EMOJIS[userMood.mood] || "🙂"}</span>
                  <span>{userMood.mood ? userMood.mood : "unknown"}</span>
                  {userMood.note && <span className="ml-2 text-gray-400">({userMood.note})</span>}
                </div>
              ) : (
                <p className="text-gray-500 mt-2">Not logged yet</p>
              )}
          </div>

          {/* Manahil's Mood Card */}
          <div className="glass-card p-6">
            <p className="text-sm text-gray-400">Manahil's Mood</p>
            {partnerMood
              ? (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-2xl">{MOOD_EMOJIS[partnerMood.mood] || "🙂"}</span>
                  <span>{partnerMood.mood ? partnerMood.mood : "unknown"}</span>
                  {partnerMood.note && <span className="ml-2 text-gray-400">({partnerMood.note})</span>}
                </div>
              ) : (
                <p className="text-gray-500 mt-2">Not logged yet</p>
              )}
          </div>
        </div>
      </section>

      <section className="mb-8">
        <p className="section-eyebrow text-gray-500 text-sm">Select Your Mood</p>
        <div className="grid grid-cols-5 gap-2 mt-4">
          {Object.keys(MOOD_EMOJIS).map((mood) => (
            <button
              key={mood}
              className={`
                px-3 py-2 rounded transition-colors
                ${selectedMood === mood
                  ? "bg-pink-200 text-pink-600"
                  : "text-pink-400 hover:bg-pink-200"}
              `}
              onClick={() => setSelectedMood(mood)}
            >
              {MOOD_EMOJIS[mood]}
            </button>
          ))}
        </div>

        {/* Mood Note */}
        {selectedMood && (
          <div className="mt-4">
            <label className="block text-sm text-gray-400 mb-1">Note</label>
            <textarea
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
              rows={2}
              placeholder="How are you feeling?"
            />
          </div>
        )}

        {/* Log Mood Button */}
        {selectedMood && (
          <button
            onClick={handleLogMood}
            className="mt-4 px-6 py-2 rounded btn-primary"
            disabled={submitting}
          >
            {submitting ? "Logging..." : "Log Mood"}
          </button>
        )}

        {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
      </section>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm">Mood History</p>
        <div className="mt-4 max-h-80 overflow-y-auto">
          {moodHistory.length > 0 ? (
            <div className="space-y-3">
              {moodHistory
                .slice(0, 7)
                .map((entry) => (
                  <div
                    key={entry.id || entry.mood}
                    className="flex items-center gap-3"
                  >
                    <span className="text-2xl">{MOOD_EMOJIS[entry.mood] || "🙂"}</span>
                    <span>
                      {entry.mood}: {entry.note ? `(Note: ${entry.note})` : ""}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {formatDate(entry.date)}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm mt-2">No mood history yet</p>
          )}
        </div>
      </section>
    </motion.div>
  );
};
const TalkTab = ({
  talkRequests,
  setTalkRequests,
  currentUserId,
}) => {
  const [form, setForm] = useState({ topic: "", description: "", suggested_time: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const acknowledge = async (id) => {
    setSubmitting(true);
    setError("");
    try {
      await fetch(`${API}/communication/talk/${id}/acknowledge`, {
        method: "POST",
        headers: headers(),
      });
      const updated = talkRequests.map((req) =>
        req.id === id ? { ...req, status: "acknowledged" } : req
      );
      setTalkRequests(updated);
    } catch {
      setError("Failed to acknowledge");
    } finally {
      setSubmitting(false);
    }
  };

  const resolve = async (id) => {
    setSubmitting(true);
    setError("");
    try {
      await fetch(`${API}/communication/talk/${id}/resolve`, {
        method: "POST",
        headers: headers(),
      });
      const updated = talkRequests.map((req) =>
        req.id === id ? { ...req, status: "resolved" } : req
      );
      setTalkRequests(updated);
    } catch {
      setError("Failed to resolve");
    } finally {
      setSubmitting(false);
    }
  };

  const createTalk = async (e) => {
    e.preventDefault();
    if (!form.topic) return;
    setSubmitting(true);
    setError("");
    try {
      const body = {
        topic: form.topic,
        description: form.description,
      };
      if (form.suggested_time) {
        body.suggested_time = form.suggested_time;
      }
      const res = await fetch(`${API}/communication/talk`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(body),
      });
      const newReq = await res.json();
      setTalkRequests((prev) => [...prev, newReq]);
      setForm({ topic: "", description: "", suggested_time: "" });
    } catch {
      setError("Failed to create talk request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div>
      <section className="mb-8">
        <p className="section-eyebrow text-gray-500 text-sm">Talk</p>
        <div className="glass-card p-6 mb-6">
          <h3 className="text-lg font-medium text-primary-600 mb-4">Start a Talk</h3>
          <form onSubmit={createTalk} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Topic <span className="text-red-400">*</span></label>
              <input
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                placeholder="What's on your mind?"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                rows={2}
                placeholder="Add more details..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Suggested time</label>
              <input
                type="datetime-local"
                value={form.suggested_time}
                onChange={(e) => setForm({ ...form, suggested_time: e.target.value })}
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                placeholder="Optional"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2 rounded btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Talk"}
            </button>
            {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
          </form>
        </div>
      </section>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm">Talk Requests</p>
        {talkRequests.length === 0 ? (
          <p className="text-gray-400 text-sm mt-4">No talk requests</p>
        ) : (
          <div className="mt-4 max-h-80 overflow-y-auto">
            {talkRequests.map((req) => (
              <div
                key={req.id}
                className="glass-card p-4 mb-3 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-primary-600">{req.topic}</p>
                  <p className="text-sm text-gray-400">{req.description || "No description"}</p>
                  <p className="text-xs text-gray-500">
                    {req.status || "pending"}
                  </p>
                </div>
                <div className="flex gap-2">
                  {req.status === "pending" && req.userId !== currentUserId ? (
                    <>
                      <button
                        onClick={() => acknowledge(req.id)}
                        className="px-3 py-1 rounded bg-pink-100 text-pink-600 text-sm btn-ghost"
                        disabled={submitting}
                      >
                        Acknowledge
                      </button>
                      <button
                        onClick={() => resolve(req.id)}
                        className="px-3 py-1 rounded bg-pink-100 text-pink-600 text-sm btn-ghost"
                        disabled={submitting}
                      >
                        Mark Discussed
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
};

function CheckinTab({ checkins, setCheckins }) {
  const [form, setForm] = useState({
    checkin_date: new Date().toISOString().split("T")[0],
    what_went_well: "",
    what_bothered: "",
    what_made_happy: "",
    improvement: "",
    additional_note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmitCheckin = async (e) => {
    e.preventDefault();
    if (!form.what_went_well.trim() || !form.what_made_happy.trim()) {
      setError("Please fill in what went well and what made you happy.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${API}/communication/checkins`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          checkin_date: form.checkin_date,
          what_went_well: form.what_went_well.trim(),
          what_bothered: form.what_bothered.trim(),
          what_made_happy: form.what_made_happy.trim(),
          improvement: form.improvement.trim(),
          additional_note: form.additional_note.trim(),
        }),
      });
      const data = await res.json();
      const newEntry = data.data || data;
      if (setCheckins) {
        setCheckins((prev) => [newEntry, ...(Array.isArray(prev) ? prev : [])]);
      }
      setForm({
        checkin_date: new Date().toISOString().split("T")[0],
        what_went_well: "",
        what_bothered: "",
        what_made_happy: "",
        improvement: "",
        additional_note: "",
      });
    } catch {
      setError("Couldn't submit check-in.");
    } finally {
      setSubmitting(false);
    }
  };

  const checkinList = Array.isArray(checkins) ? checkins : (checkins?.data || []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <motion.div>
      <section className="mb-8">
        <p className="section-eyebrow text-gray-500 text-sm">Daily Check-in</p>
        <div className="glass-card p-6 mb-6">
          <h3 className="text-lg font-medium text-primary-600 mb-4">How was your day?</h3>
          <form onSubmit={handleSubmitCheckin} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Check-in Date</label>
              <input
                type="date"
                value={form.checkin_date}
                onChange={(e) => setForm({ ...form, checkin_date: e.target.value })}
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                What went well today? <span className="text-red-400">*</span>
              </label>
              <textarea
                value={form.what_went_well}
                onChange={(e) => setForm({ ...form, what_went_well: e.target.value })}
                rows={2}
                placeholder="What went well today?"
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                What made you happy? <span className="text-red-400">*</span>
              </label>
              <textarea
                value={form.what_made_happy}
                onChange={(e) => setForm({ ...form, what_made_happy: e.target.value })}
                rows={2}
                placeholder="What made you happy?"
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What bothered you? (optional)</label>
              <textarea
                value={form.what_bothered}
                onChange={(e) => setForm({ ...form, what_bothered: e.target.value })}
                rows={2}
                placeholder="What bothered you?"
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What could have been better? (optional)</label>
              <textarea
                value={form.improvement}
                onChange={(e) => setForm({ ...form, improvement: e.target.value })}
                rows={2}
                placeholder="What could have been better?"
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Anything else you want to share? (optional)</label>
              <textarea
                value={form.additional_note}
                onChange={(e) => setForm({ ...form, additional_note: e.target.value })}
                rows={2}
                placeholder="Anything else you want to share?"
                className="w-full px-3 py-2 rounded border-gray-300 focus:border-pink-300 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2 rounded btn-primary"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save Check-in"}
            </button>
            {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
          </form>
        </div>
      </section>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm">Check-in History</p>
        {checkinList.length === 0 ? (
          <p className="text-gray-400 text-sm mt-4">No check-ins yet. Share your day above ❤️</p>
        ) : (
          <div className="mt-4 max-h-80 overflow-y-auto space-y-3">
            {checkinList.map((entry, index) => (
              <div
                key={entry.id || entry.checkin_date || index}
                className="glass-card p-4 space-y-2"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-primary-600">
                    {formatDate(entry.checkin_date || entry.created_at)}
                  </span>
                </div>
                {entry.what_went_well && (
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-gray-500">Went well:</span> {entry.what_went_well}
                  </p>
                )}
                {entry.what_made_happy && (
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-gray-500">Made you happy:</span> {entry.what_made_happy}
                  </p>
                )}
                {entry.what_bothered && (
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-gray-500">Bothered:</span> {entry.what_bothered}
                  </p>
                )}
                {entry.improvement && (
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-gray-500">Improvement:</span> {entry.improvement}
                  </p>
                )}
                {entry.additional_note && (
                  <p className="text-sm text-gray-500 italic">
                    Note: {entry.additional_note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}

function AppreciationTab({ currentUserId }) {
  const [appreciations, setAppreciations] = useState([])
  const [form, setForm] = useState({ title: "", message: "", unlock_at: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`${API}/communication/appreciations`, { headers: headers() })
      .then(r => r.json()).then(d => setAppreciations(d.data || []))
  }, [])

  async function send() {
    if (!form.title.trim() || !form.message.trim()) return
    setSubmitting(true)
    try {
      const body = { title: form.title, message: form.message }
      if (form.unlock_at) body.unlock_at = new Date(form.unlock_at).toISOString()
      const res = await fetch(`${API}/communication/appreciations`, { method: "POST", headers: headers(), body: JSON.stringify(body) })
      const data = await res.json()
      setAppreciations(prev => [data.data, ...prev])
      setForm({ title: "", message: "", unlock_at: "" })
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  const received = appreciations.filter(a => a.created_by !== currentUserId)
  const sent = appreciations.filter(a => a.created_by === currentUserId)

  return (
    <div>
      <div className="glass-card" style={{ padding: "2rem", background: "linear-gradient(135deg, #FFF0F4, #FFE8EF)", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>SEND</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--color-wine-deep)", marginBottom: "1rem" }}>Tell them something beautiful</h3>
        <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Title (e.g. Thank you for...)"
          style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", marginBottom: "0.75rem" }} />
        <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Your appreciation message..." rows={4}
          style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", resize: "none", marginBottom: "0.75rem" }} />
        <input type="datetime-local" value={form.unlock_at} onChange={e => setForm(p => ({ ...p, unlock_at: e.target.value }))}
          style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", marginBottom: "0.75rem" }} />
        <button onClick={send} disabled={submitting} className="btn-primary">{submitting ? "Sending..." : "Send Appreciation"}</button>
      </div>

      {received.length > 0 && (
        <div style={{ marginBottom: "1.5rem" }}>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>RECEIVED</p>
          {received.map(a => {
            const locked = a.unlock_at && new Date() < new Date(a.unlock_at)
            return (
              <div key={a.id} className="glass-card" style={{ padding: "1.5rem", marginBottom: "0.75rem", filter: locked ? "blur(4px)" : "none" }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--color-wine-deep)", marginBottom: "0.5rem" }}>{a.title}</p>
                <p style={{ fontFamily: "var(--font-display)", fontStyle: "italic", color: "rgba(113,57,77,0.7)", fontSize: "0.95rem" }}>"{a.message}"</p>
                <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.4)", marginTop: "0.75rem" }}>{new Date(a.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
              </div>
            )
          })}
        </div>
      )}

      {sent.length > 0 && (
        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>SENT</p>
          {sent.map(a => (
            <div key={a.id} className="glass-card" style={{ padding: "1rem", marginBottom: "0.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontSize: "0.875rem", color: "var(--color-wine-deep)" }}>{a.title}</p>
              <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.4)" }}>{new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function MisunderstandingTab() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState("")
  const [perspective, setPerspective] = useState({})
  const [resolution, setResolution] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`${API}/communication/misunderstandings`, { headers: headers() })
      .then(r => r.json()).then(d => setItems(d.data || []))
  }, [])

  async function create() {
    if (!title.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/communication/misunderstandings`, { method: "POST", headers: headers(), body: JSON.stringify({ title }) })
      const data = await res.json()
      setItems(prev => [data.data, ...prev])
      setTitle("")
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  async function submitPerspective(id) {
    const text = perspective[id]
    if (!text?.trim()) return
    await fetch(`${API}/communication/misunderstandings/${id}/perspective`, { method: "POST", headers: headers(), body: JSON.stringify({ perspective: text }) })
    setItems(prev => prev.map(m => m.id === id ? { ...m, status: "perspectives_submitted" } : m))
  }

  async function reveal(id) {
    const res = await fetch(`${API}/communication/misunderstandings/${id}/reveal`, { method: "POST", headers: headers() })
    const data = await res.json()
    setItems(prev => prev.map(m => m.id === id ? { ...m, ...data.data, status: "revealed" } : m))
  }

  async function resolve(id) {
    const learned = resolution[id] || ""
    await fetch(`${API}/communication/misunderstandings/${id}/resolve`, { method: "POST", headers: headers(), body: JSON.stringify({ what_we_learned: learned }) })
    setItems(prev => prev.map(m => m.id === id ? { ...m, status: "resolved" } : m))
  }

  return (
    <div>
      <div className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>SOMETHING TO WORK THROUGH</p>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Give it a title..."
          style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", marginBottom: "0.75rem" }} />
        <button onClick={create} disabled={submitting} className="btn-primary">{submitting ? "Creating..." : "Create"}</button>
      </div>

      {items.map(item => (
        <div key={item.id} className="glass-card" style={{ padding: "1.5rem", marginBottom: "0.75rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--color-wine-deep)" }}>{item.title}</p>
            <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: item.status === "resolved" ? "#e8f5e9" : "var(--color-blush-light)", color: item.status === "resolved" ? "#2e7d32" : "var(--color-rose)" }}>
              {item.status}
            </span>
          </div>
          {item.status === "open" && (
            <div>
              <textarea value={perspective[item.id] || ""} onChange={e => setPerspective(p => ({ ...p, [item.id]: e.target.value }))} placeholder="Share your side..." rows={3}
                style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", resize: "none", marginBottom: "0.5rem" }} />
              <button onClick={() => submitPerspective(item.id)} className="btn-primary" style={{ fontSize: "0.8rem" }}>Submit My Side</button>
            </div>
          )}
          {item.status === "perspectives_submitted" && (
            <div>
              <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.5)", marginBottom: "0.5rem" }}>Both perspectives submitted. Ready to reveal?</p>
              <button onClick={() => reveal(item.id)} className="btn-primary" style={{ fontSize: "0.8rem" }}>Reveal Both Sides</button>
            </div>
          )}
          {item.status === "revealed" && (
            <div>
              {item.perspectives?.map((p, i) => (
                <div key={i} style={{ padding: "0.75rem", background: "var(--color-blush-light)", borderRadius: "0.75rem", marginBottom: "0.5rem" }}>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-wine-deep)" }}>{p.perspective}</p>
                </div>
              ))}
              <textarea value={resolution[item.id] || ""} onChange={e => setResolution(p => ({ ...p, [item.id]: e.target.value }))} placeholder="What did we learn? (optional)" rows={2}
                style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", resize: "none", marginBottom: "0.5rem" }} />
              <button onClick={() => resolve(item.id)} className="btn-primary" style={{ fontSize: "0.8rem" }}>Mark Resolved</button>
            </div>
          )}
          {item.status === "resolved" && item.what_we_learned && (
            <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.6)", fontStyle: "italic" }}>"{item.what_we_learned}"</p>
          )}
        </div>
      ))}
    </div>
  )
}

function BotheredTab({ currentUserId }) {
  const [issues, setIssues] = useState([])
  const [form, setForm] = useState({ title: "", what_happened: "", how_it_felt: "", what_i_wish: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`${API}/communication/issues`, { headers: headers() })
      .then(r => r.json()).then(d => setIssues(d.data || []))
  }, [])

  async function save() {
    if (!form.title.trim() || !form.what_happened.trim() || !form.how_it_felt.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/communication/issues`, { method: "POST", headers: headers(), body: JSON.stringify(form) })
      const data = await res.json()
      setIssues(prev => [data.data, ...prev])
      setForm({ title: "", what_happened: "", how_it_felt: "", what_i_wish: "" })
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  async function share(id) {
    await fetch(`${API}/communication/issues/${id}/share`, { method: "POST", headers: headers() })
    setIssues(prev => prev.map(i => i.id === id ? { ...i, status: "shared" } : i))
  }

  async function resolveIssue(id) {
    await fetch(`${API}/communication/issues/${id}/resolve`, { method: "POST", headers: headers() })
    setIssues(prev => prev.map(i => i.id === id ? { ...i, status: "resolved" } : i))
  }

  return (
    <div>
      <div className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>PRIVATE</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--color-wine-deep)", marginBottom: "0.5rem" }}>Something bothered me</h3>
        <p style={{ fontSize: "0.8rem", color: "rgba(113,57,77,0.5)", marginBottom: "1rem" }}>This is saved privately. Share only when ready.</p>
        {[
          { key: "title", placeholder: "What happened? (title)", required: true },
          { key: "what_happened", placeholder: "Tell me what happened...", required: true },
          { key: "how_it_felt", placeholder: "How did it make you feel?", required: true },
          { key: "what_i_wish", placeholder: "What I wish had happened... (optional)", required: false },
        ].map(f => (
          <textarea key={f.key} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} rows={2}
            style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", resize: "none", marginBottom: "0.75rem" }} />
        ))}
        <button onClick={save} disabled={submitting} className="btn-primary">{submitting ? "Saving..." : "Save Privately"}</button>
      </div>

      {issues.filter(i => i.created_by === currentUserId).map(issue => (
        <div key={issue.id} className="glass-card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--color-wine-deep)" }}>{issue.title}</p>
            <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: issue.status === "resolved" ? "#e8f5e9" : "var(--color-blush-light)", color: issue.status === "resolved" ? "#2e7d32" : "var(--color-rose)" }}>
              {issue.status}
            </span>
          </div>
          {issue.status !== "resolved" && (
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              {issue.status === "private" && <button onClick={() => share(issue.id)} className="btn-ghost" style={{ fontSize: "0.75rem" }}>Share with Partner</button>}
              <button onClick={() => resolveIssue(issue.id)} className="btn-primary" style={{ fontSize: "0.75rem" }}>Mark Resolved</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ApologyTab({ currentUserId }) {
  const [apologies, setApologies] = useState([])
  const [form, setForm] = useState({ what_happened: "", my_role: "", perceived_impact: "", apology: "", commitment: "", need_from_partner: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`${API}/communication/apologies`, { headers: headers() })
      .then(r => r.json()).then(d => setApologies(d.data || []))
  }, [])

  async function saveApology(send) {
    if (!form.what_happened.trim() || !form.apology.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/communication/apologies`, { method: "POST", headers: headers(), body: JSON.stringify(form) })
      const data = await res.json()
      if (send && data.data?.id) {
        await fetch(`${API}/communication/apologies/${data.data.id}/send`, { method: "POST", headers: headers() })
      }
      setApologies(prev => [data.data, ...prev])
      setForm({ what_happened: "", my_role: "", perceived_impact: "", apology: "", commitment: "", need_from_partner: "" })
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  const FIELDS = [
    { key: "what_happened", label: "1. What happened?" },
    { key: "my_role", label: "2. My role in it" },
    { key: "perceived_impact", label: "3. How I think it affected you" },
    { key: "apology", label: "4. My apology" },
    { key: "commitment", label: "5. What I'll do differently" },
    { key: "need_from_partner", label: "6. What I need from you (optional)" },
  ]

  const received = apologies.filter(a => a.created_by !== currentUserId && a.status === "sent")

  return (
    <div>
      <div className="glass-card" style={{ padding: "2rem", background: "linear-gradient(135deg, #FFF0F4, #FFF8FA)", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>APOLOGY BUILDER</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--color-wine-deep)", marginBottom: "1.5rem" }}>I want to make this right</h3>
        {FIELDS.map(f => (
          <div key={f.key} style={{ marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", display: "block", marginBottom: "0.4rem" }}>{f.label}</label>
            <textarea value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "0.75rem", border: "1px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", resize: "none" }} />
          </div>
        ))}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button onClick={() => saveApology(false)} disabled={submitting} className="btn-ghost">Save Draft</button>
          <button onClick={() => saveApology(true)} disabled={submitting} className="btn-primary">{submitting ? "Sending..." : "Send Apology"}</button>
        </div>
      </div>

      {received.length > 0 && (
        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>RECEIVED</p>
          {received.map(a => (
            <div key={a.id} className="glass-card" style={{ padding: "1.5rem", marginBottom: "0.75rem" }}>
              {FIELDS.map(f => a[f.key] && (
                <div key={f.key} style={{ marginBottom: "0.75rem" }}>
                  <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.25rem" }}>{f.label}</p>
                  <p style={{ fontFamily: "var(--font-display)", fontStyle: "italic", color: "rgba(113,57,77,0.7)", fontSize: "0.9rem" }}>{a[f.key]}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function InvisibleTab() {
  const [drafts, setDrafts] = useState([])
  const [content, setContent] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    fetch(`${API}/communication/drafts`, { headers: headers() })
      .then(r => r.json()).then(d => setDrafts(d.data || []))
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  async function saveDraft() {
    if (!content.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/communication/drafts`, { method: "POST", headers: headers(), body: JSON.stringify({ content }) })
      const data = await res.json()
      setDrafts(prev => [data.data, ...prev])
      setContent("")
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  async function share(id) {
    await fetch(`${API}/communication/drafts/${id}/share`, { method: "POST", headers: headers() })
    setDrafts(prev => prev.map(d => d.id === id ? { ...d, shared: true } : d))
  }

  async function deleteDraft(id) {
    await fetch(`${API}/communication/drafts/${id}`, { method: "DELETE", headers: headers() })
    setDrafts(prev => prev.filter(d => d.id !== id))
  }

  return (
    <div>
      <div style={{ background: "linear-gradient(135deg, #2D1B2E, #3D2535)", borderRadius: "1.5rem", padding: "1.5rem", marginBottom: "1.5rem" }}>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>INVISIBLE MODE</p>
        <h3 style={{ fontFamily: "var(--font-display)", color: "white", fontSize: "1.2rem", margin: "0.5rem 0" }}>Say it. Sleep on it. Decide.</h3>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", marginBottom: "1rem" }}>Write what you feel. It stays hidden for 24 hours. Then you decide.</p>
        <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="What's on your mind? No one will see this yet..." rows={5}
          style={{ width: "100%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "1rem", padding: "1rem", color: "rgba(255,255,255,0.85)", fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: "0.95rem", outline: "none", resize: "none", marginBottom: "0.75rem" }} />
        <button onClick={saveDraft} disabled={submitting} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.7)", padding: "0.5rem 1rem", borderRadius: "0.75rem", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "0.8rem" }}>
          {submitting ? "Saving..." : "Save — I'll decide later"}
        </button>
      </div>

      <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>YOUR DRAFTS</p>
      {drafts.length === 0 ? (
        <p style={{ fontSize: "0.875rem", color: "rgba(113,57,77,0.4)" }}>No drafts yet.</p>
      ) : drafts.map(draft => {
        const created = new Date(draft.created_at)
        const msLeft = (created.getTime() + 24*60*60*1000) - now
        const ready = msLeft <= 0
        const hoursLeft = Math.floor(msLeft / (1000*60*60))
        const minsLeft = Math.floor((msLeft % (1000*60*60)) / (1000*60))
        return (
          <div key={draft.id} className="glass-card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
            <p style={{ fontSize: "0.875rem", color: "var(--color-wine-deep)", filter: ready ? "none" : "blur(4px)", marginBottom: "0.5rem" }}>
              {draft.content}
            </p>
            {!ready ? (
              <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)" }}>Unlocks in {hoursLeft}h {minsLeft}m</p>
            ) : (
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                <button onClick={() => share(draft.id)} className="btn-primary" style={{ fontSize: "0.75rem" }}>Share with {PARTNER_NAME}</button>
                <button onClick={() => deleteDraft(draft.id)} className="btn-ghost" style={{ fontSize: "0.75rem" }}>Delete</button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function RelationshipCare() {
  const [activeTab, setActiveTab] = useState("mood");
  const [loading, setLoading] = useState(true);
  const [currentMoods, setCurrentMoods] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [talkRequests, setTalkRequests] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNote, setMoodNote] = useState("");
  const [currentUserId, setCurrentUserId] = useState(CURRENT_USER_ID);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          meResponse,
          moodCurrentResponse,
          moodHistoryResponse,
          talkResponse,
          checkinsResponse,
        ] = await Promise.all([
          fetch(`${API}/auth/me`),
          fetch(`${API}/communication/mood/current`),
          fetch(`${API}/communication/mood/history`),
          fetch(`${API}/communication/talk`),
          fetch(`${API}/communication/checkins`),
        ]);

        const meData = await meResponse.json();
        const moodCurrentData = await moodCurrentResponse.json();
        const moodHistoryData = await moodHistoryResponse.json();
        const talkData = await talkResponse.json();
        const checkinsData = await checkinsResponse.json();

        setCurrentUserId(meData.id || CURRENT_USER_ID);
        setCurrentMoods(moodCurrentData);
        setMoodHistory(moodHistoryData);
        setTalkRequests(talkData);
        setCheckins(checkinsData);
      } catch (error) {
        console.error("Failed to fetch RelationshipCare data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <motion.div>
      <header className="flex justify-between items-center mb-6">
        <div>
          <p className="text-sm text-gray-500">{getGreeting()}</p>
          <h1 className="text-3xl font-bold text-primary-600">Relationship Care</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Our World</p>
          <p className="text-xs text-gray-400">Private & just for us</p>
        </div>
        <div className="flex items-center text-sm">
          <span className="text-gray-500">A</span>
          <span className="mx-2 text-gray-400">/</span>
          <span className="text-gray-400">M</span>
        </div>
      </header>

      <nav className="mb-8">
        <div className="flex space-x-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                px-4 py-2 rounded-full transition-colors
                ${activeTab === tab
                  ? "bg-linear-to-r from-pink-300 to-red-300 text-white"
                  : "border-2 border-pink-200 text-pink-600 hover:bg-pink-50"}
              `}>
              {tab}
            </button>
          ))}
        </div>
      </nav>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-sm text-gray-400">
          Loading Relationship Care...
        </div>
      ) : (
        <main className="space-y-8">
          {activeTab === "mood" && (
            <MoodTab
              currentMoods={currentMoods}
              moodHistory={moodHistory}
              selectedMood={selectedMood}
              setSelectedMood={setSelectedMood}
              moodNote={moodNote}
              setMoodNote={setMoodNote}
              currentUserId={currentUserId}
              setCurrentMoods={setCurrentMoods}
              setMoodHistory={setMoodHistory}
            />
          )}
          {activeTab === "talk" && (
            <TalkTab
              talkRequests={talkRequests}
              setTalkRequests={setTalkRequests}
              currentUserId={currentUserId}
            />
          )}
          {activeTab === "checkin" && (
            <CheckinTab checkins={checkins} setCheckins={setCheckins} />
          )}
          {activeTab === "appreciation" && <AppreciationTab currentUserId={currentUserId} />}
          {activeTab === "misunderstanding" && <MisunderstandingTab />}
          {activeTab === "bothered" && <BotheredTab currentUserId={currentUserId} />}
          {activeTab === "apology" && <ApologyTab currentUserId={currentUserId} />}
          {activeTab === "invisible" && <InvisibleTab />}
        </main>
      )}
    </motion.div>
  );
}