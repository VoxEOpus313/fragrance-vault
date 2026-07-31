import React, { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "wouter"
import { Layers, Sparkles, Heart, Cloud, Wind, Sun, Clock, ChevronRight } from "lucide-react"
import { useListProducts, ProductGender } from "@workspace/api-client-react"

/* ─────────────────────────────────────────────
   Shared palette
───────────────────────────────────────────── */
const PURPLE_TEXT = "rgba(147,51,234,0.75)"
const PURPLE_GRAD = "linear-gradient(160deg, #c084fc 0%, #9333ea 50%, #6d28d9 100%)"

/* ─────────────────────────────────────────────
   Phase + gender types
   closed → opening → inner → inner-expanding → inner-opening → open
───────────────────────────────────────────── */
type Phase = "closed" | "opening" | "inner" | "inner-expanding" | "inner-opening" | "open"
type Gender = "male" | "female" | "unisex"

/* ─────────────────────────────────────────────
   Inner door config
───────────────────────────────────────────── */
const INNER_DOORS: {
  gender: Gender; name: string; symbol: string; label: string
  bg: string; decorColor: string; idx: number
}[] = [
  { gender: "male",   name: "Varón",        symbol: "♂", label: "male",   bg: "#4c4c58", decorColor: "rgba(255,255,255,0.12)", idx: 0 },
  { gender: "female", name: "Viva la Diva", symbol: "♀", label: "female", bg: "#f8f7f4", decorColor: "rgba(0,0,0,0.08)",       idx: 1 },
  { gender: "unisex", name: "Vers Vibes",   symbol: "⚥", label: "unisex", bg: "#ede9fb", decorColor: "rgba(109,40,217,0.15)",  idx: 2 },
]

/* ─────────────────────────────────────────────
   13 sparkle stars for unisex explosion
───────────────────────────────────────────── */
// 4 project palette colors: light purple, main purple, deep purple, pink/fuchsia
const PALETTE = ["#c084fc", "#a78bfa", "#7c3aed", "#e879f9"]
const STAR_DEFS = [
  { char: "✦", color: PALETTE[0], dist: 200, angleDeg: 0,     delay: 0.00, size: 32 },
  { char: "✧", color: PALETTE[1], dist: 260, angleDeg: 27.7,  delay: 0.05, size: 24 },
  { char: "✦", color: PALETTE[2], dist: 170, angleDeg: 55.4,  delay: 0.09, size: 36 },
  { char: "✧", color: PALETTE[3], dist: 240, angleDeg: 83.1,  delay: 0.03, size: 22 },
  { char: "✦", color: PALETTE[0], dist: 210, angleDeg: 110.8, delay: 0.07, size: 28 },
  { char: "✧", color: PALETTE[1], dist: 280, angleDeg: 138.5, delay: 0.02, size: 26 },
  { char: "✦", color: PALETTE[2], dist: 185, angleDeg: 166.2, delay: 0.08, size: 34 },
  { char: "✧", color: PALETTE[3], dist: 250, angleDeg: 193.8, delay: 0.04, size: 22 },
  { char: "✦", color: PALETTE[0], dist: 220, angleDeg: 221.5, delay: 0.10, size: 30 },
  { char: "✧", color: PALETTE[1], dist: 270, angleDeg: 249.2, delay: 0.01, size: 24 },
  { char: "✦", color: PALETTE[2], dist: 160, angleDeg: 276.9, delay: 0.06, size: 38 },
  { char: "✧", color: PALETTE[3], dist: 230, angleDeg: 304.6, delay: 0.03, size: 26 },
  { char: "✦", color: PALETTE[0], dist: 300, angleDeg: 332.3, delay: 0.07, size: 28 },
].map((s) => ({
  ...s,
  tx: Math.cos((s.angleDeg * Math.PI) / 180) * s.dist,
  ty: Math.sin((s.angleDeg * Math.PI) / 180) * s.dist,
}))

/* ─────────────────────────────────────────────
   Outer silver door panel
───────────────────────────────────────────── */
function SilverDoorPanel({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left"
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: isLeft ? "linear-gradient(135deg, #d4d4dc 0%, #c2c2cc 35%, #b6b6c0 65%, #acacb8 100%)" : "linear-gradient(225deg, #d4d4dc 0%, #c2c2cc 35%, #b6b6c0 65%, #acacb8 100%)" }} />
      <div className="absolute pointer-events-none" style={{ inset: "10px", border: "1px solid rgba(70,70,85,0.25)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.5)" }} />
      <div className="absolute pointer-events-none" style={{ inset: "28px", border: "1px solid rgba(70,70,85,0.18)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)" }} />
      <div className="absolute pointer-events-none" style={{ top: "28px", left: "28px", right: "28px", height: "35%", border: "1px solid rgba(70,70,85,0.12)", borderBottom: "none" }} />
      <div className="absolute pointer-events-none" style={{ bottom: "28px", left: "28px", right: "28px", height: "30%", border: "1px solid rgba(70,70,85,0.12)", borderTop: "none" }} />
      <div className="absolute pointer-events-none" style={{ top: "10px", [isLeft ? "left" : "right"]: "10px", width: "24px", height: "24px", borderTop: "2px solid rgba(60,60,75,0.45)", [isLeft ? "borderLeft" : "borderRight"]: "2px solid rgba(60,60,75,0.45)" }} />
      <div className="absolute pointer-events-none" style={{ bottom: "10px", [isLeft ? "left" : "right"]: "10px", width: "24px", height: "24px", borderBottom: "2px solid rgba(60,60,75,0.45)", [isLeft ? "borderLeft" : "borderRight"]: "2px solid rgba(60,60,75,0.45)" }} />
      <div className="absolute pointer-events-none" style={{ top: "32%", left: "15%", right: "15%", height: "1px", background: "linear-gradient(to right, transparent, rgba(60,60,80,0.2), transparent)" }} />
      <div className="absolute pointer-events-none" style={{ top: "68%", left: "15%", right: "15%", height: "1px", background: "linear-gradient(to right, transparent, rgba(60,60,80,0.2), transparent)" }} />
    </div>
  )
}

