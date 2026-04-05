import { motion } from 'framer-motion'
import { useState } from 'react'

type Particle = {
  id: number
  x: number
  delay: number
  duration: number
  size: number
}

function buildParticles(): Particle[] {
  return Array.from({ length: 28 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 4 + Math.random() * 4,
    size: 3 + Math.random() * 4,
  }))
}

export function FallingParticles() {
  const [items] = useState(buildParticles)

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden>
      {items.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-gradient-to-b from-[var(--ice)]/75 to-transparent"
          style={{
            left: `${p.x}%`,
            top: '-5%',
            width: p.size,
            height: p.size * 3,
            filter: 'blur(0.5px)',
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: '110vh', opacity: [0, 0.85, 0.6, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  )
}
