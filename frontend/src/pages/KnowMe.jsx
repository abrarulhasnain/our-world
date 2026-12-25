import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================
// Know Me - API constants
// ============================================================

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"));
const CURRENT_USER_ID = "2e4976b6-c894-4216-aae1-a80075140990";
const PARTNER_ID = "bb3ac8e0-cc35-44d8-8522-b4f26e2564bb";
const PARTNER_NAME = "Manahil";
const MY_NAME = "Abrar";

const token = () => localStorage.getItem("sb_access_token");
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
});

// ============================================================
// Tabs
// ============================================================

const TABS = [
  { id: "knowme", label: "\uD83E\uDDE0 Know Me" },
  { id: "mentioned", label: "\uD83D\uDCAD Mentioned" },
  { id: "notice", label: "\uD83D\uDC41 I Notice" },
  { id: "thoughts", label: "\uD83C\uDF19 Thought Dump" },
];

// ============================================================
// Default categories
// ============================================================

const DEFAULT_CATEGORIES = [
  { key: "food", emoji: "\uD83C\uDF5C", label: "Favorite Food" },
  { key: "flower", emoji: "\uD83C\uDF38", label: "Favorite Flower" },
  { key: "happy", emoji: "\uD83D\uDE0A", label: "Makes Me Happy" },
  { key: "dislike", emoji: "\uD83D\uDE24", label: "Things I Dislike" },
  { key: "want", emoji: "\uD83D\uDC9D", label: "Things I Want" },
];
// ============================================================
// Themes & profile helpers (localStorage backed)
// ============================================================

const THEMES = {
  [CURRENT_USER_ID]: {
    name: MY_NAME,
    gradient: "linear-gradient(135deg, var(--color-surface), var(--color-blush-light))",
    border: "var(--color-blush-mid)",
    avatar: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
    nameColor: "var(--color-rose-deep)",
  },
  [PARTNER_ID]: {
    name: PARTNER_NAME,
    gradient: "linear-gradient(135deg, var(--lav-soft), var(--lav-soft-2))",
    border: "#9B91D2",
    avatar: "linear-gradient(135deg, #9B91D2, #6E65B8)",
    nameColor: "#5B5186",
  },
};

const STORAGE_KEY = "knowme_profiles_v1";

const buildDefaultProfile = (userId) => ({
  name: THEMES[userId] ? THEMES[userId].name : userId,
  categories: DEFAULT_CATEGORIES.map((cat) => ({ ...cat, items: [] })),
});

const mergeSavedCategories = (saved) => {
  const byKey = {};
  DEFAULT_CATEGORIES.forEach((cat) => {
    byKey[cat.key] = { ...cat, items: [] };
  });
  (saved || []).forEach((cat) => {
    const entry = { ...cat, items: Array.isArray(cat.items) ? cat.items : [] };
    if (byKey[cat.key]) {
      byKey[cat.key] = { ...byKey[cat.key], ...entry };
    } else {
      byKey[cat.key] = entry;
    }
  });
  return Object.values(byKey);
};

const loadProfiles = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        [CURRENT_USER_ID]: buildDefaultProfile(CURRENT_USER_ID),
        [PARTNER_ID]: buildDefaultProfile(PARTNER_ID),
      };
    }
    const parsed = JSON.parse(raw);
    return {
      [CURRENT_USER_ID]: {
        ...buildDefaultProfile(CURRENT_USER_ID),
        ...(parsed[CURRENT_USER_ID] || {}),
        categories: mergeSavedCategories(parsed[CURRENT_USER_ID] && parsed[CURRENT_USER_ID].categories),
      },
      [PARTNER_ID]: {
        ...buildDefaultProfile(PARTNER_ID),
        ...(parsed[PARTNER_ID] || {}),
        categories: mergeSavedCategories(parsed[PARTNER_ID] && parsed[PARTNER_ID].categories),
      },
    };
  } catch (err) {
    console.warn("know-me: failed to load profiles", err);
    return {
      [CURRENT_USER_ID]: buildDefaultProfile(CURRENT_USER_ID),
      [PARTNER_ID]: buildDefaultProfile(PARTNER_ID),
    };
  }
};
// ============================================================
// Simple EmojiPicker (rendered outside the main page flow)
// ============================================================

function SimpleEmojiPicker({ onSelect, onClose }) {
  const emojis = [
    "\uD83C\uDF5C","\uD83C\uDF38","\uD83D\uDE0A","\uD83D\uDE24",
    "\uD83D\uDC9D","\u2B50","\uD83C\uDF81","\uD83D\uDC8C",
    "\uD83C\uDF39","\uD83C\uDF19","\u2728","\uD83D\uDC96",
    "\uD83C\uDFB5","\uD83D\uDCDA","\u2708\uFE0F","\uD83C\uDFE0",
    "\uD83C\uDF82","\uD83C\uDF70","\u2615","\uD83C\uDF0A",
    "\uD83C\uDFA8","\uD83D\uDCF8","\uD83C\uDF3A","\uD83C\uDF08",
    "\uD83D\uDD25","\uD83D\uDCAB","\uD83C\uDFC6","\uD83D\uDC8E",
    "\uD83C\uDF53","\uD83C\uDF80","\uD83E\uDD17","\uD83C\uDFAF",
  ]
  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        position: "absolute",
        top: "110%",
        left: 0,
        zIndex: 999,
        background: "rgb(var(--surface-rgb))",
        borderRadius: "0.75rem",
        padding: "0.5rem",
        boxShadow: "0 4px 20px rgba(113,57,77,0.15)",
        border: "1px solid var(--color-blush)",
        display: "grid",
        gridTemplateColumns: "repeat(8, 1fr)",
        gap: "2px",
        width: "200px",
      }}
    >
      {emojis.map((emoji, i) => (
        <button
          key={i}
          onClick={e => { e.stopPropagation(); onSelect(emoji) }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1.2rem",
            padding: "0.25rem",
            borderRadius: "0.4rem",
            lineHeight: 1,
          }}
        >
          {emoji}
        </button>
      ))}
      <button
        onClick={e => { e.stopPropagation(); onClose() }}
        style={{
          gridColumn: "span 8",
          background: "var(--color-blush-light)",
          border: "none",
          borderRadius: "0.5rem",
          padding: "0.3rem",
          fontSize: "0.75rem",
          color: "var(--color-wine)",
          cursor: "pointer",
          marginTop: "0.25rem",
          fontFamily: "var(--font-sans)",
        }}
      >
        Close
      </button>
    </div>
  )
}
// ============================================================
// Observation column (Tab 3 - I Notice)
// ============================================================

