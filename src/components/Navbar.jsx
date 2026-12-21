import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowUp } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Recognition', href: '#certifications' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const [activeSection, setActiveSection] = useState('#hero')
  const isClickScrollingRef = useRef(false)
  const clickTimerRef = useRef(null)

  const lockScrollSpy = () => {
    isClickScrollingRef.current = true
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current)
    clickTimerRef.current = setTimeout(() => {
      isClickScrollingRef.current = false
    }, 700)
  }

  useEffect(() => {
    let scheduled = false
    let lastShowTop = false
    let lastActive = '#hero'
    const sectionTargets = navLinks.map((link) => ({
      href: link.href,
      el: document.querySelector(link.href),
      top: 0,
    }))

    const measureTargets = () => {
      for (const item of sectionTargets) {
        if (!item.el) item.el = document.querySelector(item.href)
        if (!item.el) continue
        let top = 0
        let cur = item.el
        while (cur) {
          top += cur.offsetTop
          cur = cur.offsetParent
        }
        item.top = top
      }
    }
    measureTargets()

    const mainEl = document.querySelector('main')
    const ro =
      typeof ResizeObserver !== 'undefined' && mainEl
        ? new ResizeObserver(measureTargets)
        : null
    ro?.observe(mainEl)
    window.addEventListener('resize', measureTargets, { passive: true })

    const updateOnScroll = () => {
      scheduled = false
      const scrollY = window.scrollY
      const nextShowTop = scrollY > 500

      if (nextShowTop !== lastShowTop) {
        lastShowTop = nextShowTop
        setShowScrollToTop(nextShowTop)
      }

      if (isClickScrollingRef.current) return

      if (scrollY < 140) {
        if (lastActive !== '#hero') {
          lastActive = '#hero'
          setActiveSection('#hero')
        }
        return
      }

      const thresholdY = scrollY + 150
      let current = '#hero'
      for (const item of sectionTargets) {
        if (!item.el) continue
        if (item.top <= thresholdY) {
          current = item.href
        }
      }
      if (current !== lastActive) {
        lastActive = current
        setActiveSection(current)
      }
    }

    const handleScroll = () => {
      if (scheduled) return
      scheduled = true
      window.requestAnimationFrame(updateOnScroll)
    }

    updateOnScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', measureTargets)
      ro?.disconnect()
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current)
    }
  }, [])

  const scrollToTop = (e) => {
    if (e) e.preventDefault()
    setMobileOpen(false)
    setActiveSection('#hero')
    lockScrollSpy()
    if (window.__lenis) {
      window.__lenis.scrollTo(0)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleNavClick = (href) => {
    setMobileOpen(false)
    setActiveSection(href)
    lockScrollSpy()

    if (href === '#hero') {
      if (window.__lenis) {
        window.__lenis.scrollTo(0)
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }

    const el = document.querySelector(href)
    if (!el) return
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -76 })
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY - 76
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <>
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none select-none">
        <div className="max-w-[1180px] mx-auto flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:items-center gap-3">
          {/* Desktop Left: Brand/Logo in cursive font with custom tapered hand-drawn yellow underline stroke */}
          <div className="hidden md:flex items-center md:justify-self-start pointer-events-auto">
            <a
              href="#hero"
              onClick={scrollToTop}
              className="relative text-zinc-100 hover:text-white transition-all duration-200 py-1 flex flex-col items-center cursor-pointer"
              style={{
                fontFamily: "'Caveat', cursive",
                fontSize: '38px',
                fontWeight: '700',
                textDecoration: 'none',
                letterSpacing: '0.02em',
                lineHeight: '0.9',
                transform: 'rotate(-6deg)',
                transformOrigin: 'center center',
                transition: 'transform 200ms ease, color 200ms ease',
              }}
            >
              <span style={{ display: 'inline-block' }}>saif</span>
              <svg
                className="absolute left-0 right-0 bottom-[-1px] h-[6px] w-full"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                style={{
                  filter: 'drop-shadow(0 1px 3px rgba(var(--accent-rgb), 0.25))',
                }}
              >
                <path
                  d="M 0 4 Q 50 2, 100 6 L 100 6.8 Q 50 7.8, 0 9 Z"
                  fill="var(--accent)"
                  style={{ transition: 'fill 250ms ease' }}
                />
              </svg>
            </a>
          </div>

          {/* Desktop Center: Floating Frosted Glass Pill Navbar with Yellow Active Indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center md:justify-self-center pointer-events-auto p-1 rounded-full bg-zinc-950/75 backdrop-blur-md transform-gpu border border-white/[0.1] shadow-[0_10px_32px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            <div className="flex items-center gap-0.5">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      handleNavClick(link.href)
                    }}
                    className={`relative z-10 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium tracking-tight transition-colors duration-200 whitespace-nowrap ${
                      isActive
                        ? 'text-black font-semibold'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                    style={{ textDecoration: 'none' }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)] shadow-[0_2px_14px_rgba(var(--accent-rgb),0.34),inset_0_1px_0_rgba(255,255,255,0.5)] transition-colors duration-300"
                      />
                    )}
                    {link.label}
                  </a>
                )
              })}
            </div>
          </nav>

          {/* Desktop Right: Scroll-to-Top & CTA Pill */}
          <div className="hidden md:flex items-center justify-end gap-2 md:justify-self-end pointer-events-auto">
            <AnimatePresence>
              {showScrollToTop && (
                <motion.a
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  href="#hero"
                  onClick={scrollToTop}
                  aria-label="Scroll to top"
                  className="paper-btn inline-flex items-center justify-center w-8 h-8 text-zinc-300 hover:text-[var(--accent)]"
                  style={{ textDecoration: 'none' }}
                >
                  <ArrowUp size={13} />
                </motion.a>
              )}
            </AnimatePresence>

            <a
              href="#social"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('#social')
              }}
              className="paper-btn inline-flex items-center justify-center px-4 py-1.5 text-[12px] font-medium text-zinc-100 hover:text-[var(--accent)] whitespace-nowrap"
              style={{ textDecoration: 'none' }}
            >
              Get in touch
            </a>
          </div>

          {/* Mobile Floating Glass Pill Bar */}
          <div className="flex md:hidden items-center justify-between w-full px-4 py-2 rounded-full bg-zinc-950/80 backdrop-blur-md transform-gpu border border-white/[0.1] shadow-[0_10px_30px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] pointer-events-auto">
            <a
              href="#hero"
              onClick={scrollToTop}
              className="relative text-zinc-100 hover:text-white transition-all duration-200 py-0.5 flex flex-col items-center cursor-pointer"
              style={{
                fontFamily: "'Caveat', cursive",
                fontSize: '32px',
                fontWeight: '700',
                textDecoration: 'none',
                letterSpacing: '0.02em',
                lineHeight: '0.9',
                transform: 'rotate(-6deg)',
                transformOrigin: 'center center',
              }}
            >
              <span style={{ display: 'inline-block' }}>saif</span>
              <svg
                className="absolute left-0 right-0 bottom-[-1px] h-[5px] w-full"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                style={{
                  filter: 'drop-shadow(0 1px 3px rgba(var(--accent-rgb), 0.25))',
                }}
              >
                <path
                  d="M 0 4 Q 50 2, 100 6 L 100 6.8 Q 50 7.8, 0 9 Z"
                  fill="var(--accent)"
                  style={{ transition: 'fill 250ms ease' }}
                />
              </svg>
            </a>

            <div className="flex items-center gap-2">
              {showScrollToTop && (
                <button
                  onClick={scrollToTop}
                  aria-label="Scroll to top"
                  className="paper-btn inline-flex items-center justify-center w-8 h-8 text-zinc-300 hover:text-[var(--accent)]"
                >
                  <ArrowUp size={14} />
                </button>
              )}
              <button
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--accent)] text-black hover:bg-[var(--accent-hover)] transition-colors duration-300 shadow-[0_2px_12px_rgba(var(--accent-rgb),0.3)]"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Pill Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-x-4 top-[72px] z-40 md:hidden rounded-3xl bg-zinc-950/95 border border-white/[0.1] backdrop-blur-md transform-gpu shadow-[0_18px_48px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col p-3 gap-1.5 select-none"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.href
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleNavClick(link.href)
                  }}
                  className={`px-4 py-2.5 rounded-full text-[13.5px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--accent)] text-black font-semibold shadow-[0_2px_12px_rgba(var(--accent-rgb),0.3)]'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                  style={{ textDecoration: 'none' }}
                >
                  {link.label}
                </a>
              )
            })}
            <a
              href="#social"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('#social')
              }}
              className="paper-btn inline-flex items-center justify-center py-2.5 text-[13px] font-medium text-zinc-100 hover:text-[var(--accent)] mt-1"
              style={{ textDecoration: 'none' }}
            >
              Get in touch
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
