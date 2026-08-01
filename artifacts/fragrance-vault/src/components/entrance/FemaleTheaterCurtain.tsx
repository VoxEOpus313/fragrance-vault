import React from "react"
import { motion } from "framer-motion"

/* ─────────────────────────────────────────────────────────────────
   Palette
───────────────────────────────────────────────────────────────── */
const PURPLE_GRAD = "linear-gradient(160deg, #c084fc 0%, #9333ea 50%, #6d28d9 100%)"
const PURPLE_TEXT = "rgba(147,51,234,0.75)"
const VINE   = "#6d28d9"
const C1     = "#c084fc"
const C2     = "#a78bfa"
const C3     = "#7c3aed"
const C4     = "#e879f9"
const PALE   = "#f3e8ff"

/* ─────────────────────────────────────────────────────────────────
   SVG primitives
   All drawn in a viewBox="0 0 100 160" coordinate system.
   preserveAspectRatio="none" so vines always reach the full edges.
───────────────────────────────────────────────────────────────── */

// ── Single ivy leaf ──────────────────────────────────────────────
// 5-lobed, stem at bottom (0,0), leaf body upward
const IVY_LEAF = `
  M 0,0
  C -2,-2 -7,-3 -7,-8
  C -7,-13 -3,-14 0,-10
  C 3,-14 7,-13 7,-8
  C 7,-3 2,-2 0,0
  M -3,-6 C -6,-9 -5,-13 -3,-11
  M 3,-6 C 6,-9 5,-13 3,-11
`.trim()

