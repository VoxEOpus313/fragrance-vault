import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "wouter"
import { Layers, Sparkles, Heart, Cloud, Wind, Sun, Clock, Thermometer, ChevronRight } from "lucide-react"
import { useListProducts } from "@workspace/api-client-react"

/* ─────────────────────────────────────────────
   Door panel component
───────────────────────────────────────────── */
function DoorPanel({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left"
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base lacquer */}
      <div
        className="absolute inset-0"
        style={{
          background: isLeft
            ? "linear-gradient(135deg, #252528 0%, #1a1a1c 40%, #111112 70%, #080809 100%)"
            : "linear-gradient(225deg, #252528 0%, #1a1a1c 40%, #111112 70%, #080809 100%)",
        }}
      />
      {/* Primary gloss highlight */}
      <div
        className="absolute inset-0"
        style={{
          background: isLeft
            ? "linear-gradient(160deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 30%, transparent 60%)"
            : "linear-gradient(20deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 30%, transparent 60%)",
        }}
      />
      {/* Secondary softer highlight */}
      <div
        className="absolute inset-0"
        style={{
          background: isLeft
            ? "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.05) 0%, transparent 60%)"
            : "radial-gradient(ellipse at 70% 20%, rgba(255,255,255,0.05) 0%, transparent 60%)",
        }}
      />
      {/* Outer frame */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: "10px",
          border: "1px solid rgba(255,255,255,0.18)",
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.8)",
        }}
      />
      {/* Inner recessed panel */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: "28px",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      />
      {/* Upper panel detail */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "28px",
          left: "28px",
          right: "28px",
          height: "35%",
          border: "1px solid rgba(255,255,255,0.06)",
          borderBottom: "none",
        }}
      />
      {/* Lower panel detail */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: "28px",
          left: "28px",
          right: "28px",
          height: "30%",
          border: "1px solid rgba(255,255,255,0.06)",
          borderTop: "none",
        }}
      />

      {/* Silver corner accents */}
      {/* Top-outer */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "10px",
          [isLeft ? "left" : "right"]: "10px",
          width: "24px",
          height: "24px",
          borderTop: "2px solid rgba(200,200,210,0.35)",
          [isLeft ? "borderLeft" : "borderRight"]: "2px solid rgba(200,200,210,0.35)",
        }}
      />
      {/* Bottom-outer */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: "10px",
          [isLeft ? "left" : "right"]: "10px",
          width: "24px",
          height: "24px",
          borderBottom: "2px solid rgba(200,200,210,0.35)",
          [isLeft ? "borderLeft" : "borderRight"]: "2px solid rgba(200,200,210,0.35)",
        }}
      />
      {/* Inner seam edge — thin silver strip on the center edge */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none"
        style={{
          [isLeft ? "right" : "left"]: 0,
          width: "2px",
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(180,180,190,0.4) 25%, rgba(220,220,230,0.5) 50%, rgba(180,180,190,0.4) 75%, transparent 100%)",
        }}
      />
      {/* Subtle horizontal bar decorations */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "32%",
          left: "15%",
          right: "15%",
          height: "1px",
          background:
            "linear-gradient(to right, transparent, rgba(255,255,255,0.12), transparent)",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          top: "68%",
          left: "15%",
          right: "15%",
          height: "1px",
          background:
            "linear-gradient(to right, transparent, rgba(255,255,255,0.12), transparent)",
        }}
      />
    </div>
  )
}

