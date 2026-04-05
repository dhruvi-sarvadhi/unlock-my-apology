import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useId, useMemo, useState } from 'react'
import { AmbientOrbs } from './components/AmbientOrbs'
import { CursorHearts } from './components/CursorHearts'
import { FallingParticles } from './components/FallingParticles'
import { MemoryCard } from './components/MemoryCard'
import { MusicToggle } from './components/MusicToggle'
import { StarField } from './components/StarField'
import { TypingText } from './components/TypingText'

type Level =
  | 'welcome'
  | 'memory'
  | 'realization'
  | 'confession'
  | 'final'
  | 'closing'

const memories = [
  'Remember all our stupid jokes?',
  'Those late night conversations',
  'All the times you supported me',
]

const primaryBtnClass =
  'btn-primary-flow rounded-full px-10 py-3.5 text-base font-semibold text-[#0a0f18] glow-accent shadow-lg transition-[filter] hover:brightness-110 hover:shadow-[0_0_36px_var(--glow-ice)]'

function GlowingHeart({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const gradId = `heart-grad-${uid}`
  const filterId = `heart-glow-${uid}`

  return (
    <div className={`relative mx-auto flex items-center justify-center ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute rounded-full border border-[var(--rose)]/30"
          style={{
            width: `${112 + i * 48}px`,
            height: `${112 + i * 48}px`,
            left: '50%',
            top: '50%',
            marginLeft: `${-(112 + i * 48) / 2}px`,
            marginTop: `${-(112 + i * 48) / 2}px`,
          }}
          initial={false}
          animate={{
            scale: [1, 1.06, 1],
            opacity: [0.15, 0.4, 0.15],
          }}
          transition={{
            duration: 2.8 + i * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.25,
          }}
          aria-hidden
        />
      ))}
      <motion.div
        className="relative z-10"
        animate={{
          scale: [1, 1.05, 1],
          rotate: [0, -2, 2, 0],
        }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg
          viewBox="0 0 200 180"
          className="h-32 w-32 drop-shadow-[0_0_32px_var(--glow-rose)] md:h-44 md:w-44"
          aria-hidden
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a5d8ff" />
              <stop offset="45%" stopColor="#e8b4c8" />
              <stop offset="100%" stopColor="#c77d9a" />
            </linearGradient>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            filter={`url(#${filterId})`}
            fill={`url(#${gradId})`}
            d="M100 155c-35-22-60-45-60-78 0-22 18-40 40-40 15 0 28 8 35 20 7-12 20-20 35-20 22 0 40 18 40 40 0 33-25 56-60 78l-15 10-15-10z"
          />
        </svg>
      </motion.div>
    </div>
  )
}

function HeartBurstOverlay({ active }: { active: boolean }) {
  const angles = useMemo(() => [...Array(20)].map((_, i) => (i / 20) * Math.PI * 2), [])
  if (!active) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-40" aria-hidden>
      {angles.map((a, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-[42%] text-2xl md:top-[45%] md:text-3xl"
          style={{ marginLeft: '-0.5em', marginTop: '-0.5em' }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
          animate={{
            x: Math.cos(a) * (180 + i * 12),
            y: Math.sin(a) * (180 + i * 12),
            opacity: 0,
            scale: 1.4,
          }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        >
          💙
        </motion.span>
      ))}
    </div>
  )
}

function sectionVariants() {
  return {
    initial: { opacity: 0, y: 36, scale: 0.97, filter: 'blur(10px)' },
    animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -28, scale: 1.02, filter: 'blur(8px)' },
  }
}

const welcomeContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.2, delayChildren: 0.15 },
  },
}

const welcomeItem = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
}

