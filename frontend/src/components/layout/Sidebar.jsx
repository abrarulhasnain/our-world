import { useLocation, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Home, Heart, Image, Sparkles, Calendar,
  Gift, BookOpen, BookMarked, Bot, Settings, Star, LogOut, Trophy,
  HeartHandshake, Clock
} from "lucide-react"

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
  function handleLogout() {
    localStorage.removeItem("sb_access_token")
    navigate("/login")
  }

  return (
    <motion.nav
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed left-0 top-0 h-screen z-50
                 flex flex-col items-center justify-center gap-1 py-4 px-2
                 bg-white/80 backdrop-blur-md
                 border border-blush/50
                 rounded-r-[28px] shadow-nav"
      style={{ width: "64px" }}
    >
      {/* Logo mark */}
      <div className="w-8 h-8 rounded-xl bg-rose-gradient flex items-center justify-center mb-3">
        <Heart size={14} className="text-white fill-white" />
      </div>

      <div className="w-6 h-px bg-blush mb-1" />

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
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute right-0 top-1/2 -translate-y-1/2
                             w-0.5 h-5 bg-rose rounded-full -mr-2"
                />
              )}
            </motion.button>

            {/* Tooltip */}
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
                            px-3 py-1.5 bg-wine-deep text-white text-xs font-sans
                            rounded-xl whitespace-nowrap pointer-events-none
                            opacity-0 group-hover:opacity-100
                            translate-x-1 group-hover:translate-x-0
                            transition-all duration-200 shadow-soft z-50">
              {label}
              <div className="absolute right-full top-1/2 -translate-y-1/2
                              border-4 border-transparent border-r-wine-deep" />
            </div>
          </div>
        )
      })}


      {/* Sparkles at bottom */}
      <div className="w-6 h-px bg-blush mt-1" />
      <div className="w-8 h-8 rounded-xl flex items-center justify-center">
        <Sparkles size={14} className="text-champagne" />
      </div>
      {/* Logout */}
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          aria-label="Logout"
          className="nav-icon"
          style={{ color: "rgba(192, 69, 112, 0.5)" }}
        >
          <LogOut size={16} strokeWidth={1.8} />
        </motion.button>

        {/* Tooltip */}
        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2
                        px-3 py-1.5 bg-wine-deep text-white text-xs font-sans
                        rounded-xl whitespace-nowrap pointer-events-none
                        opacity-0 group-hover:opacity-100
                        translate-x-1 group-hover:translate-x-0
                        transition-all duration-200 shadow-soft z-50">
          Logout
          <div className="absolute right-full top-1/2 -translate-y-1/2
                          border-4 border-transparent border-r-wine-deep" />
        </div>
      </div>

    </motion.nav>
  )
}
