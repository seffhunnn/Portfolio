import { useState, useEffect, useRef, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Sparkles, GraduationCap, ArrowUpRight } from 'lucide-react'
import { about, personal } from '../data'

const GithubIcon = ({ size = 13 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
)

const LinkedinIcon = ({ size = 13 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0h.003z" />
  </svg>
)

const AUTO_SWITCH_MS = 7000
const MANUAL_HOLD_MS = 16000
const CARDS = [
  { id: 'description', num: '01', shortLabel: 'Description', label: 'Description' },
  { id: 'care', num: '02', shortLabel: 'What I Care About', label: 'What I Care About' },
]

const INTRO_PARAGRAPHS = (about.intro || '').split('\n\n').filter(Boolean)
const MASK_GRADIENT =
  'linear-gradient(90deg, #000 0%, #000 44%, rgba(0,0,0,0.4) 50%, transparent 56%)'

const AboutNarrativeCard = memo(function AboutNarrativeCard({ reducedMotion, isInView }) {
  const [activeCard, setActiveCard] = useState('description')
  const [switchDuration, setSwitchDuration] = useState(AUTO_SWITCH_MS)
  const [cycleId, setCycleId] = useState(0)

  useEffect(() => {
    if (reducedMotion || !isInView) return undefined
    const timer = setTimeout(() => {
      setSwitchDuration(AUTO_SWITCH_MS)
      setActiveCard((prev) => {
        const idx = CARDS.findIndex((c) => c.id === prev)
        return CARDS[(idx + 1) % CARDS.length].id
      })
      setCycleId((prev) => prev + 1)
    }, switchDuration)
    return () => clearTimeout(timer)
  }, [activeCard, switchDuration, cycleId, reducedMotion, isInView])

  const handleManualSelect = (target) => {
    setActiveCard(target)
    setSwitchDuration(MANUAL_HOLD_MS)
    setCycleId((prev) => prev + 1)
  }

  const currentMeta = CARDS.find((c) => c.id === activeCard) || CARDS[0]

  const wipeMotionProps = reducedMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        style: {
          fontFamily: "'Newsreader', Georgia, serif",
          fontWeight: 400,
          WebkitMaskImage: MASK_GRADIENT,
          maskImage: MASK_GRADIENT,
          WebkitMaskSize: '260% 100%',
          maskSize: '260% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        },
        initial: { opacity: 0.9, WebkitMaskPosition: '100% 0%', maskPosition: '100% 0%' },
        animate: { opacity: 1, WebkitMaskPosition: '0% 0%', maskPosition: '0% 0%' },
        exit: { opacity: 0, transition: { duration: 0.22, delay: 0, ease: 'easeOut' } },
        transition: { duration: 1.15, delay: 0.48, ease: [0.25, 0.85, 0.35, 1] },
      }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: 0.02, ease: [0.25, 1, 0.5, 1] }}
      className="paper-card lg:col-span-7 p-5 sm:p-6 flex flex-col transform-gpu"
    >
          {/* Subtle micro-dot surface texture inside the card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.10]"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />

          {/* Static pre-feathered ambient orbs (zero idle animation overhead) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(var(--accent-rgb), 0.07) 0%, transparent 70%)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -bottom-12 w-56 h-48 rounded-full opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.04) 0%, transparent 70%)',
            }}
          />

          {/* Top Section Header: Animated Icon + Title + Sliding Border Switcher */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-800/90 select-none">
            <div className="relative min-w-[170px] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCard}
                  className="relative flex items-center gap-2.5 will-change-transform transform-gpu"
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, transition: { duration: 0.16, ease: 'easeOut' } }
                  }
                  transition={{ duration: reducedMotion ? 0.15 : 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="shrink-0 w-7 h-7 rounded-[5px] bg-zinc-900/90 border border-zinc-800 flex items-center justify-center">
                    {activeCard === 'description' ? (
                      <User size={15} className="text-indigo-400 fill-indigo-400/90" />
                    ) : (
                      <Sparkles size={15} className="text-[var(--accent)] fill-[var(--accent)] opacity-90" />
                    )}
                  </div>
                  <p
                    className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.01em] text-zinc-200 whitespace-nowrap"
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
                  >
                    {currentMeta.label}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {CARDS.map((card) => {
                const isActive = activeCard === card.id
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleManualSelect(card.id)}
                    aria-pressed={isActive}
                    aria-label={`${card.num} ${card.label}`}
                    style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
                    className={`relative inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] px-2.5 py-1 rounded-[5px] bg-zinc-900/55 hover:bg-zinc-900/80 transition-colors duration-200 cursor-pointer ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="about-tab-highlight"
                        transition={
                          reducedMotion
                            ? { duration: 0.1 }
                            : { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }
                        }
                        className="pointer-events-none absolute inset-0 rounded-[5px] bg-zinc-900 border-b-2 border-r-2 border-white/55 will-change-transform transform-gpu"
                      />
                    )}
                    <span className={`relative z-10 font-mono text-[10.5px] font-bold transition-colors duration-200 ${isActive ? 'text-white' : 'text-zinc-500'}`}>
                      {card.num}
                    </span>
                    <span className="relative z-10 text-zinc-600">·</span>
                    <span className="relative z-10 font-medium tracking-[-0.01em]">{card.shortLabel}</span>
                  </button>
                )
              })}
            </div>

            {!reducedMotion && (
              <motion.span
                key={`${activeCard}-${cycleId}`}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-[-1px] h-[1.5px] w-full origin-left bg-[var(--accent)]/60"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: switchDuration / 1000, ease: 'linear' }}
              />
            )}
          </div>

          {/* Kinetic Feathered Wipe Body — [grid-area:1/1] invisible sizer locks height across both tabs */}
          <div className="relative z-10 flex-1 grid pt-0.5 overflow-hidden">
            {/* Invisible sizing reference matching the taller Description copy so the card never resizes */}
            <div
              aria-hidden="true"
              className="[grid-area:1/1] invisible pointer-events-none select-none w-full space-y-3.5 text-[15.5px] sm:text-[16.5px] md:text-[17.5px] leading-[1.68] tracking-[-0.01em]"
              style={{ fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400 }}
            >
              {INTRO_PARAGRAPHS.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="[grid-area:1/1] flex items-start">
              <AnimatePresence mode="wait" initial={false}>
                {activeCard === 'description' ? (
                  <motion.div
                    key="description"
                    className="relative w-full space-y-3.5 text-[15.5px] sm:text-[16.5px] md:text-[17.5px] text-zinc-300 leading-[1.68] tracking-[-0.01em]"
                    {...(reducedMotion
                      ? { style: { fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400 } }
                      : {})}
                    {...wipeMotionProps}
                  >
                    {INTRO_PARAGRAPHS.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                    {!reducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 will-change-transform"
                        initial={{ x: '-5%', opacity: 0 }}
                        animate={{ x: '102%', opacity: [0, 0.55, 0.45, 0] }}
                        transition={{ duration: 1.15, delay: 0.48, ease: [0.25, 0.85, 0.35, 1] }}
                      >
                        <span
                          className="block h-full w-10 -ml-5"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.08) 55%, transparent 80%)',
                          }}
                        />
                      </motion.span>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="care"
                    className="relative w-full space-y-3.5 text-[15.5px] sm:text-[16.5px] md:text-[17.5px] text-zinc-300 leading-[1.68] tracking-[-0.01em]"
                    {...(reducedMotion
                      ? { style: { fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400 } }
                      : {})}
                    {...wipeMotionProps}
                  >
                    <p>
                      I consider how people use what I build. Through open source, I work with other developers, contribute to projects, and learn from real code. I also explore new technologies, understand how things work behind the scenes, and look for better ways to solve problems.
                    </p>
                    <p>
                      You can find my work on{' '}
                      <a
                        href={personal.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", textDecoration: 'none' }}
                        className="inline-flex items-center gap-1.5 px-2 py-[1px] mx-0.5 rounded-[4px] bg-zinc-900/90 text-zinc-100 hover:text-[var(--accent)] border-b border-zinc-700/80 hover:border-[var(--accent)]/80 transition-colors duration-200 align-baseline text-[13.5px] sm:text-[14px] font-medium"
                      >
                        <GithubIcon size={13} />
                        <span>GitHub</span>
                      </a>{' '}
                      and connect with me on{' '}
                      <a
                        href={personal.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", textDecoration: 'none' }}
                        className="inline-flex items-center gap-1.5 px-2 py-[1px] mx-0.5 rounded-[4px] bg-zinc-900/90 text-zinc-100 hover:text-[var(--accent)] border-b border-zinc-700/80 hover:border-[var(--accent)]/80 transition-colors duration-200 align-baseline text-[13.5px] sm:text-[14px] font-medium"
                      >
                        <LinkedinIcon size={13} />
                        <span>LinkedIn</span>
                      </a>
                      .
                    </p>

                    <div
                      className="flex flex-col items-center text-center gap-2.5 pt-3"
                      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
                    >
                      <span className="text-[12px] font-medium tracking-wide text-zinc-400">
                        Check out these too
                      </span>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#0c0c11] text-zinc-200 hover:text-[var(--accent)] text-[13px] font-medium shadow-[2px_2px_0_0_rgba(255,255,255,0.22)] hover:shadow-[3px_3px_0_0_rgba(var(--accent-rgb),0.75)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all duration-150 cursor-pointer"
                        >
                          <span>My Work</span>
                          <ArrowUpRight size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => document.getElementById('certifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#0c0c11] text-zinc-200 hover:text-[var(--accent)] text-[13px] font-medium shadow-[2px_2px_0_0_rgba(255,255,255,0.22)] hover:shadow-[3px_3px_0_0_rgba(var(--accent-rgb),0.75)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all duration-150 cursor-pointer"
                        >
                          <span>Wall of Recognition</span>
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                    {!reducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 will-change-transform"
                        initial={{ x: '-5%', opacity: 0 }}
                        animate={{ x: '102%', opacity: [0, 0.55, 0.45, 0] }}
                        transition={{ duration: 1.15, delay: 0.48, ease: [0.25, 0.85, 0.35, 1] }}
                      >
                        <span
                          className="block h-full w-10 -ml-5"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.08) 55%, transparent 80%)',
                          }}
                        />
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
  )
})

const AboutEducationCard = memo(function AboutEducationCard({ reducedMotion, isInView }) {
  const [activeEdu, setActiveEdu] = useState(0)
  const [eduPaused, setEduPaused] = useState(false)

  useEffect(() => {
    if (reducedMotion || eduPaused || !isInView || !about.education?.length) return undefined
    const eduTimer = setInterval(() => {
      setActiveEdu((prev) => (prev + 1) % about.education.length)
    }, 4200)
    return () => clearInterval(eduTimer)
  }, [reducedMotion, eduPaused, isInView])

  return (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.25, 1, 0.5, 1] }}
          className="paper-card lg:col-span-5 p-5 sm:p-6 flex flex-col transform-gpu"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-10 w-52 h-52 rounded-full opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(var(--accent-rgb), 0.06) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-800/90 select-none">
            <div className="flex items-center gap-2.5">
              <div className="shrink-0 w-7 h-7 rounded-[5px] bg-zinc-900/90 border border-zinc-800 flex items-center justify-center">
                <GraduationCap size={15} className="text-emerald-400 fill-emerald-400/90" />
              </div>
              <p
                className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.01em] text-zinc-200 whitespace-nowrap"
                style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
              >
                Education
              </p>
            </div>
          </div>

          <div
            className="relative z-10 flex-1 flex flex-col justify-between gap-2.5 pl-4"
            style={{
              fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
              fontWeight: 500,
            }}
          >
            {/* Subtle vertical timeline track with minimal downward pulse */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[3px] top-3 bottom-3 w-px bg-zinc-800/80 overflow-hidden"
            >
              <span
                className="edu-track-pulse block w-full h-10"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent 0%, var(--accent) 55%, transparent 100%)',
                }}
              />
            </div>

            {about.education?.map((item, idx) => {
              const isCurrent = idx === 0
              const isSpotlight = activeEdu === idx
              return (
                <motion.div
                  key={idx}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: 0.08 + idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => {
                    setEduPaused(true)
                    setActiveEdu(idx)
                  }}
                  onMouseLeave={() => setEduPaused(false)}
                  className={`group/edu relative rounded-[5px] p-3 flex flex-col gap-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.65)] transition-all duration-300 overflow-hidden ${
                    isSpotlight
                      ? 'bg-[#0b0b12]/95 translate-x-1'
                      : 'bg-[#060609]/95 opacity-85 hover:opacity-100 hover:translate-x-1'
                  }`}
                >
                  {/* Subtle mist sweep matching Description/What I Care About when spotlight lands */}
                  {isSpotlight && !reducedMotion && (
                    <motion.span
                      key={`edu-wipe-${idx}-${activeEdu}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 will-change-transform"
                      initial={{ x: '-12%', opacity: 0 }}
                      animate={{ x: '105%', opacity: [0, 0.55, 0.4, 0] }}
                      transition={{ duration: 1.05, ease: [0.25, 0.85, 0.35, 1] }}
                    >
                      <span
                        className="block h-full w-16 -ml-8"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, rgba(255,255,255,0.16) 0%, rgba(var(--accent-rgb),0.08) 55%, transparent 80%)',
                        }}
                      />
                    </motion.span>
                  )}

                  {/* Sliding active indicator bar along the left edge */}
                  {isSpotlight && (
                    <motion.span
                      layoutId="edu-active-rail"
                      transition={
                        reducedMotion
                          ? { duration: 0.1 }
                          : { type: 'spring', stiffness: 260, damping: 28, mass: 1 }
                      }
                      className="pointer-events-none absolute left-0 top-2.5 bottom-2.5 w-[2px] rounded-full bg-[var(--accent)]/80"
                    />
                  )}

                  {/* Milestone node dot aligned on the vertical track */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[16px] top-4 w-2 h-2 rounded-full transition-colors duration-300 ${
                      isSpotlight || isCurrent
                        ? 'bg-[var(--accent)] telemetry-live-dot'
                        : 'bg-zinc-700 group-hover/edu:bg-zinc-400'
                    }`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-zinc-500">
                      <span
                        className={`transition-colors duration-300 ${
                          isSpotlight || isCurrent ? 'text-[var(--accent)] font-medium' : 'text-zinc-400'
                        }`}
                      >
                        {item.period}
                      </span>
                    </div>
                    {item.grade && (
                      <span className="text-zinc-300 bg-zinc-900/95 px-2 py-0.5 rounded-[4px] text-[10px] font-mono shrink-0">
                        {item.grade}
                      </span>
                    )}
                  </div>

                  <p
                    className={`relative z-10 text-[13.5px] sm:text-[14px] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-300 ${
                      isSpotlight ? 'text-white' : 'text-zinc-200 group-hover/edu:text-white'
                    }`}
                  >
                    {item.degree}
                  </p>
                  <p
                    className="relative z-10 text-[13px] text-zinc-400/90 italic leading-tight"
                    style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                  >
                    {item.institution}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
  )
})

export default function About() {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isInView, setIsInView] = useState(true)
  const sectionRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsInView(entries[0].isIntersecting)
      },
      { rootMargin: '120px 0px', threshold: 0 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={sectionRef} id="about" className="pt-6 pb-2 sm:pt-8 sm:pb-3 relative z-10" style={{ contain: 'layout style' }}>
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8">

        {/* Section Heading */}
        <div data-scroll-reveal="" className="flex items-center gap-2.5 mb-2.5 sm:mb-3">
          <span className="w-0.5 h-3.5 rounded-full bg-[var(--accent)] transition-colors duration-300" />
          <h2 className="text-[16px] sm:text-[18px] font-bold text-zinc-100 tracking-tight">
            Who Am I ?
          </h2>
        </div>

        {/* Top Divider */}
        <div data-scroll-reveal="" style={{ '--sr-delay': '40ms' }} className="h-px w-full bg-zinc-800/60 mb-5 sm:mb-6" />

        {/* Side-by-Side Layout: Left (Description <-> What I Care About) | Right (Education) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <AboutNarrativeCard reducedMotion={reducedMotion} isInView={isInView} />
          <AboutEducationCard reducedMotion={reducedMotion} isInView={isInView} />
        </div>

        {/* Centered Short Section Differentiating Divider */}
        <div className="h-px w-36 sm:w-48 mx-auto bg-zinc-800 rounded-full mt-8 sm:mt-10 mb-2 sm:mb-3" />

      </div>
    </section>
  )
}
