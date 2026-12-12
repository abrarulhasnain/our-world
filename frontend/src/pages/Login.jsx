import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Heart, Mail, Lock, ArrowRight, Sparkles } from "lucide-react"
import { useNavigate } from "react-router-dom"
import DashboardTransition from "../components/layout/DashboardTransition"

const SUPABASE_URL = "https://aktgfkuazuvmjkmxojbu.supabase.co"
const SUPABASE_KEY = "sb_publishable_86MSDts-a4D9jwVhrcvpIg_1t-ZUbNf"

// ─── Typewriter Effect ───
function Typewriter({ texts, onDone }) {
  const [displayText, setDisplayText] = useState("")
  const [textIndex, setTextIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const doneRef = useRef(false)

  useEffect(() => {
    if (doneRef.current) return
    if (textIndex >= texts.length) {
      doneRef.current = true
      setTimeout(() => onDone(), 1500)
      return
    }

    const current = texts[textIndex]
    if (charIndex < current.length) {
      const t = setTimeout(() => {
        setDisplayText(prev => prev + current[charIndex])
        setCharIndex(c => c + 1)
      }, 55)
      return () => clearTimeout(t)
    } else {
      const t = setTimeout(() => {
        setDisplayText(prev => prev + "\n")
        setTextIndex(i => i + 1)
        setCharIndex(0)
      }, 800)
      return () => clearTimeout(t)
    }
  }, [charIndex, textIndex, texts, onDone])

  return (
    <div style={{
      fontFamily: "var(--font-display)",
      fontSize: "1.6rem",
      color: "var(--color-wine-deep)",
      textAlign: "center",
      whiteSpace: "pre-line",
      lineHeight: 1.6,
      minHeight: "120px",
    }}>
      {displayText}
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        style={{ color: "#D66588" }}
      >
        |
      </motion.span>
    </div>
  )
}

// ─── Cursor Trail ───
function CursorTrail() {
  const [trail, setTrail] = useState([])
  const counter = useRef(0)

  useEffect(() => {
    const handleMove = (e) => {
      counter.current += 1
      const id = counter.current
      const type = Math.random() > 0.5 ? "heart" : "sparkle"
      const color = ["#E889A7", "#D66588", "#F6B5C8", "#9B91D2", "#C09A5C"][Math.floor(Math.random() * 5)]
      setTrail(prev => [...prev.slice(-18), { id, x: e.clientX, y: e.clientY, type, color }])
      setTimeout(() => setTrail(prev => prev.filter(t => t.id !== id)), 1000)
    }
    window.addEventListener("mousemove", handleMove)
    return () => window.removeEventListener("mousemove", handleMove)
  }, [])

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
      {trail.map(({ id, x, y, type, color }) => (
        <motion.div
          key={id}
          initial={{ opacity: 0.9, scale: 0.4, x: x - 8, y: y - 8 }}
          animate={{ opacity: 0, scale: 1.8, y: y - 50 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ position: "fixed", left: 0, top: 0, pointerEvents: "none" }}
        >
          {type === "heart" ? (
            <Heart size={16} style={{ color, fill: color }} />
          ) : (
            <Sparkles size={14} style={{ color }} />
          )}
        </motion.div>
      ))}
    </div>
  )
}

