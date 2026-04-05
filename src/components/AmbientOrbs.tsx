import { motion } from 'framer-motion'

const orbs = [
  { cx: '15%', cy: '20%', size: 'min(55vw, 420px)', color: 'rgba(199, 125, 154, 0.14)', dx: [0, 24, -12, 0], dy: [0, -18, 10, 0] },
  { cx: '85%', cy: '75%', size: 'min(45vw, 360px)', color: 'rgba(125, 211, 252, 0.12)', dx: [0, -30, 14, 0], dy: [0, 22, -16, 0] },
  { cx: '50%', cy: '50%', size: 'min(70vw, 520px)', color: 'rgba(167, 139, 250, 0.08)', dx: [0, 16, -20, 0], dy: [0, 14, -22, 0] },
]

export function AmbientOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden>
      {orbs.map((o, i) => (
        <motion.div
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px] md:blur-[100px]"
          style={{
            left: o.cx,
            top: o.cy,
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle, ${o.color} 0%, transparent 70%)`,
          }}
          animate={{ x: o.dx, y: o.dy }}
          transition={{
            duration: 18 + i * 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
