import { motion } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'

type Props = {
  text: string
  selected: boolean
  onSelect: () => void
  index: number
}

export function MemoryCard({ text, selected, onSelect, index }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const onMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    setTilt({ rx: py * -14, ry: px * 14 })
  }, [])

  const onLeave = useCallback(() => setTilt({ rx: 0, ry: 0 }), [])

  return (
    <div className="[perspective:1200px]">
      <motion.button
        ref={ref}
        type="button"
        disabled={selected}
        onClick={onSelect}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        initial={{ opacity: 0, y: 48, rotateX: -6 }}
        animate={{
          opacity: 1,
          y: 0,
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          scale: selected ? 0.96 : 1,
        }}
        whileTap={{ scale: selected ? 0.96 : 0.97 }}
        transition={{ delay: index * 0.12, type: 'spring', stiffness: 70, damping: 16 }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`group relative min-h-[120px] w-full max-w-[280px] overflow-hidden rounded-2xl border px-6 py-5 text-left text-base leading-relaxed transition-shadow md:min-h-[140px] md:max-w-[300px] ${
          selected
            ? 'border-[var(--rose)]/75 bg-[var(--rose)]/12 shadow-[0_0_44px_var(--glow-rose)]'
            : 'border-white/20 bg-[#0f2744]/55 hover:border-[var(--ice)]/35 hover:shadow-[0_0_36px_var(--glow-ice)]'
        } backdrop-blur-md`}
      >
        {!selected && (
          <span
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--ice)]/10 to-[var(--rose)]/12 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            aria-hidden
          />
        )}
        <span className="relative z-10 text-white/95">{text}</span>
        {selected && (
          <motion.span
            className="absolute right-3 top-3 text-xl text-[var(--ice)]"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            aria-hidden
          >
            ✓
          </motion.span>
        )}
      </motion.button>
    </div>
  )
}
