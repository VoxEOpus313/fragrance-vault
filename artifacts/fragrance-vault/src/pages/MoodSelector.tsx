import React from "react"
import { motion } from "framer-motion"
import { Link } from "wouter"
import { ArrowLeft, Sparkles } from "lucide-react"

const MOODS = [
  {
    label: "Confident",
    emoji: "⚡",
    description: "Bold, assertive, powerful",
    accent: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.2)",
  },
  {
    label: "Sexy",
    emoji: "🔥",
    description: "Warm, magnetic, alluring",
    accent: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.2)",
  },
  {
    label: "Fresh",
    emoji: "🌿",
    description: "Clean, crisp, invigorating",
    accent: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.2)",
  },
  {
    label: "Professional",
    emoji: "💼",
    description: "Refined, composed, poised",
    accent: "#6366f1",
    bg: "rgba(99,102,241,0.08)",
    border: "rgba(99,102,241,0.2)",
  },
  {
    label: "Relaxed",
    emoji: "🌙",
    description: "Calm, soft, unhurried",
    accent: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.2)",
  },
  {
    label: "Luxurious",
    emoji: "✨",
    description: "Rich, opulent, indulgent",
    accent: "#d97706",
    bg: "rgba(217,119,6,0.08)",
    border: "rgba(217,119,6,0.2)",
  },
  {
    label: "Mysterious",
    emoji: "🌑",
    description: "Dark, intriguing, enigmatic",
    accent: "#a855f7",
    bg: "rgba(168,85,247,0.08)",
    border: "rgba(168,85,247,0.2)",
  },
  {
    label: "Bold",
    emoji: "🦁",
    description: "Fierce, daring, unforgettable",
    accent: "#f97316",
    bg: "rgba(249,115,22,0.08)",
    border: "rgba(249,115,22,0.2)",
  },
]

export default function MoodSelector() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="space-y-3">
        <Link href="/">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2">
            <ArrowLeft size={14} />
            Back to wardrobe
          </button>
        </Link>
        <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight">
          How Do You Want To Feel?
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl">
          Choose a mood and we'll find the perfect fragrance to match your desired identity and projection.
        </p>
        {/* Coming soon banner */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
          style={{
            background: "rgba(251,191,36,0.08)",
            border: "1px solid rgba(251,191,36,0.2)",
            color: "rgba(251,191,36,0.85)",
          }}
        >
          <Sparkles size={14} />
          Mood-based recommendations — coming soon
        </div>
      </header>

      {/* Mood grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {MOODS.map((mood, i) => (
          <motion.div
            key={mood.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: "easeOut" }}
          >
            <div
              className="relative rounded-xl p-5 cursor-not-allowed group overflow-hidden transition-all duration-300 h-full"
              style={{
                background: mood.bg,
                border: `1px solid ${mood.border}`,
              }}
            >
              {/* Coming soon overlay */}
              <div
                className="absolute top-3 right-3 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full"
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                Soon
              </div>

              <div className="text-3xl mb-3 leading-none select-none">
                {mood.emoji}
              </div>
              <h3
                className="font-serif text-lg font-semibold mb-1"
                style={{ color: mood.accent }}
              >
                {mood.label}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {mood.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Placeholder note */}
      <div className="max-w-xl mx-auto text-center pt-4 pb-8">
        <p className="text-sm text-muted-foreground">
          This feature will recommend fragrances based on your desired identity and projection —
          matching the right scent to how you want to show up in the world.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <Link href="/wear-today">
            <button
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all"
              style={{
                background: "rgba(139,92,246,0.15)",
                border: "1px solid rgba(139,92,246,0.3)",
                color: "rgba(196,162,255,0.9)",
              }}
            >
              Try Wear Today instead →
            </button>
          </Link>
          <Link href="/collection">
            <button
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all text-muted-foreground"
              style={{
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              Browse my collection
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
