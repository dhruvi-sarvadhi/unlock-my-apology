import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Order tried automatically:
 * 1. `public/music.mp3` — put any instrumental MP3 here (most reliable).
 * 2–3. Mixkit previews if the local file is missing or blocked.
 *
 * Browsers only allow audio after a user click — tap **Music** once to start.
 */
const SOURCES = [
  '/music.mp3',
  'https://assets.mixkit.co/music/preview/mixkit-dreaming-big-30.mp3',
  'https://assets.mixkit.co/music/preview/mixkit-slow-and-emotional-442.mp3',
] as const

export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [srcIndex, setSrcIndex] = useState(0)
  const [on, setOn] = useState(false)

  const exhausted = srcIndex >= SOURCES.length

  const tryNextSource = useCallback(() => {
    setOn(false)
    setSrcIndex((i) => {
      if (i >= SOURCES.length) return i
      const next = i + 1
      return next >= SOURCES.length ? SOURCES.length : next
    })
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return

    if (exhausted) {
      el.removeAttribute('src')
      el.load()
      return
    }

    el.pause()
    el.src = SOURCES[srcIndex]
    el.volume = 0.26
    el.load()
  }, [srcIndex, exhausted])

  const toggle = async () => {
    const el = audioRef.current
    if (!el || exhausted) return
    if (on) {
      el.pause()
      setOn(false)
      return
    }
    try {
      await el.play()
      setOn(true)
    } catch {
      setOn(false)
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        loop
        playsInline
        preload="auto"
        className="hidden"
        onError={tryNextSource}
      />
      <motion.button
        type="button"
        onClick={toggle}
        disabled={exhausted}
        whileHover={exhausted ? {} : { scale: 1.05 }}
        whileTap={exhausted ? {} : { scale: 0.97 }}
        className="fixed top-5 right-5 z-50 flex max-w-[min(100vw-2rem,280px)] items-center gap-2 rounded-full border border-white/15 bg-[#0f2744]/80 px-4 py-2 text-sm text-white/90 backdrop-blur-md transition-shadow hover:border-[var(--ice)]/50 hover:shadow-[0_0_28px_rgba(125,211,252,0.18)] disabled:cursor-not-allowed disabled:opacity-50"
        aria-pressed={on}
        aria-label={on ? 'Turn off background music' : 'Turn on background music'}
        title={
          exhausted
            ? 'No track loaded. Add public/music.mp3 and refresh the page.'
            : 'Tap to play or pause (sound needs a click in the browser)'
        }
      >
        <span className="text-lg" aria-hidden>
          {exhausted ? '⚠️' : on ? '🔊' : '🔈'}
        </span>
        <span className="hidden font-medium tracking-wide sm:inline">
          {exhausted ? 'Music unavailable' : on ? 'Music on' : 'Music'}
        </span>
      </motion.button>
    </>
  )
}
