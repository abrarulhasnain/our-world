import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Home, Heart, Image, Sparkles, Calendar,
  Gift, BookOpen, BookMarked, Bot, Settings, Star, LogOut, Trophy,
  HeartHandshake, Clock, Sun, Moon
} from "lucide-react"
import { getPrefs, subscribe, setActive, onLogout } from "../../utils/userTheme"

const NAV_ITEMS = [
  { icon: Home,           label: "Home",        path: "/" },
  { icon: Heart,          label: "Love",        path: "/love" },
  { icon: HeartHandshake, label: "Care",        path: "/relationship-care" },
  { icon: Image,          label: "Memories",    path: "/memories" },
  { icon: Star,      label: "Future",      path: "/future" },
  { icon: Trophy,    label: "Challenges",  path: "/challenges" },
  { icon: Calendar,  label: "Calendar",    path: "/calendar" },
  { icon: Gift,      label: "Treats",      path: "/treats" },
  { icon: BookOpen,  label: "Know Me",     path: "/know-me" },
  { icon: BookMarked,  label: "Dictionary", path: "/dictionary" },
  { icon: Clock,       label: "Time Capsule", path: "/time-capsule" },
  { icon: Bot,       label: "AI",          path: "/ai" },
  { icon: Settings,  label: "Settings",    path: "/settings" },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [active, setActiveState] = useState(() => getPrefs().active)

  useEffect(() => {
    const unsub = subscribe(() => setActiveState(getPrefs().active))
    return () => unsub()
  }, [])

  const N = NAV_ITEMS.length + 3

  function handleToggleTheme(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    setActive(active === "light" ? "dark" : "light", origin)
  }

  const switchingTo = active === "light" ? "Dark" : "Light"

  function handleLogout() {
    onLogout()
    localStorage.removeItem("sb_access_token")
    navigate("/login")
  }

  return (
    <motion.nav
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed left-0 top-0 z-50 flex flex-col items-center justify-center backdrop-blur-md rounded-r-[28px]"
      style={{
        width: "72px",
        height: "100dvh",
        padding: "10px 0",
        gap: "2px",
        background: "rgb(var(--surface-rgb) / 0.8)",
        borderRight: "1px solid var(--color-blush)",
        boxShadow: "0 8px 32px rgba(113, 57, 77, 0.10)",
        "--nav-icon": `clamp(30px, calc((100dvh - 110px) / ${N}), 44px)`,
      }}
    >
      {/* Logo mark */}
      <div className="nav-deco w-8 h-8 rounded-xl flex items-center justify-center mb-3" style={{ background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))" }}>
        <Heart style={{ width: "46%", height: "46%" }} className="text-white fill-white" />
      </div>

      <div className="nav-deco w-6 h-px mb-1" style={{ background: "var(--color-blush)" }} />

      {/* Nav items */}
      {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
        const isActive = location.pathname === path ||
          (path !== "/" && location.pathname.startsWith(path))

        return (
          <div key={path} className="relative group">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(path)}
              aria-label={label}
              className={`nav-icon ${isActive ? "active" : ""}`}
              style={{ width: "var(--nav-icon)", height: "var(--nav-icon)" }}
            >
              <Icon strokeWidth={isActive ? 2.5 : 1.8} style={{ width: "46%", height: "46%" }} />
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full -mr-2"
                  style={{ background: "var(--color-rose)" }}
                />
              )}
            </motion.button>

            {/* Tooltip */}
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 z-50" style={{ background: "var(--color-wine-deep)", color: "#ffffff", boxShadow: "0 4px 24px rgba(214, 101, 136, 0.08)" }}>
              {label}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent" style={{ borderRightColor: "var(--color-wine-deep)" }} />
            </div>
          </div>
        )
      })}


      {/* Sparkles at bottom */}
      <div className="nav-deco w-6 h-px bg-blush mt-1" />
      <div className="nav-deco w-8 h-8 rounded-xl flex items-center justify-center" style={{ color: "var(--color-champagne)" }}>
        <Sparkles style={{ width: "46%", height: "46%" }} />
      </div>
      {/* Theme toggle */}
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleToggleTheme}
          aria-label={`Switch to ${switchingTo} theme`}
          className="nav-icon"
          style={{ width: "var(--nav-icon)", height: "var(--nav-icon)" }}
        >
          <AnimatePresence mode="wait">
            {active === "dark" ? (
              <motion.span
                key="dark"
                initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ display: "inline-flex", width: "46%", height: "46%" }}
              >
                <Sun strokeWidth={1.8} />
              </motion.span>
            ) : (
              <motion.span
                key="light"
                initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ display: "inline-flex", width: "46%", height: "46%" }}
              >
                <Moon strokeWidth={1.8} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Tooltip */}
        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 z-50" style={{ background: "var(--color-wine-deep)", color: "#ffffff", boxShadow: "0 4px 24px rgba(214, 101, 136, 0.08)" }}>
          {`Switch to ${switchingTo} theme`}
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent" style={{ borderRightColor: "var(--color-wine-deep)" }} />
        </div>
      </div>
      {/* Logout */}
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          aria-label="Logout"
          className="nav-icon"
          style={{ color: "rgb(var(--wine-rgb) / 0.5)", width: "var(--nav-icon)", height: "var(--nav-icon)" }}
        >
          <LogOut strokeWidth={1.8} style={{ width: "46%", height: "46%" }} />
        </motion.button>

        {/* Tooltip */}
        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 z-50" style={{ background: "var(--color-wine-deep)", color: "#ffffff", boxShadow: "0 4px 24px rgba(214, 101, 136, 0.08)" }}>
          Logout
          <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent" style={{ borderRightColor: "var(--color-wine-deep)" }} />
        </div>
      </div>

    </motion.nav>
  )
}
