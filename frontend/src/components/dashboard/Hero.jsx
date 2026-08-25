import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"

// Ambient orb — two circles slowly orbiting each other
function AmbientOrb() {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-full bg-blush/20 blur-2xl animate-pulse-soft" />

      {/* Orbiting circle 1 — rose */}
      <motion.div
        className="absolute w-32 h-32 rounded-full bg-rose-gradient opacity-30 blur-xl"
        animate={{
          x: [0, 40, 0, -40, 0],
          y: [0, -30, -50, -30, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Orbiting circle 2 — lavender */}
      <motion.div
        className="absolute w-28 h-28 rounded-full opacity-25 blur-xl"
        style={{ background: "radial-gradient(circle, #9B91D2, #B8B0E8)" }}
        animate={{
          x: [0, -40, 0, 40, 0],
          y: [0, 30, 50, 30, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Center — champagne ring */}
      <motion.div
        className="absolute w-20 h-20 rounded-full border-2 border-champagne/30"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      {/* Center dot */}
      <div className="relative w-12 h-12 rounded-full bg-white/90 shadow-glow
                      flex items-center justify-center border border-blush/50">
        <div className="w-4 h-4 rounded-full bg-rose-gradient" />
      </div>

      {/* Floating dots */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-blush-mid"
          style={{
            top: `${20 + Math.sin((i / 6) * Math.PI * 2) * 45}%`,
            left: `${50 + Math.cos((i / 6) * Math.PI * 2) * 45}%`,
          }}
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  )
}

export default function Hero({ daysTogther = 0, userName = "Abrar" }) {
  const navigate = useNavigate()

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 24 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  }

  return (
    <motion.section
      variants={container}
      initial="hidden"
      animate="show"
      className="relative flex flex-col lg:flex-row items-center gap-12
                 px-8 pt-8 pb-10"
    >
      {/* Left — Text */}
      <div className="flex-1 max-w-xl">
        <motion.p variants={item} className="section-eyebrow mb-4">
          Our Story Continues
        </motion.p>

        <motion.h1
          variants={item}
          className="display-heading text-5xl lg:text-6xl mb-5 leading-[1.1]"
        >
          You & me.
          <br />
          <em className="text-rose not-italic">Still choosing us.</em>
        </motion.h1>

        <motion.p
          variants={item}
          className="text-wine/60 font-sans text-base leading-relaxed mb-8 max-w-md"
        >
          A private little world filled with the moments we've lived,
          the things we've discovered, and everything still waiting for us.
        </motion.p>

        <motion.div variants={item} className="flex items-center gap-4 mb-8">
          <div className="flex flex-col">
            <span className="font-display text-4xl text-wine-deep font-semibold">
              {daysTogther.toLocaleString()}
            </span>
            <span className="text-xs font-sans text-wine/50 uppercase tracking-widest mt-0.5">
              days together
            </span>
          </div>
          <div className="w-px h-10 bg-blush mx-2" />
          <button
            onClick={() => navigate("/memories")}
            className="btn-primary flex items-center gap-2"
          >
            Our Memories
            <ArrowRight size={14} />
          </button>
        </motion.div>
      </div>

      {/* Right — Orb */}
      <motion.div
        variants={item}
        className="flex-shrink-0 relative"
      >
        <AmbientOrb />
      </motion.div>
    </motion.section>
  )
}