// ─── Floating Background Elements ───
function FloatingElements({ count = 25 }) {
  const [elements] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      type: ["heart", "flower", "star", "dot"][Math.floor(Math.random() * 4)],
      x: Math.random() * 100,
      size: 16 + Math.random() * 28,
      duration: 12 + Math.random() * 16,
      delay: Math.random() * 10,
      color: ["#F6B5C8", "#E889A7", "#9B91D2", "#C09A5C", "#E89282", "#FFD4E0"][Math.floor(Math.random() * 6)],
      rotation: Math.random() * 360,
      amplitude: 20 + Math.random() * 35,
      flower: ["🌸", "🌺", "🌹", "💮", "🌷"][Math.floor(Math.random() * 5)],
    }))
  )

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1, overflow: "hidden" }}>
      {elements.map((el) => (
        <motion.div
          key={el.id}
          initial={{ y: "110vh", x: `${el.x}vw`, opacity: 0, rotate: el.rotation }}
          animate={{
            y: "-10vh",
            opacity: [0, 0.65, 0.65, 0],
            x: [
              `${el.x}vw`,
              `${el.x + el.amplitude * 0.3}vw`,
              `${el.x - el.amplitude * 0.2}vw`,
              `${el.x + el.amplitude * 0.1}vw`,
            ],
            rotate: el.rotation + 180,
          }}
          transition={{
            duration: el.duration,
            delay: el.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          {el.type === "heart" && <Heart size={el.size} style={{ color: el.color, fill: el.color }} />}
          {el.type === "flower" && (
            <span style={{ fontSize: el.size, lineHeight: 1 }}>
              {el.flower}
            </span>
          )}
          {el.type === "star" && <Sparkles size={el.size} style={{ color: el.color }} />}
          {el.type === "dot" && (
            <div style={{
              width: el.size * 0.4, height: el.size * 0.4,
              borderRadius: "50%", background: el.color, opacity: 0.5,
            }} />
          )}
        </motion.div>
      ))}
    </div>
  )
}

