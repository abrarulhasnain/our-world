import { motion } from "framer-motion"
import Hero from "../components/dashboard/Hero"
import QuickStats from "../components/dashboard/QuickStats"
import MemoriesPreview from "../components/dashboard/MemoriesPreview"

function calcDaysTogether(startDate) {
  if (!startDate) return 0
  const diff = Math.floor((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

function DashboardHeader({ userName = "Abrar" }) {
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
        padding: "1.5rem 2rem"
      }}
    >
      <div>
        <p style={{
          fontSize: "0.7rem",
          fontFamily: "var(--font-sans)",
          color: "rgba(113,57,77,0.4)",
          textTransform: "uppercase",
          letterSpacing: "0.15em",
          marginBottom: "0.25rem"
        }}>
          {greeting}
        </p>
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.25rem",
          color: "var(--color-wine-deep)"
        }}>
          Welcome back,{" "}
          <em style={{ fontStyle: "normal", color: "var(--color-rose)" }}>
            {userName}
          </em>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: "0.75rem", color: "rgba(113,57,77,0.5)" }}>Our World</p>
          <p style={{ fontSize: "0.7rem", color: "rgba(113,57,77,0.3)" }}>Private & just for us</p>
        </div>
        <div style={{
          width: "2.5rem",
          height: "2.5rem",
          borderRadius: "0.75rem",
          background: "linear-gradient(135deg, #E889A7, #D66588)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontWeight: 600,
          fontSize: "0.875rem",
          boxShadow: "var(--shadow-soft)"
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

export default function Dashboard() {
  const daysTogther = calcDaysTogether("2024-08-12")

  return (
    <div style={{ minHeight: "100vh" }}>
      <DashboardHeader userName="Abrar" />
      <Hero daysTogther={daysTogther} userName="Abrar" />
      <div style={{
        margin: "0 2rem",
        height: "1px",
        background: "linear-gradient(to right, transparent, #FFD4E0, transparent)",
        marginBottom: "2rem"
      }} />
      <QuickStats stats={{ love: "∞", memories: 0, nextDay: "Soon", xp: 0 }} />
      <MemoriesPreview memories={[]} />
    </div>
  )
}