// ── Small 5-petal bloom ─────────────────────────────────────────
function Bloom({
  x, y, r = 4.5, color, delay,
}: { x: number; y: number; r?: number; color: string; delay: number }) {
  const petals = [0, 72, 144, 216, 288]
  return (
    <g transform={`translate(${x},${y})`}>
      <motion.g
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        // @ts-ignore framer SVG
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
        transition={{ delay, duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {petals.map((deg) => (
          <ellipse
            key={deg}
            cx={0}
            cy={-r * 0.6}
            rx={r * 0.42}
            ry={r * 0.7}
            fill={color}
            opacity={0.88}
            transform={`rotate(${deg})`}
          />
        ))}
        {/* stamen dots */}
        {petals.map((deg) => (
          <circle
            key={`s${deg}`}
            cx={Math.cos((deg * Math.PI) / 180) * r * 0.28}
            cy={Math.sin((deg * Math.PI) / 180) * r * 0.28}
            r={r * 0.1}
            fill="#fde68a"
            opacity={0.9}
          />
        ))}
        <circle r={r * 0.32} fill="#fde68a" opacity={0.95} />
      </motion.g>
    </g>
  )
}

// ── Single ivy leaf placed at (x,y) rotated (deg) ──────────────
function Leaf({
  x, y, rot, size = 1, color, delay,
}: { x: number; y: number; rot: number; size?: number; color: string; delay: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${size})`}>
      <motion.path
        d={IVY_LEAF}
        fill={color}
        stroke={VINE}
        strokeWidth={0.3}
        opacity={0.9}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.9 }}
        // @ts-ignore
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
        transition={{ delay, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      />
    </g>
  )
}

// ── Animated vine stroke ─────────────────────────────────────────
function Vine({
  d, width = 2.2, delay = 0, duration = 1.8,
}: { d: string; width?: number; delay?: number; duration?: number }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={VINE}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0.7 }}
      animate={{ pathLength: 1, opacity: 0.9 }}
      transition={{ delay, duration, ease: "easeInOut" }}
    />
  )
}

// ── Thin tendril curls ───────────────────────────────────────────
function Tendril({ d, delay }: { d: string; delay: number }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={C2}
      strokeWidth={0.7}
      strokeLinecap="round"
      opacity={0.65}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay, duration: 0.9, ease: "easeOut" }}
    />
  )
}

/* ─────────────────────────────────────────────────────────────────
   Complete ivy overlay (SVG)
   Left vine: up left edge from bottom corner → top-left
   Right vine: mirror
   Top garland: across the top connecting left to right
   Corner clusters: dense leaf/bloom arrangements at each corner
───────────────────────────────────────────────────────────────── */
function IvyOverlay() {
  return (
    <svg
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
      viewBox="0 0 100 160"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <filter id="glow-ivy" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="0.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ═══════════════════════════════════════════
          LEFT MAIN VINE
      ═══════════════════════════════════════════ */}
      <Vine delay={0}    duration={2.2} d="M 4,160 C 8,145 2,130 6,118 C 10,106 3,94 7,82 C 11,70 3,58 7,46 C 11,34 3,22 7,12 C 9,6 8,2 12,0" />

      {/* Left vine offshoots */}
      <Vine delay={0.3}  duration={0.7} d="M 6,155 C 12,152 18,148 15,143" width={1.4} />
      <Vine delay={0.5}  duration={0.7} d="M 5,140 C 14,136 20,130 17,124" width={1.4} />
      <Vine delay={0.7}  duration={0.6} d="M 6,125 C 2,120 1,113 5,110" width={1.3} />
      <Vine delay={0.8}  duration={0.7} d="M 6,110 C 15,107 22,100 19,94" width={1.4} />
      <Vine delay={1.0}  duration={0.6} d="M 6,96 C 1,91 0,84 4,80" width={1.3} />
      <Vine delay={1.1}  duration={0.7} d="M 6,82 C 15,79 22,72 19,66" width={1.4} />
      <Vine delay={1.3}  duration={0.6} d="M 6,68 C 1,63 0,56 4,52" width={1.3} />
      <Vine delay={1.4}  duration={0.7} d="M 6,54 C 15,51 22,44 19,38" width={1.4} />
      <Vine delay={1.6}  duration={0.6} d="M 6,40 C 1,35 0,28 4,24" width={1.3} />
      <Vine delay={1.7}  duration={0.7} d="M 6,26 C 15,23 22,16 19,10" width={1.4} />
      <Vine delay={1.9}  duration={0.5} d="M 7,14 C 14,10 18,5 14,1" width={1.2} />

      {/* Left tendrils */}
      <Tendril delay={0.9}  d="M 7,115 C 11,112 13,108 11,105" />
      <Tendril delay={1.2}  d="M 7,88 C 11,85 13,81 11,78" />
      <Tendril delay={1.5}  d="M 7,60 C 11,57 13,53 11,50" />
      <Tendril delay={1.8}  d="M 7,32 C 11,29 13,25 11,22" />

      {/* Left vine leaves — right-side offshoots */}
      <Leaf delay={0.6}  x={16} y={145} rot={-60}  size={1.2} color={C1} />
      <Leaf delay={0.7}  x={21} y={138} rot={-45}  size={1.0} color={C2} />
      <Leaf delay={0.8}  x={19} y={127} rot={-55}  size={1.1} color={C1} />
      <Leaf delay={0.9}  x={22} y={118} rot={-40}  size={0.9} color={C3} />
      <Leaf delay={1.0}  x={20} y={107} rot={-65}  size={1.2} color={C2} />
      <Leaf delay={1.1}  x={4}  y={112} rot={150}  size={0.9} color={C1} />
      <Leaf delay={1.2}  x={21} y={93}  rot={-50}  size={1.1} color={C1} />
      <Leaf delay={1.3}  x={3}  y={98}  rot={145}  size={0.95} color={C2} />
      <Leaf delay={1.3}  x={22} y={79}  rot={-55}  size={1.2} color={C3} />
      <Leaf delay={1.4}  x={3}  y={82}  rot={150}  size={0.9} color={C1} />
      <Leaf delay={1.5}  x={20} y={65}  rot={-50}  size={1.1} color={C2} />
      <Leaf delay={1.5}  x={3}  y={68}  rot={145}  size={0.9} color={C1} />
      <Leaf delay={1.6}  x={21} y={51}  rot={-60}  size={1.2} color={C1} />
      <Leaf delay={1.7}  x={3}  y={54}  rot={150}  size={0.95} color={C3} />
      <Leaf delay={1.7}  x={20} y={37}  rot={-55}  size={1.1} color={C2} />
      <Leaf delay={1.8}  x={3}  y={40}  rot={145}  size={0.9} color={C1} />
      <Leaf delay={1.9}  x={19} y={23}  rot={-50}  size={1.0} color={C1} />
      <Leaf delay={2.0}  x={3}  y={26}  rot={150}  size={0.9} color={C2} />
      <Leaf delay={2.0}  x={15} y={10}  rot={-65}  size={1.1} color={C3} />
      <Leaf delay={2.1}  x={13} y={3}   rot={-80}  size={0.9} color={C1} />

      {/* Left vine blooms */}
      <Bloom delay={1.2}  x={8}  y={150} r={4.5} color={C4} />
      <Bloom delay={1.5}  x={7}  y={118} r={3.8} color={C1} />
      <Bloom delay={1.8}  x={7}  y={86}  r={5.0} color={C4} />
      <Bloom delay={2.0}  x={7}  y={52}  r={4.2} color={C1} />
      <Bloom delay={2.2}  x={9}  y={20}  r={4.8} color={C4} />

      {/* ═══════════════════════════════════════════
          RIGHT MAIN VINE (mirror of left)
      ═══════════════════════════════════════════ */}
      <Vine delay={0}    duration={2.2} d="M 96,160 C 92,145 98,130 94,118 C 90,106 97,94 93,82 C 89,70 97,58 93,46 C 89,34 97,22 93,12 C 91,6 92,2 88,0" />

      {/* Right vine offshoots */}
      <Vine delay={0.3}  duration={0.7} d="M 94,155 C 88,152 82,148 85,143" width={1.4} />
      <Vine delay={0.5}  duration={0.7} d="M 95,140 C 86,136 80,130 83,124" width={1.4} />
      <Vine delay={0.7}  duration={0.6} d="M 94,125 C 98,120 99,113 95,110" width={1.3} />
      <Vine delay={0.8}  duration={0.7} d="M 94,110 C 85,107 78,100 81,94" width={1.4} />
      <Vine delay={1.0}  duration={0.6} d="M 94,96 C 99,91 100,84 96,80" width={1.3} />
      <Vine delay={1.1}  duration={0.7} d="M 94,82 C 85,79 78,72 81,66" width={1.4} />
      <Vine delay={1.3}  duration={0.6} d="M 94,68 C 99,63 100,56 96,52" width={1.3} />
      <Vine delay={1.4}  duration={0.7} d="M 94,54 C 85,51 78,44 81,38" width={1.4} />
      <Vine delay={1.6}  duration={0.6} d="M 94,40 C 99,35 100,28 96,24" width={1.3} />
      <Vine delay={1.7}  duration={0.7} d="M 94,26 C 85,23 78,16 81,10" width={1.4} />
      <Vine delay={1.9}  duration={0.5} d="M 93,14 C 86,10 82,5 86,1" width={1.2} />

      {/* Right tendrils */}
      <Tendril delay={0.9}  d="M 93,115 C 89,112 87,108 89,105" />
      <Tendril delay={1.2}  d="M 93,88 C 89,85 87,81 89,78" />
      <Tendril delay={1.5}  d="M 93,60 C 89,57 87,53 89,50" />
      <Tendril delay={1.8}  d="M 93,32 C 89,29 87,25 89,22" />

      {/* Right vine leaves */}
      <Leaf delay={0.6}  x={84} y={145} rot={60}   size={1.2} color={C1} />
      <Leaf delay={0.7}  x={79} y={138} rot={45}   size={1.0} color={C2} />
      <Leaf delay={0.8}  x={81} y={127} rot={55}   size={1.1} color={C1} />
      <Leaf delay={0.9}  x={78} y={118} rot={40}   size={0.9} color={C3} />
      <Leaf delay={1.0}  x={80} y={107} rot={65}   size={1.2} color={C2} />
      <Leaf delay={1.1}  x={96} y={112} rot={-150} size={0.9} color={C1} />
      <Leaf delay={1.2}  x={79} y={93}  rot={50}   size={1.1} color={C1} />
      <Leaf delay={1.3}  x={97} y={98}  rot={-145} size={0.95} color={C2} />
      <Leaf delay={1.3}  x={78} y={79}  rot={55}   size={1.2} color={C3} />
      <Leaf delay={1.4}  x={97} y={82}  rot={-150} size={0.9} color={C1} />
      <Leaf delay={1.5}  x={80} y={65}  rot={50}   size={1.1} color={C2} />
      <Leaf delay={1.5}  x={97} y={68}  rot={-145} size={0.9} color={C1} />
      <Leaf delay={1.6}  x={79} y={51}  rot={60}   size={1.2} color={C1} />
      <Leaf delay={1.7}  x={97} y={54}  rot={-150} size={0.95} color={C3} />
      <Leaf delay={1.7}  x={80} y={37}  rot={55}   size={1.1} color={C2} />
      <Leaf delay={1.8}  x={97} y={40}  rot={-145} size={0.9} color={C1} />
      <Leaf delay={1.9}  x={81} y={23}  rot={50}   size={1.0} color={C1} />
      <Leaf delay={2.0}  x={97} y={26}  rot={-150} size={0.9} color={C2} />
      <Leaf delay={2.0}  x={85} y={10}  rot={65}   size={1.1} color={C3} />
      <Leaf delay={2.1}  x={87} y={3}   rot={80}   size={0.9} color={C1} />

      {/* Right vine blooms */}
      <Bloom delay={1.2}  x={92} y={150} r={4.5} color={C4} />
      <Bloom delay={1.5}  x={93} y={118} r={3.8} color={C1} />
      <Bloom delay={1.8}  x={93} y={86}  r={5.0} color={C4} />
      <Bloom delay={2.0}  x={93} y={52}  r={4.2} color={C1} />
      <Bloom delay={2.2}  x={91} y={20}  r={4.8} color={C4} />

      {/* ═══════════════════════════════════════════
          TOP GARLAND — left to right across top
      ═══════════════════════════════════════════ */}
      <Vine delay={1.8} duration={1.2} d="M 12,0 C 22,10 30,5 38,8 C 46,11 50,6 58,8 C 66,10 72,5 80,8 C 86,10 88,5 88,0" />

      {/* Top garland offshoots down */}
      <Vine delay={2.0} duration={0.5} d="M 25,6 C 26,12 23,16 25,20" width={1.2} />
      <Vine delay={2.1} duration={0.5} d="M 38,7 C 39,13 36,17 38,21" width={1.2} />
      <Vine delay={2.1} duration={0.5} d="M 50,7 C 51,13 48,17 50,21" width={1.2} />
      <Vine delay={2.2} duration={0.5} d="M 63,7 C 64,13 61,17 63,21" width={1.2} />
      <Vine delay={2.2} duration={0.5} d="M 76,6 C 77,12 74,16 76,20" width={1.2} />

      {/* Top garland leaves */}
      <Leaf delay={2.1} x={25} y={18} rot={5}    size={1.1} color={C2} />
      <Leaf delay={2.1} x={30} y={8}  rot={-30}  size={0.95} color={C1} />
      <Leaf delay={2.2} x={38} y={20} rot={-5}   size={1.1} color={C3} />
      <Leaf delay={2.2} x={44} y={8}  rot={20}   size={0.95} color={C2} />
      <Leaf delay={2.3} x={50} y={20} rot={5}    size={1.1} color={C1} />
      <Leaf delay={2.3} x={56} y={8}  rot={-20}  size={0.95} color={C3} />
      <Leaf delay={2.3} x={63} y={20} rot={-5}   size={1.1} color={C2} />
      <Leaf delay={2.4} x={70} y={8}  rot={25}   size={0.95} color={C1} />
      <Leaf delay={2.4} x={76} y={20} rot={5}    size={1.1} color={C3} />

      {/* Top garland blooms */}
      <Bloom delay={2.3} x={20}  y={6}  r={4.2} color={C4} />
      <Bloom delay={2.4} x={40}  y={5}  r={3.8} color={C1} />
      <Bloom delay={2.4} x={50}  y={5}  r={4.5} color={C4} />
      <Bloom delay={2.5} x={60}  y={5}  r={3.8} color={C1} />
      <Bloom delay={2.5} x={80}  y={6}  r={4.2} color={C4} />

      {/* ═══════════════════════════════════════════
          CORNER CLUSTERS — extra density
      ═══════════════════════════════════════════ */}

      {/* Bottom-left corner cluster */}
      <Vine delay={0.1} duration={0.6} d="M 4,160 C 10,155 16,158 20,155" width={1.5} />
      <Vine delay={0.2} duration={0.6} d="M 4,160 C 8,156 5,151 10,148" width={1.5} />
      <Leaf delay={0.4} x={21} y={153} rot={-80}  size={1.3} color={C3} />
      <Leaf delay={0.3} x={11} y={148} rot={-120} size={1.2} color={C2} />
      <Leaf delay={0.3} x={9}  y={157} rot={-90}  size={1.0} color={C1} />
      <Bloom delay={0.8} x={6}  y={158} r={5.5} color={C4} />
      <Bloom delay={0.9} x={15} y={153} r={4.0} color={C1} />

      {/* Bottom-right corner cluster */}
      <Vine delay={0.1} duration={0.6} d="M 96,160 C 90,155 84,158 80,155" width={1.5} />
      <Vine delay={0.2} duration={0.6} d="M 96,160 C 92,156 95,151 90,148" width={1.5} />
      <Leaf delay={0.4} x={79} y={153} rot={80}  size={1.3} color={C3} />
      <Leaf delay={0.3} x={89} y={148} rot={120} size={1.2} color={C2} />
      <Leaf delay={0.3} x={91} y={157} rot={90}  size={1.0} color={C1} />
      <Bloom delay={0.8} x={94} y={158} r={5.5} color={C4} />
      <Bloom delay={0.9} x={85} y={153} r={4.0} color={C1} />

      {/* Top-left corner cluster */}
      <Leaf delay={2.0} x={4}  y={6}  rot={135} size={1.2} color={C3} />
      <Leaf delay={2.0} x={10} y={3}  rot={150} size={1.0} color={C2} />
      <Leaf delay={2.1} x={3}  y={12} rot={120} size={1.1} color={C1} />
      <Bloom delay={2.2} x={5}  y={4}  r={4.8} color={C4} />

      {/* Top-right corner cluster */}
      <Leaf delay={2.0} x={96} y={6}  rot={-135} size={1.2} color={C3} />
      <Leaf delay={2.0} x={90} y={3}  rot={-150} size={1.0} color={C2} />
      <Leaf delay={2.1} x={97} y={12} rot={-120} size={1.1} color={C1} />
      <Bloom delay={2.2} x={95} y={4}  r={4.8} color={C4} />

      {/* ═══════════════════════════════════════════
          AMBIENT GLOW rings behind big blooms
      ═══════════════════════════════════════════ */}
      {[
        { cx: 6,  cy: 158, r: 9  },
        { cx: 94, cy: 158, r: 9  },
        { cx: 7,  cy: 118, r: 7  },
        { cx: 93, cy: 118, r: 7  },
        { cx: 7,  cy: 86,  r: 8  },
        { cx: 93, cy: 86,  r: 8  },
        { cx: 50, cy: 5,   r: 8  },
      ].map(({ cx, cy, r }, i) => (
        <motion.circle
          key={i}
          cx={cx} cy={cy} r={r}
          fill={i % 2 === 0 ? C4 : C1}
          opacity={0}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 0.18, 0.08], scale: [0.5, 1.3, 1] }}
          // @ts-ignore
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          transition={{ delay: 1.0 + i * 0.15, duration: 1.2, ease: "easeOut" }}
        />
      ))}
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Center label (same as InnerDoorLabel but inline here)
───────────────────────────────────────────────────────────────── */
function CenterLabel() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none select-none px-3">
      <span style={{
        fontSize: "clamp(40px, 6vw, 88px)",
        background: PURPLE_GRAD, WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent", backgroundClip: "text",
        filter: "drop-shadow(0 0 16px rgba(139,92,246,0.35))", lineHeight: 1,
      }}>♀</span>
      <span className="font-serif font-bold text-center leading-tight" style={{
        fontSize: "clamp(18px, 2.5vw, 40px)",
        background: PURPLE_GRAD, WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent", backgroundClip: "text",
        filter: "drop-shadow(0 0 12px rgba(139,92,246,0.3))",
      }}>Viva la Diva</span>
      <p className="font-serif tracking-[0.4em] uppercase text-xs font-medium" style={{ color: PURPLE_TEXT }}>
        female
      </p>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Main export
───────────────────────────────────────────────────────────────── */
export default function FemaleTheaterCurtain({
  isOpening,
  onDone,
}: {
  isOpening: boolean
  onDone: () => void
}) {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "#f8f7f4", transformOrigin: "center top" }}
      animate={isOpening ? { y: "-100%" } : { y: "0%" }}
      transition={{ duration: 1.6, ease: [0.45, 0, 0.2, 1] }}
      onAnimationComplete={isOpening ? onDone : undefined}
    >
      {/* Subtle fabric sheen */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(175deg, transparent 0px, transparent 38px, rgba(255,255,255,0.06) 39px, rgba(255,255,255,0.06) 42px)",
        }}
      />

      {/* Ivy SVG overlay */}
      <IvyOverlay />

      {/* Inner panel border (subtle) */}
      <div className="absolute pointer-events-none" style={{
        inset: "10px",
        border: "1px solid rgba(0,0,0,0.05)",
        boxShadow: "inset 0 0 0 1px rgba(192,132,252,0.12)",
      }} />

      {/* Center label — sits on top of vines */}
      <CenterLabel />

      {/* Bottom valance glow */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{
        height: "28px",
        background: "linear-gradient(180deg, transparent 0%, rgba(109,40,217,0.15) 50%, rgba(192,132,252,0.35) 100%)",
        boxShadow: "0 6px 24px 4px rgba(192,132,252,0.2)",
      }} />
    </motion.div>
  )
}
