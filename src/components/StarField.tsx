import { motion } from 'framer-motion'
import { useCallback, useState } from 'react'

type Star = {
  id: number
  x: number
  y: number
  size: number
  delay: number
  duration: number
  isEaster: boolean
}

type Props = {
  onEasterStarClick?: () => void
  interactive?: boolean
}

function buildStars(): Star[] {
  const list: Star[] = []
  for (let i = 0; i < 55; i++) {
    list.push({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.2 + 0.8,
      delay: Math.random() * 4,
      duration: 2.5 + Math.random() * 3,
      isEaster: i % 17 === 3,
    })
  }
  return list
}

export function StarField({ onEasterStarClick, interactive = true }: Props) {
  const [stars] = useState(buildStars)

  const handleStarClick = useCallback(
    (star: Star) => {
      if (!interactive || !star.isEaster || !onEasterStarClick) return
      onEasterStarClick()
    },
    [interactive, onEasterStarClick]
  )

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden>
      {stars.map((s) => (
        <motion.button
          key={s.id}
          type="button"
          tabIndex={-1}
          className={`absolute rounded-full bg-white ${
            s.isEaster && interactive
              ? 'pointer-events-auto cursor-pointer opacity-90 hover:scale-150 hover:shadow-[0_0_16px_var(--ice)]'
              : ''
          }`}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            boxShadow: `0 0 ${s.size * 3}px rgba(255,255,255,0.6)`,
          }}
          initial={{ opacity: 0.15 }}
          animate={{
            opacity: [0.2, 0.95, 0.35],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          onClick={() => handleStarClick(s)}
        />
      ))}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, var(--rose-soft) 0%, transparent 1px),
            radial-gradient(circle at 80% 70%, #fff 0%, transparent 1px)`,
          backgroundSize: '120px 120px',
        }}
      />
    </div>
  )
}
