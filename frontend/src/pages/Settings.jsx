import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { User, Palette, Heart, Sparkles, Shield, Database, Info } from "lucide-react"
import {
  getPrefs,
  subscribe,
  updatePrefs,
  setActive,
  resetTheme,
  getSyncState,
  onLogout,
} from "../utils/userTheme"
import { DEFAULT_LIGHT, DEFAULT_DARK, derive } from "../utils/customThemeCore"
import MyColorsPanel from "../components/settings/MyColorsPanel"
import ChatImport from "../components/settings/ChatImport"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const token = () => localStorage.getItem("sb_access_token")
const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" })

const SECTIONS = [
  { id: "profile", label: "Profile", Icon: User },
  { id: "appearance", label: "Appearance", Icon: Palette },
  { id: "relationship", label: "Relationship", Icon: Heart },
  { id: "ai", label: "AI & Privacy", Icon: Sparkles },
  { id: "security", label: "Security", Icon: Shield },
  { id: "data", label: "Data", Icon: Database },
  { id: "about", label: "About", Icon: Info },
]

const ROSE_GRADIENT = "linear-gradient(135deg, var(--btn-from), var(--btn-to))"
const APP_VERSION = "1.0.0"
const MY_NAME = "Abrar"
const PARTNER_NAME = "Manahil"

const inputStyle = {
  width: "100%",
  padding: "0.6rem 0.85rem",
  borderRadius: "0.9rem",
  border: "1px solid rgb(var(--rose-rgb) / 0.3)",
  background: "rgb(var(--surface-rgb) / 0.6)",
  color: "var(--color-wine-deep)",
  fontFamily: "var(--font-sans)",
  fontSize: "0.9rem",
  outline: "none",
  boxSizing: "border-box",
}

const errorStyle = {
  color: "var(--color-rose-deep)",
  background: "var(--color-blush-light)",
  border: "1px solid var(--color-blush-mid)",
  borderRadius: "0.9rem",
  padding: "0.6rem 0.9rem",
  fontSize: "0.8rem",
  marginTop: "0.6rem",
  fontFamily: "var(--font-sans)",
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: "0.9rem" }}>
      <label
        style={{
          display: "block",
          fontSize: "0.78rem",
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
          marginBottom: "0.4rem",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <div
      role="switch"
      aria-checked={checked}
      style={{
        width: "44px",
        height: "24px",
        borderRadius: "12px",
        background: checked ? ROSE_GRADIENT : "var(--color-blush)",
        position: "relative",
        cursor: "pointer",
        transition: "background 0.25s ease",
        display: "inline-flex",
        alignItems: "center",
        padding: "2px",
        boxSizing: "border-box",
      }}
      onClick={() => onChange(!checked)}
    >
      <div
        style={{
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          background: "rgb(var(--surface-rgb))",
          transform: `translateX(${checked ? 22 : 2}px)`,
          transition: "transform 0.25s ease",
        }}
      />
    </div>
  )
}

function SectionCard({ eyebrow, title, description, children }) {
  return (
    <div className="glass-card" style={{ padding: "2rem" }}>
      {eyebrow && (
        <p className="section-eyebrow" style={{ marginBottom: "0.5rem" }}>
          {eyebrow}
        </p>
      )}
      {title && (
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.25rem",
            color: "var(--heading-color)",
            marginBottom: description ? "0.5rem" : 0,
          }}
        >
          {title}
        </h3>
      )}
      {description && (
        <p
          style={{
            fontSize: "0.9rem",
            color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
            marginBottom: "1rem",
            lineHeight: 1.6,
          }}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  )
}



function calcDaysTogether(start) {
  if (!start) return 0
  return Math.max(0, Math.floor((Date.now() - new Date(start).getTime()) / 86400000))
}

