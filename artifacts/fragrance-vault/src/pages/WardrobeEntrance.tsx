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

// 65 stars across 5 concentric rings, evenly spaced in angle
const RINGS = [100, 160, 215, 265, 310]
const STAR_DEFS = Array.from({ length: 65 }, (_, i) => {
  const angleDeg = (i * 360) / 65
  const rad = (angleDeg * Math.PI) / 180
  const dist = RINGS[i % RINGS.length]
  return {
    char:     i % 2 === 0 ? "✦" : "✧",
    color:    PALETTE[i % 4],
    dist,
    angleDeg,
    delay:    (i % 13) * 0.011,
    size:     18 + (i % 5) * 5,   // 18 22 27 32 37 cycling
    tx:       Math.cos(rad) * dist,
    ty:       Math.sin(rad) * dist,
  }
})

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
   Bank vault door (male) — combination lock spin + swing
───────────────────────────────────────────── */
function VaultDoor({ isOpening, onDone }: { isOpening: boolean; onDone: () => void }) {
  const [spinDone, setSpinDone] = useState(false)
  const [glowing, setGlowing]   = useState(false)

  return (
    <motion.div
      className="absolute inset-0"
      style={{
        background: "linear-gradient(160deg, #2e2e3c 0%, #252533 50%, #1e1e2a 100%)",
        transformOrigin: "left center",
        transformStyle: "preserve-3d",
        perspective: "1400px",
      }}
      animate={spinDone ? { rotateY: -92 } : { rotateY: 0 }}
      transition={{ duration: 1.5, ease: [0.25, 0.1, 0.25, 1] }}
      onAnimationComplete={() => { if (spinDone) onDone() }}
    >
      {/* Heavy steel door frame */}
      <div className="absolute pointer-events-none" style={{
        inset: 0,
        border: "10px solid #3a3a4a",
        boxShadow: "inset 0 0 0 2px #5a5a6a, inset 0 0 0 5px #2a2a38, inset 0 0 0 6px #4a4a5a",
      }} />
      {/* Inner panel */}
      <div className="absolute pointer-events-none" style={{
        inset: "32px",
        border: "3px solid #323242",
        boxShadow: "inset 0 0 0 1px #4a4a5a",
      }} />

      {/* "VINCERE" stamped at top */}
      <div style={{
        position: "absolute", top: 52, left: "50%", transform: "translateX(-50%)",
        fontSize: 11, letterSpacing: "0.55em", textTransform: "uppercase",
        color: "rgba(120,120,150,0.5)", fontFamily: "serif", whiteSpace: "nowrap",
        userSelect: "none",
      }}>VINCERE</div>

      {/* Corner + mid rivets */}
      {[
        { top: 18, left: 18 }, { top: 18, right: 18 },
        { bottom: 18, left: 18 }, { bottom: 18, right: 18 },
        { top: "calc(50% - 9px)", left: 18 }, { top: "calc(50% - 9px)", right: 18 },
      ].map((pos, i) => (
        <div key={i} className="absolute pointer-events-none" style={{
          ...pos,
          width: 18, height: 18, borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #6a6a7a, #2a2a3a)",
          boxShadow: "0 2px 6px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.08)",
        }} />
      ))}

      {/* Right locking bolts (3) — slide right on unlock */}
      {[0.25, 0.5, 0.75].map((yFrac, i) => (
        <motion.div key={`rb${i}`} className="absolute" style={{
          right: 0, top: `${yFrac * 100}%`, transform: "translateY(-50%)",
          width: 52, height: 22,
          background: "linear-gradient(90deg, #2a2a3a 0%, #5a5a6a 35%, #9a9aaa 65%, #7a7a8a 100%)",
          borderRadius: "4px 0 0 4px",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), 0 2px 8px rgba(0,0,0,0.5)",
        }}
          animate={spinDone ? { x: 60 } : { x: 0 }}
          transition={{ duration: 0.38, delay: i * 0.08, ease: [0.4, 0, 1, 1] }}
        />
      ))}

      {/* Left locking bolts (2) — slide left on unlock */}
      {[0.32, 0.68].map((yFrac, i) => (
        <motion.div key={`lb${i}`} className="absolute" style={{
          left: 0, top: `${yFrac * 100}%`, transform: "translateY(-50%)",
          width: 44, height: 18,
          background: "linear-gradient(270deg, #2a2a3a 0%, #5a5a6a 35%, #9a9aaa 65%, #7a7a8a 100%)",
          borderRadius: "0 4px 4px 0",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), 0 2px 8px rgba(0,0,0,0.5)",
        }}
          animate={spinDone ? { x: -52 } : { x: 0 }}
          transition={{ duration: 0.38, delay: i * 0.08, ease: [0.4, 0, 1, 1] }}
        />
      ))}

      {/* ── Combination dial ── */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -56%)",
      }}>
        {/* Outer bezel */}
        <div style={{
          width: "clamp(150px, 23vw, 230px)", height: "clamp(150px, 23vw, 230px)",
          borderRadius: "50%", position: "relative",
          background: "radial-gradient(circle at 35% 30%, #5e5e6e, #28283a)",
          border: "4px solid #4a4a5a",
          boxShadow: "0 8px 36px rgba(0,0,0,0.85), inset 0 2px 5px rgba(255,255,255,0.07), 0 0 0 2px #1a1a28",
        }}>
          {/* Fixed indicator arrow at 12 o'clock */}
          <div style={{
            position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)",
            width: 0, height: 0,
            borderLeft: "8px solid transparent", borderRight: "8px solid transparent",
            borderBottom: "16px solid #c084fc",
            filter: "drop-shadow(0 0 8px rgba(192,132,252,0.9))",
          }} />

          {/* Spinning dial disc */}
          <motion.div
            style={{
              position: "absolute", inset: 10, borderRadius: "50%",
              background: "radial-gradient(circle at 40% 36%, #32324a, #14141e)",
              border: "2px solid #3a3a4a",
              overflow: "hidden",
            }}
            animate={isOpening && !spinDone
              ? { rotate: [0, 1100, 390, 730] }
              : { rotate: 0 }}
            transition={isOpening && !spinDone
              ? { duration: 3.2, ease: "easeInOut", times: [0, 0.42, 0.72, 1] }
              : { duration: 0 }}
            onAnimationComplete={() => {
              if (isOpening && !spinDone) {
                setGlowing(true)
                setTimeout(() => setSpinDone(true), 320)
              }
            }}
          >
            {/* Tick marks + numbers on spinning face */}
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
              viewBox="0 0 160 160">
              {/* 40 ticks every 9° */}
              {Array.from({ length: 40 }, (_, i) => {
                const rad = ((i * 9) - 90) * Math.PI / 180
                const isMajor = i % 4 === 0
                const rO = 76, rI = isMajor ? 63 : 70
                return (
                  <line key={i}
                    x1={80 + rO * Math.cos(rad)} y1={80 + rO * Math.sin(rad)}
                    x2={80 + rI * Math.cos(rad)} y2={80 + rI * Math.sin(rad)}
                    stroke={isMajor ? "#9a9aaa" : "#3e3e52"}
                    strokeWidth={isMajor ? 2.5 : 1}
                  />
                )
              })}
              {/* Numbers 0–90 at every 4th tick (36° apart) */}
              {Array.from({ length: 10 }, (_, i) => {
                const rad = ((i * 36) - 90) * Math.PI / 180
                const r = 52
                return (
                  <text key={i}
                    x={80 + r * Math.cos(rad)} y={80 + r * Math.sin(rad)}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize="10" fill="#7a7a9a" fontFamily="monospace" fontWeight="bold"
                  >{i * 10}</text>
                )
              })}
              {/* 8 radial spokes near center */}
              {Array.from({ length: 8 }, (_, i) => {
                const rad = (i * 45) * Math.PI / 180
                return (
                  <line key={i}
                    x1={80 + 14 * Math.cos(rad)} y1={80 + 14 * Math.sin(rad)}
                    x2={80 + 32 * Math.cos(rad)} y2={80 + 32 * Math.sin(rad)}
                    stroke="#3a3a52" strokeWidth={2}
                  />
                )
              })}
            </svg>
            {/* Center hub knob */}
            <div style={{
              position: "absolute", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: 28, height: 28, borderRadius: "50%",
              background: "radial-gradient(circle at 38% 35%, #7a7a8a, #28283a)",
              boxShadow: "0 3px 8px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)",
              border: "1px solid #5a5a6a",
            }} />
          </motion.div>

          {/* Purple glow flash when combination is accepted */}
          <motion.div style={{
            position: "absolute", inset: 10, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(192,132,252,0.45) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
            initial={{ opacity: 0 }}
            animate={{ opacity: glowing ? [0, 1, 0] : 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Door label below dial */}
      <div style={{
        position: "absolute", bottom: "16%", left: "50%",
        transform: "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap",
      }}>
        <div style={{
          fontSize: "clamp(28px, 4.5vw, 60px)",
          background: PURPLE_GRAD, WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent", backgroundClip: "text",
          filter: "drop-shadow(0 0 12px rgba(139,92,246,0.4))", lineHeight: 1,
        }}>♂</div>
        <div className="font-serif font-bold" style={{
          fontSize: "clamp(14px, 2.2vw, 36px)", marginTop: 4, letterSpacing: "0.05em",
          background: PURPLE_GRAD, WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent", backgroundClip: "text",
        }}>Varón</div>
        <div style={{
          fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase",
          color: PURPLE_TEXT, marginTop: 4,
        }}>male</div>
      </div>
    </motion.div>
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
      {/* ─ MALE: bank vault door — spin lock then swing ─ */}
      {door.gender === "male" && (
        <VaultDoor isOpening={isOpening} onDone={onOpenDone} />
      )}

      {/* ─ FEMALE: theater curtain rises upward ─ */}
      {door.gender === "female" && (
        <motion.div
          className="absolute inset-0 overflow-hidden"
          style={{ transformOrigin: "center top" }}
          animate={isOpening ? { y: "-100%" } : { y: "0%" }}
          transition={{ duration: 1.6, ease: [0.45, 0, 0.2, 1] }}
          onAnimationComplete={isOpening ? onOpenDone : undefined}
        >
          <InnerDoorDecor bg={door.bg} decorColor={door.decorColor} />
          <InnerDoorLabel name={door.name} symbol={door.symbol} label={door.label} />

          {/* Valance — ornate top edge visible as curtain rises */}
          <div
            className="absolute bottom-0 left-0 right-0 pointer-events-none"
            style={{
              height: "18px",
              background: "linear-gradient(180deg, transparent 0%, rgba(109,40,217,0.18) 60%, rgba(109,40,217,0.35) 100%)",
              boxShadow: "0 4px 18px 2px rgba(109,40,217,0.22)",
            }}
          />

          {/* Fabric sheen — subtle diagonal highlight suggesting draped cloth */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "repeating-linear-gradient(175deg, transparent 0px, transparent 38px, rgba(255,255,255,0.04) 39px, rgba(255,255,255,0.04) 42px)",
            }}
          />
        </motion.div>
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
