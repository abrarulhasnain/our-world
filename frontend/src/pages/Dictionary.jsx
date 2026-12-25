import { useState, useEffect } from "react"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

const TABS = [
  { id: "words", label: "Our Words" },
  { id: "places", label: "Our Places" },
  { id: "songs", label: "Our Songs" },
]

const WORD_CATS = ["all", "joke", "phrase", "word", "reference", "custom"]
const SONG_CATS = ["all", "our_song", "reminds_me", "road_trip", "bad_days", "happy", "late_night", "custom"]

export default function Dictionary() {
  const [activeTab, setActiveTab] = useState("words")
  const [words, setWords] = useState([])
  const [places, setPlaces] = useState([])
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [wordCat, setWordCat] = useState("all")
  const [songCat, setSongCat] = useState("all")
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  useEffect(() => {
    async function load() {
      try {
        const [w, p, s] = await Promise.all([
          fetch(`${API}/dictionary`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/dictionary/places`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/dictionary/songs`, { headers: headers() }).then(r => r.json()),
        ])
        setWords(w.data || [])
        setPlaces(p.data || [])
        setSongs(s.data || [])
      } catch(e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  async function handleDeleteWord(id) {
    await fetch(`${API}/dictionary/${id}`, { method: "DELETE", headers: headers() })
    setWords(prev => prev.filter(w => w.id !== id))
  }

  async function handleDeletePlace(id) {
    await fetch(`${API}/dictionary/places/${id}`, { method: "DELETE", headers: headers() })
    setPlaces(prev => prev.filter(p => p.id !== id))
  }

  async function handleDeleteSong(id) {
    await fetch(`${API}/dictionary/songs/${id}`, { method: "DELETE", headers: headers() })
    setSongs(prev => prev.filter(s => s.id !== id))
  }

  async function handleSubmit() {
    if (submitting) return
    setSubmitting(true)
    try {
      if (modal === "word") {
        const res = await fetch(`${API}/dictionary`, { method: "POST", headers: headers(), body: JSON.stringify({ term: form.term || "", meaning: form.meaning || "", origin_story: form.origin_story || undefined, origin_date: form.origin_date || undefined, category: form.category || "phrase" }) })
        const data = await res.json()
        if (data.data) setWords(prev => [data.data, ...prev])
      } else if (modal === "place") {
        const res = await fetch(`${API}/dictionary/places`, { method: "POST", headers: headers(), body: JSON.stringify({ our_name: form.our_name || "", meaning: form.meaning || "", real_name: form.real_name || undefined, location: form.location || undefined }) })
        const data = await res.json()
        if (data.data) setPlaces(prev => [data.data, ...prev])
      } else if (modal === "song") {
        const res = await fetch(`${API}/dictionary/songs`, { method: "POST", headers: headers(), body: JSON.stringify({ title: form.title || "", artist: form.artist || undefined, category: form.category || "custom", note: form.note || undefined, spotify_url: form.spotify_url || undefined, youtube_url: form.youtube_url || undefined }) })
        const data = await res.json()
        if (data.data) setSongs(prev => [data.data, ...prev])
      }
      setModal(null)
      setForm({})
    } catch(e) { console.error(e) }
    finally { setSubmitting(false) }
  }

  const filteredWords = words.filter(w => {
    const matchSearch = !search || (w.term || "").toLowerCase().includes(search.toLowerCase()) || (w.meaning || "").toLowerCase().includes(search.toLowerCase())
    const matchCat = wordCat === "all" || w.category === wordCat
    return matchSearch && matchCat
  })

  const filteredSongs = songs.filter(s => songCat === "all" || s.category === songCat)

  const inp = (key, placeholder, type = "text") => (
    <input
      key={key}
      type={type}
      value={form[key] || ""}
      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
      placeholder={placeholder}
      style={{ width: "100%", padding: "0.875rem 1rem", borderRadius: "0.875rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", marginBottom: "0.75rem", boxSizing: "border-box", background: "rgb(var(--surface-rgb))" }}
    />
  )

  const ta = (key, placeholder, rows = 3) => (
    <textarea
      key={key}
      value={form[key] || ""}
      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
      placeholder={placeholder}
      rows={rows}
      style={{ width: "100%", padding: "0.875rem 1rem", borderRadius: "0.875rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", marginBottom: "0.75rem", resize: "none", boxSizing: "border-box", background: "rgb(var(--surface-rgb))" }}
    />
  )

  const pillBar = (options, active, setActive, replaceFn) => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
      {options.map(o => (
        <button key={o} onClick={() => setActive(o)} style={{ padding: "0.3rem 0.9rem", borderRadius: "2rem", border: active === o ? "none" : "1px solid var(--color-blush)", background: active === o ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent", color: active === o ? "white" : "rgb(var(--wine-rgb) / 0.6)", fontSize: "0.75rem", cursor: "pointer", fontFamily: "var(--font-sans)", textTransform: "capitalize" }}>
          {replaceFn ? replaceFn(o) : o}
        </button>
      ))}
    </div>
  )

  const emptyState = (label, modalKey) => (
    <div style={{ textAlign: "center", padding: "3rem", border: "2px dashed var(--color-blush)", borderRadius: "1.5rem" }}>
      <p style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontFamily: "var(--font-display)", marginBottom: "1rem" }}>{label}</p>
      <button onClick={() => { setForm({}); setModal(modalKey) }} className="btn-primary">+ Add First</button>
    </div>
  )

  const delBtn = (onClick) => (
    <button onClick={onClick} style={{ background: "none", border: "none", cursor: "pointer", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", fontSize: "0.75rem", marginTop: "0.75rem", fontFamily: "var(--font-sans)" }}>
      Remove
    </button>
  )

  return (
    <div style={{ minHeight: "100vh" }}>

      {/* Header */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid rgb(var(--rose-rgb) / 0.2)" }}>
        <div>
          <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.15em" }}>{greeting}</p>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--heading-color)" }}>Our Dictionary {"\u2665"}</h1>
          <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", fontStyle: "italic" }}>Words only we understand.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>Our World {"\u2665"}</p>
            <p style={{ fontSize: "0.7rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))" }}>Private & just for us</p>
          </div>
          <div style={{ width: "2.5rem", height: "2.5rem", borderRadius: "0.75rem", background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--btn-text)", fontWeight: 600, fontSize: "0.875rem" }}>A</div>
        </div>
      </header>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: "0.5rem", padding: "1.25rem 2rem", borderBottom: "1px solid rgb(var(--rose-rgb) / 0.14)" }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ padding: "0.5rem 1.25rem", borderRadius: "2rem", border: activeTab === tab.id ? "none" : "1px solid var(--color-blush)", background: activeTab === tab.id ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent", color: activeTab === tab.id ? "white" : "rgb(var(--wine-rgb) / 0.6)", fontFamily: "var(--font-sans)", fontSize: "0.8rem", cursor: "pointer", fontWeight: activeTab === tab.id ? 500 : 400 }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "2rem" }}>

        {/* WORDS TAB */}
        {activeTab === "words" && (
          <div>
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", alignItems: "center" }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search our words..." style={{ flex: 1, padding: "0.875rem 1rem", borderRadius: "1rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", background: "rgb(var(--surface-rgb))" }} />
              <button onClick={() => { setForm({ category: "phrase" }); setModal("word") }} className="btn-primary">+ Add Word</button>
            </div>
            {pillBar(WORD_CATS, wordCat, setWordCat, null)}
            {loading ? <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textAlign: "center", padding: "2rem" }}>Loading...</p>
              : filteredWords.length === 0 ? emptyState("No words yet. What's your first secret word?", "word")
              : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  {filteredWords.map(entry => (
                    <div key={entry.id} className="glass-card" style={{ padding: "1.5rem" }}>
                      <span style={{ fontSize: "0.65rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: "var(--color-blush-light)", color: "var(--color-rose)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{entry.category}</span>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", margin: "0.5rem 0 0.25rem" }}>{entry.term}</p>
                      <p style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontStyle: "italic", marginBottom: "0.5rem" }}>"{entry.meaning}"</p>
                      {entry.origin_story && <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>{entry.origin_story}</p>}
                      {delBtn(() => handleDeleteWord(entry.id))}
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* PLACES TAB */}
        {activeTab === "places" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>Places With Our Names</h3>
              <button onClick={() => { setForm({}); setModal("place") }} className="btn-primary">+ Add Place</button>
            </div>
            {loading ? <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textAlign: "center" }}>Loading...</p>
              : places.length === 0 ? emptyState("No places yet. What's your first special place?", "place")
              : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  {places.map(place => (
                    <div key={place.id} className="glass-card" style={{ padding: "1.5rem" }}>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "0.25rem" }}>{place.our_name}</p>
                      {place.real_name && <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginBottom: "0.5rem" }}>(actually: {place.real_name})</p>}
                      <p style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", fontStyle: "italic" }}>"{place.meaning}"</p>
                      {place.location && <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", marginTop: "0.25rem" }}>{place.location}</p>}
                      {delBtn(() => handleDeletePlace(place.id))}
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* SONGS TAB */}
        {activeTab === "songs" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)" }}>Songs That Are Ours ({songs.length})</h3>
              <button onClick={() => { setForm({ category: "custom" }); setModal("song") }} className="btn-primary">+ Add Song</button>
            </div>
            {pillBar(SONG_CATS, songCat, setSongCat, s => s.replace(/_/g, " "))}
            {loading ? <p style={{ color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))", textAlign: "center" }}>Loading...</p>
              : filteredSongs.length === 0 ? emptyState("No songs yet. Add your first song!", "song")
              : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {filteredSongs.map((song, i) => (
                    <div key={song.id} className="glass-card" style={{ padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                      <span style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", width: "1.5rem", textAlign: "center" }}>{i + 1}</span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--heading-color)" }}>{song.title}</p>
                        {song.artist && <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>{song.artist}</p>}
                        {song.note && <p style={{ fontSize: "0.75rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontStyle: "italic" }}>"{song.note}"</p>}
                      </div>
                      <span style={{ fontSize: "0.65rem", padding: "0.2rem 0.6rem", borderRadius: "1rem", background: "var(--color-blush-light)", color: "var(--color-rose)", whiteSpace: "nowrap" }}>{song.category.replace(/_/g, " ")}</span>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {song.spotify_url && <a href={song.spotify_url} target="_blank" rel="noreferrer" style={{ fontSize: "0.75rem", color: "#1DB954", textDecoration: "none" }}>Spotify</a>}
                        {song.youtube_url && <a href={song.youtube_url} target="_blank" rel="noreferrer" style={{ fontSize: "0.75rem", color: "#FF0000", textDecoration: "none" }}>YouTube</a>}
                      </div>
                      <button onClick={() => handleDeleteSong(song.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgb(var(--wine-rgb) / max(0.3, var(--min-alpha)))", fontSize: "1rem" }}>&times;</button>
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}
      </div>

      {/* MODALS */}
      {modal && (
        <div onClick={() => setModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
          <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: "500px", background: "rgb(var(--surface-rgb))", borderRadius: "1.5rem", padding: "2rem", maxHeight: "90vh", overflowY: "auto" }}>

            {/* Word modal */}
            {modal === "word" && (
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>Add to Our Dictionary</h3>
                {inp("term", "The word or phrase *")}
                {ta("meaning", "What it means to us *")}
                {ta("origin_story", "How did this start? (optional)", 2)}
                {inp("origin_date", "Since when? (optional)", "date")}
                <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem" }}>Category</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  {["joke","phrase","word","reference","custom"].map(c => (
                    <button key={c} onClick={() => setForm(p => ({ ...p, category: c }))} style={{ padding: "0.3rem 0.75rem", borderRadius: "2rem", border: form.category === c ? "none" : "1px solid var(--color-blush)", background: form.category === c ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent", color: form.category === c ? "white" : "rgb(var(--wine-rgb) / 0.6)", fontSize: "0.75rem", cursor: "pointer", textTransform: "capitalize" }}>{c}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Place modal */}
            {modal === "place" && (
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>Add Our Place</h3>
                {inp("our_name", "What do we call it? *")}
                {inp("real_name", "Its actual name (optional)")}
                {ta("meaning", "Why is it special? *")}
                {inp("location", "City/Area (optional)")}
              </div>
            )}

            {/* Song modal */}
            {modal === "song" && (
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", marginBottom: "1.5rem" }}>Add to Our Playlist</h3>
                {inp("title", "Song title *")}
                {inp("artist", "Artist (optional)")}
                {ta("note", "Why is this our song? (optional)", 2)}
                {inp("spotify_url", "Spotify URL (optional)")}
                {inp("youtube_url", "YouTube URL (optional)")}
                <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-wine)", marginBottom: "0.5rem" }}>Category</p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  {["our_song","reminds_me","road_trip","bad_days","happy","late_night","custom"].map(c => (
                    <button key={c} onClick={() => setForm(p => ({ ...p, category: c }))} style={{ padding: "0.3rem 0.75rem", borderRadius: "2rem", border: form.category === c ? "none" : "1px solid var(--color-blush)", background: form.category === c ? "linear-gradient(135deg, var(--btn-from), var(--btn-to))" : "transparent", color: form.category === c ? "white" : "rgb(var(--wine-rgb) / 0.6)", fontSize: "0.75rem", cursor: "pointer" }}>{c.replace(/_/g, " ")}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Buttons */}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
              <button onClick={() => setModal(null)} className="btn-ghost">Cancel</button>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary">{submitting ? "Saving..." : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}