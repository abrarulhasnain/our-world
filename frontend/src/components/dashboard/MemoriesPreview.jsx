import { motion } from "framer-motion"
import { Camera } from "lucide-react"
import { useNavigate } from "react-router-dom"

function MemoryCard({ memory }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="glass-card overflow-hidden inline-block w-full"
      style={{ breakInside: "avoid", marginBottom: "1rem" }}
    >
      <div style={{ position: "relative", overflow: "hidden" }}>
        {memory?.image ? (
          <img src={memory.image} alt={memory.title} className="w-full object-cover" style={{ maxHeight: "220px" }} />
        ) : (
          <div style={{ height: "130px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, var(--color-blush-light), var(--color-ivory))" }}>
            <Camera size={22} style={{ color: "rgb(var(--rose-rgb) / 0.5)" }} />
          </div>
        )}
        {memory?.date && (
          <div className="glass-card" style={{ position: "absolute", top: "0.6rem", left: "0.6rem", padding: "0.25rem 0.6rem", fontSize: "0.7rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.55, var(--min-alpha)))" }}>
            {memory.date}
          </div>
        )}
      </div>
      <div style={{ padding: "0.9rem 1rem 1rem" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--color-wine-deep)", marginBottom: "0.25rem" }}>
          {memory?.title ?? "A quiet moment"}
        </h3>
        {memory?.description && (
          <p style={{ fontSize: "0.8rem", fontFamily: "var(--font-sans)", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", lineHeight: 1.5 }}>
            {memory.description}
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default function MemoriesPreview({ memories = [] }) {
  const navigate = useNavigate()

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
    >
      <p className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>
        Our Memories
      </p>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--color-wine-deep)", marginBottom: "1.1rem" }}>
        Recent Moments
      </h2>

      {memories.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card"
          style={{
            padding: "2.5rem 1.5rem",
            textAlign: "center",
            border: "2px dashed rgba(246,181,200,0.7)",
            borderRadius: "1.25rem",
          }}
        >
          <div style={{
            width: "3rem", height: "3rem", borderRadius: "1rem",
            background: "linear-gradient(135deg, var(--color-blush-light), var(--color-blush))",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 1rem",
          }}>
            <Camera size={20} style={{ color: "var(--color-rose)" }} />
          </div>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.9rem", color: "rgb(var(--wine-rgb) / max(0.5, var(--min-alpha)))", marginBottom: "1.25rem" }}>
            Your memories will appear here
          </p>
          <button onClick={() => navigate("/memories")} className="btn-primary">
            Add First Memory
          </button>
        </motion.div>
      ) : (
        <div style={{ columns: 2, columnGap: "1rem" }}>
          {memories.map((memory, i) => (
            <MemoryCard key={i} memory={memory} />
          ))}
        </div>
      )}
    </motion.section>
  )
}