/* ─────────────────────────────────────────────
   Fragrance card (tiny display case card)
───────────────────────────────────────────── */
function FragranceCard({
  name,
  brand,
  imageUrl,
  index,
}: {
  name: string
  brand?: string
  imageUrl?: string | null
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 + index * 0.025, duration: 0.4, ease: "easeOut" }}
      className="group relative aspect-square rounded-md overflow-hidden cursor-pointer"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
      whileHover={{ scale: 1.05, transition: { duration: 0.15 } }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-contain p-[15%] opacity-80 group-hover:opacity-100 transition-opacity"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-1">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(139,92,246,0.4) 0%, rgba(109,40,217,0.2) 100%)",
              border: "1px solid rgba(139,92,246,0.3)",
            }}
          >
            <span
              className="text-[10px] font-bold"
              style={{ color: "rgba(196,162,255,0.9)" }}
            >
              {name[0]?.toUpperCase()}
            </span>
          </div>
          <p
            className="text-[7px] text-center leading-tight line-clamp-2 px-0.5"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            {name}
          </p>
        </div>
      )}
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(139,92,246,0.15) 0%, transparent 70%)",
        }}
      />
    </motion.div>
  )
}

/* ─────────────────────────────────────────────
   Weather placeholder widget
───────────────────────────────────────────── */
function WeatherWidget() {
  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <Cloud size={13} style={{ color: "rgba(255,255,255,0.4)" }} />
      <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
        Weather unavailable
      </span>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Pathway card
───────────────────────────────────────────── */
function PathwayCard({
  href,
  icon: Icon,
  title,
  description,
  cta,
  accent,
  delay,
  placeholder,
}: {
  href: string
  icon: React.ElementType
  title: string
  description: string
  cta: string
  accent: string
  delay: number
  placeholder?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className="relative group"
    >
      <Link href={href}>
        <div
          className="relative rounded-xl p-5 md:p-6 cursor-pointer transition-all duration-300 overflow-hidden h-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Hover glow overlay */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
            style={{
              background: `radial-gradient(ellipse at top left, ${accent}18 0%, transparent 70%)`,
            }}
          />
          {/* Icon */}
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
            style={{
              background: `${accent}18`,
              border: `1px solid ${accent}30`,
            }}
          >
            <Icon size={18} style={{ color: accent }} />
          </div>
          {/* Content */}
          <h3
            className="font-serif text-lg font-semibold mb-1.5 leading-snug"
            style={{ color: "rgba(255,255,255,0.92)" }}
          >
            {title}
          </h3>
          <p
            className="text-sm leading-relaxed mb-5"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            {description}
          </p>
          {/* CTA */}
          <div className="flex items-center gap-2">
            {placeholder && (
              <span
                className="text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full mr-1"
                style={{
                  background: "rgba(251,191,36,0.12)",
                  border: "1px solid rgba(251,191,36,0.25)",
                  color: "rgba(251,191,36,0.7)",
                }}
              >
                Coming Soon
              </span>
            )}
            <span
              className="text-sm font-medium group-hover:translate-x-1 transition-transform duration-200"
              style={{ color: accent }}
            >
              {cta}
            </span>
            <ChevronRight
              size={14}
              className="group-hover:translate-x-1 transition-transform duration-200"
              style={{ color: accent }}
            />
          </div>
          {/* Bottom border accent */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `linear-gradient(to right, transparent, ${accent}60, transparent)`,
            }}
          />
        </div>
      </Link>
    </motion.div>
  )
}

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */
type Phase = "closed" | "opening" | "open"

