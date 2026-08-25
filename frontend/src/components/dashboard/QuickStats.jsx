import { motion } from "framer-motion"
import { Heart, Image, Calendar, Sparkles } from "lucide-react"

const STATS = [
  {
    icon:    Heart,
    value:   "∞",
    label:   "love shared",
    color:   "text-rose",
    bg:      "bg-blush-light",
    border:  "border-blush",
  },
  {
    icon:    Image,
    value:   "0",
    label:   "moments saved",
    color:   "text-lavender",
    bg:      "bg-lavender/10",
    border:  "border-lavender/20",
  },
  {
    icon:    Calendar,
    value:   "—",
    label:   "next special day",
    color:   "text-champagne",
    bg:      "bg-champagne/10",
    border:  "border-champagne/20",
  },
  {
    icon:    Sparkles,
    value:   "0",
    label:   "XP earned",
    color:   "text-coral",
    bg:      "bg-coral/10",
    border:  "border-coral/20",
  },
]

export default function QuickStats({ stats = {} }) {
  const displayStats = [
    { ...STATS[0], value: stats.love ?? "∞" },
    { ...STATS[1], value: stats.memories ?? 0 },
    { ...STATS[2], value: stats.nextDay ?? "—" },
    { ...STATS[3], value: stats.xp ?? 0 },
  ]

  return (
    <section className="px-8 pb-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {displayStats.map(({ icon: Icon, value, label, color, bg, border }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08, duration: 0.5 }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className={`glass-card p-5 border ${border} group cursor-default`}
          >
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon size={16} className={color} strokeWidth={1.8} />
            </div>
            <div className="font-display text-2xl font-semibold text-wine-deep mb-0.5">
              {typeof value === "number" ? value.toLocaleString() : value}
            </div>
            <div className="text-xs font-sans text-wine/50 uppercase tracking-wider">
              {label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
