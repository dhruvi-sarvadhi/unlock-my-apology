import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

type Props = {
  text: string
  className?: string
  speedMs?: number
  onComplete?: () => void
  showCursor?: boolean
}

export function TypingText({
  text,
  className = '',
  speedMs = 42,
  onComplete,
  showCursor = true,
}: Props) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setDisplayed(text.slice(0, i))
      if (i >= text.length) {
        window.clearInterval(id)
        setDone(true)
        onCompleteRef.current?.()
      }
    }, speedMs)
    return () => window.clearInterval(id)
  }, [text, speedMs])

  return (
    <span className={className}>
      {displayed}
      {showCursor && !done && (
        <motion.span
          className="inline-block w-0.5 h-[1em] bg-[var(--ice)] ml-0.5 align-middle shadow-[0_0_8px_var(--glow-ice)]"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.55, repeat: Infinity }}
          aria-hidden
        />
      )}
    </span>
  )
}