/* ─────────────────────────────────────────────
   Inner gender door decor
───────────────────────────────────────────── */
function InnerDoorDecor({ bg, decorColor }: { bg: string; decorColor: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg }}>
      <div className="absolute pointer-events-none" style={{ inset: "10px", border: `1px solid ${decorColor}`, boxShadow: `inset 0 0 0 1px ${decorColor}` }} />
      <div className="absolute pointer-events-none" style={{ inset: "28px", border: `1px solid ${decorColor}` }} />
      <div className="absolute pointer-events-none" style={{ top: "28px", left: "28px", right: "28px", height: "35%", border: `1px solid ${decorColor}`, borderBottom: "none" }} />
      <div className="absolute pointer-events-none" style={{ bottom: "28px", left: "28px", right: "28px", height: "30%", border: `1px solid ${decorColor}`, borderTop: "none" }} />
      <div className="absolute pointer-events-none" style={{ top: "32%", left: "15%", right: "15%", height: "1px", background: `linear-gradient(to right, transparent, ${decorColor}, transparent)` }} />
      <div className="absolute pointer-events-none" style={{ top: "68%", left: "15%", right: "15%", height: "1px", background: `linear-gradient(to right, transparent, ${decorColor}, transparent)` }} />
    </div>
  )
}

/* ─────────────────────────────────────────────
   Inner door label
───────────────────────────────────────────── */
function InnerDoorLabel({ name, symbol, label }: { name: string; symbol: string; label: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none select-none px-3">
      <span style={{ fontSize: "clamp(40px, 6vw, 88px)", background: PURPLE_GRAD, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", filter: "drop-shadow(0 0 16px rgba(139,92,246,0.35))", lineHeight: 1 }}>
        {symbol}
      </span>
      <span className="font-serif font-bold text-center leading-tight" style={{ fontSize: "clamp(18px, 2.5vw, 40px)", background: PURPLE_GRAD, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", filter: "drop-shadow(0 0 12px rgba(139,92,246,0.3))" }}>
        {name}
      </span>
      <p className="font-serif tracking-[0.4em] uppercase text-xs font-medium" style={{ color: PURPLE_TEXT }}>
        {label}
      </p>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Fragrance card
───────────────────────────────────────────── */
function FragranceCard({ name, imageUrl, index }: { name: string; brand?: string; imageUrl?: string | null; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 + index * 0.025, duration: 0.4, ease: "easeOut" }}
      className="group relative aspect-square rounded-md overflow-hidden cursor-pointer"
      style={{ background: "rgba(255,255,255,0.55)", border: "1px solid rgba(0,0,0,0.08)", boxShadow: "0 1px 3px rgba(0,0,0,0.07)" }}
      whileHover={{ scale: 1.05, transition: { duration: 0.15 } }}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="w-full h-full object-contain p-[15%] opacity-80 group-hover:opacity-100 transition-opacity" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-1">
          <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(109,40,217,0.18) 0%, rgba(139,92,246,0.1) 100%)", border: "1px solid rgba(109,40,217,0.2)" }}>
            <span className="text-[10px] font-bold" style={{ color: "rgba(109,40,217,0.8)" }}>{name[0]?.toUpperCase()}</span>
          </div>
          <p className="text-[7px] text-center leading-tight line-clamp-2 px-0.5" style={{ color: "rgba(147,51,234,0.55)" }}>{name}</p>
        </div>
      )}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-md" style={{ background: "radial-gradient(ellipse at center, rgba(139,92,246,0.1) 0%, transparent 70%)" }} />
    </motion.div>
  )
}

/* ─────────────────────────────────────────────
   Weather widget
───────────────────────────────────────────── */
function WeatherWidget() {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.1)" }}>
      <Cloud size={13} style={{ color: "rgba(0,0,0,0.55)" }} />
      <span className="text-xs" style={{ color: "rgba(0,0,0,0.75)" }}>Weather unavailable</span>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Pathway card
───────────────────────────────────────────── */
function PathwayCard({ href, icon: Icon, title, description, cta, accent, bg, dark, delay, placeholder }: {
  href: string; icon: React.ElementType; title: string; description: string; cta: string;
  accent: string; bg: string; dark?: boolean; delay: number; placeholder?: boolean
}) {
  const titleColor  = dark ? "rgba(255,255,255,0.92)" : "rgba(20,20,36,0.9)"
  const descColor   = dark ? "rgba(255,255,255,0.55)" : "rgba(80,60,120,0.65)"
  const ctaColor    = dark ? "rgba(255,255,255,0.8)"  : "rgba(147,51,234,0.85)"
  const borderColor = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5, ease: "easeOut" }} className="relative group">
      <Link href={href}>
        <div className="relative rounded-xl p-5 md:p-6 cursor-pointer transition-all duration-300 overflow-hidden h-full" style={{ background: bg, border: `1px solid ${borderColor}`, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl" style={{ background: `radial-gradient(ellipse at top left, ${accent}20 0%, transparent 70%)` }} />
          <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: `${accent}22`, border: `1px solid ${accent}40` }}>
            <Icon size={18} style={{ color: accent }} />
          </div>
          <h3 className="font-serif text-lg font-semibold mb-1.5 leading-snug" style={{ color: titleColor }}>{title}</h3>
          <p className="text-sm leading-relaxed mb-5" style={{ color: descColor }}>{description}</p>
          <div className="flex items-center gap-2">
            {placeholder && (
              <span className="text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full mr-1 inline-block" style={{ background: "rgba(212,160,23,0.12)", border: "1px solid rgba(212,160,23,0.38)" }}>
                <span style={{ background: "linear-gradient(135deg, #b8860b 0%, #ffd700 45%, #ffe87a 60%, #c89800 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Coming Soon</span>
              </span>
            )}
            <span className="text-sm font-medium group-hover:translate-x-1 transition-transform duration-200" style={{ color: ctaColor }}>{cta}</span>
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform duration-200" style={{ color: ctaColor }} />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `linear-gradient(to right, transparent, ${accent}60, transparent)` }} />
        </div>
      </Link>
    </motion.div>
  )
}

