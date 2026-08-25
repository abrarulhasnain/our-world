import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"

const TITLE = "Our World"

export default function DashboardTransition({ onComplete }) {
  const [opening, setOpening] = useState(false)
  const firedRef = useRef(false)

  // Content appears and holds for ~2s, then the screen begins to part.
  useEffect(() => {
    const t = setTimeout(() => setOpening(true), 2200)
    return () => clearTimeout(t)
  }, [])

  // After the 0.8s curtain-open reveal, move on to the dashboard.
  useEffect(() => {
    if (!opening || firedRef.current) return
    firedRef.current = true
    const t = setTimeout(() => onComplete?.(), 800)
    return () => clearTimeout(t)
  }, [opening, onComplete])

  const [washes] = useState(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: `${15 + (i % 3) * 22 + Math.random() * 12}%`,
      top: `${8 + (i % 4) * 12}%`,
      size: 170 + (i % 3) * 120,
      color: ["#f4b2c8", "#e889a7", "#9b91d2", "#d4b06a"][i % 4],
      drift: 18 + (i % 5) * 18,
    }))
  )

  // Compass-rose rays radiating from the screen center.
  const rays = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    angle: (360 / 14) * i,
    length: 120 + 60 * Math.abs(Math.sin((i / 14) * Math.PI * 2)),
  }))

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 90, overflow: "hidden", pointerEvents: "none" }}>
      {/* The "world" revealed behind as the curtains part */}
      <motion.div
        animate={{ opacity: opening ? 1 : 0 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(165deg, #FFFDFB 0%, #FFF5F0 40%, #FAEDFF 75%, #F6EFDD 100%)",
        }}
      />

      {/* Top curtain scrolls up on reveal */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: opening ? "-102%" : 0 }}
        transition={{ duration: 0.8, ease: [0.7, 0, 0.3, 0.1] }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "50.5%",
          background: "linear-gradient(to bottom, #FFFDFB 0%, #FFF3EE 55%, #F8EBF9 100%)",
        }}
      >
        {rays.map((r) => (
          <motion.div
            key={`ray-top-${r.id}`}
            animate={{ opacity: [0.08, 0.4, 0.12] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: r.id * 0.35 }}
            style={{
              position: "absolute",
              left: "50%",
              top: "100%",
              width: r.length,
              height: "50%",
              transform: `translateX(-50%) rotate(${r.angle}deg)`,
              transformOrigin: "center top",
              background: "linear-gradient(to bottom, rgba(155,145,210,0.25), transparent)",
            }}
          />
        ))}
      </motion.div>
      {/* Bottom curtain — scrolls down on reveal */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: opening ? "102%" : 0 }}
        transition={{ duration: 0.8, ease: [0.7, 0, 0.3, 0.1] }}
        style={{
          position: "absolute",
          top: "49.5%",
          left: 0,
          right: 0,
          height: "50.5%",
          background: "linear-gradient(to bottom, #F8E8F9 0%, #FBEFF0 55%, #FFFDFB 100%)",
        }}
      >
        {/* Soft watercolor washes */}
        {washes.map((w) => (
          <motion.div
            key={w.id}
            animate={{ x: [0, w.drift, 0], y: [0, -16, 0], opacity: [0.35, 0.75, 0.35] }}
            transition={{
              duration: 9 + (w.id % 4) * 2.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: (w.id % 3) * 0.7,
              repeatType: "mirror",
            }}
            style={{
              position: "absolute",
              left: w.left,
              top: w.top,
              width: w.size,
              height: w.size,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${w.color}, transparent 72%)`,
              filter: "blur(38px)",
            }}
          />
        ))}

        {/* Lower compass-rose rays */}
        {rays.map((r) => (
          <motion.div
            key={`ray-bot-${r.id}`}
            animate={{ opacity: [0.08, 0.38, 0.12] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: r.id * 0.35 }}
            style={{
              position: "absolute",
              left: "50%",
              top: "0%",
              width: r.length,
              height: "55%",
              transform: `translateX(-50%) rotate(${r.angle}deg)`,
              transformOrigin: "center top",
              background: "linear-gradient(to bottom, rgba(192,101,136,0.22), transparent)",
            }}
          />
        ))}
      </motion.div>
      {/* "Our World" — letter by letter with a shimmer, fades as doors open */}
      <motion.div
        animate={{ opacity: opening ? 0 : 1, y: opening ? -18 : 0 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
        style={{ position: "absolute", top: "33%", left: 0, right: 0, textAlign: "center" }}
      >
        <motion.div
          animate={{ x: ["-35%", "135%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.2 }}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "40%",
            left: 0,
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", display: "flex", justifyContent: "center", gap: "0.55em" }}>
          {TITLE.split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 26, scale: 0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "2.7rem",
                fontWeight: 600,
                color: "#542B3B",
                textShadow: "0 6px 26px rgba(113,57,77,0.18)",
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* Soft unifying vignette */}
      <motion.div
        animate={{ opacity: [0, 0.5, 0.25] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 48%, transparent 32%, rgba(84,42,59,0.09))",
        }}
      />
    </div>
  )
}