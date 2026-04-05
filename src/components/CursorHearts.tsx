import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'

type Heart = { id: number; x: number; y: number }

let heartId = 0

export function CursorHearts() {
  const [hearts, setHearts] = useState<Heart[]>([])

  const spawn = useCallback((clientX: number, clientY: number) => {
    const id = heartId++
    setHearts((h) => [...h.slice(-12), { id, x: clientX, y: clientY }])
    window.setTimeout(() => {
      setHearts((h) => h.filter((x) => x.id !== id))
    }, 1400)
  }, [])

  useEffect(() => {
    let last = 0
    const onMove = (e: MouseEvent) => {
      const now = performance.now()
      if (now - last < 90) return
      last = now
      spawn(e.clientX, e.clientY)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [spawn])

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden>
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            className="absolute text-lg select-none"
            style={{ left: h.x - 8, top: h.y - 8 }}
            initial={{ opacity: 0.85, scale: 0.4, y: 0 }}
            animate={{ opacity: 0, scale: 1.2, y: -28 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          >
            💙
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}
