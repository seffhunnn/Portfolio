import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { experiences } from '../data'

function formatPeriod(period) {
  if (!period) return null
  return period.replace('–', '—').replace('-', '—').toUpperCase()
}

// Company logo with clean initials fallback if image is missing or fails to load
function CompanyIcon({ company, type, logo, size = 'sm' }) {
  const [imgFailed, setImgFailed] = useState(false)
  const initials = (company || '?')
    .split(/[\s.()&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

  const tints = {
    'Open Source': { bg: '#111a13' },
    'Part-time':   { bg: '#111118' },
    Internship:    { bg: '#181308' },
    Hackathon:     { bg: '#140d18' },
    Ambassador:    { bg: '#0a1518' },
    'Full-time':   { bg: '#0c1710' },
  }
  const bg = (tints[type] ?? { bg: '#111' }).bg
  const sizeClass = size === 'md' ? 'w-11 h-11 rounded-[7px] p-1.5' : 'w-[72px] h-[72px] rounded-[8px] p-2'

  if (logo && !imgFailed) {
    return (
      <div
        className={`flex-shrink-0 ${sizeClass} overflow-hidden border border-white/[0.08] group-hover:border-white/[0.14] flex items-center justify-center transition-colors duration-200`}
        style={{ background: '#0e0e11' }}
      >
        <img
          src={logo}
          alt={company}
          className="w-full h-full object-contain group-hover:scale-[1.06] transition-transform duration-200 ease-out"
          onError={() => setImgFailed(true)}
        />
      </div>
    )
  }

  return (
    <div
      className={`flex-shrink-0 ${sizeClass} flex items-center justify-center select-none text-[14px] font-mono font-bold border border-white/[0.06] group-hover:border-white/[0.12] transition-colors duration-200`}
      style={{ background: bg, color: '#71717a' }}
    >
      <span className="group-hover:scale-[1.06] transition-transform duration-200 ease-out">
        {initials}
      </span>
    </div>
  )
}

function ExperienceCard({ exp, index, isSelected, onOpen, isInView, className = '' }) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.35,
        ease: [0.25, 1, 0.5, 1],
        delay: prefersReducedMotion ? 0 : index * 0.04,
      }}
      className={`group relative h-full rounded-[5px] transition-all duration-150 ${className} ${
        isSelected
          ? '-translate-x-0.5 -translate-y-0.5 shadow-[3px_3px_0_0_rgba(var(--accent-rgb),0.75)]'
          : 'shadow-[2px_2px_0_0_rgba(255,255,255,0.22)] hover:shadow-[3px_3px_0_0_rgba(var(--accent-rgb),0.75)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="relative z-10 w-full h-full rounded-[5px] overflow-hidden text-center px-5 py-5 flex flex-col items-center justify-center gap-3.5 cursor-pointer focus-visible:outline-none"
        style={{
          background:
            'linear-gradient(165deg, #13131b 0%, #0c0c12 56%, #08080d 100%)',
        }}
      >
        {/* Subtle micro-dot surface texture so the card feels tactile instead of flat */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.24) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 88%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 88%)',
          }}
        />

        {/* Quiet drifting ambient light spot (low intensity, pre-feathered, paused off-screen) */}
        <span
          aria-hidden="true"
          className="exp-card-ambient pointer-events-none absolute left-1/2 -top-10 -ml-24 w-48 h-48 rounded-full"
          style={{
            animationDelay: `${-(index * 2.1)}s`,
            animationPlayState: isInView && !prefersReducedMotion ? 'running' : 'paused',
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.045) 0%, rgba(var(--accent-rgb), 0.03) 42%, transparent 72%)',
          }}
        />

        {/* Minimal restrained floating micro-motes inside the card (paused off-screen) */}
        {!prefersReducedMotion &&
          [
            { left: '16%', top: '76%', dur: '4.6s', delay: `${-(index * 0.9)}s`, dx: '4px', accent: false },
            { left: '82%', top: '72%', dur: '5.2s', delay: `${-(index * 1.4 + 1.1)}s`, dx: '-4px', accent: true },
            { left: '52%', top: '82%', dur: '4.9s', delay: `${-(index * 1.1 + 2.2)}s`, dx: '3px', accent: false },
          ].map((mote, mIdx) => (
            <span
              key={mIdx}
              aria-hidden="true"
              className="name-particle pointer-events-none absolute w-[2.5px] h-[2.5px] rounded-full"
              style={{
                left: mote.left,
                top: mote.top,
                backgroundColor: mote.accent ? 'rgba(var(--accent-rgb), 0.48)' : 'rgba(255, 255, 255, 0.32)',
                '--np-dur': mote.dur,
                '--np-delay': mote.delay,
                '--np-dx': mote.dx,
                animationPlayState: isInView ? 'running' : 'paused',
              }}
            />
          ))}

        <ArrowUpRight
          size={15}
          aria-hidden="true"
          className="absolute top-3.5 right-3.5 z-10 text-zinc-600 group-hover:text-[var(--accent)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px] transition-all duration-200 ease-out"
        />

        <div className="relative z-10 flex items-center justify-center">
          <CompanyIcon company={exp.company} type={exp.type} logo={exp.logo} />
        </div>

        <div className="relative z-10 w-full transition-transform duration-150 group-hover:-translate-y-0.5">
          <p className="text-[15px] sm:text-[15.5px] font-semibold leading-snug tracking-[-0.015em] text-zinc-100 group-hover:text-[var(--accent)] transition-colors duration-150">
            {exp.company}
          </p>
          <p className="text-[12.5px] sm:text-[13px] text-zinc-400/90 group-hover:text-[var(--accent)]/80 leading-snug transition-colors duration-150 mt-0.5">
            {exp.role}
          </p>
        </div>
      </button>
    </motion.div>
  )
}

function ExperienceModal({ exp, onClose }) {
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!exp) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [exp, onClose])

  if (typeof document === 'undefined') return null

  const period = exp ? formatPeriod(exp.period) : null

  return createPortal(
    <AnimatePresence>
      {exp && (
        <motion.div
          key="experience-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="experience-modal-title"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            key={`${exp.company}-${exp.role}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[85vh] overflow-y-auto rounded-[8px] bg-[#08080b] border border-zinc-800 p-5 sm:p-6 text-left shadow-[0_16px_44px_rgba(0,0,0,0.75)]"
          >
            {/* Header: Logo, Name, Role, Close */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <CompanyIcon
                  company={exp.company}
                  type={exp.type}
                  logo={exp.logo}
                  size="md"
                />
                <div className="min-w-0">
                  <h3
                    id="experience-modal-title"
                    className="text-[15.5px] sm:text-[16px] font-semibold text-zinc-100 leading-snug tracking-tight"
                  >
                    {exp.company}
                  </h3>
                  <p className="text-[12.5px] text-zinc-400 leading-snug mt-0.5">
                    {exp.role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="flex-shrink-0 w-7 h-7 rounded-[6px] border border-zinc-800/90 bg-zinc-900/70 flex items-center justify-center text-zinc-400 hover:text-[var(--accent)] hover:border-zinc-700 transition-colors duration-150 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="h-px w-full bg-zinc-800/80 my-4" />

            {period && (
              <p className="text-[10.5px] font-mono text-zinc-500 tracking-[0.08em] mb-2.5 select-none">
                {period}
              </p>
            )}

            <p className="text-[13px] sm:text-[13.5px] text-zinc-300 leading-[1.68] mb-4">
              {exp.description}
            </p>

            {Array.isArray(exp.tags) && exp.tags.length > 0 && (
              <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                {exp.tags.map((tag, i) => (
                  <span key={tag} className="flex items-center gap-2">
                    <span className="text-[10.5px] font-mono text-zinc-400">
                      {tag}
                    </span>
                    {i < exp.tags.length - 1 && (
                      <span className="text-zinc-700 text-[8px] select-none">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}

export default function Experience() {
  const [selectedExp, setSelectedExp] = useState(null)
  const [isInView, setIsInView] = useState(true)
  const sectionRef = useRef(null)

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
    <section ref={sectionRef} id="experience" className="pt-6 pb-2 sm:pt-8 sm:pb-3 relative z-10">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8">

        {/* Section heading */}
        <div data-scroll-reveal="" className="flex items-center gap-2.5 mb-2.5 sm:mb-3">
          <span className="w-0.5 h-3.5 rounded-full bg-[var(--accent)] transition-colors duration-300" />
          <h2 className="text-[16px] sm:text-[18px] font-bold text-zinc-100 tracking-tight">
            Experience so far
          </h2>
        </div>

        <div data-scroll-reveal="" style={{ '--sr-delay': '40ms' }} className="h-px w-full bg-zinc-800/60 mb-5 sm:mb-6" />

        <div className="w-full max-w-[960px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 auto-rows-fr gap-3.5 sm:gap-4">
          {experiences.map((exp, i) => {
            const gridSpan =
              experiences.length === 5 && i === 3
                ? 'lg:col-span-2 lg:col-start-2'
                : experiences.length === 5 && i === 4
                  ? 'lg:col-span-2 lg:col-start-4'
                  : 'lg:col-span-2'

            return (
              <ExperienceCard
                key={`${exp.company}-${exp.role}`}
                exp={exp}
                index={i}
                isSelected={selectedExp === exp}
                isInView={isInView}
                onOpen={() => setSelectedExp(exp)}
                className={gridSpan}
              />
            )
          })}
        </div>

        {/* Centered Short Section Differentiating Divider */}
        <div className="h-px w-36 sm:w-48 mx-auto bg-zinc-800 rounded-full mt-8 sm:mt-10 mb-2 sm:mb-3" />

      </div>

      <ExperienceModal exp={selectedExp} onClose={() => setSelectedExp(null)} />
    </section>
  )
}
