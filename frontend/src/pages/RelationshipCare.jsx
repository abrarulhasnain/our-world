import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getCurrentUserName } from "../utils/currentUser";

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"));
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb";
const PARTNER_NAME = "Manahil";

const token = () => localStorage.getItem("sb_access_token");

const headers = () => ({
  Authorization: `Bearer ${token() || ""}`,
  "Content-Type": "application/json",
});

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

const TABS = [
  { id: "mood", label: "Mood" },
  { id: "talk", label: "Talk" },
  { id: "checkin", label: "Check-in" },
  { id: "appreciation", label: "Appreciation" },
  { id: "misunderstanding", label: "Misunderstanding" },
  { id: "bothered", label: "Bothered" },
  { id: "apology", label: "Apology" },
  { id: "invisible", label: "Invisible" },
];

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

  const moodsArray = Array.isArray(currentMoods)
    ? currentMoods
    : Array.isArray(currentMoods?.data)
    ? currentMoods.data
    : null;

  const userMood =
    currentMoods && currentUserId && currentMoods[currentUserId]
      ? currentMoods[currentUserId]
      : moodsArray && currentUserId
      ? moodsArray.find((m) => m.user_id === currentUserId) || null
      : null;
  const partnerMood =
    currentMoods && currentMoods[PARTNER_ID]
      ? currentMoods[PARTNER_ID]
      : moodsArray
      ? moodsArray.find((m) => m.user_id === PARTNER_ID || (currentUserId && m.user_id !== currentUserId)) || null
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
      <section style={{ marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>CURRENT MOOD</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          {[
            { who: "mine", label: "My Mood", data: userMood },
            { who: "partner", label: `${PARTNER_NAME}'s Mood`, data: partnerMood },
          ].map(({ who, label, data }) => (
            <div
              key={who}
              className="glass-card"
              style={{
                padding: "2rem",
                marginBottom: "1.5rem",
                textAlign: "center",
                background: who === "mine"
                  ? "linear-gradient(135deg, var(--color-surface), var(--color-blush-light))"
                  : "linear-gradient(135deg, var(--lav-soft), var(--lav-soft-2))",
                border: who === "mine"
                  ? "1px solid var(--color-blush-mid)"
                  : "1px solid var(--color-lavender)",
              }}
            >
              <p style={{
                fontSize: "0.75rem",
                fontFamily: "var(--font-sans)",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
                marginBottom: "0.5rem",
              }}>
                {label}
              </p>
              {data ? (
                <div>
                  <div style={{ fontSize: "2.5rem", lineHeight: 1, margin: "0.5rem 0" }}>
                    {MOOD_EMOJIS[data.mood] || "🙂"}
                  </div>
                  <div style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "var(--color-wine-deep)",
                    textTransform: "capitalize",
                    fontFamily: "var(--font-sans)",
                  }}>
                    {data.mood || "unknown"}
                  </div>
                  {data.note && (
                    <p style={{
                      fontSize: "0.8rem",
                      color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
                      marginTop: "0.25rem",
                      fontStyle: "italic",
                      fontFamily: "var(--font-sans)",
                    }}>
                      "{data.note}"
                    </p>
                  )}
                </div>
              ) : (
                <p style={{
                  fontSize: "0.85rem",
                  color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
                  marginTop: "0.5rem",
                  fontFamily: "var(--font-sans)",
                }}>
                  Not logged yet
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>HOW ARE YOU FEELING?</p>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: "0.75rem",
          marginBottom: "1.25rem"
        }}>
          {Object.entries(MOOD_EMOJIS).map(([mood, emoji]) => (
            <button
              key={mood}
              onClick={() => setSelectedMood(mood)}
              style={{
                padding: "0.75rem 0.5rem",
                borderRadius: "1rem",
                border: selectedMood === mood
                  ? "2px solid var(--color-rose)"
                  : "1px solid var(--color-blush)",
                background: selectedMood === mood
                  ? "var(--color-blush-light)"
                  : "rgba(255,255,255,0.6)",
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ fontSize: "1.75rem", lineHeight: 1 }}>{emoji}</div>
              <div style={{
                fontSize: "0.65rem",
                color: selectedMood === mood ? "var(--color-rose)" : "rgb(var(--wine-rgb) / 0.5)",
                marginTop: "0.4rem",
                textTransform: "capitalize",
                fontFamily: "var(--font-sans)",
                fontWeight: selectedMood === mood ? 600 : 400,
              }}>
                {mood}
              </div>
            </button>
          ))}
        </div>

        {/* Mood Note */}
        {selectedMood && (
          <div style={{ marginTop: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Note</label>
            <textarea
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              rows={2}
              placeholder="How are you feeling?"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "0.875rem",
                border: "1.5px solid var(--color-blush)",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                color: "var(--color-wine-deep)",
                background: "rgb(var(--surface-rgb))",
                marginBottom: "1rem",
                boxSizing: "border-box",
              }}
            />
          </div>
        )}

        {/* Log Mood Button */}
        {selectedMood && (
          <button
            onClick={handleLogMood}
            className="btn-primary"
            disabled={submitting}
            style={{ marginTop: "0.5rem" }}
          >
            {submitting ? "Logging..." : "Log Mood"}
          </button>
        )}

        {error && <p style={{ marginTop: "0.5rem", color: "var(--color-rose-deep)", fontSize: "0.85rem" }}>{error}</p>}
      </div>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm" style={{ marginBottom: "0.75rem", marginTop: "0" }}>Mood History</p>
        <div className="mt-4 max-h-80 overflow-y-auto">
          {(Array.isArray(moodHistory) ? moodHistory : (moodHistory?.data || [])).length > 0 ? (
            <div className="space-y-3">
              {(Array.isArray(moodHistory) ? moodHistory : (moodHistory?.data || []))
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
        <div className="glass-card" style={{ padding: "2rem", marginBottom: "2rem" }}>
          <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>NEW REQUEST</p>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>
            Start a Conversation
          </h3>
          <form onSubmit={createTalk} className="space-y-4">
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Topic <span style={{ color: "var(--color-rose-deep)" }}>*</span></label>
              <input
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="What's on your mind?"
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Add more details..."
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Suggested time</label>
              <input
                type="datetime-local"
                value={form.suggested_time}
                onChange={(e) => setForm({ ...form, suggested_time: e.target.value })}
                placeholder="Optional"
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2 rounded btn-primary"
              disabled={submitting}
              style={{ marginTop: "0.5rem" }}
            >
              {submitting ? "Creating..." : "Create Talk"}
            </button>
            {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
          </form>
        </div>
      </section>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm" style={{ marginBottom: "0.75rem", marginTop: "0" }}>Talk Requests</p>
        {talkRequests.length === 0 ? (
          <p className="text-gray-400 text-sm mt-4">No talk requests</p>
        ) : (
          <div className="mt-4 max-h-80 overflow-y-auto">
            {talkRequests.map((req) => (
              <div
                key={req.id}
                className="glass-card flex items-center gap-4"
                style={{ padding: "2rem", marginBottom: "1.5rem" }}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium" style={{ color: "var(--color-wine-deep)" }}>{req.topic}</p>
                  <p className="text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))" }}>{req.description || "No description"}</p>
                  <p className="text-xs" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                    {req.status || "pending"}
                  </p>
                </div>
                <div className="flex gap-2">
                  {req.status === "pending" && req.userId !== currentUserId ? (
                    <>
                      <button
                        onClick={() => acknowledge(req.id)}
                        className="btn-ghost"
                        style={{ marginTop: "0.5rem", padding: "0.35rem 0.85rem", borderRadius: "0.75rem", border: "1px solid var(--color-rose)", color: "var(--color-rose)", background: "transparent", fontSize: "0.8rem", fontFamily: "var(--font-sans)", cursor: "pointer" }}
                        disabled={submitting}
                      >
                        Acknowledge
                      </button>
                      <button
                        onClick={() => resolve(req.id)}
                        className="btn-ghost"
                        style={{ marginTop: "0.5rem", padding: "0.35rem 0.85rem", borderRadius: "0.75rem", border: "1px solid var(--color-rose)", color: "var(--color-rose)", background: "transparent", fontSize: "0.8rem", fontFamily: "var(--font-sans)", cursor: "pointer" }}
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
        <p className="section-eyebrow text-gray-500 text-sm" style={{ marginBottom: "0.75rem", marginTop: "0" }}>Daily Check-in</p>
        <div className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem", marginTop: "0.5rem" }}>How was your day?</h3>
          <form onSubmit={handleSubmitCheckin} className="space-y-4">
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Check-in Date</label>
              <input
                type="date"
                value={form.checkin_date}
                onChange={(e) => setForm({ ...form, checkin_date: e.target.value })}
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>
                What went well today? <span style={{ color: "var(--color-rose-deep)" }}>*</span>
              </label>
              <textarea
                value={form.what_went_well}
                onChange={(e) => setForm({ ...form, what_went_well: e.target.value })}
                rows={2}
                placeholder="What went well today?"
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>
                What made you happy? <span style={{ color: "var(--color-rose-deep)" }}>*</span>
              </label>
              <textarea
                value={form.what_made_happy}
                onChange={(e) => setForm({ ...form, what_made_happy: e.target.value })}
                rows={2}
                placeholder="What made you happy?"
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>What bothered you? (optional)</label>
              <textarea
                value={form.what_bothered}
                onChange={(e) => setForm({ ...form, what_bothered: e.target.value })}
                rows={2}
                placeholder="What bothered you?"
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>What could have been better? (optional)</label>
              <textarea
                value={form.improvement}
                onChange={(e) => setForm({ ...form, improvement: e.target.value })}
                rows={2}
                placeholder="What could have been better?"
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>Anything else you want to share? (optional)</label>
              <textarea
                value={form.additional_note}
                onChange={(e) => setForm({ ...form, additional_note: e.target.value })}
                rows={2}
                placeholder="Anything else you want to share?"
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2 rounded btn-primary"
              disabled={submitting}
              style={{ marginTop: "0.5rem" }}
            >
              {submitting ? "Saving..." : "Save Check-in"}
            </button>
            {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
          </form>
        </div>
      </section>

      <section>
        <p className="section-eyebrow text-gray-500 text-sm" style={{ marginBottom: "0.75rem", marginTop: "0" }}>Check-in History</p>
        {checkinList.length === 0 ? (
          <p className="text-gray-400 text-sm mt-4">No check-ins yet. Share your day above ❤️</p>
        ) : (
          <div className="mt-4 max-h-80 overflow-y-auto space-y-3">
            {checkinList.map((entry, index) => (
              <div
                key={entry.id || entry.checkin_date || index}
                className="glass-card space-y-2"
                style={{ padding: "2rem", marginBottom: "1.5rem" }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold" style={{ color: "var(--color-rose)" }}>
                    {formatDate(entry.checkin_date || entry.created_at)}
                  </span>
                </div>
                {entry.what_went_well && (
                  <p className="text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))" }}>
                    <span className="font-medium" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Went well:</span> {entry.what_went_well}
                  </p>
                )}
                {entry.what_made_happy && (
                  <p className="text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))" }}>
                    <span className="font-medium" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Made you happy:</span> {entry.what_made_happy}
                  </p>
                )}
                {entry.what_bothered && (
                  <p className="text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))" }}>
                    <span className="font-medium" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Bothered:</span> {entry.what_bothered}
                  </p>
                )}
                {entry.improvement && (
                  <p className="text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))" }}>
                    <span className="font-medium" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Improvement:</span> {entry.improvement}
                  </p>
                )}
                {entry.additional_note && (
                  <p className="text-sm text-sm italic" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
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
      <div className="glass-card" style={{ padding: "2rem", background: "linear-gradient(135deg, var(--color-surface), var(--color-blush-light))", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>SEND</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem", marginTop: "0.5rem" }}>Tell them something beautiful</h3>
        <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Title (e.g. Thank you for...)"
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            borderRadius: "0.875rem",
            border: "1.5px solid var(--color-blush)",
            outline: "none",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            color: "var(--color-wine-deep)",
            background: "rgb(var(--surface-rgb))",
            marginBottom: "1rem",
            boxSizing: "border-box",
          }} />
        <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Your appreciation message..." rows={4}
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            borderRadius: "0.875rem",
            border: "1.5px solid var(--color-blush)",
            outline: "none",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            color: "var(--color-wine-deep)",
            background: "rgb(var(--surface-rgb))",
            marginBottom: "1rem",
            boxSizing: "border-box",
          }} />
        <input type="datetime-local" value={form.unlock_at} onChange={e => setForm(p => ({ ...p, unlock_at: e.target.value }))}
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            borderRadius: "0.875rem",
            border: "1.5px solid var(--color-blush)",
            outline: "none",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            color: "var(--color-wine-deep)",
            background: "rgb(var(--surface-rgb))",
            marginBottom: "1rem",
            boxSizing: "border-box",
          }} />
        <button onClick={send} disabled={submitting} className="btn-primary" style={{ marginTop: "0.5rem" }}>{submitting ? "Sending..." : "Send Appreciation"}</button>
      </div>

      {received.length > 0 && (
        <div style={{ marginBottom: "1.5rem" }}>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>RECEIVED</p>
          {received.map(a => {
            const locked = a.unlock_at && new Date() < new Date(a.unlock_at)
            return (
              <div key={a.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem", filter: locked ? "blur(4px)" : "none" }}>
                <p style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--heading-color)", marginBottom: "0.5rem" }}>{a.title}</p>
                <p style={{ fontFamily: "var(--font-display)", fontStyle: "italic", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontSize: "0.95rem" }}>"{a.message}"</p>
                <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginTop: "0.75rem" }}>{new Date(a.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
              </div>
            )
          })}
        </div>
      )}

      {sent.length > 0 && (
        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>SENT</p>
          {sent.map(a => (
            <div key={a.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontSize: "0.875rem", color: "var(--color-wine-deep)" }}>{a.title}</p>
              <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}>{new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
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
      <div className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>SOMETHING TO WORK THROUGH</p>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Give it a title..."
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            borderRadius: "0.875rem",
            border: "1.5px solid var(--color-blush)",
            outline: "none",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            color: "var(--color-wine-deep)",
            background: "rgb(var(--surface-rgb))",
            marginBottom: "1rem",
            boxSizing: "border-box",
          }} />
        <button onClick={create} disabled={submitting} className="btn-primary" style={{ marginTop: "0.5rem" }}>{submitting ? "Creating..." : "Create"}</button>
      </div>

      {items.map(item => (
        <div key={item.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)" }}>{item.title}</p>
            <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: item.status === "resolved" ? "var(--badge-success-bg)" : "var(--color-blush-light)", color: item.status === "resolved" ? "var(--badge-success-text)" : "var(--color-rose)" }}>
              {item.status}
            </span>
          </div>
          {item.status === "open" && (
            <div>
              <textarea value={perspective[item.id] || ""} onChange={e => setPerspective(p => ({ ...p, [item.id]: e.target.value }))} placeholder="Share your side..." rows={3}
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }} />
              <button onClick={() => submitPerspective(item.id)} className="btn-primary" style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>Submit My Side</button>
            </div>
          )}
          {item.status === "perspectives_submitted" && (
            <div>
              <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginBottom: "0.5rem" }}>Both perspectives submitted. Ready to reveal?</p>
              <button onClick={() => reveal(item.id)} className="btn-primary" style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>Reveal Both Sides</button>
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
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid var(--color-blush)",
                  outline: "none",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.875rem",
                  color: "var(--color-wine-deep)",
                  background: "rgb(var(--surface-rgb))",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                }} />
              <button onClick={() => resolve(item.id)} className="btn-primary" style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>Mark Resolved</button>
            </div>
          )}
          {item.status === "resolved" && item.what_we_learned && (
            <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", fontStyle: "italic" }}>"{item.what_we_learned}"</p>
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
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>PRIVATE</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem", marginTop: "0.5rem" }}>Something bothered me</h3>
        <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginBottom: "1rem" }}>This is saved privately. Share only when ready.</p>
        {[
          { key: "title", placeholder: "What happened? (title)", required: true },
          { key: "what_happened", placeholder: "Tell me what happened...", required: true },
          { key: "how_it_felt", placeholder: "How did it make you feel?", required: true },
          { key: "what_i_wish", placeholder: "What I wish had happened... (optional)", required: false },
        ].map(f => (
          <textarea key={f.key} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} rows={2}
            style={{
              width: "100%",
              padding: "0.875rem 1rem",
              borderRadius: "0.875rem",
              border: "1.5px solid var(--color-blush)",
              outline: "none",
              fontFamily: "var(--font-sans)",
              fontSize: "0.875rem",
              color: "var(--color-wine-deep)",
              background: "rgb(var(--surface-rgb))",
              marginBottom: "1rem",
              boxSizing: "border-box",
            }} />
        ))}
        <button onClick={save} disabled={submitting} className="btn-primary" style={{ marginTop: "0.5rem" }}>{submitting ? "Saving..." : "Save Privately"}</button>
      </div>

      {issues.filter(i => i.created_by === currentUserId).map(issue => (
        <div key={issue.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>{issue.title}</p>
            <span style={{ fontSize: "0.7rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: issue.status === "resolved" ? "var(--badge-success-bg)" : "var(--color-blush-light)", color: issue.status === "resolved" ? "var(--badge-success-text)" : "var(--color-rose)" }}>
              {issue.status}
            </span>
          </div>
          {issue.status !== "resolved" && (
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              {issue.status === "private" && <button onClick={() => share(issue.id)} className="btn-ghost" style={{ fontSize: "0.75rem", marginTop: "0.5rem" }}>Share with Partner</button>}
              <button onClick={() => resolveIssue(issue.id)} className="btn-primary" style={{ fontSize: "0.75rem", marginTop: "0.5rem" }}>Mark Resolved</button>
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
      <div className="glass-card" style={{ padding: "2rem", background: "linear-gradient(135deg, var(--color-surface), var(--color-ivory))", marginBottom: "1.5rem" }}>
        <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>APOLOGY BUILDER</p>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem", marginTop: "0.5rem" }}>I want to make this right</h3>
        {FIELDS.map(f => (
          <div key={f.key} style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem", marginTop: "0.25rem" }}>{f.label}</label>
            <textarea value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2}
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "0.875rem",
                border: "1.5px solid var(--color-blush)",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                color: "var(--color-wine-deep)",
                background: "rgb(var(--surface-rgb))",
                marginBottom: "1rem",
                boxSizing: "border-box",
              }} />
          </div>
        ))}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button onClick={() => saveApology(false)} disabled={submitting} className="btn-ghost" style={{ marginTop: "0.5rem" }}>Save Draft</button>
          <button onClick={() => saveApology(true)} disabled={submitting} className="btn-primary" style={{ marginTop: "0.5rem" }}>{submitting ? "Sending..." : "Send Apology"}</button>
        </div>
      </div>

      {received.length > 0 && (
        <div>
          <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>RECEIVED</p>
          {received.map(a => (
            <div key={a.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
              {FIELDS.map(f => a[f.key] && (
                <div key={f.key} style={{ marginBottom: "0.75rem" }}>
                  <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.25rem" }}>{f.label}</p>
                  <p style={{ fontFamily: "var(--font-display)", fontStyle: "italic", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontSize: "0.9rem" }}>{a[f.key]}</p>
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
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--color-wine-deep)", marginBottom: "1.5rem", marginTop: "0.5rem" }}>Say it. Sleep on it. Decide.</h3>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", marginBottom: "1rem" }}>Write what you feel. It stays hidden for 24 hours. Then you decide.</p>
        <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="What's on your mind? No one will see this yet..." rows={5}
          style={{
            width: "100%",
            padding: "0.875rem 1rem",
            borderRadius: "0.875rem",
            border: "1.5px solid var(--color-blush)",
            outline: "none",
            fontFamily: "var(--font-sans)",
            fontSize: "0.875rem",
            color: "var(--color-wine-deep)",
            background: "rgb(var(--surface-rgb))",
            marginBottom: "1rem",
            boxSizing: "border-box",
          }} />
        <button onClick={saveDraft} disabled={submitting} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.7)", padding: "0.5rem 1rem", borderRadius: "0.75rem", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "0.8rem" }}>
          {submitting ? "Saving..." : "Save — I'll decide later"}
        </button>
      </div>

      <p className="section-eyebrow" style={{ marginBottom: "0.75rem", marginTop: "0" }}>YOUR DRAFTS</p>
      {drafts.length === 0 ? (
        <p style={{ fontSize: "0.875rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))" }}>No drafts yet.</p>
      ) : drafts.map(draft => {
        const created = new Date(draft.created_at)
        const msLeft = (created.getTime() + 24*60*60*1000) - now
        const ready = msLeft <= 0
        const hoursLeft = Math.floor(msLeft / (1000*60*60))
        const minsLeft = Math.floor((msLeft % (1000*60*60)) / (1000*60))
        return (
          <div key={draft.id} className="glass-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
            <p style={{ fontSize: "0.875rem", color: "var(--color-wine-deep)", filter: ready ? "none" : "blur(4px)", marginBottom: "0.5rem" }}>
              {draft.content}
            </p>
            {!ready ? (
              <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Unlocks in {hoursLeft}h {minsLeft}m</p>
            ) : (
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                <button onClick={() => share(draft.id)} className="btn-primary" style={{ fontSize: "0.75rem", marginTop: "0.5rem" }}>Share with {PARTNER_NAME}</button>
                <button onClick={() => deleteDraft(draft.id)} className="btn-ghost" style={{ fontSize: "0.75rem", marginTop: "0.5rem" }}>Delete</button>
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
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [
          meResponse,
          moodCurrentResponse,
          moodHistoryResponse,
          talkResponse,
          checkinsResponse,
        ] = await Promise.all([
          fetch(`${API}/auth/me`, { headers: headers() }),
          fetch(`${API}/communication/mood/current`, { headers: headers() }),
          fetch(`${API}/communication/mood/history`, { headers: headers() }),
          fetch(`${API}/communication/talk`, { headers: headers() }),
          fetch(`${API}/communication/checkins`, { headers: headers() }),
        ]);

        if (cancelled) return;

        const meData = meResponse.ok ? await meResponse.json() : null;
        const moodCurrentData = moodCurrentResponse.ok ? await moodCurrentResponse.json() : null;
        const moodHistoryData = moodHistoryResponse.ok ? await moodHistoryResponse.json() : null;
        const talkData = talkResponse.ok ? await talkResponse.json() : null;
        const checkinsData = checkinsResponse.ok ? await checkinsResponse.json() : null;

        if (cancelled) return;

        const authUserId = meData?.data?.id || meData?.id || null;
        if (authUserId) {
          setCurrentUserId(authUserId);
        }
        if (moodCurrentData) {
          setCurrentMoods(moodCurrentData.data || moodCurrentData);
        }
        if (moodHistoryData) {
          setMoodHistory(moodHistoryData.data || moodHistoryData);
        }
        if (talkData) {
          setTalkRequests(talkData.data || talkData);
        }
        if (checkinsData) {
          setCheckins(checkinsData.data || checkinsData);
        }
      } catch (error) {
        console.error("Failed to fetch RelationshipCare data:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <motion.div>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1.5rem 2.5rem",
          borderBottom: "1px solid var(--color-blush-mid)",
        }}
      >
        <div>
          <p style={{
            fontSize: "0.7rem",
            fontFamily: "var(--font-sans)",
            color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            marginBottom: "0.25rem",
          }}>
            {getGreeting()}
          </p>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.5rem",
            color: "var(--heading-color)",
          }}>
            Relationship Care <span style={{ color: "var(--color-rose)" }}>♡</span>
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>
              Our World <span style={{ color: "var(--color-rose)" }}>♡</span>
            </p>
            <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))", marginTop: "0.25rem" }}>
              Private &amp; just for us
            </p>
          </div>
          <div style={{
            width: "2.75rem",
            height: "2.75rem",
            borderRadius: "0.9rem",
            background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--btn-text)",
            fontWeight: 600,
            fontSize: "1rem",
            boxShadow: "var(--shadow-soft)",
          }}>
            {((getCurrentUserName() || "")[0] || (currentUserId ? "U" : "?")).toUpperCase()}
          </div>
        </div>
      </motion.header>

      <div style={{
        display: "flex",
        gap: "0.5rem",
        padding: "1.25rem 2rem",
        overflowX: "auto",
        borderBottom: "1px solid var(--color-blush-mid)",
        flexWrap: "nowrap",
      }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "2rem",
              border: activeTab === tab.id ? "none" : "1px solid var(--color-blush)",
              background: activeTab === tab.id
                ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))"
                : "transparent",
              color: activeTab === tab.id ? "white" : "rgb(var(--wine-rgb) / 0.6)",
              fontFamily: "var(--font-sans)",
              fontSize: "0.8rem",
              cursor: "pointer",
              whiteSpace: "nowrap",
              fontWeight: activeTab === tab.id ? 500 : 400,
              transition: "all 0.2s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-sm" style={{ color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
          Loading Relationship Care...
        </div>
      ) : (
        <div style={{ padding: "2rem 2rem 3rem" }}>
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
        </div>
      )}
    </motion.div>
  );
}