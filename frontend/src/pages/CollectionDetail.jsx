import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Camera, X, FolderHeart } from "lucide-react"
import { MemoryCard } from "./Memories"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
})

export default function CollectionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [collection, setCollection] = useState(null)
  const [allMemories, setAllMemories] = useState([])
  const [collectionMemoryIds, setCollectionMemoryIds] = useState(() => new Set())
  const [membershipBase, setMembershipBase] = useState(() => new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  // Runs once per :id — loads the collection + its member memories.
  useEffect(() => {
    let cancelled = false

    async function fetchAll() {
      try {
        setError(false)
        const [cRes, iRes, mRes] = await Promise.all([
          fetch(`${API}/memories/collections/all`, { headers: headers() }),
          fetch(`${API}/memories/collections/${id}/items`, { headers: headers() }),
          fetch(`${API}/memories`, { headers: headers() }),
        ])
        if (!cRes.ok || !iRes.ok || !mRes.ok) throw new Error("load failed")
        const cj = await cRes.json()
        const ij = await iRes.json()
        const mj = await mRes.json()
        const col = (cj.data ?? []).find((c) => c.id === id) ?? null
        const memberIds = new Set((ij.data ?? []).map((it) => it.resource_id))
        if (cancelled) return
        setCollection(col)
        setCollectionMemoryIds(memberIds)
        setAllMemories(mj.data ?? [])
      } catch (err) {
        if (!cancelled) {
          console.error(err)
          setError(true)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAll()
    return () => { cancelled = true }
  }, [id])

  // Only memories linked to this collection are displayed.
  const shownMemories = allMemories.filter((m) => collectionMemoryIds.has(m.id))

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  function toggleSelect(memId) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(memId)) next.delete(memId)
      else next.add(memId)
      return next
    })
  }

  async function removeFromCollection(memory) {
    if (!window.confirm("Remove from this collection?")) return
    try {
      const res = await fetch(
        `${API}/memories/collections/${id}/items/${encodeURIComponent(memory.id)}`,
        {
          method: "DELETE",
          headers: headers(),
        },
      )
      if (!res.ok && res.status !== 404) throw new Error("remove failed")
      // Remove from local state immediately
      setAllMemories((prev) => prev.filter((m) => m.id !== memory.id))
      setCollectionMemoryIds((prev) => {
        const next = new Set(prev)
        next.delete(memory.id)
        return next
      })
      setToast("Removed from collection")
    } catch (err) {
      console.error(err)
      window.alert("Couldn't remove the memory. Try again.")
    }
  }

  async function saveCollectionChanges() {
    if (saving) return
    const toAdd = Array.from(selectedIds).filter((mid) => !membershipBase.has(mid))
    const toRemove = Array.from(membershipBase).filter((mid) => !selectedIds.has(mid))

    setSaving(true)
    try {
      // Add newly selected memories
      for (const mid of toAdd) {
        const res = await fetch(`${API}/memories/collections/${id}/items`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({ resource_type: "memory", resource_id: mid }),
        })
        if (!res.ok && res.status !== 409) console.error("Failed to add memory:", mid)
      }

      // Remove deselected memories
      for (const mid of toRemove) {
        const res = await fetch(`${API}/memories/collections/${id}/items/${encodeURIComponent(mid)}`, {
          method: "DELETE",
          headers: headers(),
        })
        if (!res.ok && res.status !== 404) console.error("Failed to remove memory:", mid)
      }

      // Refetch items so the page reflects the server state
      const itemsRes = await fetch(`${API}/memories/collections/${id}/items`, { headers: headers() })
      let latest = new Set(membershipBase)
      toAdd.forEach((mid) => latest.add(mid))
      toRemove.forEach((mid) => latest.delete(mid))
      if (itemsRes.ok) {
        const ij = await itemsRes.json()
        latest = new Set((ij.data ?? []).map((it) => it.resource_id))
      }
      setCollectionMemoryIds(latest)
      setMembershipBase(latest)

      setPickerOpen(false)
      setSelectedIds(new Set())
      setToast("Updated! 💕")
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  function openPicker() {
    // Pre-select everything currently known to be in this collection.
    setSelectedIds(new Set(collectionMemoryIds))
    setMembershipBase(new Set(collectionMemoryIds))
    setPickerOpen(true)
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh" }}>
        <div style={{ padding: "2rem 2.5rem" }}>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="glass-card"
            style={{ padding: "3rem", textAlign: "center" }}
          >
            <Camera size={30} style={{ color: "var(--color-rose)", margin: "0 auto 0.75rem" }} />
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
              Opening this collection...
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (error || !collection) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: "3rem", textAlign: "center", maxWidth: "26rem" }}
        >
          <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>Collections</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--heading-color)", margin: "0 0 0.6rem" }}>
            {error ? "Something went wrong" : "Collection not found"}
          </h2>
          <button className="btn-primary" onClick={() => navigate("/memories")}>← Our Memories</button>
        </motion.div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      style={{ minHeight: "100vh", overflowX: "hidden", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1.5rem 2.5rem", borderBottom: "1px solid rgb(var(--rose-rgb) / 0.2)",
        }}
      >
        <button type="button" onClick={() => navigate("/memories")} className="btn-ghost">
          <ArrowLeft size={14} /> Our Memories
        </button>
        <div style={{
          width: "2.75rem", height: "2.75rem", borderRadius: "0.9rem",
          background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1rem", boxShadow: "var(--shadow-soft)",
        }}>
          <FolderHeart size={16} style={{ color: "white" }} />
        </div>
      </header>

      <main style={{ padding: "2rem 2.5rem 3rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Collection header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="glass-card"
          style={{ padding: "1.75rem" }}
        >
          <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>Curated</p>
          <h1 className="display-heading" style={{ fontSize: "2.1rem", margin: "0.4rem 0 0.4rem" }}>
            <FolderHeart size={16} style={{ color: "white" }} /> {collection.name}
          </h1>
          {collection.description && (
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))", lineHeight: 1.55 }}>
              {collection.description}
            </p>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.6rem" }}>
            <span style={{
              fontFamily: "var(--font-sans)", fontSize: "0.72rem",
              letterSpacing: "0.08em", textTransform: "uppercase", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))",
            }}>
              {shownMemories.length} {shownMemories.length === 1 ? "memory" : "memories"}
            </span>
            <button type="button" className="btn-primary" onClick={openPicker}>+ Add Memory</button>
          </div>
        </motion.div>

        {/* Masonry grid */}
        {shownMemories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{ padding: "3rem 1.5rem", textAlign: "center", border: "2px dashed var(--color-blush)" }}
          >
            <div style={{
              width: "3rem", height: "3rem", borderRadius: "1rem",
              background: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem",
            }}>
              <Camera size={20} style={{ color: "var(--color-rose)" }} />
            </div>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
              No memories in this collection yet
            </p>
          </motion.div>
        ) : (
          <div style={{ columnWidth: "260px", columns: "260px", columnGap: "1rem", width: "100%", maxWidth: "100%", boxSizing: "border-box", overflowX: "hidden" }}>
            {shownMemories.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.05, 0.4), duration: 0.4, ease: "easeOut" }}
                style={{ display: "inline-block", width: "100%", maxWidth: "100%", boxSizing: "border-box", position: "relative" }}
              >
                <MemoryCard memory={m} />
                <button
                  type="button"
                  onClick={() => removeFromCollection(m)}
                  aria-label="Remove from collection"
                  style={{
                    position: "absolute",
                    top: "0.6rem",
                    right: "0.6rem",
                    width: "1.75rem",
                    height: "1.75rem",
                    borderRadius: "50%",
                    border: "none",
                    background: "rgb(var(--surface-rgb))",
                    color: "var(--color-rose-deep)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "var(--shadow-card)",
                    transition: "all 0.2s ease",
                    zIndex: 5,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--color-rose-deep)"
                    e.currentTarget.style.color = "#ffffff"
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgb(var(--surface-rgb))"
                    e.currentTarget.style.color = "var(--color-rose-deep)"
                  }}
                >
                  <X size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Add Memory to Collection picker */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPickerOpen(false)}
            style={{
              position: "fixed", inset: 0, zIndex: 110,
              background: "rgba(0,0,0,0.45)", backdropFilter: "blur(6px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "1rem",
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card"
              style={{ width: "100%", maxWidth: "40rem", maxHeight: "80vh", overflowY: "auto", padding: "1.5rem", position: "relative" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1rem" }}>
                <div>
                  <p className="section-eyebrow" style={{ margin: 0 }}>Curated</p>
                  <h3 style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-display)", fontSize: "1.2rem", color: "var(--heading-color)" }}>
                    Add Memory to Collection
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label="Close"
                  style={{
                    width: "1.9rem", height: "1.9rem", borderRadius: "0.6rem",
                    border: "none", background: "var(--color-blush-light)", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>

              {allMemories.length === 0 ? (
                <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
                  No memories available yet — create some on the Memories page first.
                </p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "0.7rem" }}>
                  {allMemories.map((m) => {
                    const isSelected = selectedIds.has(m.id)
                    const urls = Array.isArray(m.media_urls) ? m.media_urls : []
                    const types = Array.isArray(m.media_types) ? m.media_types : []
                    const thumb = urls.find((u, i) => (types[i] || "").startsWith("image")) || null
                    return (
                      <motion.button
                        key={m.id}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => toggleSelect(m.id)}
                        style={{
                          position: "relative", borderRadius: "0.85rem", overflow: "hidden",
                          border: isSelected ? "2px solid var(--color-rose)" : "1px solid rgb(var(--rose-rgb) / 0.25)",
                          background: "var(--color-ivory)", cursor: "pointer", padding: 0, textAlign: "left",
                          boxShadow: isSelected ? "var(--shadow-card)" : "none",
                        }}
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt=""
                            style={{ width: "100%", height: "64px", objectFit: "cover", display: "block" }}
                            onError={(e) => { e.currentTarget.style.display = "none" }}
                          />
                        ) : (
                          <div style={{
                            height: "64px", display: "flex", alignItems: "center", justifyContent: "center",
                            background: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))", fontSize: "1.1rem",
                          }}>
                            🖼
                          </div>
                        )}
                        <div style={{ padding: "0.4rem 0.55rem 0.5rem" }}>
                          <p style={{
                            margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.68rem", fontWeight: 600,
                            color: "var(--color-wine-deep)",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                          }}>
                            {m.title}
                          </p>
                        </div>
                        <span style={{
                          position: "absolute", top: "0.3rem", right: "0.3rem",
                          width: "1.15rem", height: "1.15rem", borderRadius: "50%",
                          background: isSelected ? "var(--color-rose)" : "rgb(var(--surface-rgb) / 0.92)",
                          border: isSelected ? "none" : "1px solid rgb(var(--wine-rgb) / 0.35)",
                          color: "#fff",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "0.6rem", fontWeight: 700,
                        }}>
                          {isSelected ? "✓" : ""}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              )}

              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-blush)",
              }}>
                <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.72rem", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
                  {selectedIds.size} selected
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button type="button" className="btn-ghost" onClick={() => setPickerOpen(false)}>Cancel</button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={saving}
                    onClick={saveCollectionChanges}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", bottom: "1.5rem", left: 0, right: 0, zIndex: 120, display: "flex", justifyContent: "center", pointerEvents: "none" }}
          >
            <div style={{
              background: "var(--tooltip-bg)", color: "#fff",
              padding: "0.6rem 1.15rem", borderRadius: "999px",
              fontFamily: "var(--font-sans)", fontSize: "0.78rem",
              boxShadow: "var(--shadow-nav)", pointerEvents: "auto",
            }}>
              ✅ {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