export default function WardrobeEntrance() {
  const [phase, setPhase] = useState<Phase>("closed")
  const [now, setNow] = useState(new Date())
  const { data: productsData } = useListProducts({})

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const hour = now.getHours()
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })

  const fragrances = (productsData as any)?.data ?? []

  function handleOpen() {
    if (phase === "closed") setPhase("opening")
  }

  function handleDoorAnimComplete() {
    if (phase === "opening") setPhase("open")
  }

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: "100dvh", background: "#08080a" }}
    >
      {/* ═══════════════════════════════════════════
          WARDROBE INTERIOR CONTENT (always rendered
          behind the doors, scrollable once open)
      ═══════════════════════════════════════════ */}
      <div
        className="absolute inset-0 overflow-y-auto"
        style={{
          background:
            "linear-gradient(180deg, #0c0b14 0%, #100d1e 30%, #0e0b1a 60%, #12101c 100%)",
          pointerEvents: phase === "open" ? "auto" : "none",
        }}
      >
        {/* Star-field subtle texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 10%, rgba(139,92,246,0.08) 0%, transparent 40%), radial-gradient(circle at 80% 60%, rgba(79,70,229,0.06) 0%, transparent 40%)",
          }}
        />

        <div className="relative min-h-full flex flex-col">
          {/* ── Fragrance Wall ── */}
          <motion.div
            className="px-4 md:px-8 pt-8 pb-4 max-w-5xl mx-auto w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "open" ? 1 : 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            <p
              className="text-center text-xs tracking-[0.35em] uppercase mb-5"
              style={{ color: "rgba(255,255,255,0.2)" }}
            >
              Your Fragrance Wardrobe
            </p>
            {fragrances.length > 0 ? (
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))",
                }}
              >
                {fragrances.slice(0, 48).map(
                  (
                    product: {
                      id: string
                      name: string
                      brand?: string
                      imageUrl?: string | null
                    },
                    i: number
                  ) => (
                    <Link key={product.id} href={`/collection/${product.id}`}>
                      <FragranceCard
                        name={product.name}
                        brand={product.brand}
                        imageUrl={product.imageUrl}
                        index={i}
                      />
                    </Link>
                  )
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center py-10"
              >
                <p
                  className="font-serif text-lg"
                  style={{ color: "rgba(255,255,255,0.25)" }}
                >
                  Your wardrobe awaits.
                </p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "rgba(255,255,255,0.15)" }}
                >
                  Add your first fragrance to begin.
                </p>
                <Link href="/add">
                  <motion.button
                    className="mt-4 px-4 py-2 rounded-full text-sm"
                    style={{
                      background: "rgba(139,92,246,0.15)",
                      border: "1px solid rgba(139,92,246,0.3)",
                      color: "rgba(196,162,255,0.8)",
                    }}
                    whileHover={{ scale: 1.03 }}
                  >
                    Add a fragrance
                  </motion.button>
                </Link>
              </motion.div>
            )}
          </motion.div>

          {/* ── Divider ── */}
          <motion.div
            className="max-w-5xl mx-auto w-full px-4 md:px-8 py-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "open" ? 1 : 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <div
              className="w-full h-[1px]"
              style={{
                background:
                  "linear-gradient(to right, transparent, rgba(139,92,246,0.25), rgba(255,255,255,0.08), rgba(139,92,246,0.25), transparent)",
              }}
            />
          </motion.div>

          {/* ── Greeting & Pathways ── */}
          <div className="px-4 md:px-8 py-8 max-w-3xl mx-auto w-full flex-1 flex flex-col">
            {/* Greeting */}
            <motion.div
              className="mb-8 text-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: phase === "open" ? 1 : 0, y: phase === "open" ? 0 : 16 }}
              transition={{ delay: 0.55, duration: 0.6 }}
            >
              <p
                className="font-serif text-3xl md:text-4xl font-semibold mb-1"
                style={{ color: "rgba(255,255,255,0.92)" }}
              >
                {greeting}, Vincent.
              </p>
              <p
                className="font-serif text-lg md:text-xl mt-1"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Welcome to your fragrance wardrobe.
              </p>

              {/* Date / Time / Weather row */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <Sun size={13} style={{ color: "rgba(251,191,36,0.7)" }} />
                  <span
                    className="text-xs"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    {formattedDate}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <Clock size={13} style={{ color: "rgba(139,92,246,0.8)" }} />
                  <span
                    className="text-xs tabular-nums"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    {formattedTime}
                  </span>
                </div>
                <WeatherWidget />
              </div>
            </motion.div>

            {/* How do you want to experience your scent today? */}
            <motion.p
              className="text-center text-sm tracking-[0.15em] uppercase mb-6"
              style={{ color: "rgba(255,255,255,0.3)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "open" ? 1 : 0 }}
              transition={{ delay: 0.75, duration: 0.5 }}
            >
              How do you want to experience your scent today?
            </motion.p>

            {/* Pathway cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PathwayCard
                href="/collection"
                icon={Sparkles}
                title="Select a Fragrance"
                description="Browse and choose from your personal collection."
                cta="Explore My Collection"
                accent="#a78bfa"
                delay={0.85}
              />
              <PathwayCard
                href="/ai-layering-studio"
                icon={Layers}
                title="Layer Fragrances"
                description="Craft your signature scent in the Layering Lab."
                cta="Create a Layer"
                accent="#67e8f9"
                delay={0.95}
              />
              <PathwayCard
                href="/mood"
                icon={Heart}
                title="Choose a Feeling"
                description="Let your mood guide you to your perfect fragrance."
                cta="How Do I Want To Feel?"
                accent="#f9a8d4"
                delay={1.05}
                placeholder
              />
            </div>

            {/* Bottom padding */}
            <div className="h-12" />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          WARDROBE DOORS
      ═══════════════════════════════════════════ */}
      <AnimatePresence>
        {phase !== "open" && (
          <motion.div
            className="absolute inset-0 z-20 cursor-pointer"
            onClick={handleOpen}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {/* 3D perspective container */}
            <div
              className="absolute inset-0 flex"
              style={{ perspective: "1400px", perspectiveOrigin: "50% 40%" }}
            >
              {/* Left Door */}
              <motion.div
                className="relative w-1/2 h-full"
                style={{
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                }}
                animate={{
                  rotateY: phase === "opening" ? -92 : 0,
                }}
                transition={{
                  duration: 1.4,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                onAnimationComplete={handleDoorAnimComplete}
              >
                <DoorPanel side="left" />
              </motion.div>

              {/* Right Door */}
              <motion.div
                className="relative w-1/2 h-full"
                style={{
                  transformOrigin: "right center",
                  transformStyle: "preserve-3d",
                }}
                animate={{
                  rotateY: phase === "opening" ? 92 : 0,
                }}
                transition={{
                  duration: 1.4,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
              >
                <DoorPanel side="right" />
              </motion.div>
            </div>

            {/* Center seam */}
            <div
              className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 pointer-events-none z-30"
              style={{
                width: "2px",
                background:
                  "linear-gradient(to bottom, transparent 0%, rgba(200,200,215,0.45) 20%, rgba(220,220,235,0.55) 50%, rgba(200,200,215,0.45) 80%, transparent 100%)",
              }}
            />

            {/* Purple "V" monogram — centered on the doors */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
              animate={{ opacity: phase === "opening" ? 0 : 1, scale: phase === "opening" ? 0.92 : 1 }}
              transition={{ duration: 0.35 }}
            >
              <div className="flex flex-col items-center gap-4">
                <span
                  className="font-serif font-bold select-none leading-none"
                  style={{
                    fontSize: "clamp(96px, 18vw, 220px)",
                    background:
                      "linear-gradient(160deg, #c084fc 0%, #9333ea 50%, #6d28d9 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    filter:
                      "drop-shadow(0 0 48px rgba(139,92,246,0.55)) drop-shadow(0 0 12px rgba(139,92,246,0.35))",
                  }}
                >
                  V
                </span>
                <p
                  className="font-serif tracking-[0.5em] uppercase text-sm"
                  style={{ color: "rgba(255,255,255,0.22)" }}
                >
                  Vincere
                </p>
              </div>
            </motion.div>

            {/* "Tap to open" prompt — pulsing */}
            <motion.div
              className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none z-30"
              animate={{ opacity: phase === "opening" ? 0 : [0.4, 0.8, 0.4] }}
              transition={
                phase === "opening"
                  ? { duration: 0.2 }
                  : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                <Wind size={14} style={{ color: "rgba(255,255,255,0.4)" }} />
              </div>
              <p
                className="text-xs tracking-[0.3em] uppercase"
                style={{ color: "rgba(255,255,255,0.25)" }}
              >
                tap to open
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