function ProfileSection({ showToast }) {
  const [profile, setProfile] = useState(null)
  const [email, setEmail] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [dob, setDob] = useState("")
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState("")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    fetch(`${API}/auth/me`, { headers: headers() })
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 401 ? "Please sign in again" : "Could not load your profile")
        return res.json()
      })
      .then((data) => {
        if (!mounted) return
        const payload = data && data.data ? data.data : data
        setEmail(payload.email || "")
        setProfile(payload || {})
      })
      .catch((err) => {
        if (mounted) setError(err.message || "Unable to load profile")
      })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    /* avatar derived during render */
  }, [])

  /* change detection inlined at the Save button */
  /* */
  /* */
  /* */

  async function handleAvatarPick(e) {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (!file.type || !file.type.startsWith("image/")) {
      setError("Please pick an image file.")
      return
    }
    setUploading(true)
    setError(null)
    const parts = file.name.split(".")
    const ext = parts.length > 1 ? parts.pop() : "jpg"
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
    try {
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/memories/avatars/${fileName}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token()}`,
          apikey: SUPABASE_KEY,
          "Content-Type": file.type,
          "x-upsert": "true",
        },
        body: file,
      })
      if (!res.ok) {
        const text = await res.text().catch(() => "")
        throw new Error(text || "Avatar upload failed")
      }
      setPendingAvatarUrl(`${SUPABASE_URL}/storage/v1/object/public/memories/avatars/${fileName}`)
    } catch (err) {
      setError(err.message || "Avatar upload failed")
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    setError(null)
    const body = {}
    if (displayName.trim()) body.display_name = displayName.trim()
    if (dob) body.date_of_birth = dob
    if (pendingAvatarUrl || profile?.avatar_url) { body.avatar_url = pendingAvatarUrl || profile?.avatar_url; }
    setSaving(true)
    try {
      const res = await fetch(`${API}/auth/profile`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.detail || data.message || "Could not save your profile")
      } else {
        showToast("Profile saved.")
      }
    } catch (err) {
      setError(err.message || "Could not save your profile")
    } finally {
      setSaving(false)
    }
  }

  const nameForAvatar = displayName.trim() || email || "You"
  const initial = nameForAvatar[0] ? nameForAvatar[0].toUpperCase() : "Y"

  return (
    <SectionCard eyebrow="Profile" title="Personal info" description="Your name, birthday and email appear across your shared spaces.">
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.25rem" }}>
        <div style={{ width: "3.5rem", height: "3.5rem", borderRadius: "1rem", position: "relative" }}>
          {(pendingAvatarUrl || (profile ? profile.avatar_url : "")) ? (
            <img
              src={pendingAvatarUrl || (profile ? profile.avatar_url : "")}
              alt="Avatar"
              style={{ width: "3.5rem", height: "3.5rem", borderRadius: "1rem", objectFit: "cover", display: "block" }}
            />
          ) : (
            <div
              style={{
                width: "3.5rem",
                height: "3.5rem",
                borderRadius: "1rem",
                background: ROSE_GRADIENT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "1.15rem",
                fontFamily: "var(--font-sans)",
              }}
            >
              {initial}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => document.getElementById("avatar-picker")?.click()}
            disabled={uploading}
            className="btn-ghost"
            style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }}
          >
            Change photo
          </button>
          <input id="avatar-picker" type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarPick} />
        </div>
      </div>
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "0" }}>
        <Field label="Display name">
          <input style={inputStyle} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>
        <Field label="Date of birth">
          <input style={inputStyle} type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
        </Field>
        <Field label="Email">
          <input style={{ ...inputStyle, opacity: 0.6 }} value={email} readOnly />
        </Field>
        <button
          type="submit"
          className="btn-primary"
          disabled={saving || (displayName.trim() === (profile ? profile.display_name : "") && dob === (profile ? profile.date_of_birth : "") && (pendingAvatarUrl || (profile ? profile.avatar_url : "")) === (profile ? profile.avatar_url : ""))}
          style={{ marginTop: "0.25rem", width: "fit-content", padding: "0.6rem 1.4rem" }}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
      {error && <p style={errorStyle}>{error}</p>}
    </SectionCard>
  )
}



const SYNC_LABELS = {
  saved: "Saved to your account",
  saving: "Saving...",
  offline: "Offline, saved on this device",
}

function AppearanceSection() {
  const [prefs, setPrefs] = useState(getPrefs)
  const [syncState, setSyncState] = useState(getSyncState)
  const [editingSlot, setEditingSlot] = useState(() => getPrefs().active)
  const [nameDrafts, setNameDrafts] = useState({})
  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < 700)

  useEffect(() => {
    const unsub = subscribe((nextPrefs) => {
      setPrefs(nextPrefs)
      setSyncState(getSyncState())
    })
    return unsub
  }, [])

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 699px)")
    const onChange = () => setIsNarrow(mq.matches)
    mq.addEventListener("change", onChange)
    onChange()
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const editingSlotData = prefs.slots[editingSlot] || prefs.slots.light

  return (
    <>
      <SectionCard
        eyebrow="Appearance"
        title="Your themes"
        description="Your themes are saved to your account. Manahil has her own."
      >
        <div style={{ marginBottom: "1rem" }}>
          <span
            style={{
              display: "inline-block",
              padding: "0.25rem 0.65rem",
              borderRadius: "999px",
              fontSize: "0.75rem",
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
              background: "var(--color-blush-light)",
              border: "1px solid var(--color-blush-mid)",
              color: "var(--color-wine-deep)",
            }}
          >
            {SYNC_LABELS[syncState] || SYNC_LABELS.saved}
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isNarrow ? "1fr" : "1fr 1fr",
            gap: "1rem",
            marginBottom: "1.4rem",
          }}
        >
          {["light", "dark"].map((slot) => {
            const slotData = prefs.slots[slot]
            const isActive = prefs.active === slot
            const isEditing = editingSlot === slot
            const slotVars = derive(slotData.colors).variables
            const draftName = nameDrafts[slot] !== undefined ? nameDrafts[slot] : slotData.name

            return (
              <div
                key={slot}
                style={{
                  padding: "1rem",
                  borderRadius: "1rem",
                  background: "var(--color-surface)",
                  border: isEditing
                    ? "2px solid var(--color-rose)"
                    : "1px solid var(--color-blush-mid)",
                  boxShadow: isEditing ? "0 0 0 3px rgb(var(--rose-rgb) / 0.2)" : "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontFamily: "var(--font-sans)",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))",
                    }}
                  >
                    {slot === "light" ? "My Light theme" : "My Dark theme"}
                  </span>
                  {isActive && (
                    <span
                      style={{
                        padding: "0.18rem 0.55rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        fontFamily: "var(--font-sans)",
                        fontWeight: 700,
                        background: ROSE_GRADIENT,
                        color: "var(--btn-text)",
                      }}
                    >
                      Active now
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  value={draftName}
                  maxLength={40}
                  aria-label={`${slot} theme name`}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, 40)
                    setNameDrafts((prev) => ({ ...prev, [slot]: val }))
                    if (val.trim()) {
                      updatePrefs((p) => {
                        p.slots[slot].name = val.trim()
                        return p
                      })
                    }
                  }}
                  onBlur={() => {
                    setNameDrafts((prev) => {
                      const copy = { ...prev }
                      delete copy[slot]
                      return copy
                    })
                  }}
                  style={{
                    width: "100%",
                    padding: "0.42rem 0.65rem",
                    borderRadius: "0.7rem",
                    border: "1px solid var(--color-blush-mid)",
                    background: "var(--color-blush-light)",
                    color: "var(--color-wine-deep)",
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />

                {/* Mini preview using this slot's own colors */}
                <div
                  style={{
                    ...slotVars,
                    padding: "0.75rem",
                    borderRadius: "0.8rem",
                    background: "var(--color-ivory)",
                    border: "1px solid var(--color-blush)",
                  }}
                >
                  <div
                    style={{
                      padding: "0.65rem 0.75rem",
                      borderRadius: "0.65rem",
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-blush-mid)",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "0.95rem",
                        color: "var(--heading-color)",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Sample heading
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontSize: "0.78rem",
                        color: "var(--color-wine-deep)",
                        marginBottom: "0.55rem",
                      }}
                    >
                      Preview text in this theme.
                    </div>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "0.28rem 0.65rem",
                        borderRadius: "0.6rem",
                        background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
                        color: "var(--btn-text)",
                        fontFamily: "var(--font-sans)",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                      }}
                    >
                      Button
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setActive(slot, {
                          x: e.clientX || rect.left + rect.width / 2,
                          y: e.clientY || rect.top + rect.height / 2,
                        })
                      }}
                      className="btn-primary"
                      style={{ padding: "0.42rem 0.85rem", fontSize: "0.78rem" }}
                    >
                      Use this theme
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingSlot(slot)}
                    className="btn-ghost"
                    style={{
                      padding: "0.42rem 0.85rem",
                      fontSize: "0.78rem",
                      border: isEditing ? "1.5px solid var(--color-rose)" : "1px solid var(--color-blush-mid)",
                    }}
                  >
                    {isEditing ? "Editing" : "Edit colors"}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <Field label="Text size">
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["small", "medium", "large"].map((size) => {
              const sel = prefs.textSize === size
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updatePrefs((p) => ({ ...p, textSize: size }))}
                  style={{
                    padding: "0.5rem 0.95rem",
                    borderRadius: "1rem",
                    border: sel ? "2px solid var(--color-rose)" : "1px solid rgb(var(--rose-rgb) / 0.2)",
                    background: sel ? "var(--color-blush-light)" : "transparent",
                    color: "var(--color-wine-deep)",
                    fontFamily: "var(--font-sans)",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </button>
              )
            })}
          </div>
        </Field>
        <Field label="Reduce motion">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Toggle
              checked={prefs.reduceMotion}
              onChange={(next) => updatePrefs((p) => ({ ...p, reduceMotion: next }))}
            />
            <span style={{ fontSize: "0.9rem", color: "var(--color-wine-deep)", fontFamily: "var(--font-sans)" }}>Reduce motion</span>
          </div>
        </Field>
      </SectionCard>

      <MyColorsPanel
        key={editingSlot}
        slotName={editingSlotData.name}
        colors={editingSlotData.colors}
        presets={prefs.presets}
        onColorsChange={(nextColors) =>
          updatePrefs((p) => {
            p.slots[editingSlot].colors = nextColors
            return p
          })
        }
        onPresetsChange={(nextPresets) =>
          updatePrefs((p) => {
            p.presets = nextPresets
            return p
          })
        }
        onApplyPresetToSlot={(targetSlot, presetColors) =>
          updatePrefs((p) => {
            p.slots[targetSlot].colors = { ...presetColors }
            return p
          })
        }
        onResetSlot={() => {
          if (!window.confirm(`Reset "${editingSlotData.name}" back to its default colors?`)) return
          const def = editingSlot === "dark" ? DEFAULT_DARK : DEFAULT_LIGHT
          updatePrefs((p) => {
            p.slots[editingSlot].colors = { ...def }
            return p
          })
        }}
        onResetBoth={() => {
          if (!window.confirm("Reset both your Light and Dark themes back to defaults?")) return
          resetTheme()
        }}
      />
    </>
  )
}



function SecuritySection({ showToast }) {
  const navigate = useNavigate()
  const [newPwd, setNewPwd] = useState("")
  const [confirmPwd, setConfirmPwd] = useState("")
  const [changing, setChanging] = useState(false)
  const [error, setError] = useState(null)

  async function handleChangePassword(e) {
    e.preventDefault()
    setError(null)
    if (newPwd.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (newPwd !== confirmPwd) {
      setError("Passwords do not match.")
      return
    }
    setChanging(true)
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: "PUT",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${token()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: newPwd }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || data.msg || "Could not change your password.")
      } else {
        setNewPwd("")
        setConfirmPwd("")
        showToast("Password changed.")
      }
    } catch (err) {
      setError(err.message || "Could not change your password.")
    } finally {
      setChanging(false)
    }
  }

  async function signOut(scope) {
    onLogout()
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout${scope === "global" ? "?scope=global" : ""}`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token()}` },
      })
      // Logout failures are ignored as instructed
    } catch {
      // Ignore failures
    }
    localStorage.removeItem("sb_access_token")
    localStorage.removeItem("sb_refresh_token")
    navigate("/login")
  }

  return (
    <>
      <SectionCard eyebrow="Security" title="Change password" description="Your new password must be at least 8 characters.">
        <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <Field label="New password">
            <input style={inputStyle} type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
          </Field>
          <Field label="Confirm password">
            <input style={inputStyle} type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
          </Field>
          <button
            type="submit"
            className="btn-primary"
            disabled={changing || newPwd.length < 8 || newPwd !== confirmPwd}
            style={{ width: "fit-content", padding: "0.6rem 1.4rem" }}
          >
            {changing ? "Changing..." : "Save password"}
          </button>
        </form>
        {error && <p style={errorStyle}>{error}</p>}
      </SectionCard>
      <SectionCard eyebrow="Account" title="Sign out" description="End your session on devices.">
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button type="button" className="btn-ghost" onClick={() => signOut("device")} style={{ padding: "0.5rem 1.1rem" }}>
            Sign out
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              if (window.confirm("Sign out of every device? You will need to sign in again on each device.")) {
                signOut("global")
              }
            }}
            style={{ padding: "0.5rem 1.1rem", border: "1px solid var(--color-blush-mid)" }}
          >
            Sign out everywhere
          </button>
        </div>
      </SectionCard>
    </>
  )
}



function RelationshipSection({ showToast }) {
  const [togetherSince, setTogetherSince] = useState("")
  /* days computed during render */
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    fetch(`${API}/calendar/time-together`, { headers: headers() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.detail || "Could not load your timeline")
        if (mounted) {
          setTogetherSince(data.together_since || "")
          /* days computed during render */
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || "Could not load your timeline")
      })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    /* */
  }, [])

  async function handleSave(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const res = await fetch(`${API}/calendar/time-together`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ together_since: togetherSince }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.detail || data.message || "Could not save")
      showToast("Timeline saved.")
    } catch (err) {
      setError(err.message || "Could not save.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <SectionCard eyebrow="Relationship" title="Time together">
        <p style={{ fontSize: "0.9rem", marginBottom: "0.35rem" }}>
          Together since <span style={{ fontWeight: 600, color: "var(--color-wine-deep)" }}>{togetherSince || "�"}</span>
        </p>
        <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-rose-deep)", margin: 0 }}>
          {calcDaysTogether(togetherSince)} days together
        </p>
        <form onSubmit={handleSave} style={{ marginTop: "1.1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          <Field label="Together since">
            <input style={inputStyle} type="date" value={togetherSince} onChange={(e) => setTogetherSince(e.target.value)} />
          </Field>
          <button type="submit" className="btn-primary" disabled={saving || !togetherSince} style={{ width: "fit-content", padding: "0.6rem 1.4rem" }}>
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
        {error && <p style={errorStyle}>{error}</p>}
      </SectionCard>
      <SectionCard eyebrow="Your partner" title="Partner" description="Read-only. Names cannot be edited from here.">
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <div style={{ flex: 1, padding: "1rem", background: "var(--color-blush-light)", borderRadius: "0.9rem", textAlign: "center" }}>
            <p style={{ margin: "0 0 0.25rem", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>You</p>
            <p style={{ margin: 0, fontWeight: 600, color: "var(--color-wine-deep)" }}>{MY_NAME}</p>
          </div>
          <div style={{ flex: 1, padding: "1rem", background: "var(--color-blush-light)", borderRadius: "0.9rem", textAlign: "center" }}>
            <p style={{ margin: "0 0 0.25rem", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)" }}>Partner</p>
            <p style={{ margin: 0, fontWeight: 600, color: "var(--color-wine-deep)" }}>{PARTNER_NAME}</p>
          </div>
        </div>
      </SectionCard>
    </>
  )
}



function AISection({ showToast }) {
  const navigate = useNavigate()
  const [permissions, setPermissions] = useState(null)
  const [toggling, setToggling] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    fetch(`${API}/ai/permissions`, { headers: headers() })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.detail || "Could not load AI permissions")
        if (mounted) setPermissions(data.data || data)
      })
      .catch((err) => {
        if (mounted) setError(err.message || "Could not load AI permissions")
      })
    return () => {
      mounted = false
    }
  }, [])

  const aiEnabled = Boolean(permissions?.ai_enabled)
  const featureKeys = permissions ? Object.keys(permissions).filter((k) => k.startsWith("feature_")) : []
  const featureCount = featureKeys.filter((k) => permissions[k] === true).length
  const featureTotal = featureKeys.length

  async function toggleAI() {
    const next = !aiEnabled
    setPermissions((prev) => (prev ? { ...prev, ai_enabled: next } : null))
    setToggling(true)
    try {
      const res = await fetch(`${API}/ai/permissions`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ ai_enabled: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (data.success === false) {
        setPermissions((prev) => (prev ? { ...prev, ai_enabled: aiEnabled } : null))
        setError(data.error || data.message || "Could not update AI settings.")
      } else {
        showToast("AI settings updated.")
      }
    } catch (err) {
      setPermissions((prev) => (prev ? { ...prev, ai_enabled: aiEnabled } : null))
      setError(err.message || "Could not update AI settings.")
    } finally {
      setToggling(false)
    }
  }

  return (
    <SectionCard eyebrow="AI & Privacy" title="AI controls">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--heading-color)", margin: 0 }}>
            AI is {aiEnabled ? "ON" : "OFF"}
          </p>
          <p style={{ fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.25rem" }}>
            {featureCount} of {featureTotal} features enabled
          </p>
        </div>
        <Toggle checked={aiEnabled} onChange={toggleAI} />
      </div>
      {error && <p style={errorStyle}>{error}</p>}
      <button type="button" className="btn-ghost" onClick={() => navigate("/ai")} disabled={toggling} style={{ padding: "0.5rem 1.1rem", marginTop: "0.5rem" }}>
        Manage feature permissions
      </button>
      <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.7rem" }}>
        AI only sees what you allow. You can turn it off anytime.
      </p>
    </SectionCard>
  )
}



function DataSection({ showToast }) {
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState("")
  const [error, setError] = useState(null)

  const EXPORT_ENDPOINTS = [
    { name: "memories", path: "/memories?limit=100" },
    { name: "collections", path: "/memories/collections/all" },
    { name: "milestones", path: "/memories/milestones/all" },
    { name: "quotes", path: "/memories/quotes/all" },
    { name: "tags", path: "/memories/tags/all" },
    { name: "futurePlans", path: "/future-plans" },
    { name: "savings", path: "/future-plans/savings/all" },
    { name: "mapPins", path: "/future-plans/map/pins" },
    { name: "fiveYear", path: "/future-plans/five-year" },
    { name: "promises", path: "/future-plans/promises" },
    { name: "letters", path: "/future-plans/letters" },
    { name: "events", path: "/calendar/events" },
    { name: "importantDates", path: "/calendar/important-dates" },
    { name: "countdowns", path: "/calendar/countdowns" },
    { name: "timeTogether", path: "/calendar/time-together" },
    { name: "gifts", path: "/treats/gifts" },
    { name: "wishlist", path: "/treats/wishlist" },
    { name: "mentioned", path: "/know-me/mentioned" },
    { name: "observationsMine", path: "/know-me/observations/mine" },
    { name: "observationsAboutMe", path: "/know-me/observations/about-me" },
    { name: "dictionary", path: "/dictionary" },
    { name: "places", path: "/dictionary/places" },
    { name: "songs", path: "/dictionary/songs" },
    { name: "appreciations", path: "/communication/appreciations" },
    { name: "checkins", path: "/communication/checkins" },
    { name: "seasons", path: "/seasons" },
    { name: "challenges", path: "/challenges" },
  ]

  async function handleExport() {
    setExporting(true)
    setError(null)
    setProgress("")
    let completed = 0
    const settled = await Promise.allSettled(
      EXPORT_ENDPOINTS.map((ep) =>
        fetch(`${API}${ep.path}`, { headers: headers() }).then((res) => {
          completed += 1
          setProgress(`Collecting ${completed} of ${EXPORT_ENDPOINTS.length}...`)
          return res
        })
      )
    )
    const data = {}
    const failed = []
    let successCount = 0
    for (let i = 0; i < settled.length; i += 1) {
      const r = settled[i]
      const name = EXPORT_ENDPOINTS[i].name
      if (r.status === "fulfilled") {
        const res = r.value
        if (res.ok) {
          try {
            const json = await res.json()
            data[name] = json.data !== undefined ? json.data : null
            successCount += 1
          } catch {
            data[name] = null
            failed.push(name)
          }
        } else {
          data[name] = null
          failed.push(name)
        }
      } else {
        data[name] = null
        failed.push(name)
      }
    }
    setExporting(false)
    const exportObj = {
      exported_at: new Date().toISOString(),
      app: "Our World",
      data,
      failed,
    }
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `our-world-export-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    if (failed.length > 0) {
      showToast(`Exported ${successCount} sections (${failed.length} section(s) could not be collected).`)
    } else {
      showToast(`Exported ${successCount} sections.`)
    }
  }

  function handleClearCache() {
    if (!window.confirm("Clear local cache? This removes cached Know Me emojis. Your themes and login session will not be affected.")) return
    localStorage.removeItem("knowme_emojis")
    showToast("Local cache cleared.")
  }

  return (
    <>
      <SectionCard eyebrow="Data" title="Export Our World" description="Download a copy of everything your account can see.">
        <button type="button" className="btn-primary" onClick={handleExport} disabled={exporting} style={{ width: "fit-content", padding: "0.6rem 1.4rem" }}>
          {exporting ? "Collecting your data..." : "Export Our World"}
        </button>
        {progress && <p style={{ fontSize: "0.8rem", color: "var(--color-rose-deep)", marginTop: "0.5rem" }}>{progress}</p>}
        <p style={{ fontSize: "0.8rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginTop: "0.7rem" }}>
          Only includes what your account can see. Locked or scheduled items stay locked. Media files are exported as links, not downloaded.
        </p>
      </SectionCard>
      <ChatImport showToast={showToast} />
      <SectionCard eyebrow="Cache" title="Clear local cache" description="Removes cached Know Me emojis. Your themes and login session are kept.">
        <button type="button" className="btn-ghost" onClick={handleClearCache} style={{ padding: "0.5rem 1.1rem" }}>
          Clear local cache
        </button>
      </SectionCard>
      {error && <p style={errorStyle}>{error}</p>}
    </>
  )
}



function AboutSection() {
  return (
    <SectionCard eyebrow="About" title="Our World" description="A shared space for memories, plans, and the little things in between.">
      <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))" }}>
        <strong>Version {APP_VERSION}</strong>
      </p>
      <p style={{ margin: "0.9rem 0 0", padding: "0.85rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", borderRadius: "0.9rem", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.7, var(--min-alpha)))", lineHeight: 1.6 }}>
        Your data lives in your own Supabase project. Nothing is sent anywhere else, apart from the AI features you switch on.
      </p>
    </SectionCard>
  )
}

