import { useEffect } from 'react'

const EXIT_MAX_SHIFT = 22
const ENTER_MAX_SHIFT = 24

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v
}

function smoothstep(u) {
  return u * u * (3 - 2 * u)
}

function getDocumentTop(el) {
  let top = 0
  let cur = el
  while (cur) {
    top += cur.offsetTop
    cur = cur.offsetParent
  }
  return top
}

/**
 * Single unified scroll-flow controller for the entire portfolio:
 * - Coordinates smooth bidirectional enter/exit section motion across the viewport
 *   without React re-renders or per-frame DOM measurements.
 * - Uses one shared IntersectionObserver for one-time staggered heading/item reveals.
 * - Respects prefers-reduced-motion and clears inline styles when sections are settled in view.
 */
export default function useSectionScrollFlow() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const revealEls = Array.from(document.querySelectorAll('[data-scroll-reveal]'))

    if (mediaQuery.matches) {
      for (const el of revealEls) el.setAttribute('data-scroll-reveal', 'visible')
      return undefined
    }

    // 1. Single shared IntersectionObserver for one-time element reveals
    let revealObserver = null
    if (typeof IntersectionObserver !== 'undefined') {
      revealObserver = new IntersectionObserver(
        (entries) => {
          const vh = window.innerHeight || 900
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top < vh) {
              entry.target.setAttribute('data-scroll-reveal', 'visible')
              revealObserver.unobserve(entry.target)
            }
          }
        },
        { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }
      )
      for (const el of revealEls) revealObserver.observe(el)
    } else {
      for (const el of revealEls) el.setAttribute('data-scroll-reveal', 'visible')
    }

    // 2. Cached section geometry for zero-layout-read scroll updates
    const sectionNodes = Array.from(document.querySelectorAll('main > section, footer'))
    const items = sectionNodes
      .map((sectionEl, index) => {
        const flowEl = sectionEl.firstElementChild
        if (!flowEl) return null
        return {
          index,
          sectionEl,
          flowEl,
          top: 0,
          height: 0,
          lastY: null,
          lastOpacity: null,
        }
      })
      .filter(Boolean)

    let vh = window.innerHeight || 900
    let docHeight = document.documentElement.scrollHeight || 0

    const measure = () => {
      vh = window.innerHeight || 900
      docHeight = document.documentElement.scrollHeight || 0
      for (const item of items) {
        item.top = getDocumentTop(item.sectionEl)
        item.height = item.sectionEl.offsetHeight
      }
    }

    let lastAppliedSy = -1
    const applyFlow = (scrollY, force = false) => {
      const sy = typeof scrollY === 'number' ? scrollY : window.scrollY
      if (!force && Math.abs(sy - lastAppliedSy) < 0.25) return
      lastAppliedSy = sy
      const maxScroll = Math.max(1, docHeight - vh)
      const bottomBlend = clamp((sy - (maxScroll - 160)) / 160, 0, 1)

      for (const item of items) {
        const elTop = item.top - sy
        const elBottom = item.top + item.height - sy

        // Skip sections completely offscreen unless resetting once
        if (elBottom < -140 || elTop > vh + 140) {
          if (item.lastY !== 0 || item.lastOpacity !== 1) {
            item.flowEl.style.transform = ''
            item.flowEl.style.opacity = ''
            item.lastY = 0
            item.lastOpacity = 1
          }
          continue
        }

        let enterEase = 1
        if (item.index > 0) {
          const isLast = item.index === items.length - 1
          const enterSpan = isLast ? Math.min(vh * 0.28, 220) : Math.min(vh * 0.50, 440)
          let rawEnter = clamp((vh - elTop) / enterSpan, 0, 1)
          if (elTop < vh) {
            rawEnter = Math.max(rawEnter, bottomBlend)
          }
          enterEase = smoothstep(rawEnter)
        }

        const exitStart = Math.min(item.height * 0.82, vh * 0.62, 540)
        const exitEnd = 36
        const rawExit =
          elBottom < exitStart
            ? clamp((exitStart - elBottom) / Math.max(1, exitStart - exitEnd), 0, 1)
            : 0
        const exitEase = smoothstep(rawExit)

        const rawY = (1 - enterEase) * ENTER_MAX_SHIFT - exitEase * EXIT_MAX_SHIFT
        const rawOpacity = Math.min(0.08 + 0.92 * enterEase, 1 - 0.84 * exitEase)

        const y = Math.round(rawY * 10) / 10
        const opacity = Math.round(rawOpacity * 1000) / 1000

        if (y === item.lastY && opacity === item.lastOpacity) continue
        item.lastY = y
        item.lastOpacity = opacity

        if (Math.abs(y) < 0.1 && opacity >= 0.995) {
          item.flowEl.style.transform = ''
          item.flowEl.style.opacity = ''
        } else {
          item.flowEl.style.transform = `translate3d(0, ${y}px, 0)`
          item.flowEl.style.opacity = String(opacity)
        }
      }
    }

    measure()
    applyFlow(window.scrollY)

    let rafId = 0
    const onNativeScroll = () => {
      if (rafId !== 0) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        applyFlow(window.scrollY)
      })
    }
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    const lenis = window.__lenis
    let unsubscribeLenis = null
    if (lenis && typeof lenis.on === 'function') {
      const onLenisScroll = ({ scroll }) => applyFlow(scroll)
      lenis.on('scroll', onLenisScroll)
      unsubscribeLenis = () => lenis.off('scroll', onLenisScroll)
    }

    const onResize = () => {
      measure()
      applyFlow(window.scrollY, true)
    }
    window.addEventListener('resize', onResize, { passive: true })

    const mainEl = document.querySelector('main')
    const ro =
      typeof ResizeObserver !== 'undefined' && mainEl
        ? new ResizeObserver(() => {
            measure()
            applyFlow(window.scrollY, true)
          })
        : null
    ro?.observe(mainEl)

    const onMotionChange = () => {
      if (mediaQuery.matches) {
        for (const el of revealEls) el.setAttribute('data-scroll-reveal', 'visible')
        for (const item of items) {
          item.flowEl.style.transform = ''
          item.flowEl.style.opacity = ''
          item.flowEl.style.willChange = ''
        }
      }
    }
    mediaQuery.addEventListener?.('change', onMotionChange)

    return () => {
      revealObserver?.disconnect()
      unsubscribeLenis?.()
      window.removeEventListener('scroll', onNativeScroll)
      window.removeEventListener('resize', onResize)
      ro?.disconnect()
      mediaQuery.removeEventListener?.('change', onMotionChange)
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      for (const item of items) {
        item.flowEl.style.transform = ''
        item.flowEl.style.opacity = ''
      }
    }
  }, [])
}
