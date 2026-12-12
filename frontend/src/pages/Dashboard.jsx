import { motion } from "framer-motion"
import { Sparkles, Gift } from "lucide-react"
import Hero from "../components/dashboard/Hero"
import QuickStats from "../components/dashboard/QuickStats"
import MemoriesPreview from "../components/dashboard/MemoriesPreview"
import { getCurrentUserName } from "../utils/currentUser"

function calcDaysTogether(startDate) {
  if (!startDate) return 0
  const diff = Math.floor((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

function DashboardHeader({ userName = getCurrentUserName() }) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1.5rem 2.5rem",
        borderBottom: "1px solid rgba(255,212,224,0.4)",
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
          {greeting}
        </p>
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          color: "var(--color-wine-deep)",
        }}>
          Welcome back,{" "}
          <em style={{ fontStyle: "normal", color: "var(--color-rose)" }}>
            {userName}
          </em>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--color-wine-deep)" }}>
            Our World <span style={{ color: "var(--color-rose)" }}>♡</span>
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.4rem", marginTop: "0.25rem" }}>
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              style={{
                width: "8px", height: "8px", borderRadius: "50%",
                background: "var(--color-rose)",
                boxShadow: "0 0 0 3px rgb(var(--rose-soft-rgb) / 0.18)",
              }}
            />
            <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.45, var(--min-alpha)))" }}>
              Partner online
            </p>
          </div>
        </div>
        <div style={{
          width: "2.75rem", height: "2.75rem", borderRadius: "0.9rem",
          background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontWeight: 600, fontSize: "1rem",
          boxShadow: "var(--shadow-soft)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

function PlaceholderWidget({ icon: Icon, eyebrow, title, hint, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
      className="glass-card"
      style={{ padding: "1.5rem" }}
    >
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>{eyebrow}</p>
      <h3 style={{
        fontFamily: "var(--font-display)", fontSize: "1.15rem", color: "var(--color-wine-deep)",
        display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem",
      }}>
        <Icon size={16} style={{ color: "var(--color-rose)" }} strokeWidth={1.8} />
        {title}
      </h3>
      <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.85rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", lineHeight: 1.55, marginBottom: "1.25rem" }}>
        {hint}
      </p>
      {action}
    </motion.div>
  )
}

export default function Dashboard() {
  const daysTogther = calcDaysTogether("2024-08-12")
  const stats = { love: "∞", memories: 0, nextDay: "Soon", xp: 0 }

  return (
    <div style={{ minHeight: "100vh" }}>
      <DashboardHeader />

      <main
        className="grid grid-cols-1 lg:grid-cols-5 gap-6"
        style={{ padding: "2rem 2.5rem 3rem" }}
      >
        {/* Left column (60%) */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <Hero daysTogther={daysTogther} userName="Abrar" />
          <MemoriesPreview memories={[]} />
        </div>

        {/* Right column (40%) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <QuickStats stats={stats} />
          <PlaceholderWidget
            icon={Sparkles}
            eyebrow="A Little Magic"
            title="Love Notes"
            hint="Leave short notes for your favorite person — they'll be waiting whenever your world opens."
            action={<button className="btn-primary w-full justify-center">Write a Note</button>}
          />
          <PlaceholderWidget
            icon={Gift}
            eyebrow="Something Special"
            title="Plan a Treat"
            hint="A surprise night in, a gift idea, or a sweet date — tucked away for the perfect moment."
            action={<button className="btn-ghost w-full justify-center">Browse Ideas</button>}
          />
        </div>
      </main>
    </div>
  )
}