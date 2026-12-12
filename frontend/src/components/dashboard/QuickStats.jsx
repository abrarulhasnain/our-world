import { motion } from "framer-motion"
import { Heart, Image, Sparkles, Calendar } from "lucide-react"

const STATS = [
  { icon: Heart,    label: "Love Score",        pill: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))", color: "var(--color-rose-soft)" },
  { icon: Image,    label: "Memories",          pill: "linear-gradient(135deg, #F1EEFF, #E6E1FF)", color: "#9B91D2" },
  { icon: Sparkles, label: "XP Points",         pill: "linear-gradient(135deg, #FFEFDE, #FFE2C4)", color: "#C09A5C" },
  { icon: Calendar, label: "Next Special Day",  pill: "linear-gradient(135deg, #FFE9E4, #FFDDD5)", color: "#E89282" },
]

export default function QuickStats({ stats = {} }) {
  const displayStats = [
    { ...STATS[0], value: "∞" },
    { ...STATS[1], value: stats.memories ?? 0 },
    { ...STATS[2], value: stats.xp ?? 0 },
    { ...STATS[3], value: stats.nextDay ?? "Soon" },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
    >
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>
        Our world, in numbers
      </p>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)", marginBottom: "1.1rem" }}>
        Little stats
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {displayStats.map(({ icon: Icon, label, pill, color, value }) => (
          <motion.div
            key={label}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="glass-card"
            style={{ padding: "1.25rem" }}
          >
            <div style={{
              width: "2.25rem", height: "2.25rem", borderRadius: "0.75rem",
              background: pill, display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: "0.9rem",
            }}>
              <Icon size={20} style={{ color }} strokeWidth={2} />
            </div>
            <div style={{
              fontFamily: "var(--font-display)", fontSize: "1.7rem", fontWeight: 600,
              color: "var(--color-wine-deep)", lineHeight: 1.1, marginBottom: "0.25rem",
            }}>
              {typeof value === "number" ? value.toLocaleString() : value}
            </div>
            <div style={{ fontSize: "0.72rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {label}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}