export default function Settings() {
  const [activeSection, setActiveSection] = useState("profile")
  const [toast, setToast] = useState(null)
  const [isSmall, setIsSmall] = useState(window.innerWidth < 800)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 799px)")
    const handler = () => setIsSmall(mq.matches)
    mq.addEventListener("change", handler)
    handler()
    return () => mq.removeEventListener("change", handler)
  }, [])

  useEffect(() => {
    if (toast === null) return
    const timer = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const userName = localStorage.getItem("sb_user_name") || "You"
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
  const showToast = (msg) => setToast(msg)

  return (
    <div style={{ minHeight: "100vh" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1.5rem 2.5rem",
          borderBottom: "1px solid var(--color-blush-mid)",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "0.7rem",
              fontFamily: "var(--font-sans)",
              color: "rgb(var(--wine-rgb) / max(0.4, var(--min-alpha)))",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              marginBottom: "0.25rem",
            }}
          >
            {greeting}
          </p>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--heading-color)", margin: 0 }}>
            Settings
          </h2>
          <p style={{ fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", fontFamily: "var(--font-sans)", marginTop: "0.2rem" }}>
            Make it feel like home.
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)", margin: 0 }}>
            Our World
          </p>
          <div
            style={{
              width: "2.75rem",
              height: "2.75rem",
              borderRadius: "0.9rem",
              background: ROSE_GRADIENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "1rem",
              marginTop: "0.25rem",
              boxShadow: "var(--shadow-soft)",
            }}
          >
            {userName[0] ? userName[0].toUpperCase() : "Y"}
          </div>
        </div>
      </header>
      <div style={{ display: "flex", flexDirection: isSmall ? "column" : "row", gap: "1.5rem", padding: "0 2.5rem 3rem" }}>
        <nav
          style={{
            width: isSmall ? "100%" : "220px",
            flexShrink: 0,
            display: isSmall ? "flex" : "flex-column",
            overflowX: isSmall ? "auto" : "visible",
            gap: isSmall ? "0.35rem" : "0.4rem",
            padding: isSmall ? "0" : "0.35rem",
          }}
        >
          {SECTIONS.map((section) => {
            const Icon = section.Icon
            const active = activeSection === section.id
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                style={{
                  display: isSmall ? "inline-flex" : "flex",
                  alignItems: "center",
                  gap: isSmall ? "0.5rem" : "0.8rem",
                  padding: isSmall ? "0.5rem 0.9rem" : "0.7rem 1rem",
                  borderRadius: "0.9rem",
                  background: active ? ROSE_GRADIENT : "transparent",
                  color: active ? "#ffffff" : "rgb(var(--wine-rgb) / 0.65)",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  fontSize: isSmall ? "0.75rem" : "0.85rem",
                  fontWeight: 500,
                  justifyContent: isSmall ? "center" : "flex-start",
                  width: isSmall ? "auto" : "100%",
                  textAlign: isSmall ? "center" : "left",
                }}
              >
                <Icon
                  size={active ? 17 : 15}
                  style={{ color: active ? "#ffffff" : "rgb(var(--wine-rgb) / 0.55)", flexShrink: 0 }}
                  strokeWidth={active ? 2 : 1.4}
                />
                <span style={{ whiteSpace: isSmall ? "nowrap" : "normal" }}>{section.label}</span>
              </button>
            )
          })}
        </nav>
        <main style={{ flex: 1, minWidth: 0 }}>
          {activeSection === "profile" && <ProfileSection showToast={showToast} />}
          {activeSection === "appearance" && <AppearanceSection />}
          {activeSection === "relationship" && <RelationshipSection showToast={showToast} />}
          {activeSection === "ai" && <AISection showToast={showToast} />}
          {activeSection === "security" && <SecuritySection showToast={showToast} />}
          {activeSection === "data" && <DataSection showToast={showToast} />}
          {activeSection === "about" && <AboutSection />}
        </main>
      </div>
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgb(var(--wine-rgb) / 0.85)",
            color: "#ffffff",
            padding: "0.75rem 1.25rem",
            borderRadius: "1rem",
            fontSize: "0.85rem",
            fontFamily: "var(--font-sans)",
            zIndex: 1000,
            boxShadow: "var(--shadow-soft)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}

