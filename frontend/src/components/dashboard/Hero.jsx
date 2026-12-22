import { motion } from "framer-motion"
import { Heart } from "lucide-react"

export default function Hero({ daysTogther = 365, userName = "Abrar" }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass-card relative overflow-hidden"
      style={{
        background: "radial-gradient(circle at 50% 0%, rgb(var(--rose-soft-rgb) / 0.15), rgb(var(--surface-rgb) / 0.4) 70%, transparent)",
        padding: "3rem 2rem",
        textAlign: "center",
      }}
    >
      {/* Heart orb */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          boxShadow: [
            "0 0 40px rgb(var(--rose-soft-rgb) / 0.45)",
            "0 0 72px rgb(var(--rose-soft-rgb) / 0.75)",
            "0 0 40px rgb(var(--rose-soft-rgb) / 0.45)",
          ],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: "120px", height: "120px", borderRadius: "50%",
          background: "linear-gradient(135deg, var(--color-rose-soft), var(--color-rose), var(--color-rose-deep))",
          margin: "0 auto 1.75rem",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 40px rgb(var(--rose-soft-rgb) / 0.45)",
        }}
      >
        <Heart size={44} style={{ color: "white", fill: "white" }} />
      </motion.div>

      {/* Quote */}
      <p style={{
        fontFamily: "var(--font-display)", fontStyle: "italic",
        fontSize: "1.25rem", color: "var(--color-wine)", marginBottom: "1.5rem",
      }}>
        “You &amp; me. Still choosing each other.”
      </p>

      {/* Days counter */}
      <div style={{ marginBottom: "1.75rem" }}>
        <span style={{
          fontFamily: "var(--font-display)", fontSize: "4rem", fontWeight: 600,
          color: "var(--heading-color)", display: "block", lineHeight: 1,
        }}>
          {daysTogther.toLocaleString()}
        </span>
        <span style={{
          fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))",
          textTransform: "uppercase", letterSpacing: "0.18em",
        }}>
          days together
        </span>
      </div>

      {/* Bottom pills */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", flexWrap: "wrap" }}>
        <span className="glass-card" style={{ padding: "0.45rem 1rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.6, var(--min-alpha)))", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
          Since Aug 12, 2024
        </span>
        <span className="glass-card" style={{ padding: "0.45rem", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <Heart size={14} style={{ color: "var(--color-rose)", fill: "var(--color-rose)" }} />
        </span>
      </div>
    </motion.section>
  )
}