export default function App() {
  const [level, setLevel] = useState<Level>('welcome')
  const [welcomeLine, setWelcomeLine] = useState(0)
  const [memoryKeys, setMemoryKeys] = useState<string[]>([])
  const [sliderVal, setSliderVal] = useState(0)
  const [confessionTyped, setConfessionTyped] = useState(false)
  const [easterVisible, setEasterVisible] = useState(false)
  const [burst, setBurst] = useState(false)

  const memoryUnlocked = memoryKeys.length >= 3
  const sliderUnlocked = sliderVal >= 98

  const toggleMemory = useCallback((key: string) => {
    setMemoryKeys((prev) => (prev.includes(key) ? prev : [...prev, key]))
  }, [])

  const fireConfetti = useCallback(() => {
    const count = 140
    const defaults = { origin: { y: 0.65 }, zIndex: 200 }

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
        colors: ['#c77d9a', '#7dd3fc', '#e8b4c8', '#f5f7fa', '#a78bfa'],
      })
    }

    fire(0.25, { spread: 26, startVelocity: 55 })
    fire(0.2, { spread: 60 })
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 })
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 })
    fire(0.1, { spread: 120, startVelocity: 45 })
  }, [])

  const onForgive = useCallback(() => {
    setBurst(true)
    fireConfetti()
    window.setTimeout(() => {
      setLevel('closing')
      setBurst(false)
    }, 1600)
  }, [fireConfetti])

  return (
    <div className="relative z-10 min-h-screen">
      <StarField onEasterStarClick={() => setEasterVisible(true)} />
      <AmbientOrbs />
      <CursorHearts />
      <MusicToggle />
      <HeartBurstOverlay active={burst} />

      <AnimatePresence>
        {easterVisible && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Hidden message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
            onClick={() => setEasterVisible(false)}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, rotateX: -8 }}
              animate={{ scale: 1, opacity: 1, rotateX: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md rounded-2xl border border-[var(--ice)]/35 bg-[#0f2744]/95 p-8 text-center shadow-[0_0_56px_var(--glow-ice)]"
            >
              <p className="text-lg text-white/95">
                You found the secret in the stars.
              </p>
              <p className="mt-4 font-shayari text-2xl text-[var(--shayari-fg)]">
                I knew you&apos;d poke around everywhere — that&apos;s exactly why you&apos;re my person.
              </p>
              <button
                type="button"
                onClick={() => setEasterVisible(false)}
                className="mt-6 rounded-full border border-white/20 px-6 py-2 text-sm text-white/90 transition-all hover:border-[var(--rose)]/50 hover:shadow-[0_0_24px_var(--glow-rose)]"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-5 py-16 text-center md:px-8">
        <AnimatePresence mode="wait">
          {level === 'welcome' && (
            <motion.section
              key="welcome"
              {...sectionVariants()}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-10"
            >
              <motion.div
                className="flex flex-col items-center gap-10"
                variants={welcomeContainer}
                initial="hidden"
                animate="visible"
              >
                <motion.p
                  variants={welcomeItem}
                  className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--ice)]/85"
                >
                  Unlock My Apology
                </motion.p>
                <motion.div variants={welcomeItem} className="space-y-6 text-lg leading-relaxed text-white/90 md:text-xl">
                  {welcomeLine >= 0 && (
                    <p className="glow-text min-h-[3.5rem] md:min-h-[4rem]">
                      <TypingText
                        key="intro-line-a"
                        text="Some friendships are too special to lose…"
                        onComplete={() => setWelcomeLine(1)}
                      />
                    </p>
                  )}
                  {welcomeLine >= 1 && (
                    <p className="glow-text min-h-[3.5rem] text-white/85 md:min-h-[4rem]">
                      <TypingText
                        key="intro-line-b"
                        text="And some apologies deserve more than just words."
                        onComplete={() => setWelcomeLine(2)}
                      />
                    </p>
                  )}
                </motion.div>
              </motion.div>
              <motion.button
                type="button"
                disabled={welcomeLine < 2}
                onClick={() => setLevel('memory')}
                whileHover={welcomeLine >= 2 ? { scale: 1.04, y: -2 } : {}}
                whileTap={welcomeLine >= 2 ? { scale: 0.98 } : {}}
                animate={
                  welcomeLine >= 2
                    ? { boxShadow: ['0 0 0 0 rgba(125,211,252,0)', '0 0 28px 4px rgba(125,211,252,0.25)', '0 0 0 0 rgba(125,211,252,0)'] }
                    : {}
                }
                transition={{ duration: 2.2, repeat: welcomeLine >= 2 ? Infinity : 0 }}
                className={`rounded-full px-10 py-3.5 text-base font-semibold tracking-wide transition-all md:px-12 md:py-4 ${welcomeLine >= 2 ? primaryBtnClass : 'cursor-not-allowed bg-white/10 text-white/40'
                  }`}
              >
                Start Unlocking
              </motion.button>
            </motion.section>
          )}

          {level === 'memory' && (
            <motion.section
              key="memory"
              {...sectionVariants()}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full max-w-2xl flex-col items-center gap-10"
            >
              <motion.h2
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--rose-soft)]/90"
              >
                Level 1 — The Memory Lock
              </motion.h2>
              <p className="text-white/70">
                Tap each memory to unlock what comes next. ({memoryKeys.length}/3)
              </p>
              <div className="grid w-full gap-5 md:grid-cols-3 md:gap-4">
                {memories.map((m, i) => (
                  <MemoryCard
                    key={m}
                    text={m}
                    index={i}
                    selected={memoryKeys.includes(m)}
                    onSelect={() => toggleMemory(m)}
                  />
                ))}
              </div>

              <AnimatePresence>
                {memoryUnlocked && (
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 90, damping: 18 }}
                    className="flex flex-col items-center gap-8"
                  >
                    <GlowingHeart />
                    <motion.p
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 }}
                      className="font-shayari text-2xl leading-relaxed text-[var(--shayari-fg)] md:text-3xl"
                    >
                      दोस्ती कोई शब्द नहीं जो लिख दिया जाए,
                      <br />
                      ये एहसास है जो हर पल महसूस किया जाए।
                    </motion.p>
                    <motion.button
                      type="button"
                      onClick={() => setLevel('realization')}
                      whileHover={{ scale: 1.04, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={primaryBtnClass}
                    >
                      Unlock the Next Truth
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}

          {level === 'realization' && (
            <motion.section
              key="realization"
              {...sectionVariants()}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full max-w-lg flex-col items-center gap-10"
            >
              <FallingParticles />
              <motion.h2
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--rose-soft)]/90"
              >
                Level 2 — The Realization
              </motion.h2>
              <p className="text-lg text-white/88">
                Slide to see how much your friendship means to me.
              </p>
              <motion.div
                className="w-full px-2"
                animate={{
                  scale: sliderVal > 70 ? [1, 1.01, 1] : 1,
                }}
                transition={{ duration: 1.2, repeat: sliderVal > 70 ? Infinity : 0 }}
              >
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderVal}
                  onChange={(e) => setSliderVal(Number(e.target.value))}
                  className="slider-emotional"
                  aria-valuetext={`${sliderVal} percent`}
                />
                <div className="mt-2 flex justify-between text-xs text-white/40">
                  <span>Quiet</span>
                  <span>Everything</span>
                </div>
              </motion.div>

              <AnimatePresence>
                {sliderUnlocked && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, rotateX: -6 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 16 }}
                    className="flex flex-col items-center gap-8"
                  >
                    <p className="font-shayari text-2xl leading-relaxed text-[var(--shayari-fg)] md:text-3xl">
                      गलती मेरी थी, ये मान लिया है मैंने,
                      <br />
                      दोस्ती तेरी थी, उसे खोना नहीं चाहती मैं।
                    </p>
                    <motion.button
                      type="button"
                      onClick={() => setLevel('confession')}
                      whileHover={{ scale: 1.04, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={primaryBtnClass}
                    >
                      Open My Heart
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}

          {level === 'confession' && (
            <motion.section
              key="confession"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85 }}
              className="flex w-full max-w-xl flex-col items-center gap-8"
            >
              <motion.h2
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--rose-soft)]/90"
              >
                Level 3 — The Confession
              </motion.h2>
              <motion.article
                initial={{ opacity: 0, scale: 0.92, y: 32, rotateX: 8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [0, -6, 0],
                  rotateX: 0,
                }}
                transition={{
                  opacity: { duration: 0.75, ease: 'easeOut' },
                  scale: { duration: 0.75, ease: 'easeOut' },
                  rotateX: { duration: 0.75 },
                  y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.75 },
                }}
                className="[perspective:1200px] w-full rounded-3xl border border-white/15 bg-gradient-to-br from-[#0f2744]/92 to-[#0a1628]/96 p-8 shadow-[0_0_60px_rgba(0,0,0,0.4)] backdrop-blur-md md:p-10"
              >
                <motion.p
                  className="mb-2 text-left text-xs uppercase tracking-widest text-[var(--ice)]/75"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  For you
                </motion.p>
                <div className="min-h-[120px] text-left text-lg leading-relaxed text-white/92 md:text-xl">
                  <TypingText
                    key="confession-letter"
                    text={
                      "I know I hurt you.\nAnd I regret it more than I can explain."
                    }
                    className="whitespace-pre-line"
                    speedMs={38}
                    onComplete={() => setConfessionTyped(true)}
                  />
                </div>
                <AnimatePresence>
                  {confessionTyped && (
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                      className="mt-8 border-t border-[var(--rose)]/20 pt-8 text-left font-shayari text-2xl leading-relaxed text-[var(--shayari-fg)] md:text-3xl"
                    >
                      छोटी-छोटी बातों में शायद मैं चूक गई,
                      <br />
                      तुम्हारी फिक्र जताने में देर कर गई,
                      <br />
                      पर यकीन मानो दोस्त,
                      <br />
                      मेरे लिए तुम्हारी जगह कभी कम नहीं हुई।
                      <br />
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.article>
              {confessionTyped && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setLevel('final')}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={primaryBtnClass}
                >
                  Unlock Final Message
                </motion.button>
              )}
            </motion.section>
          )}

          {level === 'final' && (
            <motion.section
              key="final"
              {...sectionVariants()}
              transition={{ duration: 0.75 }}
              className="flex flex-col items-center gap-10"
            >
              <motion.h2
                initial={{ letterSpacing: '0.2em', opacity: 0 }}
                animate={{ letterSpacing: '0.25em', opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-sm font-semibold uppercase text-[var(--rose-soft)]/90"
              >
                Final — The Apology
              </motion.h2>
              <GlowingHeart className="scale-110" />
              <motion.div
                className="space-y-4"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.15 } },
                }}
              >
                <motion.p
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    show: { opacity: 1, y: 0 },
                  }}
                  className="text-2xl font-semibold text-white glow-text md:text-3xl"
                >
                  I am truly sorry.
                </motion.p>
                <motion.p
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    show: { opacity: 1, y: 0 },
                  }}
                  className="text-lg text-white/85 md:text-xl"
                >
                  Our friendship means more to me than my ego ever will.
                </motion.p>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="max-w-lg font-shayari text-2xl leading-relaxed text-[var(--shayari-fg)] md:text-3xl"
              >
                अगर दोस्ती सच्ची हो तो माफ़ी भी मिल जाती है,
                <br />
                दिल साफ़ हो तो दूरी भी मिट जाती है।
              </motion.p>
              <motion.button
                type="button"
                onClick={onForgive}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.98 }}
                className={`${primaryBtnClass} px-12 py-4 text-lg`}
              >
                Will You Forgive Me?
              </motion.button>
            </motion.section>
          )}

          {level === 'closing' && (
            <motion.section
              key="closing"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="flex max-w-lg flex-col items-center gap-8"
            >
              <motion.div
                animate={{
                  scale: [1, 1.12, 1],
                  rotate: [0, -4, 4, 0],
                }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="text-6xl"
                aria-hidden
              >
                💙
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-semibold leading-snug text-white md:text-3xl"
              >
                No matter what happens…
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-[var(--ice)] md:text-2xl"
              >
                You will always be my best friend.
              </motion.p>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