function ObservationColumn({ title, items, onGift }) {
  const [gifting, setGifting] = useState(new Set());

  const isLocked = (obs) => !obs.unlock_at || new Date(obs.unlock_at) > new Date();

  const handleGift = (id) => {
    setGifting((prev) => new Set([...prev, id]));
    onGift(id).finally(() => setGifting((prev) => new Set([...prev].filter((x) => x !== id))));
  };

  return (
    <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
      <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)" }}>{title}</h3>
      {items.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>
          No observations yet.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
          {items.map((obs, obsIndex) => {
            const locked = isLocked(obs);
            return (
              <motion.div
                key={obs.id || `obs-${obsIndex}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: "1rem",
                  borderRadius: "0.75rem",
                  background: locked ? "rgb(var(--wine-rgb) / 0.07)" : "rgb(var(--surface-rgb) / 0.65)",
                  border: locked ? "1px dashed rgb(var(--wine-rgb) / 0.2)" : "1px solid var(--color-blush)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <p
                  style={{
                    margin: "0 0 0.5rem",
                    fontFamily: "var(--font-display)",
                    fontSize: "1rem",
                    color: locked ? "rgb(var(--wine-rgb) / 0.45)" : "rgb(var(--wine-rgb) / 0.9)",
                    filter: locked ? "blur(6px)" : "none",
                    userSelect: locked ? "none" : "auto",
                  }}
                >
                  {obs.content || ""}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>
                    {obs.created_at ? new Date(obs.created_at).toLocaleDateString() : ""}
                  </span>
                  {locked && (
                    <button
                      type="button"
                      style={{
                        marginLeft: "auto",
                        border: "1px solid var(--color-blush-mid)",
                        color: "var(--color-rose-soft)",
                        background: "transparent",
                        borderRadius: "0.75rem",
                        padding: "0.25rem 0.75rem",
                        fontSize: "0.78rem",
                        fontFamily: "var(--font-sans)",
                        cursor: "pointer",
                        disabled: gifting.has(obs.id),
                        opacity: gifting.has(obs.id) ? 0.6 : 1,
                      }}
                      onClick={() => handleGift(obs.id)}
                    >
                      Gift
                    </button>
                  )}
                </div>
                {locked && (
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                    <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      Locked - gift to unlock
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
// ============================================================
// Main page
// ============================================================

export default function KnowMe() {
  const [activeTab, setActiveTab] = useState("knowme");
  const [currentUserId] = useState(null);
  const [loading] = useState(false);
  const [error] = useState(null);

  console.log("KnowMe state:", { loading, error, currentUserId, activeTab });

  const userId = currentUserId || CURRENT_USER_ID;
  const [profiles, setProfiles] = useState(loadProfiles);
  const [editingItem, setEditingItem] = useState({ profileId: null, categoryKey: null, value: "" });
  const [addingCustomCategory, setAddingCustomCategory] = useState(null);
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(null);

  // Tab 2 - Mentioned
  const [mentions, setMentions] = useState([]);
  const [mentionsLoading, setMentionsLoading] = useState(false);

  const [mentionError, setMentionError] = useState(null);
  const [addMentionOpen, setAddMentionOpen] = useState(false);
  const [mentionForm, setMentionForm] = useState({
    content: "",
    mentioned_by: CURRENT_USER_ID,
    source_date: new Date().toISOString().slice(0, 10),
  });

  // Tab 3 - I Notice
  const [myObservations, setMyObservations] = useState([]);
  const [aboutMeObservations, setAboutMeObservations] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(false);

  const [noticeError, setNoticeError] = useState(null);

  const [addObservationOpen, setAddObservationOpen] = useState(false);
  const [observationContent, setObservationContent] = useState("");
  const [observationAbout, setObservationAbout] = useState(PARTNER_ID);

  // Tab 4 - Thought Dump
  const [thoughts, setThoughts] = useState([]);
  const [thoughtText, setThoughtText] = useState("");
  const [thoughtShare, setThoughtShare] = useState("private");
  const [thoughtsLoading, setThoughtsLoading] = useState(false);
  const [thoughtError, setThoughtError] = useState(null);

  // UI feedback
  const [toast, setToast] = useState(null);


  // ==========================================================
  // Persistence
  // ==========================================================
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch (err) {
      console.warn("know-me: failed to persist profiles", err);
    }
  }, [profiles]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!emojiPickerOpen) return;
    function handleClickOutside() {
      setEmojiPickerOpen(null);
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [emojiPickerOpen]);

  // ==========================================================
  // API helpers
  // ==========================================================
  const apiGet = useCallback(async (path) => {
    const res = await fetch(`${API}${path}`, { headers: headers() });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return res.json();
  }, []);

  const apiPost = useCallback(async (path, body) => {
    const res = await fetch(`${API}${path}`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return res.json();
  }, []);

  const normalizeList = (data) => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.results)) return data.results;
    return [];
  };

  const showToast = useCallback((kind, message) => {
    setToast({ kind, message });
  }, []);

  // ==========================================================
  // Tab 1 - Know Me actions
  // ==========================================================
  const addItem = useCallback(() => {
    if (!editingItem.value.trim()) return;
    setProfiles((prev) => {
      const next = { ...prev };
      const profile = { ...prev[editingItem.profileId] };
      profile.categories = prev[editingItem.profileId].categories.map((cat) =>
        cat.key === editingItem.categoryKey ? { ...cat, items: [...cat.items, editingItem.value.trim()] } : cat
      );
      next[editingItem.profileId] = profile;
      return next;
    });
    setEditingItem({ profileId: null, categoryKey: null, value: "" });
  }, [editingItem]);

  const handleAddCustomCategory = useCallback((userId) => {
    if (!customCategoryName.trim()) return;
    const category = {
      key: `custom-${Date.now()}`,
      emoji: "\u2699\uFE0F",
      label: customCategoryName.trim(),
      items: [],
    };
    setProfiles((prev) => {
      const next = { ...prev };
      const profile = { ...prev[userId] };
      profile.categories = [...prev[userId].categories, category];
      next[userId] = profile;
      return next;
    });
    setAddingCustomCategory(null);
    setCustomCategoryName("");
  }, [customCategoryName]);

  const profileOf = (userId) => profiles[userId] || buildDefaultProfile(userId);
  const themeOf = (userId) => THEMES[userId] || THEMES[CURRENT_USER_ID];

  const getEmoji = (userId, catKey) => {
    const profile = profiles[userId];
    if (!profile) return "\uD83D\uDC95";
    const cat = profile.categories.find((c) => c.key === catKey);
    return cat ? cat.emoji : "\uD83D\uDC95";
  };

  const setEmoji = (userId, catKey, emoji) => {
    setProfiles((prev) => {
      const next = { ...prev };
      const profile = { ...prev[userId] };
      profile.categories = prev[userId].categories.map((c) =>
        c.key === catKey ? { ...c, emoji } : c
      );
      next[userId] = profile;
      return next;
    });
  };

  // ==========================================================
  // Tab 2 - Mentioned actions
  // ==========================================================
  useEffect(() => {
    if (activeTab !== "mentioned") return;
    let mounted = true;
    apiGet("/know-me/mentioned")
      .then((data) => {
        if (mounted) setMentions(normalizeList(data));
      })
      .catch((err) => {
        if (mounted) setMentionError(err.message);
      })
      .finally(() => {
        if (mounted) setMentionsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeTab, apiGet]);

  const markNoted = useCallback((id) => {
    setMentions((prev) => prev.map((m) => (m.id === id ? { ...m, status: "noted" } : m)));
    apiPost("/know-me/mentioned", { id, status: "noted" }).catch(() => {
      setMentions((prev) => prev.map((m) => (m.id === id ? { ...m, status: "pending" } : m)));
      showToast("error", "Could not mark as noted");
    });
  }, [apiPost, showToast]);

  const addMention = useCallback(() => {
    const { content, mentioned_by, source_date } = mentionForm;
    if (!content.trim()) return;
    const body = {
      content: content.trim(),
      mentioned_by,
      mentioned_to: mentioned_by === CURRENT_USER_ID ? PARTNER_ID : CURRENT_USER_ID,
      source_date: source_date || new Date().toISOString().slice(0, 10),
      status: "pending",
    };
    setMentionsLoading(true);
    apiPost("/know-me/mentioned", body)
      .then((created) => {
        setMentions((prev) => [created, ...prev]);
        setAddMentionOpen(false);
        setMentionForm({ content: "", mentioned_by: CURRENT_USER_ID, source_date: new Date().toISOString().slice(0, 10) });
        showToast("success", "Mention saved");
      })
      .catch((err) => {
        setMentionError(err.message);
      })
      .finally(() => {
        setMentionsLoading(false);
      });
  }, [mentionForm, apiPost, showToast]);

  const manahilMentions = mentions.filter((m) => m.mentioned_by === PARTNER_ID);
  const myMentions = mentions.filter((m) => m.mentioned_by === CURRENT_USER_ID);

  // ==========================================================
  // Tab 3 - I Notice actions
  // ==========================================================
  useEffect(() => {
    if (activeTab !== "notice") return;
    let mounted = true;
    Promise.all([apiGet("/know-me/observations/mine"), apiGet("/know-me/observations/about-me")])
      .then(([mineRes, aboutRes]) => {
        if (mounted) {
          setMyObservations(mineRes.data || []);
          setAboutMeObservations(aboutRes.data || []);
        }
      })
      .catch((err) => {
        if (mounted) setNoticeError(err.message);
      })
      .finally(() => {
        if (mounted) setNoticesLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeTab, apiGet]);

  const giftObservation = useCallback((id) => {
    return apiPost("/know-me/observations/gift", { recipient_id: PARTNER_ID }).then(() => {
      setMyObservations((prev) => prev.map((o) => (o.id === id ? { ...o, unlocked: true } : o)));
      showToast("success", "Observation gifted");
    });
  }, [apiPost, showToast]);

  const myObsAboutPartner = myObservations.filter((o) => o.about_user === PARTNER_ID);
  const aboutMeObs = aboutMeObservations;

  const saveObservation = useCallback(() => {
    if (!observationContent.trim()) return;
    apiPost("/know-me/observations/mine", {
      content: observationContent.trim(),
      mentioned_by: observationAbout,
      mentioned_to: observationAbout === PARTNER_ID ? CURRENT_USER_ID : PARTNER_ID,
      source_date: new Date().toISOString(),
    })
      .then(() => {
        setAddObservationOpen(false);
        setObservationContent("");
        setObservationAbout(PARTNER_ID);
        // Refetch both observations
        apiGet("/know-me/observations/mine")
          .then((res) => {
            if (res.ok) {
              setMyObservations(res.data || []);
            }
          })
          .catch(() => {});
        apiGet("/know-me/observations/about-me")
          .then((res) => {
            if (res.ok) {
              setAboutMeObservations(res.data || []);
            }
          })
          .catch(() => {});
        showToast("success", "Observation saved");
      })
      .catch((err) => {
        showToast("error", "Failed to save observation");
        console.error(err);
      });
  }, [observationContent, observationAbout, apiPost, showToast]);
  // ==========================================================
  // Tab 4 - Thought Dump actions
  // ==========================================================
  const stars = useMemo(() => {
    const positions = [];
    let seed = 202408121138;
    const next = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 40; i += 1) {
      positions.push({
        top: `${Math.floor(next() * 88)}%`,
        left: `${Math.floor(next() * 100)}%`,
        width: `${2 + Math.floor(next() * 4)}px`,
        height: `${2 + Math.floor(next() * 4)}px`,
        delay: `${(next() * 5).toFixed(2)}s`,
        duration: `${(3 + next() * 6).toFixed(2)}s`,
      });
    }
    return positions;
  }, []);

  useEffect(() => {
    if (activeTab !== "thoughts") return;
    let mounted = true;
    apiGet("/know-me/mentioned")
      .then((data) => {
        if (mounted) {
          const all = normalizeList(data);
          setThoughts(all.filter((t) => t.type === "thought" && t.mentioned_by === CURRENT_USER_ID));
        }
      })
      .catch((err) => {
        setThoughtError(err.message);
      });
    return () => {
      mounted = false;
    };
  }, [activeTab, apiGet]);

  const saveThought = useCallback(() => {
    if (!thoughtText.trim()) return;
    setThoughtsLoading(true);
    apiPost("/know-me/mentioned", {
      content: thoughtText.trim(),
      type: "thought",
      mentioned_by: CURRENT_USER_ID,
      mentioned_to: thoughtShare === "shared" ? PARTNER_ID : null,
      is_private: thoughtShare === "private",
      source_date: new Date().toISOString(),
      status: "noted",
    })
      .then((created) => {
        setThoughts((prev) => [{ ...created, content: thoughtText.trim() }, ...prev]);
        setThoughtText("");
        setThoughtShare("private");
        showToast("success", thoughtShare === "private" ? "Thought kept private" : "Shared with Manahil");
      })
      .catch((err) => {
        setThoughtError(err.message);
      })
      .finally(() => {
        setThoughtsLoading(false);
      });
  }, [thoughtText, thoughtShare, apiPost, showToast]);
  // ==========================================================
  // Render
  // ==========================================================
  return (
    <div style={{ minHeight: "100vh" }}>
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
          <p style={{
            fontSize: "0.7rem",
            fontFamily: "var(--font-sans)",
            color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            marginBottom: "0.25rem"
          }}>
            {new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}
          </p>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.75rem",
            color: "var(--heading-color)",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            Know Me <span style={{ color: "var(--color-rose)", fontSize: "1.25rem" }}>{"\u2665"}</span>
          </h1>
          <p style={{
            fontSize: "0.8rem",
            color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
            marginTop: "0.25rem",
            fontStyle: "italic"
          }}>
            The little things that make us, us.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Our World {"\u2665"}</p>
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
            {(currentUserId === CURRENT_USER_ID ? "A" : "M")}
          </div>
        </div>
      </motion.header>

      <div style={{ padding: "0 2rem 3rem" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1rem" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              style={{
                border: "none",
                borderRadius: "0.75rem",
                padding: "0.5rem 1rem",
                fontSize: "0.85rem",
                fontFamily: "var(--font-sans)",
                fontWeight: 500,
                cursor: "pointer",
                ...(activeTab === tab.id
                  ? { background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))", color: "var(--btn-text)" }
                  : { background: "rgb(var(--surface-rgb) / 0.6)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))" }),
              }}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === "mentioned") setMentionsLoading(true);
                if (tab.id === "notice") setNoticesLoading(true);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "knowme" && (
              <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", padding: "2rem 0" }}>
                {[CURRENT_USER_ID, PARTNER_ID].map((userId) => {
                  const profile = profileOf(userId);
                  const theme = themeOf(userId);
                  return (
                    <motion.div
                      key={userId}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="glass-card"
                      style={{
                        background: theme.gradient,
                        border: `2px solid ${theme.border}`,
                        borderRadius: "2rem",
                        padding: "2.5rem",
                        minHeight: "500px",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                        {userId === CURRENT_USER_ID ? (
                          <div
                            style={{
                              width: "64px",
                              height: "64px",
                              borderRadius: "1rem",
                              background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "var(--btn-text)",
                              fontWeight: 700,
                              fontSize: "1.4rem",
                              flexShrink: 0,
                            }}
                          >
                            A
                          </div>
                        ) : (
                          <div
                            style={{
                              width: "64px",
                              height: "64px",
                              borderRadius: "1rem",
                              background: "linear-gradient(135deg, #9B91D2, #7B6FC4)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontWeight: 700,
                              fontSize: "1.4rem",
                              flexShrink: 0,
                            }}
                          >
                            M
                          </div>
                        )}
                        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.6rem", color: theme.nameColor, letterSpacing: "0.01em" }}>{profile.name}</h2>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", flex: 1 }}>
                        {profile.categories.map((cat) => {
                          const isEditing = editingItem.profileId === userId && editingItem.categoryKey === cat.key;
                          return (
                            <div
                              key={cat.key}
                              style={{
                                background: "rgb(var(--surface-rgb))",
                                borderRadius: "1rem",
                                padding: "1.25rem",
                                border: "1px solid rgb(var(--wine-rgb) / 0.1)",
                                display: "flex",
                                flexDirection: "column",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.6rem" }}>
                                <div style={{ position: "relative", display: "inline-block" }}>
                                  <button
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation()
                                      setEmojiPickerOpen(
                                        emojiPickerOpen === `${userId}_${cat.key}`
                                          ? null
                                          : `${userId}_${cat.key}`
                                      )
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      fontSize: "1.3rem",
                                      padding: "0",
                                    }}
                                  >
                                    {getEmoji(userId, cat.key)}
                                  </button>
                                  {emojiPickerOpen === `${userId}_${cat.key}` && (
                                    <SimpleEmojiPicker
                                      onSelect={emoji => setEmoji(userId, cat.key, emoji)}
                                      onClose={() => setEmojiPickerOpen(null)}
                                    />
                                  )}
                                </div>
                                <span style={{ fontFamily: "var(--font-sans)", fontWeight: 500, fontSize: "0.95rem", color: "rgb(var(--wine-rgb) / max(0.85, var(--min-alpha)))" }}>{cat.label}</span>
                              </div>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.55rem" }}>
                                {cat.items.map((item, itemIndex) => (
                                  <span
                                    key={`${cat.key}-${itemIndex}`}
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "0.3rem",
                                      background: "var(--color-blush-light)",
                                      border: "1px solid var(--color-blush)",
                                      borderRadius: "2rem",
                                      padding: "0.2rem 0.7rem",
                                      fontSize: "0.8rem",
                                      fontFamily: "var(--font-sans)",
                                      color: "rgb(var(--wine-rgb) / max(0.75, var(--min-alpha)))",
                                    }}
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                              <button
                                type="button"
                                style={{
                                  border: "1px dashed var(--color-blush-mid)",
                                  color: "var(--color-rose-soft)",
                                  background: "transparent",
                                  borderRadius: "0.75rem",
                                  padding: "0.35rem 0.85rem",
                                  fontSize: "0.8rem",
                                  fontFamily: "var(--font-sans)",
                                  cursor: "pointer",
                                  marginTop: "0.2rem",
                                }}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setEditingItem({ profileId: userId, categoryKey: cat.key, value: "" });
                                }}
                              >
                                + add
                              </button>
                              {isEditing && (
                                <div style={{ marginTop: "0.55rem", display: "flex", gap: "0.35rem" }}>
                                  <input
                                    autoFocus
                                    value={editingItem.value}
                                    onChange={(event) => setEditingItem({ ...editingItem, value: event.target.value })}
                                    style={{
                                      flex: 1,
                                      fontSize: "0.85rem",
                                      fontFamily: "var(--font-sans)",
                                      padding: "0.35rem 0.6rem",
                                      border: "1px solid rgb(var(--wine-rgb) / 0.25)",
                                      borderRadius: "0.75rem",
                                    }}
                                  />
                                  <button
                                    type="button"
                                    style={{
                                      border: "none",
                                      background: "rgb(var(--wine-rgb) / 0.1)",
                                      borderRadius: "0.75rem",
                                      padding: "0.35rem 0.75rem",
                                      fontSize: "0.8rem",
                                      fontFamily: "var(--font-sans)",
                                      cursor: "pointer",
                                    }}
                                    onClick={addItem}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    style={{
                                      border: "none",
                                      background: "rgb(var(--wine-rgb) / 0.1)",
                                      borderRadius: "0.75rem",
                                      padding: "0.35rem 0.75rem",
                                      fontSize: "0.8rem",
                                      fontFamily: "var(--font-sans)",
                                      cursor: "pointer",
                                    }}
                                    onClick={() => setEditingItem({ profileId: null, categoryKey: null, value: "" })}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ marginTop: "1rem", alignSelf: "flex-start", fontSize: "0.85rem" }}
                        onClick={() => { setAddingCustomCategory(userId); setCustomCategoryName(""); }}
                      >
                        Add custom category
                      </button>
                      {addingCustomCategory === userId && (
                        <div
                          onClick={e => e.stopPropagation()}
                          style={{
                            marginTop: "1rem",
                            padding: "1rem",
                            background: "rgb(var(--surface-rgb) / 0.8)",
                            borderRadius: "1rem",
                            border: "1px solid var(--color-blush)",
                          }}
                        >
                          <p style={{
                            fontSize: "0.8rem",
                            color: "var(--color-wine)",
                            fontWeight: 600,
                            marginBottom: "0.75rem"
                          }}>
                            Add Custom Category
                          </p>
                          <input
                            autoFocus
                            onClick={e => e.stopPropagation()}
                            value={customCategoryName}
                            onChange={e => setCustomCategoryName(e.target.value)}
                            onKeyDown={e => {
                              e.stopPropagation()
                              if (e.key === "Enter") handleAddCustomCategory(userId)
                              if (e.key === "Escape") setAddingCustomCategory(null)
                            }}
                            placeholder="Category name..."
                            style={{
                              width: "100%",
                              padding: "0.5rem 0.75rem",
                              borderRadius: "0.75rem",
                              border: "1px solid var(--color-blush)",
                              fontSize: "0.85rem",
                              outline: "none",
                              fontFamily: "var(--font-sans)",
                              marginBottom: "0.75rem",
                              background: "rgb(var(--surface-rgb))",
                            }}
                          />
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              onClick={e => { e.stopPropagation(); handleAddCustomCategory(userId) }}
                              className="btn-primary"
                              style={{ fontSize: "0.8rem", padding: "0.4rem 1rem" }}
                            >
                              Create
                            </button>
                            <button
                              onClick={e => { e.stopPropagation(); setAddingCustomCategory(null); setCustomCategoryName("") }}
                              className="btn-ghost"
                              style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem" }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </section>
            )}
            {activeTab === "mentioned" && (
              <section style={{ padding: "2rem 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>Manahil Mentioned</h3>
                  {mentionsLoading && <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Loading mentions...</p>}
                  {mentionError && <p style={{ fontSize: "0.85rem", color: "var(--color-rose-deep)" }}>{mentionError}</p>}
                  {manahilMentions.length === 0 && !mentionsLoading && (
                    <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>No mentions from Manahil yet.</p>
                  )}
                  {manahilMentions.map((m, index) => (
                    <motion.div
                      key={m.id || `mention-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: "rgb(var(--surface-rgb) / 0.55)",
                        borderLeft: `4px solid ${m.status === "noted" ? "var(--badge-success-text)" : "var(--color-champagne)"}`,
                        borderRadius: "0 1rem 1rem 0",
                        padding: "1rem",
                        marginBottom: "0.75rem",
                      }}
                      className="glass-card"
                    >
                      <p style={{ margin: "0 0 0.6rem", fontStyle: "italic", fontFamily: "var(--font-display)", fontSize: "1.05rem", color: "rgb(var(--wine-rgb) / max(0.9, var(--min-alpha)))" }}>
                        "{m.content || ""}"
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)", padding: "0.15rem 0.55rem", borderRadius: "1rem", background: "rgba(246, 181, 200, 0.2)", color: "var(--color-rose)" }}>
                          by Manahil
                        </span>
                        <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                          {m.source_date ? new Date(m.source_date).toLocaleDateString() : ""}
                        </span>
                        <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)", padding: "0.15rem 0.55rem", borderRadius: "1rem", background: m.status === "noted" ? "var(--badge-success-bg)" : "var(--badge-warning-bg)", color: m.status === "noted" ? "var(--badge-success-text)" : "var(--badge-warning-text)" }}>
                          {m.status}
                        </span>
                        {m.status === "pending" && (
                          <button
                            type="button"
                            style={{
                              border: "none",
                              background: "rgba(246, 181, 200, 0.15)",
                              color: "var(--color-rose)",
                              borderRadius: "0.75rem",
                              padding: "0.25rem 0.75rem",
                              fontSize: "0.78rem",
                              fontFamily: "var(--font-sans)",
                              cursor: "pointer",
                            }}
                            onClick={() => markNoted(m.id)}
                          >
                            Mark as noted
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  <button type="button" className="btn-primary" style={{ marginTop: "0.5rem", alignSelf: "flex-start" }} onClick={() => setAddMentionOpen(true)}>
                    Add Mention
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>I Mentioned</h3>
                  {myMentions.length === 0 && !mentionsLoading && (
                    <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>No mentions by you yet.</p>
                  )}
                  {myMentions.map((m, index) => (
                    <motion.div
                      key={m.id || `mention-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: "rgb(var(--surface-rgb) / 0.55)",
                        borderLeft: `4px solid ${m.status === "noted" ? "#2E7D32" : "#9B91D2"}`,
                        borderRadius: "0 1rem 1rem 0",
                        padding: "1rem",
                        marginBottom: "0.75rem",
                      }}
                      className="glass-card"
                    >
                      <p style={{ margin: "0 0 0.6rem", fontStyle: "italic", fontFamily: "var(--font-display)", fontSize: "1.05rem", color: "rgb(var(--wine-rgb) / max(0.9, var(--min-alpha)))" }}>
                        "{m.content || ""}"
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)", padding: "0.15rem 0.55rem", borderRadius: "1rem", background: "rgba(155, 145, 210, 0.15)", color: "#5B5186" }}>
                          by Abrar
                        </span>
                        <span style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                          {m.source_date ? new Date(m.source_date).toLocaleDateString() : ""}
                        </span>
                        <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)", padding: "0.15rem 0.55rem", borderRadius: "1rem", background: m.status === "noted" ? "var(--badge-success-bg)" : "var(--badge-warning-bg)", color: m.status === "noted" ? "var(--badge-success-text)" : "var(--badge-warning-text)" }}>
                          {m.status}
                        </span>
                        {m.status === "pending" && (
                          <button
                            type="button"
                            style={{
                              border: "none",
                              background: "rgba(246, 181, 200, 0.15)",
                              color: "var(--color-rose)",
                              borderRadius: "0.75rem",
                              padding: "0.25rem 0.75rem",
                              fontSize: "0.78rem",
                              fontFamily: "var(--font-sans)",
                              cursor: "pointer",
                            }}
                            onClick={() => markNoted(m.id)}
                          >
                            Mark as noted
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
            {activeTab === "notice" && (
              <section style={{ padding: "2rem 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
    {addObservationOpen && (
      <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgb(var(--wine-rgb) / 0.35)", backdropFilter: "blur(6px)" }} onClick={() => setAddObservationOpen(false)}>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{
            background: "rgb(var(--surface-rgb))",
            borderRadius: "1.5rem",
            padding: "1.5rem",
            width: "min(420px, 90vw)",
            boxShadow: "var(--shadow-glow)",
            border: "1px solid var(--color-blush)",
          }}
        >
          <h3 style={{ margin: "0 0 1rem", fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)" }}>Add Observation</h3>
          <label style={{ display: "block", fontSize: "0.8rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", marginBottom: "0.3rem" }}>
            About
          </label>
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button type="button" style={{ flex: 1, border: "1px solid var(--color-rose-soft)", background: "rgb(var(--rose-soft-rgb) / 0.15)", color: "var(--color-rose)", borderRadius: "0.75rem", padding: "0.5rem", fontSize: "0.85rem", fontFamily: "var(--font-sans)", cursor: "pointer" }} onClick={() => setObservationAbout(PARTNER_ID)}>
              About Manahil
            </button>
            <button type="button" style={{ flex: 1, border: "1px solid rgb(var(--wine-rgb) / 0.25)", background: "rgb(var(--surface-rgb))", color: "var(--color-rose)", borderRadius: "0.75rem", padding: "0.5rem", fontSize: "0.85rem", fontFamily: "var(--font-sans)", cursor: "pointer" }} onClick={() => setObservationAbout(userId)}>
              About Me
            </button>
          </div>
          <label style={{ display: "block", fontSize: "0.8rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", marginBottom: "0.3rem" }}>
            Content
          </label>
          <textarea style={{ width: "100%", height: "90px", borderRadius: "0.75rem", border: "1px solid rgb(var(--wine-rgb) / 0.25)", padding: "0.75rem", fontFamily: "var(--font-sans)", fontSize: "0.9rem", marginBottom: "0.75rem" }} value={observationContent} onChange={e => setObservationContent(e.target.value)} placeholder="What would you like to share?" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
            <button type="button" style={{ border: "1px solid rgb(var(--wine-rgb) / 0.2)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", background: "transparent", borderRadius: "0.75rem", padding: "0.5rem 1rem", fontSize: "0.85rem", fontFamily: "var(--font-sans)", cursor: "pointer" }} onClick={() => setAddObservationOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={saveObservation}>
              Save
            </button>
          </div>
        </motion.div>
      </div>
    )}


                <ObservationColumn title="My Observations" items={myObsAboutPartner} onGift={giftObservation} />
                <ObservationColumn title="What They Notice About Me" items={aboutMeObs} onGift={giftObservation} />
                {noticesLoading && <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Loading observations...</p>}
                {noticeError && <p style={{ fontSize: "0.85rem", color: "var(--color-rose-deep)" }}>{noticeError}</p>}
              </section>
            )}
            {activeTab === "thoughts" && (
              <section style={{ background: "linear-gradient(135deg, #2D1B2E, #3D2535)", borderRadius: "2rem", padding: "2rem", color: "white", position: "relative", overflow: "hidden", minHeight: "560px" }}>
                {stars.map((star, index) => (
                  <motion.div
                    key={index}
                    style={{
                      position: "absolute",
                      top: star.top,
                      left: star.left,
                      width: star.width,
                      height: star.height,
                      background: "rgb(var(--surface-rgb) / 0.7)",
                      borderRadius: "50%",
                      boxShadow: "0 0 8px rgba(255, 255, 255, 0.7), 0 0 4px rgba(255, 240, 244, 0.5)",
                    }}
                    animate={{ opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: star.duration, delay: star.delay, repeat: Infinity, ease: "easeInOut" }}
                  />
                ))}
                <div style={{ position: "relative", zIndex: 5 }}>
                  <h2 style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "white" }}>Thought Dump</h2>
                  <p style={{ margin: "0 0 1.25rem", fontSize: "0.85rem", color: "rgba(255, 255, 255, 0.65)", fontFamily: "var(--font-sans)" }}>
                    A soft space for whatever is on your heart.
                  </p>
                  <textarea
                    style={{
                      width: "100%",
                      height: "140px",
                      background: "rgba(255, 255, 255, 0.07)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      borderRadius: "1rem",
                      padding: "1rem",
                      color: "white",
                      fontFamily: "var(--font-display)",
                      fontStyle: "italic",
                      fontSize: "1.05rem",
                      resize: "none",
                      outline: "none",
                    }}
                    placeholder="What is on your heart, Abrar?"
                    value={thoughtText}
                    onChange={(event) => setThoughtText(event.target.value)}
                  />
                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        background: "rgb(var(--surface-rgb))",
                        color: "#542B3B",
                        borderRadius: "1rem",
                        padding: "0.6rem 1rem",
                        fontFamily: "var(--font-sans)",
                        fontWeight: 500,
                        fontSize: "0.85rem",
                        border: "none",
                        cursor: "pointer",
                        disabled: thoughtsLoading || !thoughtText.trim(),
                        opacity: (thoughtsLoading || !thoughtText.trim()) ? 0.6 : 1,
                      }}
                      onClick={() => {
                        setThoughtShare("private");
                        saveThought();
                      }}
                    >
                      Keep Private
                    </button>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        background: "rgba(255, 255, 255, 0.12)",
                        border: "1px solid rgba(255, 255, 255, 0.35)",
                        color: "white",
                        borderRadius: "1rem",
                        padding: "0.6rem 1rem",
                        fontFamily: "var(--font-sans)",
                        fontWeight: 500,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        disabled: thoughtsLoading || !thoughtText.trim(),
                        opacity: (thoughtsLoading || !thoughtText.trim()) ? 0.6 : 1,
                      }}
                      onClick={() => {
                        setThoughtShare("shared");
                        saveThought();
                      }}
                    >
                      Share with Manahil
                    </button>
                  </div>
                  {thoughtsLoading && (
                    <p style={{ marginTop: "0.6rem", fontSize: "0.8rem", color: "rgba(255, 255, 255, 0.6)", fontFamily: "var(--font-sans)" }}>
                      Saving\u2026
                    </p>
                  )}
                  {thoughtError && <p style={{ marginTop: "0.6rem", fontSize: "0.8rem", color: "#FFB3BA", fontFamily: "var(--font-sans)" }}>{thoughtError}</p>}
                  <h3 style={{ margin: "1.5rem 0 0.75rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "white" }}>
                    Previous thoughts
                  </h3>
                  {thoughts.length === 0 ? (
                    <p style={{ fontSize: "0.85rem", color: "rgba(255, 255, 255, 0.55)", fontFamily: "var(--font-sans)" }}>
                      No thoughts yet.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                      {thoughts.map((t, index) => (
                        <motion.div
                          key={t.id || `thought-${index}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          style={{ padding: "0.9rem 1rem", borderRadius: "0.75rem", background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.12)" }}
                        >
                          <p style={{ margin: "0 0 0.4rem", fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: "0.95rem", color: "rgba(255, 255, 255, 0.95)" }}>{t.content || ""}</p>
                          <p style={{ margin: 0, fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgba(255, 255, 255, 0.5)" }}>
                            {t.is_private ? "Private" : `Shared with ${PARTNER_NAME}`} \u00B7 {t.source_date ? new Date(t.source_date).toLocaleDateString() : ""}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Add Mention modal */}
        {addMentionOpen && (
          <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, background: "rgb(var(--wine-rgb) / 0.35)", backdropFilter: "blur(6px)" }} onClick={() => setAddMentionOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{
                background: "rgb(var(--surface-rgb))",
                borderRadius: "1.5rem",
                padding: "1.5rem",
                width: "min(420px, 90vw)",
                maxHeight: "85vh",
                overflowY: "auto",
                boxShadow: "var(--shadow-glow)",
                border: "1px solid var(--color-blush)",
              }}
            >
              <h3 style={{ margin: "0 0 1rem", fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--heading-color)" }}>Add Mention</h3>
              <label style={{ display: "block", fontSize: "0.8rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", marginBottom: "0.3rem" }}>
                Content
              </label>
              <textarea
                style={{
                  width: "100%",
                  height: "90px",
                  borderRadius: "0.75rem",
                  border: "1px solid rgb(var(--wine-rgb) / 0.25)",
                  padding: "0.75rem",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.9rem",
                }}
                value={mentionForm.content}
                onChange={(event) => setMentionForm({ ...mentionForm, content: event.target.value })}
              />
              <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.85rem" }}>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    border: `1px solid ${mentionForm.mentioned_by === userId ? "var(--color-rose-soft)" : "rgb(var(--wine-rgb) / 0.25)"}`,
                    background: mentionForm.mentioned_by === userId ? "rgb(var(--rose-soft-rgb) / 0.15)" : "rgb(var(--surface-rgb))",
                    color: mentionForm.mentioned_by === userId ? "var(--color-rose)" : "rgb(var(--wine-rgb) / 0.7)",
                    borderRadius: "0.75rem",
                    padding: "0.5rem",
                    fontSize: "0.85rem",
                    fontFamily: "var(--font-sans)",
                    cursor: "pointer",
                  }}
                  onClick={() => setMentionForm({ ...mentionForm, mentioned_by: userId })}
                >
                  Abrar
                </button>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    border: `1px solid ${mentionForm.mentioned_by === PARTNER_ID ? "#9B91D2" : "rgb(var(--wine-rgb) / 0.25)"}`,
                    background: mentionForm.mentioned_by === PARTNER_ID ? "var(--lav-soft)" : "rgb(var(--surface-rgb))",
                    color: mentionForm.mentioned_by === PARTNER_ID ? "var(--color-lavender)" : "rgb(var(--wine-rgb) / 0.7)",
                    borderRadius: "0.75rem",
                    padding: "0.5rem",
                    fontSize: "0.85rem",
                    fontFamily: "var(--font-sans)",
                    cursor: "pointer",
                  }}
                  onClick={() => setMentionForm({ ...mentionForm, mentioned_by: PARTNER_ID })}
                >
                  Manahil
                </button>
              </div>
              <div style={{ marginTop: "0.85rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", marginBottom: "0.3rem" }}>
                  Source date
                </label>
                <input
                  type="date"
                  style={{
                    width: "100%",
                    padding: "0.5rem",
                    borderRadius: "0.75rem",
                    border: "1px solid rgb(var(--wine-rgb) / 0.25)",
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.9rem",
                  }}
                  value={mentionForm.source_date}
                  onChange={(event) => setMentionForm({ ...mentionForm, source_date: event.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1.25rem" }}>
                <button
                  type="button"
                  style={{
                    border: "1px solid rgb(var(--wine-rgb) / 0.2)",
                    color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))",
                    background: "transparent",
                    borderRadius: "0.75rem",
                    padding: "0.5rem 1rem",
                    fontSize: "0.85rem",
                    fontFamily: "var(--font-sans)",
                    cursor: "pointer",
                  }}
                  onClick={() => setAddMentionOpen(false)}
                >
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={addMention}>
                  Save
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key="toast"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                position: "fixed",
                top: "1.5rem",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 100,
                padding: "0.8rem 1.25rem",
                borderRadius: "1rem",
                background: toast.kind === "error" ? "rgba(192, 69, 112, 0.9)" : "rgb(var(--wine-rgb) / 0.85)",
                color: "white",
                fontSize: "0.85rem",
                fontFamily: "var(--font-sans)",
                boxShadow: "var(--shadow-soft)",
              }}
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
