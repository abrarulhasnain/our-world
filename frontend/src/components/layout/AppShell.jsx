import { useEffect } from "react"
import { Routes, Route } from "react-router-dom"
import { startTokenRefreshInterval, refreshToken } from "../../utils/tokenRefresh"
import { initUserTheme } from "../../utils/userTheme"
import Sidebar from "./Sidebar"
import Dashboard from "../../pages/Dashboard"
import Love from "../../pages/Love"
import Memories from "../../pages/Memories"
import CollectionDetail from "../../pages/CollectionDetail"
import FuturePlans from "../../pages/FuturePlans"
import Calendar from "../../pages/Calendar"
import Treats from "../../pages/Treats"
import KnowMe from "../../pages/KnowMe"
import Challenges from "../../pages/Challenges"
import RelationshipCare from "../../pages/RelationshipCare"
import Dictionary from "../../pages/Dictionary"
import AI from "../../pages/AI"
import TimeCapsule from "../../pages/TimeCapsule"
import Settings from "../../pages/Settings"

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "/api/v1"))

export default function AppShell() {
  useEffect(() => {
    // Refresh immediately on mount
    refreshToken()
    // Then every 45 minutes
    const interval = startTokenRefreshInterval()

    // Initialise the per-user theme engine once we know who is signed in
    let mounted = true
    async function loadUser() {
      const token = localStorage.getItem("sb_access_token")
      if (!token) return
      try {
        const res = await fetch(`${API}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
        if (!res.ok || !mounted) return
        const json = await res.json()
        const data = json && json.data ? json.data : json
        if (mounted && data && data.id) {
          initUserTheme(data.id)
        }
      } catch {
        // not signed in yet; theme initialisation happens on next mount
      }
    }
    loadUser()

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full
                        bg-blush-light/40 blur-[120px] translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full
                        bg-lavender/10 blur-[100px] translate-y-1/4" />
        <div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] rounded-full
                        bg-coral/8 blur-[80px]" />
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main
        className="flex-1 min-h-screen relative z-10"
        style={{ marginLeft: "72px" }}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/love" element={<Love />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/memories/collections/:id" element={<CollectionDetail />} />
          <Route path="/future" element={<FuturePlans />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/treats" element={<Treats />} />
          <Route path="/know-me" element={<KnowMe />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/relationship-care" element={<RelationshipCare />} />
          <Route path="/dictionary" element={<Dictionary />} />
          <Route path="/ai" element={<AI />} />
          <Route path="/time-capsule" element={<TimeCapsule />} />
          <Route path="/settings" element={<Settings />} />
          {/* More routes will be added per module */}
        </Routes>
      </main>
    </div>
  )
}
