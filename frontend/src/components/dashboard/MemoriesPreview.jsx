import { motion } from "framer-motion"
import { ArrowRight, Image } from "lucide-react"
import { useNavigate } from "react-router-dom"

function MemoryCard({ memory, large = false }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className={`glass-card overflow-hidden cursor-pointer group
                  ${large ? "col-span-2 row-span-2" : ""}`}
    >
      {/* Image placeholder */}
      <div
        className={`w-full bg-hero-gradient flex items-center justify-center
                    ${large ? "h-56" : "h-36"} relative overflow-hidden`}
      >
        {memory?.image ? (
          <img
            src={memory.image}
            alt={memory.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-blush-mid">
            <Image size={large ? 32 : 20} strokeWidth={1.2} />
          </div>
        )}
        {/* Date badge */}
        {memory?.date && (
          <div className="absolute top-3 left-3 px-2.5 py-1
                          bg-white/80 backdrop-blur-sm rounded-lg
                          text-xs font-sans text-wine/60">
            {memory.date}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className={`font-display text-wine-deep font-medium mb-1
                        ${large ? "text-xl" : "text-base"}`}>
          {memory?.title ?? "A quiet moment"}
        </h3>
        {memory?.description && (
          <p className="text-xs font-sans text-wine/50 leading-relaxed line-clamp-2">
            {memory.description}
          </p>
        )}
      </div>
    </motion.div>
  )
}

// Placeholder memories when none exist
const PLACEHOLDERS = [
  { title: "Your first memory", description: "Add your first memory to get started.", date: null },
  { title: "A beautiful moment", description: null, date: null },
  { title: "Something to remember", description: null, date: null },
]

export default function MemoriesPreview({ memories = [] }) {
  const navigate = useNavigate()
  const displayMemories = memories.length > 0 ? memories.slice(0, 3) : PLACEHOLDERS

  return (
    <section className="px-8 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="section-eyebrow mb-1">A few moments from us</p>
          <h2 className="font-display text-2xl text-wine-deep">Our Memories</h2>
        </div>
        <button
          onClick={() => navigate("/memories")}
          className="btn-ghost flex items-center gap-1.5 text-xs"
        >
          See all <ArrowRight size={12} />
        </button>
      </div>

      {/* Masonry-inspired grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-auto">
        {/* Large card */}
        <MemoryCard memory={displayMemories[0]} large />

        {/* Small cards */}
        <div className="flex flex-col gap-4">
          {displayMemories.slice(1).map((memory, i) => (
            <MemoryCard key={i} memory={memory} />
          ))}
        </div>
      </div>
    </section>
  )
}
