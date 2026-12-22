import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Hero from "../components/dashboard/Hero"
import QuickStats from "../components/dashboard/QuickStats"
import DailyQuestion from "../components/dashboard/DailyQuestion"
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
        borderBottom: "1px solid rgb(var(--rose-rgb) / 0.22)",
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
          color: "var(--heading-color)",
        }}>
          Welcome back,{" "}
          <em style={{ fontStyle: "normal", color: "var(--color-rose)" }}>
            {userName}
          </em>
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--heading-color)" }}>
            Our World <span style={{ color: "var(--color-rose)" }}>{"\u2661"}</span>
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
          color: "rgb(var(--surface-rgb))", fontWeight: 600, fontSize: "1rem",
          boxShadow: "var(--shadow-soft)",
        }}>
          {userName[0]?.toUpperCase()}
        </div>
      </div>
    </motion.header>
  )
}

export default function Dashboard() {
  const daysTogther = calcDaysTogether("2024-08-12")
  const stats = { love: "\u221E", memories: 0, nextDay: "Soon", xp: 0 }
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1100px)").matches : true
  )

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1100px)")
    const onChange = (e) => setIsDesktop(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  return (
    <div style={{ minHeight: "100vh" }}>
      <DashboardHeader />

      <main
        style={{
          padding: "2rem 2.5rem 3rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
        }}
      >
        {/* Row 1: Hero + DailyQuestion */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isDesktop ? "minmax(0, 1.25fr) minmax(0, 1fr)" : "1fr",
            gap: "1.5rem",
            alignItems: "stretch",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%" }}>
            <Hero daysTogther={daysTogther} userName="Abrar" />
          </div>
          <DailyQuestion />
        </div>

        {/* Row 2: QuickStats full width */}
        <QuickStats stats={stats} />

        {/* Row 3: MemoriesPreview full width */}
        <MemoriesPreview memories={[]} />
      </main>
    </div>
  )
}