// ─── Loading Screen ───
function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [blast, setBlast] = useState(false)

  useEffect(() => {
    let current = 0
    const interval = setInterval(() => {
      // Slower progress
      current += Math.random() * 1.5 + 0.5
      if (current >= 100) {
        current = 100
        clearInterval(interval)
        setProgress(100)
        setTimeout(() => setBlast(true), 500)
        setTimeout(() => onComplete(), 2200)
      } else {
        setProgress(Math.floor(current))
      }
    }, 60)
    return () => clearInterval(interval)
  }, [onComplete])

  const [blastParticles] = useState(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      angle: (i / 50) * 360,
      distance: 150 + Math.random() * 200, // farther travel: 150-350px
      type: ["heart", "flower", "sparkle"][Math.floor(Math.random() * 3)],
      color: ["#E889A7", "#F6B5C8", "#9B91D2", "#C09A5C", "#E89282", "#D66588"][Math.floor(Math.random() * 6)],
      size: 14 + Math.random() * 22,
      duration: 1.2 + Math.random() * 0.8,
      rotation: Math.random() * 360,
      flower: ["🌸", "🌺", "🌹", "🌷", "💮"][Math.floor(Math.random() * 5)],
    }))
  )

  // Title letters for the staggered reveal
  const titleLetters = "Our World".split("")

  // Soft floating bokeh circles for the background
  const bokeh = [
    { top: "12%", left: "8%", size: 260, color: "rgba(246,181,200,0.55)", dur: 7, min: 0.35, max: 0.6 },
    { top: "14%", left: null, right: "12%", size: 180, color: "rgba(155,145,210,0.5)", dur: 8.5, min: 0.35, max: 0.58 },
    { bottom: "12%", left: "12%", size: 220, color: "rgba(214,101,136,0.4)", dur: 6.5, min: 0.3, max: 0.55 },
    { bottom: "16%", left: null, right: "16%", size: 170, color: "rgba(155,145,210,0.45)", dur: 9.5, min: 0.32, max: 0.56 },
  ]

  // Two blast waves: first uses the full particles, second wave is delayed + smaller
  const waves = blast
    ? [
        ...blastParticles.map((p) => ({ ...p, key: `w1-${p.id}`, delay: 0, sizeScale: 1 })),
        ...blastParticles.map((p) => ({ ...p, key: `w2-${p.id}`, delay: 0.3, sizeScale: 0.55 })),
      ]
    : []

  const renderParticle = (p) => {
    const rad = (p.angle * Math.PI) / 180
    const size = p.size * p.sizeScale
    return (
      <motion.div
        key={p.key}
        initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
        animate={{
          x: Math.cos(rad) * p.distance,
          y: Math.sin(rad) * p.distance,
          opacity: 0,
          scale: 1.8,
          rotate: p.rotation,
        }}
        transition={{ duration: p.duration, ease: "easeOut", delay: p.delay }}
        style={{
          position: "absolute", top: "50%", left: "50%",
          marginTop: -14, marginLeft: -14, pointerEvents: "none",
        }}
      >
        {p.type === "heart" && <Heart size={size} style={{ color: p.color, fill: p.color }} />}
        {p.type === "flower" && <span style={{ fontSize: size }}>{p.flower}</span>}
        {p.type === "sparkle" && <Sparkles size={size} style={{ color: p.color }} />}
      </motion.div>
    )
  }

  return (
    <motion.div
      className="force-light"
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
      style={{
        position: "fixed", inset: 0,
        background: "linear-gradient(145deg, #FFF0F4 0%, #FFF8FA 50%, #F8F0FF 100%)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        zIndex: 50, overflow: "hidden",
      }}
    >
      {/* Breathing radial gradient */}
      <motion.div
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(circle at 50% 42%, rgba(255,161,187,0.34), rgba(155,145,210,0.14) 45%, transparent 72%)",
          pointerEvents: "none",
        }}
      />

      {/* Soft floating bokeh circles (rose / lavender) */}
      {bokeh.map((b, i) => (
        <motion.div
          key={i}
          animate={{ scale: [1, 1.18, 1], opacity: [b.min, b.max, b.min] }}
          transition={{ duration: b.dur, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: b.top, bottom: b.bottom, left: b.left, right: b.right,
            width: b.size, height: b.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.color}, transparent 70%)`,
            filter: "blur(16px)",
            pointerEvents: "none",
          }}
        />
      ))}

      <FloatingElements count={20} />

      {/* Screen flash right before the blast */}
      {blast && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{ position: "absolute", inset: 0, background: "#FFFFFF", pointerEvents: "none", zIndex: 20 }}
        />
      )}

      {/* Blast particles (first + delayed smaller second wave) */}
      <AnimatePresence>
        {waves.map((p) => renderParticle(p))}
      </AnimatePresence>

      {/* Center content */}
      <div style={{ position: "relative", textAlign: "center", zIndex: 10 }}>
        {/* Logo: draw-in spring, rotating rings, heartbeat / blast burst */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 12 }}
          style={{ position: "relative", width: "80px", height: "80px", margin: "0 auto 2rem" }}
        >
          {/* solid ring, rotating clockwise */}
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute", inset: -16,
              borderRadius: "50%",
              border: "1px solid rgba(232,137,167,0.25)",
            }}
          />
          {/* dotted ring, rotating counter-clockwise */}
          <motion.svg
            initial={{ rotate: 0 }}
            animate={{ rotate: -360 }}
            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
            style={{ position: "absolute", top: -16, left: -16, width: 112, height: 112 }}
            viewBox="0 0 100 100"
          >
            <circle
              cx="50" cy="50" r="48"
              fill="none"
              stroke="rgba(155,145,210,0.4)"
              strokeWidth="1.2"
              strokeDasharray="2 9"
              strokeLinecap="round"
            />
          </motion.svg>

          {/* logo box: heartbeat (pulse) and blast burst */}
          <motion.div
            animate={blast
              ? { scale: [1, 1.5, 0.9, 1.15, 1], rotate: [0, -12, 12, -6, 0] }
              : { scale: [1, 1.06, 1] }
            }
            transition={blast
              ? { duration: 0.8, ease: "easeInOut" }
              : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
            }
            style={{
              width: "80px", height: "80px", borderRadius: "1.5rem",
              background: "linear-gradient(135deg, #E889A7, #D66588, #C04570)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 8px 32px rgba(214,101,136,0.4)",
            }}
          >
            <Heart size={34} style={{ color: "white", fill: "white" }} />
          </motion.div>
        </motion.div>

        {/* Title with per-letter stagger */}
        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "2rem", color: "var(--color-wine-deep)", marginBottom: "0.4rem",
        }}>
          {titleLetters.map((char, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.06, duration: 0.5, ease: "easeOut" }}
              style={{ display: "inline-block" }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </h1>

        {/* "World made with love" with shimmer */}
        <span style={{
          position: "relative",
          fontFamily: "var(--font-sans)",
          fontSize: "0.78rem",
          color: "rgba(113,57,77,0.45)",
          marginBottom: "3rem",
          letterSpacing: "0.12em",
          fontStyle: "italic",
          display: "inline-block",
          overflow: "hidden",
        }}>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            style={{ position: "relative", zIndex: 1 }}
          >
            World made with love ♡
          </motion.span>
          {/* moving shimmer overlay */}
          <motion.span
            animate={{ left: ["-60%", "150%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.0 }}
            style={{
              position: "absolute", top: 0, bottom: 0, width: "40%",
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
              zIndex: 2, pointerEvents: "none",
            }}
          />
        </span>

        {/* Progress */}
        {!blast && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            style={{ width: "220px", margin: "0 auto", position: "relative" }}
          >
            {/* soft pulsing glow around the progress bar container */}
            <motion.div
              animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.04, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute", inset: -8,
                borderRadius: "10px",
                background: "radial-gradient(circle, rgba(214,101,136,0.55), transparent 70%)",
                filter: "blur(8px)",
                pointerEvents: "none",
              }}
            />

            <div style={{
              position: "relative",
              width: "100%", height: "4px", borderRadius: "2px",
              background: "rgba(246,181,200,0.3)", overflow: "hidden", marginBottom: "1.25rem",
            }}>
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.15 }}
                style={{
                  height: "100%",
                  background: "linear-gradient(90deg, #E889A7, #D66588, #C09A5C)",
                  borderRadius: "2px",
                  boxShadow: "0 0 10px rgba(214,101,136,0.5)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* glowing moving highlight */}
                <motion.div
                  animate={{ left: [`${Math.max(0, progress - 16)}%`, `${Math.max(0, progress - 6)}%`] }}
                  transition={{ ease: "easeOut", duration: 0.3 }}
                  style={{
                    position: "absolute", top: 0, bottom: 0, width: "18px",
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)",
                    filter: "blur(1px)",
                  }}
                />
              </motion.div>
            </div>

            {/* counter with bounce + floating "+1" */}
            <div style={{ position: "relative", display: "block", textAlign: "center" }}>
              <span style={{ position: "relative", display: "inline-block" }}>
                <motion.span
                  key={progress}
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ type: "spring", stiffness: 320, damping: 14 }}
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "2.8rem", fontWeight: 700,
                    color: "var(--color-wine-deep)",
                    display: "inline-block",
                  }}
                >
                  {progress}
                </motion.span>
                <AnimatePresence>
                  <motion.span
                    key={`plus-${progress}`}
                    initial={{ opacity: 1, y: 0 }}
                    animate={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{
                      position: "absolute", right: -20, top: 6,
                      fontFamily: "var(--font-display)",
                      fontSize: "0.9rem", fontWeight: 600,
                      color: "#D66588",
                      pointerEvents: "none",
                    }}
                  >
                    +1
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            {/* "entering your world" with expanding letter spacing */}
            <motion.span
              initial={{ opacity: 0, letterSpacing: "0.05em" }}
              animate={{ opacity: 1, letterSpacing: "0.22em" }}
              transition={{
                opacity: { duration: 0.4 },
                letterSpacing: { duration: 2, ease: "easeOut" },
              }}
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "0.62rem",
                color: "rgba(113,57,77,0.35)",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                display: "block",
                textAlign: "center",
              }}
            >
              entering your world
            </motion.span>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

// ─── Success Transition Screen ───
function SuccessScreen({ onDone }) {
  const handleTypewriterDone = useCallback(() => {
    setTimeout(() => onDone(), 1000)
  }, [onDone])

  return (
    <motion.div
      className="force-light"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        position: "fixed", inset: 0,
        background: "linear-gradient(145deg, #FFD4E0 0%, #FFF0F4 40%, #FFE8EF 100%)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        zIndex: 80,
      }}
    >
      <FloatingElements count={30} />

      {/* Bloom circle */}
      <motion.div
        initial={{ scale: 0, opacity: 0.8 }}
        animate={{ scale: 8, opacity: 0 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "absolute",
          width: "120px", height: "120px",
          borderRadius: "50%",
          background: "radial-gradient(circle, #F6B5C8, #FFD4E0)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 10, textAlign: "center", padding: "2rem" }}>
        {/* Pulsing heart */}
        <motion.div
          animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            width: "72px", height: "72px", borderRadius: "1.5rem",
            background: "linear-gradient(135deg, #E889A7, #D66588, #C04570)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 2.5rem",
            boxShadow: "0 8px 40px rgba(214,101,136,0.45)",
          }}
        >
          <Heart size={30} style={{ color: "white", fill: "white" }} />
        </motion.div>

        {/* Typewriter */}
        <Typewriter
          texts={[
            "Entering our world...",
            "Almost there ♡",
            "Welcome back, love.",
          ]}
          onDone={handleTypewriterDone}
        />

        {/* Subtle dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{
            display: "flex", gap: "0.5rem",
            justifyContent: "center", marginTop: "2rem",
          }}
        >
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
              style={{
                width: "6px", height: "6px", borderRadius: "50%",
                background: "#D66588",
              }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

// ─── Main Login ───
export default function Login() {
  const [phase, setPhase] = useState("loading")
  const [showLogo, setShowLogo] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [focused, setFocused] = useState("")
  const [shake, setShake] = useState(false)
  const navigate = useNavigate()

  const handleLoadingComplete = useCallback(async () => {
    setShowLogo(true)
    setPhase("logoFloat")
    await new Promise(r => setTimeout(r, 1000))
    setPhase("logoMove")
    await new Promise(r => setTimeout(r, 900))
    setShowForm(true)
    setPhase("ready")
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch(
        `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
          body: JSON.stringify({ email, password }),
        }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error_description || "Login failed")

      localStorage.setItem("sb_access_token", data.access_token)
      localStorage.setItem("sb_refresh_token", data.refresh_token)
      const rawName =
        data.user?.user_metadata?.full_name ||
        data.user?.user_metadata?.name ||
        data.user?.email?.split("@")[0] ||
        "You"
      const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1)
      localStorage.setItem("sb_user_name", displayName)
      setPhase("success")
    } catch (err) {
      setError(err.message)
      setShake(true)
      setTimeout(() => setShake(false), 700)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessDone = useCallback(() => {
    setPhase("transition")
  }, [navigate])

  const handleTransitionDone = useCallback(() => {
    navigate("/")
  }, [navigate])

  return (
    <div className="force-light" style={{
      minHeight: "100vh",
      background: "linear-gradient(145deg, #FFF0F4 0%, #FFF8FA 50%, #F8F0FF 100%)",
      position: "relative", overflow: "hidden",
    }}>
      <CursorTrail />

      {/* Ambient background — gradient mesh, glowing orbs, dot grid, corner ornaments & light beams */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {/* Gradient mesh */}
        <div
          aria-hidden
          style={{
            position: "absolute", inset: 0, opacity: 0.9,
            backgroundImage:
              "radial-gradient(ellipse at 15% 18%, rgba(255,212,224,0.55), transparent 62%)," +
              "radial-gradient(ellipse at 82% 28%, rgba(155,145,210,0.42), transparent 60%)," +
              "radial-gradient(ellipse at 18% 74%, rgba(232,146,130,0.40), transparent 60%)," +
              "radial-gradient(ellipse at 82% 82%, rgba(192,154,92,0.35), transparent 60%)," +
              "radial-gradient(ellipse at 50% 50%, rgba(246,181,199,0.38), transparent 70%)",
          }}
        />

        {/* Dot grid pattern */}
        <svg aria-hidden className="absolute inset-0 h-full w-full" style={{ opacity: 0.08, pointerEvents: "none" }}>
          <defs>
            <pattern id="loginDotGrid" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="13" cy="13" r="1.2" fill="rgba(214,101,136,0.55)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#loginDotGrid)" />
        </svg>

        {/* Glowing orbs */}
        {[
          { size: 300, bg: "radial-gradient(circle, rgba(255,212,224,0.95), transparent 70%)", left: "-12%", top: "-14%", blur: 72 },
          { size: 240, bg: "radial-gradient(circle, rgba(139,145,210,0.6), transparent 70%)", right: "-8%", top: "24%", blur: 64 },
          { size: 220, bg: "radial-gradient(circle, rgba(232,146,130,0.55), transparent 70%)", left: "16%", bottom: "-16%", blur: 58 },
          { size: 210, bg: "radial-gradient(circle, rgba(192,154,92,0.4), transparent 70%)", right: "8%", bottom: "12%", blur: 56 },
          { size: 180, bg: "radial-gradient(circle, rgba(246,181,199,0.65), transparent 70%)", left: "46%", top: "-10%", blur: 52 },
          { size: 190, bg: "radial-gradient(circle, rgba(232,137,167,0.5), transparent 70%)", left: "10%", top: "52%", blur: 58 },
        ].map((o, i) => (
          <motion.div
            key={`orb-${i}`}
            animate={{
              scale: [1, 1.18, 1],
              opacity: [0.5, 0.95, 0.5],
              x: [0, 26, 0],
              y: [0, -18, 0],
            }}
            transition={{
              duration: 12 + i * 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 1.6,
            }}
            style={{
              position: "absolute",
              width: o.size, height: o.size, borderRadius: "50%",
              background: o.bg, filter: `blur(${o.blur}px)`,
              left: o.left, right: o.right, top: o.top, bottom: o.bottom,
            }}
          />
        ))}

        {/* Corner ornaments */}
        {[
          { top: "-24px", left: "-24px", rotate: 0 },
          { top: "-24px", right: "-24px", rotate: 90 },
          { bottom: "-24px", right: "-24px", rotate: 180 },
          { bottom: "-24px", left: "-24px", rotate: 270 },
        ].map((c, i) => (
          <motion.div
            key={`corner-${i}`}
            animate={{
              opacity: [0.5, 1, 0.5],
              rotate: [c.rotate - 2.5, c.rotate + 2.5, c.rotate - 2.5],
            }}
            transition={{ duration: 8 + i * 1.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
            style={{
              position: "absolute",
              width: 180, height: 180,
              top: c.top, left: c.left, right: c.right, bottom: c.bottom,
              transformOrigin: "center",
            }}
          >
            <svg viewBox="0 0 120 120" width="180" height="180">
              <path d="M 10 10 C 30 10 70 12 110 8" stroke="rgba(232,137,167,0.45)" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 8 26 C 50 40 85 48 110 42" stroke="rgba(246,181,199,0.4)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              <path d="M 12 68 C 60 82 78 88 112 92" stroke="rgba(155,145,210,0.35)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              <circle cx="30" cy="20" r="9" stroke="rgba(192,154,92,0.6)" strokeWidth="2" fill="none" />
              <circle cx="30" cy="20" r="3" fill="rgba(192,154,92,0.75)" />
              <circle cx="86" cy="60" r="6" fill="rgba(246,181,199,0.5)" />
              <circle cx="22" cy="92" r="4" fill="rgba(232,137,167,0.5)" />
              <circle cx="98" cy="24" r="3.5" fill="rgba(246,181,199,0.6)" />
              <circle cx="14" cy="106" r="3" fill="rgba(192,154,92,0.6)" />
            </svg>
          </motion.div>
        ))}

        {/* Horizontal light beams */}
        {[
          { top: "18%", height: 90, duration: 14, delay: 0, color: "linear-gradient(90deg, transparent, rgba(255,212,224,0.55), rgba(246,181,199,0.35), transparent)" },
          { top: "66%", height: 80, duration: 17, delay: 2.5, color: "linear-gradient(90deg, transparent, rgba(246,181,199,0.5), rgba(139,145,210,0.3), transparent)" },
        ].map((b, i) => (
          <motion.div
            key={`beam-${i}`}
            animate={{ x: ["-120%", "120%"] }}
            transition={{ duration: b.duration, repeat: Infinity, ease: "easeInOut", repeatType: "mirror", delay: b.delay }}
            style={{
              position: "absolute", left: "-10%", right: "-10%", top: b.top, height: b.height,
              background: b.color, filter: "blur(26px)", pointerEvents: "none",
            }}
          />
        ))}
      </div>

      {/* Loading */}
      <AnimatePresence>
        {phase === "loading" && <LoadingScreen onComplete={handleLoadingComplete} />}
      </AnimatePresence>

      {/* Success transition */}
      <AnimatePresence>
        {phase === "success" && <SuccessScreen onDone={handleSuccessDone} />}
      </AnimatePresence>

      {/* Background elements after loading */}
      {phase !== "loading" && <FloatingElements count={35} />}

      {/* Logo floating */}

      {/* Dashboard transition after success, before dashboard */}
      <AnimatePresence>
        {phase === "transition" && <DashboardTransition onComplete={handleTransitionDone} />}
      </AnimatePresence>
      <AnimatePresence>
        {showLogo && phase !== "success" && (
          <motion.div
            initial={{ position: "fixed", top: "50%", left: "50%", x: "-50%", y: "-50%", scale: 0.6, opacity: 0 }}
            animate={
              phase === "logoMove" || phase === "ready"
                ? { top: "11%", scale: 1, opacity: 1, y: 0 }
                : { top: "50%", scale: 1.1, opacity: 1, y: "-50%" }
            }
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "fixed", left: "50%", x: "-50%", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", zIndex: 30 }}
          >
            {[1, 2].map(i => (
              <motion.div
                key={i}
                animate={{ scale: [1, 1.6, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.6 }}
                style={{
                  position: "absolute", inset: `-${i * 12}px`,
                  borderRadius: `${1.75 + i * 0.3}rem`,
                  border: "1.5px solid rgba(232,137,167,0.3)",
                  pointerEvents: "none", top: 0,
                }}
              />
            ))}

            <motion.div
              animate={{ scale: [1, 1.06, 1, 1.04, 1] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              style={{
                width: "72px", height: "72px", borderRadius: "1.5rem",
                background: "linear-gradient(135deg, #E889A7, #D66588, #C04570)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 8px 32px rgba(214,101,136,0.4)", position: "relative",
              }}
            >
              <Heart size={30} style={{ color: "white", fill: "white" }} />
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)" }}
            >
              Our World
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login card */}
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        paddingTop: "230px", paddingBottom: "2rem", position: "relative", zIndex: 20,
      }}>
        <AnimatePresence>
          {showForm && phase !== "success" && (
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.95 }}
              animate={{
                opacity: 1, scale: 1,
                y: shake ? [0, -10, 10, -7, 7, -3, 3, 0] : 0,
                x: shake ? [-8, 8, -5, 5, -2, 2, 0] : 0,
              }}
              transition={shake
                ? { duration: 0.6, ease: "easeInOut" }
                : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                width: "100%", maxWidth: "400px",
                background: "rgba(255,255,255,0.80)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,212,224,0.5)",
                borderRadius: "2rem",
                padding: "2.5rem 2.25rem",
                boxShadow: shake
                  ? "0 20px 60px rgba(214,101,136,0.2)"
                  : "0 20px 60px rgba(113,57,77,0.10), 0 4px 20px rgba(214,101,136,0.08)",
                position: "relative", margin: "0 1rem",
              }}
            >
              <div style={{
                position: "absolute", top: 0, left: "20%", right: "20%", height: "1px",
                background: "linear-gradient(to right, transparent, rgba(246,181,200,0.9), transparent)",
              }} />

              <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
                {/* Email */}
                <div>
                  <label style={{
                    display: "block", fontSize: "0.68rem", fontFamily: "var(--font-sans)",
                    color: "rgba(113,57,77,0.55)", textTransform: "uppercase",
                    letterSpacing: "0.14em", marginBottom: "0.55rem", fontWeight: 500,
                  }}>Email</label>
                  <div style={{ position: "relative" }}>
                    <Mail size={15} style={{
                      position: "absolute", left: "1rem", top: "50%",
                      transform: "translateY(-50%)",
                      color: focused === "email" ? "#D66588" : "rgba(113,57,77,0.3)",
                      transition: "color 0.3s", zIndex: 1,
                    }} />
                    <AnimatePresence>
                      {focused === "email" && (
                        <motion.div
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          style={{
                            position: "absolute", inset: "-3px", borderRadius: "1rem",
                            background: "radial-gradient(ellipse, rgba(214,101,136,0.08), transparent 70%)",
                            border: "1.5px solid rgba(214,101,136,0.25)",
                            pointerEvents: "none", zIndex: 0,
                          }}
                        />
                      )}
                    </AnimatePresence>
                    <input
                      type="email" value={email}
                      onChange={e => setEmail(e.target.value)}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused("")}
                      placeholder="you@ourworld.com"
                      style={{
                        width: "100%", padding: "0.8rem 1rem 0.8rem 2.75rem",
                        borderRadius: "0.875rem",
                        border: focused === "email" ? "1.5px solid rgba(214,101,136,0.5)" : "1.5px solid rgba(255,212,224,0.7)",
                        background: focused === "email" ? "rgba(255,255,255,0.98)" : "rgba(255,248,250,0.7)",
                        fontFamily: "var(--font-sans)", fontSize: "0.875rem",
                        color: "var(--color-wine-deep)", outline: "none",
                        transition: "all 0.3s ease", position: "relative", zIndex: 1,
                      }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label style={{
                    display: "block", fontSize: "0.68rem", fontFamily: "var(--font-sans)",
                    color: "rgba(113,57,77,0.55)", textTransform: "uppercase",
                    letterSpacing: "0.14em", marginBottom: "0.55rem", fontWeight: 500,
                  }}>Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={15} style={{
                      position: "absolute", left: "1rem", top: "50%",
                      transform: "translateY(-50%)",
                      color: focused === "password" ? "#D66588" : "rgba(113,57,77,0.3)",
                      transition: "color 0.3s", zIndex: 1,
                    }} />
                    <AnimatePresence>
                      {focused === "password" && (
                        <motion.div
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          style={{
                            position: "absolute", inset: "-3px", borderRadius: "1rem",
                            background: "radial-gradient(ellipse, rgba(214,101,136,0.08), transparent 70%)",
                            border: "1.5px solid rgba(214,101,136,0.25)",
                            pointerEvents: "none", zIndex: 0,
                          }}
                        />
                      )}
                    </AnimatePresence>
                    <input
                      type="password" value={password}
                      onChange={e => setPassword(e.target.value)}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused("")}
                      placeholder="••••••••"
                      style={{
                        width: "100%", padding: "0.8rem 1rem 0.8rem 2.75rem",
                        borderRadius: "0.875rem",
                        border: focused === "password" ? "1.5px solid rgba(214,101,136,0.5)" : "1.5px solid rgba(255,212,224,0.7)",
                        background: focused === "password" ? "rgba(255,255,255,0.98)" : "rgba(255,248,250,0.7)",
                        fontFamily: "var(--font-sans)", fontSize: "0.875rem",
                        color: "var(--color-wine-deep)", outline: "none",
                        transition: "all 0.3s ease", position: "relative", zIndex: 1,
                      }}
                    />
                  </div>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{
                        fontSize: "0.78rem", color: "#C04570",
                        fontFamily: "var(--font-sans)", textAlign: "center",
                        padding: "0.6rem 1rem",
                        background: "rgba(214,101,136,0.07)",
                        borderRadius: "0.75rem",
                        border: "1px solid rgba(214,101,136,0.15)",
                      }}
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Button */}
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0 8px 30px rgba(214,101,136,0.38)" }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleLogin}
                  disabled={loading}
                  style={{
                    width: "100%", padding: "0.95rem",
                    background: "linear-gradient(135deg, #E889A7 0%, #D66588 60%, #C04570 100%)",
                    color: "white", border: "none", borderRadius: "1rem",
                    fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: "0.9rem",
                    cursor: loading ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    boxShadow: "0 4px 20px rgba(214,101,136,0.3)",
                    position: "relative", overflow: "hidden", marginTop: "0.5rem",
                  }}
                >
                  {/* Shimmer */}
                  <motion.div
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2, ease: "easeInOut", repeat: Infinity, repeatDelay: 3 }}
                    style={{
                      position: "absolute", top: 0, bottom: 0, width: "35%",
                      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
                      pointerEvents: "none",
                    }}
                  />
                  {loading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                        style={{
                          width: "16px", height: "16px",
                          border: "2px solid rgba(255,255,255,0.3)",
                          borderTopColor: "white", borderRadius: "50%",
                        }}
                      />
                      Entering our world...
                    </>
                  ) : (
                    <>Enter Our World <ArrowRight size={15} /></>
                  )}
                </motion.button>
              </div>

              <p style={{
                textAlign: "center", fontSize: "0.7rem",
                fontFamily: "var(--font-sans)", color: "rgba(113,57,77,0.28)",
                marginTop: "1.75rem", letterSpacing: "0.06em",
              }}>
                Private & just for us ♡
              </p>

              <div style={{
                position: "absolute", bottom: 0, left: "30%", right: "30%", height: "1px",
                background: "linear-gradient(to right, transparent, rgba(192,154,92,0.4), transparent)",
              }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}