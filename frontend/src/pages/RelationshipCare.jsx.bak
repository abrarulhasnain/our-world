import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const API = "http://localhost:8000/api/v1";
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990";
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb";
const PARTNER_NAME = "Manahil";
const MY_NAME = "Abrar";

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

const ComingSoon = () => {
  return (
    <motion.div>
      Coming Soon...
    </motion.div>
  );
};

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
  const [loading, setLoading] = useState(false);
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
    } catch (err) {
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
                ))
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
    } catch (err) {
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
    } catch (err) {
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
    } catch (err) {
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

const RelationshipCare = () => {
  const [activeTab, setActiveTab] = useState("mood");
  const [loading, setLoading] = useState(true);
  const [currentMoods, setCurrentMoods] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [talkRequests, setTalkRequests] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNote, setMoodNote] = useState("");
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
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
              className={`
                px-4 py-2 rounded-full transition-colors
                ${activeTab === tab
                  ? "bg-gradient-to-r from-pink-300 to-red-300 text-white"
                  : "border-2 border-pink-200 text-pink-600 hover:bg-pink-50"}
              }>
              {tab}
            </button>
          ))}
        </div>
      </nav>

      <main className="space-y-8">
        {activeTab === "mood" && <MoodTab currentMoods={currentMoods} moodHistory={moodHistory} selectedMood={selectedMood} setSelectedMood={setSelectedMood} moodNote={moodNote} setMoodNote={setMoodNote} currentUserId={currentUserId} setCurrentMoods={setCurrentMoods} setMoodHistory={setMoodHistory} />}
        {activeTab === "talk" && <TalkTab />}
        {activeTab === "checkin" && <CheckinTab />}
        {activeTab === "appreciation" && <ComingSoon />}
        {activeTab === "misunderstanding" && <ComingSoon />}
        {activeTab === "bothered" && <ComingSoon />}
        {activeTab === "apology" && <ComingSoon />}
        {activeTab === "invisible" && <ComingSoon />}
      </main>
    </motion.div>
  );
};

export default RelationshipCare;