/* ─────────────────────────────────────────────
   Star sparkle (unisex explosion)
───────────────────────────────────────────── */
function SparkleStars({ onDone }: { onDone: () => void }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
      {STAR_DEFS.map((star, i) => (
        <motion.span
          key={i}
          className="absolute select-none"
          style={{ fontSize: `${star.size}px`, color: star.color, textShadow: `0 0 12px ${star.color}, 0 0 24px ${star.color}` }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0, rotate: 0 }}
          animate={{
            x: [0, star.tx * 0.4, star.tx],
            y: [0, star.ty * 0.4, star.ty],
            opacity: [0, 1, 1, 0],
            scale: [0, 1.6, 1.2, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 1.3,
            delay: star.delay,
            ease: "easeOut",
            times: [0, 0.3, 0.65, 1],
          }}
          onAnimationComplete={i === 6 ? onDone : undefined}
        >
          {star.char}
        </motion.span>
      ))}
    </div>
  )
}

/* ─────────────────────────────────────────────
   Expanding overlay + gender-specific animation
───────────────────────────────────────────── */
function ExpandingDoorOverlay({
  door,
  phase,
  onExpandDone,
  onOpenDone,
}: {
  door: typeof INNER_DOORS[number]
  phase: Phase
  onExpandDone: () => void
  onOpenDone: () => void
}) {
  const startLeft = `${door.idx * 33.333}%`

  // During inner-expanding: animate from door's 1/3 slot to full width
  // During inner-opening:   run gender animation on the full-width surface
  const isExpanding = phase === "inner-expanding"
  const isOpening   = phase === "inner-opening"

  return (
    <motion.div
      className="absolute top-0 h-full z-20 overflow-hidden"
      // Expansion animation: 1/3-width from door position → full width
      initial={{ left: startLeft, width: "33.333%" }}
      animate={{ left: "0%", width: "100%" }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={isExpanding ? onExpandDone : undefined}
    >
      {/* ─ MALE: full-width door swings left ─ */}
      {door.gender === "male" && (
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: "left center", transformStyle: "preserve-3d", perspective: "1400px" }}
          animate={isOpening ? { rotateY: -92 } : { rotateY: 0 }}
          transition={{ duration: 1.3, ease: [0.25, 0.1, 0.25, 1] }}
          onAnimationComplete={isOpening ? onOpenDone : undefined}
        >
          <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
          <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />
        </motion.div>
      )}

      {/* ─ FEMALE: splits into left + right curtains ─ */}
      {door.gender === "female" && (
        <>
          {/* Left curtain */}
          <motion.div
            className="absolute top-0 left-0 h-full overflow-hidden"
            style={{ width: "50%", transformOrigin: "left center", transformStyle: "preserve-3d", perspective: "1400px" }}
            animate={isOpening ? { rotateY: -92 } : { rotateY: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {/* Full door content visible within the clip */}
            <div className="absolute top-0 left-0 h-full" style={{ width: "200%" }}>
              <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
              <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />
            </div>
          </motion.div>

          {/* Right curtain */}
          <motion.div
            className="absolute top-0 right-0 h-full overflow-hidden"
            style={{ width: "50%", transformOrigin: "right center", transformStyle: "preserve-3d", perspective: "1400px" }}
            animate={isOpening ? { rotateY: 92 } : { rotateY: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
            onAnimationComplete={isOpening ? onOpenDone : undefined}
          >
            {/* Full door content shifted left so right half is visible */}
            <div className="absolute top-0 h-full" style={{ width: "200%", right: 0 }}>
              <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
              <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />
            </div>
          </motion.div>
        </>
      )}

      {/* ─ UNISEX: door fades + star explosion ─ */}
      {door.gender === "unisex" && (
        <>
          <motion.div
            className="absolute inset-0"
            animate={isOpening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeIn" }}
          >
            <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
            <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />
          </motion.div>

          {isOpening && <SparkleStars onDone={onOpenDone} />}
        </>
      )}
    </motion.div>
  )
}

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */
export default function WardrobeEntrance() {
  const [phase, setPhase]           = useState<Phase>("closed")
  const [selectedGender, setGender] = useState<Gender | null>(null)
  const [innerReady, setInnerReady] = useState(false)
  const [now, setNow]               = useState(new Date())

  const genderFilter = selectedGender ? { gender: selectedGender as ProductGender } : {}
  const { data: productsData } = useListProducts(genderFilter)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const hour          = now.getHours()
  const greeting      = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
  const formattedDate = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
  const formattedTime = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })

  const fragrances = (productsData as any)?.data ?? []

  const selectedDoor = useMemo(
    () => INNER_DOORS.find((d) => d.gender === selectedGender) ?? null,
    [selectedGender]
  )

  function handleMainOpen() {
    if (phase === "closed") setPhase("opening")
  }

  function handleMainDoorComplete() {
    if (phase === "opening") {
      setPhase("inner")
      setTimeout(() => setInnerReady(true), 50)
    }
  }

  function handleGenderSelect(g: Gender) {
    if (phase === "inner") {
      setGender(g)
      setPhase("inner-expanding")
    }
  }

  function handleExpandDone() {
    if (phase === "inner-expanding") setPhase("inner-opening")
  }

  function handleOpenDone() {
    if (phase === "inner-opening") setPhase("open")
  }

  const mainDoorOpen = phase !== "closed"

  return (
    <div className="relative w-full overflow-hidden" style={{ height: "100dvh", background: "#c8c8d2" }}>

      {/* ══════════════════════════════════════════
          WARDROBE INTERIOR
      ══════════════════════════════════════════ */}
      <div
        className="absolute inset-0 overflow-y-auto"
        style={{
          background: "linear-gradient(180deg, #dcdce8 0%, #d4d4e0 40%, #d8d8e4 100%)",
          pointerEvents: phase === "open" ? "auto" : "none",
        }}
      >
        <div className="relative min-h-full flex flex-col">
          <motion.div
            className="px-4 md:px-8 pt-8 pb-4 max-w-5xl mx-auto w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "open" ? 1 : 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            <p className="text-center text-xs tracking-[0.35em] uppercase mb-5" style={{ color: "rgba(147,51,234,0.5)" }}>Your Fragrance Wardrobe</p>
            {fragrances.length > 0 ? (
              <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))" }}>
                {fragrances.slice(0, 48).map((product: { id: string; name: string; brand?: string; imageUrl?: string | null }, i: number) => (
                  <Link key={product.id} href={`/collection/${product.id}`}>
                    <FragranceCard name={product.name} brand={product.brand} imageUrl={product.imageUrl} index={i} />
                  </Link>
                ))}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-center py-10">
                <p className="font-serif text-lg" style={{ color: "rgba(147,51,234,0.55)" }}>Your wardrobe awaits.</p>
                <Link href="/add">
                  <motion.button className="mt-4 px-4 py-2 rounded-full text-sm" style={{ background: "rgba(109,40,217,0.1)", border: "1px solid rgba(109,40,217,0.2)", color: "rgba(109,40,217,0.8)" }} whileHover={{ scale: 1.03 }}>Add a fragrance</motion.button>
                </Link>
              </motion.div>
            )}
          </motion.div>

          <motion.div className="max-w-5xl mx-auto w-full px-4 md:px-8 py-2" initial={{ opacity: 0 }} animate={{ opacity: phase === "open" ? 1 : 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
            <div className="w-full h-[1px]" style={{ background: "linear-gradient(to right, transparent, rgba(109,40,217,0.2), rgba(0,0,0,0.08), rgba(109,40,217,0.2), transparent)" }} />
          </motion.div>

          <div className="px-4 md:px-8 py-8 max-w-3xl mx-auto w-full flex-1 flex flex-col">
            <motion.div className="mb-8 text-center" initial={{ opacity: 0, y: 16 }} animate={{ opacity: phase === "open" ? 1 : 0, y: phase === "open" ? 0 : 16 }} transition={{ delay: 0.55, duration: 0.6 }}>
              <p className="font-serif text-3xl md:text-4xl font-semibold mb-1" style={{ color: "rgba(15,15,30,0.9)" }}>{greeting}, Vincent.</p>
              <p className="font-serif text-lg md:text-xl mt-1" style={{ color: "rgba(147,51,234,0.65)" }}>Welcome to your fragrance wardrobe.</p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.1)" }}>
                  <Sun size={13} style={{ color: "rgba(0,0,0,0.55)" }} />
                  <span className="text-xs" style={{ color: "rgba(0,0,0,0.75)" }}>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.1)" }}>
                  <Clock size={13} style={{ color: "rgba(0,0,0,0.55)" }} />
                  <span className="text-xs tabular-nums" style={{ color: "rgba(0,0,0,0.75)" }}>{formattedTime}</span>
                </div>
                <WeatherWidget />
              </div>
            </motion.div>

            <motion.p className="text-center text-sm tracking-[0.15em] uppercase mb-6" style={{ color: "rgba(147,51,234,0.55)" }} initial={{ opacity: 0 }} animate={{ opacity: phase === "open" ? 1 : 0 }} transition={{ delay: 0.75, duration: 0.5 }}>
              How do you want to experience your scent today?
            </motion.p>

            {(() => {
              const gq = selectedGender ? `?gender=${selectedGender}` : ""
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <PathwayCard href={`/collection${gq}`} icon={Sparkles} title="Select a Fragrance" description="Browse and choose from your personal collection." cta="Explore My Collection" accent="#a78bfa" bg="#4c4c58" dark delay={0.85} />
                  <PathwayCard href={`/ai-layering-studio${gq}`} icon={Layers} title="Layer Fragrances" description="Craft your signature scent in the Layering Lab." cta="Create a Layer" accent="#7c3aed" bg="#f8f7f4" delay={0.95} />
                  <PathwayCard href={`/mood${gq}`} icon={Heart} title="Choose a Feeling" description="Let your mood guide you to your perfect fragrance." cta="How Do I Want To Feel?" accent="#7c3aed" bg="#ede9fb" delay={1.05} placeholder />
                </div>
              )
            })()}
            <div className="h-12" />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          OUTER SILVER DOORS
      ══════════════════════════════════════════ */}
      <AnimatePresence>
        {phase !== "open" && (
          <motion.div
            className="absolute inset-0 z-20"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Outer 3-D door pair */}
            <div className="absolute inset-0 flex" style={{ perspective: "1400px", perspectiveOrigin: "50% 40%" }}>
              <motion.div
                className="relative w-1/2 h-full"
                style={{ transformOrigin: "left center", transformStyle: "preserve-3d", cursor: phase === "closed" ? "pointer" : "default" }}
                animate={{ rotateY: mainDoorOpen ? -92 : 0 }}
                transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1] }}
                onAnimationComplete={handleMainDoorComplete}
                onClick={phase === "closed" ? handleMainOpen : undefined}
              >
                <SilverDoorPanel side="left" />
              </motion.div>
              <motion.div
                className="relative w-1/2 h-full"
                style={{ transformOrigin: "right center", transformStyle: "preserve-3d", cursor: phase === "closed" ? "pointer" : "default" }}
                animate={{ rotateY: mainDoorOpen ? 92 : 0 }}
                transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1] }}
                onClick={phase === "closed" ? handleMainOpen : undefined}
              >
                <SilverDoorPanel side="right" />
              </motion.div>
            </div>

            {/* Monogram */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
              animate={{ opacity: phase === "closed" ? 1 : 0, scale: phase === "closed" ? 1 : 0.92 }}
              transition={{ duration: 0.35 }}
            >
              <div className="flex flex-col items-center gap-4">
                <span className="font-serif font-bold select-none leading-none" style={{ fontSize: "clamp(96px, 18vw, 220px)", background: PURPLE_GRAD, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", filter: "drop-shadow(0 0 32px rgba(139,92,246,0.4)) drop-shadow(0 0 8px rgba(139,92,246,0.25))" }}>V</span>
                <p className="font-serif tracking-[0.5em] uppercase text-sm font-bold" style={{ color: PURPLE_TEXT }}>Vincere</p>
                <p className="text-xs tracking-[0.25em] uppercase" style={{ color: "rgba(147,51,234,0.55)" }}>Your Fragrance Wardrobe</p>
              </div>
            </motion.div>

            {/* Tap prompt */}
            <motion.div
              className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none z-30"
              animate={{ opacity: phase === "closed" ? [0.5, 0.9, 0.5] : 0 }}
              transition={phase === "closed" ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ border: "1px solid rgba(147,51,234,0.25)", background: "rgba(147,51,234,0.07)" }}>
                <Wind size={14} style={{ color: "rgba(147,51,234,0.6)" }} />
              </div>
              <p className="text-xs tracking-[0.3em] uppercase" style={{ color: "rgba(147,51,234,0.55)" }}>tap to open</p>
            </motion.div>

            {/* ─────────────────────────────────────────
                INNER GENDER DOORS
            ───────────────────────────────────────── */}
            <AnimatePresence>
              {(phase === "inner" || phase === "inner-expanding" || phase === "inner-opening") && innerReady && (
                <motion.div
                  className="absolute inset-0 z-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45 }}
                >
                  {/* ── The three idle flex doors (visible in "inner" phase only) ── */}
                  <div className="absolute inset-0 flex">
                    {INNER_DOORS.map((door, idx) => {
                      const isPicked = phase !== "inner"  // any door was clicked
                      return (
                        <motion.div
                          key={door.gender}
                          className="relative h-full"
                          style={{ width: "33.333%", cursor: phase === "inner" ? "pointer" : "default" }}
                          animate={isPicked ? { opacity: 0 } : { opacity: 1 }}
                          transition={{ duration: 0.25, ease: "easeIn" }}
                          onClick={() => handleGenderSelect(door.gender)}
                        >
                          <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
                          <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />

                          {/* Hover shimmer */}
                          {phase === "inner" && (
                            <motion.div
                              className="absolute inset-0 pointer-events-none"
                              initial={{ opacity: 0 }}
                              whileHover={{ opacity: 1 }}
                              style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(139,92,246,0.12) 0%, transparent 70%)" }}
                            />
                          )}

                          {/* Divider */}
                          {idx < 2 && (
                            <div className="absolute top-0 right-0 w-[1px] h-full" style={{ background: "rgba(100,80,140,0.2)" }} />
                          )}
                        </motion.div>
                      )
                    })}
                  </div>

                  {/* ── Expanding overlay (appears once a door is chosen) ── */}
                  {selectedDoor && (phase === "inner-expanding" || phase === "inner-opening") && (
                    <ExpandingDoorOverlay
                      door={selectedDoor}
                      phase={phase}
                      onExpandDone={handleExpandDone}
                      onOpenDone={handleOpenDone}
                    />
                  )}

                  {/* Choose prompt */}
                  <motion.div
                    className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none"
                    animate={{ opacity: phase === "inner" ? [0.5, 0.9, 0.5] : 0 }}
                    transition={phase === "inner" ? { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 } : { duration: 0.2 }}
                  >
                    <p className="text-xs tracking-[0.3em] uppercase" style={{ color: "rgba(147,51,234,0.55)" }}>choose your fragrance line</p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
