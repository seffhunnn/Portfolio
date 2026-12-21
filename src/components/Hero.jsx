import { useState, useEffect, useLayoutEffect, useRef, useCallback, memo } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { Heart, FileDown, ArrowDown, Check } from 'lucide-react'
import { personal } from '../data'
import profileImage from '../assets/profile.png'
import coverGif from '../assets/7F2HFcT5Ww7C5rRjso.webp'
import { useGithubContributions } from '../hooks/useGithubContributions'
import ContributionStatsChart from './ContributionStatsChart'
import PixelSpaceScene from './PixelSpaceScene'
import { ACCENT_SWATCHES, getSavedAccent, setSavedAccent } from '../utils/accentTheme'

const GithubIcon = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
)

const LinkedinIcon = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0h.003z" />
  </svg>
)

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04, delayChildren: 0.02 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
}

// Fallback 26 weeks of contribution days with calculated actual dates
function getFallbackDays() {
  const weeksCount = 26
  const now = new Date()
  const currentDayOfWeek = now.getDay()

  return Array.from({ length: weeksCount }, (_, w) => {
    return Array.from({ length: 7 }, (_, d) => {
      const daysAgo = (weeksCount - 1 - w) * 7 + (currentDayOfWeek - d)
      const cellDate = new Date(now)
      cellDate.setDate(now.getDate() - daysAgo)
      const dateStr = cellDate.toISOString().split('T')[0]
      return {
        date: dateStr,
        count: 0,
        level: 0,
      }
    })
  })
}

function LiveClock() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setTime(`${hours}:${minutes}:${seconds}`)
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="absolute top-4 right-5 font-mono text-[10px] sm:text-xs text-zinc-450 tracking-widest select-none bg-black/70 px-2 py-0.5 rounded border border-zinc-800/60">
      {time}
    </div>
  )
}

const PLACEHOLDER_GRID = Array.from({ length: 26 }, () => Array(7).fill(0))
const PLACEHOLDER_DAYS = getFallbackDays()
const PLACEHOLDER_DAILY = Array.from({ length: 28 }, (_, i) => ({
  dayNumber: i + 1,
  count: 0,
  date: `2026-08-${String(i + 1).padStart(2, '0')}`,
  weekday: i % 7,
}))
const FALLBACK_MONTH_LABELS = [
  { name: 'Mar', colIndex: 0 },
  { name: 'Apr', colIndex: 4 },
  { name: 'May', colIndex: 9 },
  { name: 'Jun', colIndex: 13 },
  { name: 'Jul', colIndex: 17 },
  { name: 'Aug', colIndex: 22 },
]

const SQUARE_COLORS = {
  0: { fill: '#111111', border: '#1a1a1a' },
}

function roundRectPath(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    return
  }
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

function smoothstep(u) {
  return u * u * (3 - 2 * u)
}

function easeOutCubic(u) {
  const inv = 1 - u
  return 1 - inv * inv * inv
}

const HeatmapGridCanvas = memo(function HeatmapGridCanvas({
  grid,
  days,
  contribLoading,
  contribError,
  onTooltipChange,
}) {
  const wrapperRef = useRef(null)
  const canvasRef = useRef(null)
  const revealStartRef = useRef(null)
  const hoveredRef = useRef(null) // { cIdx, rIdx }
  const hoverAnimRef = useRef({ key: '', scale: 1, lastNow: 0 })
  const layoutRef = useRef({ cols: 26, rows: 7, cellSize: 14, gap: 3.5, width: 0, height: 0, dpr: 1, bleed: 6 })
  const gridRef = useRef(grid)
  const daysRef = useRef(days)
  const loadingRef = useRef(contribLoading)

  useEffect(() => {
    gridRef.current = grid
    daysRef.current = days
    loadingRef.current = contribLoading
    if (!contribLoading && revealStartRef.current === null) {
      revealStartRef.current = performance.now()
    } else if (contribLoading) {
      revealStartRef.current = null
    }
  }, [grid, days, contribLoading])

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return undefined

    const syncMetrics = () => {
      const cols = Math.max(1, gridRef.current?.length || 26)
      const rows = 7
      const gap = 3.5
      const w = Math.max(120, wrapper.clientWidth)
      const cellSize = (w - (cols - 1) * gap) / cols
      const h = rows * cellSize + (rows - 1) * gap
      wrapper.style.height = `${h}px`

      const bleed = 6
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round((w + bleed * 2) * dpr)
      canvas.height = Math.round((h + bleed * 2) * dpr)
      layoutRef.current = { cols, rows, cellSize, gap, width: w, height: h, dpr, bleed }
    }

    syncMetrics()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncMetrics) : null
    ro?.observe(wrapper)
    return () => ro?.disconnect()
  }, [grid.length])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = mediaQuery.matches

    const colors = {
      fills: [SQUARE_COLORS[0].fill, '#3d2800', '#7a5200', '#c28000', '#ffdd00'],
      borders: [SQUARE_COLORS[0].border, 'rgba(0,0,0,0.2)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.15)'],
      accentRgb: '255, 221, 0',
    }

    const readThemeColors = () => {
      const cs = getComputedStyle(document.documentElement)
      colors.fills[1] = cs.getPropertyValue('--heatmap-l1').trim() || '#3d2800'
      colors.fills[2] = cs.getPropertyValue('--heatmap-l2').trim() || '#7a5200'
      colors.fills[3] = cs.getPropertyValue('--heatmap-l3').trim() || '#c28000'
      colors.fills[4] = cs.getPropertyValue('--heatmap-l4').trim() || '#ffdd00'
      colors.borders[1] = cs.getPropertyValue('--heatmap-b1').trim() || 'rgba(0,0,0,0.2)'
      colors.borders[2] = cs.getPropertyValue('--heatmap-b2').trim() || 'rgba(0,0,0,0.15)'
      colors.borders[3] = cs.getPropertyValue('--heatmap-b3').trim() || 'rgba(0,0,0,0.15)'
      colors.borders[4] = cs.getPropertyValue('--heatmap-b4').trim() || 'rgba(0,0,0,0.15)'
      colors.accentRgb = cs.getPropertyValue('--accent-rgb').trim() || '255, 221, 0'
    }
    readThemeColors()

    const attrObserver = new MutationObserver(readThemeColors)
    attrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('portfolio:palette-selected', readThemeColors)

    let rafId = 0
    let isInView = true
    const loadEpoch = performance.now()

    const drawCell = (cIdx, rIdx, level, now, isHoveredCell, hoverScale) => {
      const { cellSize, gap, bleed } = layoutRef.current
      const baseX = bleed + cIdx * (cellSize + gap)
      const baseY = bleed + rIdx * (cellSize + gap)
      const cx = baseX + cellSize / 2
      const cy = baseY + cellSize / 2
      const radius = 3.5

      if (loadingRef.current) {
        const delay = (cIdx % 6) * 120 + (rIdx % 4) * 80
        const t = ((now - loadEpoch - delay) % 2000) / 2000
        const pulse = 0.35 + 0.35 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2))
        ctx.globalAlpha = reducedMotion ? 0.55 : pulse
        ctx.fillStyle = colors.fills[1]
        roundRectPath(ctx, baseX, baseY, cellSize, cellSize, radius)
        ctx.fill()
        return
      }

      let alpha = 1
      let scale = 1
      let glowAlpha = 0

      if (!reducedMotion) {
        const revealStart = revealStartRef.current ?? now
        const elapsed = Math.max(0, now - revealStart)
        const revealDelay = cIdx * 16 + rIdx * 12

        if (elapsed < revealDelay) {
          return
        }

        let revScale = 1
        let revAlpha = 1
        const revProgress = elapsed - revealDelay
        if (revProgress < 360) {
          const e = easeOutCubic(revProgress / 360)
          revScale = 0.55 + 0.45 * e
          revAlpha = e
        }

        const waveDelay = cIdx * 110 + rIdx * 35 + 450
        let waveScale = 1
        let waveAlpha = level > 0 ? 0.84 : 0.85

        if (elapsed >= waveDelay) {
          const wt = ((elapsed - waveDelay) % 4800) / 4800
          if (level > 0) {
            let p = 0
            if (wt < 0.12) {
              p = smoothstep(wt / 0.12)
            } else if (wt < 0.28) {
              p = 1 - smoothstep((wt - 0.12) / 0.16)
            }
            waveScale = 1 + 0.06 * p
            waveAlpha = 0.84 + 0.16 * p
            glowAlpha = p
          } else {
            let p = 0
            if (wt < 0.12) {
              p = smoothstep(wt / 0.12)
            } else if (wt < 0.26) {
              p = 1 - smoothstep((wt - 0.12) / 0.14)
            }
            waveScale = 1 - 0.07 * p
            waveAlpha = 0.85 + 0.15 * p
          }
        }

        alpha = revAlpha * waveAlpha
        scale = revScale * waveScale
      }

      if (isHoveredCell) {
        scale *= hoverScale
        alpha = 1
      }

      const drawSize = cellSize * scale
      const dx = cx - drawSize / 2
      const dy = cy - drawSize / 2
      const r = radius * (drawSize / cellSize)

      ctx.globalAlpha = alpha
      ctx.fillStyle = colors.fills[level] || colors.fills[0]
      roundRectPath(ctx, dx, dy, drawSize, drawSize, r)
      ctx.fill()

      ctx.strokeStyle = colors.borders[level] || colors.borders[0]
      ctx.lineWidth = 1
      ctx.stroke()

      // Keep the wave glow strictly inside the block so cells stay crisp and separated
      if (glowAlpha > 0.01 && level > 0) {
        ctx.globalAlpha = alpha * glowAlpha * 0.14
        ctx.fillStyle = `rgb(${colors.accentRgb})`
        roundRectPath(ctx, dx + 0.5, dy + 0.5, Math.max(1, drawSize - 1), Math.max(1, drawSize - 1), Math.max(1, r - 0.3))
        ctx.fill()

        ctx.globalAlpha = alpha * glowAlpha * 0.22
        ctx.strokeStyle = `rgb(${colors.accentRgb})`
        ctx.lineWidth = 1.2
        roundRectPath(ctx, dx + 0.9, dy + 0.9, Math.max(1, drawSize - 1.8), Math.max(1, drawSize - 1.8), Math.max(1, r - 0.6))
        ctx.stroke()
      }
    }

    const renderFrame = (now) => {
      const { dpr, width, height, bleed } = layoutRef.current
      if (width > 0 && height > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, width + bleed * 2, height + bleed * 2)

        const curGrid = gridRef.current || []
        const hov = hoveredRef.current
        const hovKey = hov ? `${hov.cIdx}:${hov.rIdx}` : ''
        if (hoverAnimRef.current.key !== hovKey) {
          hoverAnimRef.current.key = hovKey
          hoverAnimRef.current.scale = hov ? 1.05 : 1
          hoverAnimRef.current.lastNow = now
        } else if (hov && hoverAnimRef.current.scale < 1.3) {
          const dt = Math.max(0, now - hoverAnimRef.current.lastNow)
          hoverAnimRef.current.lastNow = now
          hoverAnimRef.current.scale = Math.min(1.3, hoverAnimRef.current.scale + (dt / 150) * 0.25)
        }

        for (let c = 0; c < curGrid.length; c++) {
          const col = curGrid[c]
          for (let r = 0; r < col.length; r++) {
            if (hov && hov.cIdx === c && hov.rIdx === r) continue
            drawCell(c, r, col[r], now, false, 1)
          }
        }

        if (hov && curGrid[hov.cIdx] && curGrid[hov.cIdx][hov.rIdx] !== undefined) {
          drawCell(hov.cIdx, hov.rIdx, curGrid[hov.cIdx][hov.rIdx], now, true, hoverAnimRef.current.scale)
        }
        ctx.globalAlpha = 1
      }

      if (!reducedMotion && isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      } else {
        rafId = 0
      }
    }

    const startLoop = () => {
      if (reducedMotion) {
        renderFrame(performance.now())
        return
      }
      if (rafId === 0 && isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const pauseLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const onMotionChange = () => {
      reducedMotion = mediaQuery.matches
      if (reducedMotion) {
        pauseLoop()
        renderFrame(performance.now())
      } else {
        startLoop()
      }
    }
    mediaQuery.addEventListener?.('change', onMotionChange)

    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry) return
          isInView = entry.isIntersecting
          if (isInView) startLoop()
          else pauseLoop()
        },
        { rootMargin: '80px 0px', threshold: 0 }
      )
      io.observe(wrapper)
    }

    const onVisibility = () => {
      if (!document.hidden) startLoop()
      else pauseLoop()
    }
    document.addEventListener('visibilitychange', onVisibility)

    startLoop()

    return () => {
      pauseLoop()
      io?.disconnect()
      attrObserver.disconnect()
      mediaQuery.removeEventListener?.('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('portfolio:palette-selected', readThemeColors)
    }
  }, [])

  const handlePointerMove = useCallback(
    (e) => {
      if (contribError || contribLoading) return
      const wrapper = wrapperRef.current
      if (!wrapper) return
      const rect = wrapper.getBoundingClientRect()
      const { cols, rows, cellSize, gap } = layoutRef.current
      const step = cellSize + gap
      const lx = e.clientX - rect.left
      const ly = e.clientY - rect.top
      const cIdx = Math.floor(lx / step)
      const rIdx = Math.floor(ly / step)
      const inCol = cIdx >= 0 && cIdx < cols && lx - cIdx * step <= cellSize
      const inRow = rIdx >= 0 && rIdx < rows && ly - rIdx * step <= cellSize

      if (!inCol || !inRow) {
        if (hoveredRef.current) {
          hoveredRef.current = null
          wrapper.style.cursor = 'default'
          onTooltipChange({ visible: false, date: '', count: 0, vx: 0, vy: 0 })
        }
        return
      }

      const prev = hoveredRef.current
      if (prev && prev.cIdx === cIdx && prev.rIdx === rIdx) return

      hoveredRef.current = { cIdx, rIdx }
      wrapper.style.cursor = 'pointer'
      const dayData = daysRef.current[cIdx]?.[rIdx]
      onTooltipChange({
        visible: true,
        date: dayData?.date || '',
        count: dayData?.count || 0,
        vx: rect.left + cIdx * step + cellSize / 2,
        vy: rect.top + rIdx * step,
      })
    },
    [contribError, contribLoading, onTooltipChange]
  )

  const handlePointerLeave = useCallback(() => {
    if (hoveredRef.current) {
      hoveredRef.current = null
      if (wrapperRef.current) wrapperRef.current.style.cursor = 'default'
      onTooltipChange({ visible: false, date: '', count: 0, vx: 0, vy: 0 })
    }
  }, [onTooltipChange])

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative w-full overflow-visible"
    >
      <canvas
        ref={canvasRef}
        aria-label="GitHub 6-month contribution heatmap"
        className="pointer-events-none absolute"
        style={{
          left: '-6px',
          top: '-6px',
          width: 'calc(100% + 12px)',
          height: 'calc(100% + 12px)',
        }}
      />
    </div>
  )
})

const HeatmapPanel = memo(function HeatmapPanel({
  grid,
  days,
  monthLabels,
  contribLoading,
  contribError,
  sixMonthContributions,
}) {
  const [tooltip, setTooltip] = useState({ visible: false, date: '', count: 0, vx: 0, vy: 0 })
  const handleTooltipChange = useCallback((next) => {
    setTooltip(next)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: 0.05, ease: [0.25, 1, 0.5, 1] }}
      className="flex flex-col gap-3 font-mono w-full transform-gpu"
    >
      {/* Header info row */}
      <div className="flex items-center justify-between text-[11.5px] text-zinc-450">
        {/* Contributions with Left Accent Bar */}
        <div className="flex items-center gap-1.5">
          <span className="w-0.5 h-3 rounded-full bg-[var(--accent)] transition-colors duration-300" />
          <span className="font-bold text-zinc-200">Contributions</span>
        </div>
        <a
          href={personal.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-0.5 text-zinc-500 hover:text-[var(--accent)] transition-colors duration-200"
          style={{ textDecoration: 'none' }}
        >
          <span>@seffhunnn</span>
          <ArrowDown size={10} className="rotate-[-135deg]" />
        </a>
      </div>

      {/* Contributions Grid wrapper */}
      <div className="w-full h-[184px] p-2.5 sm:p-3 rounded-xl bg-[#060608]/85 border border-zinc-900/80 overflow-hidden flex items-center">
        <div className="w-full flex flex-col gap-[3.5px]">
          {/* Month headers — spans same N-col grid */}
          <div className="grid text-[9px] text-zinc-600 font-light select-none mb-0.5" style={{ gridTemplateColumns: `repeat(${grid.length}, 1fr)`, gap: '3.5px' }}>
            {monthLabels.map((m, idx) => (
              <div
                key={idx}
                className="col-span-4 pl-0.5 text-left truncate"
                style={{ gridColumnStart: m.colIndex + 1 }}
              >
                {m.name}
              </div>
            ))}
          </div>

          {/* Day boxes grid — single DPR-scaled canvas preserving exact timing, colors, waves, glow & hover tooltip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="w-full"
          >
            <HeatmapGridCanvas
              grid={grid}
              days={days}
              contribLoading={contribLoading}
              contribError={contribError}
              onTooltipChange={handleTooltipChange}
            />
          </motion.div>
        </div>
      </div>

      {/* Tooltip — rendered through portal directly to document.body so transformed parents never displace or clip it */}
      {typeof document !== 'undefined' && tooltip.visible && tooltip.date && createPortal(
        (() => {
          const TOOLTIP_W = 150
          const formatted = (() => {
            try {
              return new Date(tooltip.date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
              })
            } catch { return tooltip.date }
          })()
          const rawLeft = (tooltip.vx ?? 0) - TOOLTIP_W / 2
          const clampedLeft = Math.max(8, Math.min(rawLeft, (typeof window !== 'undefined' ? window.innerWidth : 800) - TOOLTIP_W - 8))
          const above = (tooltip.vy ?? 60) > 60
          return (
            <div
              className="pointer-events-none fixed z-[99999] select-none"
              style={{
                left: clampedLeft,
                top: above ? (tooltip.vy - 8) : (tooltip.vy + 22),
                transform: above ? 'translateY(-100%)' : 'translateY(0)',
                width: TOOLTIP_W,
              }}
            >
              <div className="bg-[#0c0c0e] border border-zinc-700/90 rounded-lg px-2.5 py-1.5 text-left shadow-2xl">
                <div className="text-[10px] text-zinc-400 font-mono leading-none mb-1">{formatted}</div>
                <div className="text-[11.5px] font-bold font-mono whitespace-nowrap leading-none flex items-center gap-1">
                  <span className={tooltip.count > 0 ? "text-[var(--accent)]" : "text-zinc-300"}>
                    {tooltip.count > 0 ? tooltip.count : 'No'}
                  </span>
                  <span className="text-zinc-400 font-normal">
                    contribution{tooltip.count === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
              {above && (
                <div className="flex justify-center">
                  <div className="w-[6px] h-[6px] bg-[#0c0c0e] border-r border-b border-zinc-700/90 rotate-45 -mt-[3px]" />
                </div>
              )}
            </div>
          )
        })(),
        document.body
      )}

      {/* Legend & Stats footer */}
      <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-0.5 select-none">
        <div>
          {contribLoading ? (
            <span className="text-zinc-600 animate-pulse">Fetching contributions…</span>
          ) : contribError ? (
            <span className="text-red-400/90" title={contribError}>Failed to load contributions</span>
          ) : (
            <><span className="font-semibold text-zinc-300">{sixMonthContributions != null ? sixMonthContributions.toLocaleString() : '—'}</span> contributions (6 mos)</>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-[#111111] border border-[#1a1a1a]" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-[var(--heatmap-l1)] transition-colors duration-300" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-[var(--heatmap-l2)] transition-colors duration-300" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-[var(--heatmap-l3)] transition-colors duration-300" />
          <div className="w-2.5 h-2.5 rounded-[1.5px] bg-[var(--heatmap-l4)] transition-colors duration-300" />
          <span>More</span>
        </div>
      </div>
    </motion.div>
  )
})

export default function Hero() {
  const { grid: liveGrid, days: liveDays, monthLabels: liveMonthLabels, recentDaily: liveRecentDaily, total: liveTotal, sixMonthTotal: liveSixMonthTotal, loading: contribLoading, error: contribError } = useGithubContributions()
  const [selectedAccent, setSelectedAccent] = useState(() => getSavedAccent())
  // Single shared ready flag — both panels flip to live state at exactly the same time
  const isDataReady = !contribLoading && !contribError && Boolean(liveGrid && liveRecentDaily)

  const grid = liveGrid ?? PLACEHOLDER_GRID
  const days = liveDays ?? PLACEHOLDER_DAYS
  const monthLabels = liveMonthLabels ?? FALLBACK_MONTH_LABELS
  const recentDaily = liveRecentDaily ?? PLACEHOLDER_DAILY
  const totalContributions = liveTotal ?? null
  const sixMonthContributions = liveSixMonthTotal ?? null

  const handleSelectAccent = (swatch) => {
    const applied = setSavedAccent(swatch.hex)
    setSelectedAccent(applied)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('portfolio:palette-selected', {
          detail: {
            id: swatch.id,
            label: swatch.label,
            hex: swatch.hex,
            accent: swatch.accent,
          },
        })
      )
    }
  }

  return (
    <section id="hero" className="relative pt-24 pb-4 sm:pb-6 overflow-hidden select-none" style={{ contain: 'layout style' }}>
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 w-full z-10 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full flex flex-col"
        >
          {/* Cover Banner & Fading Action/Palette Footer */}
          <motion.div
            variants={itemVariants}
            className="relative w-full"
          >
            {/* Atmospheric GIF Layer extending down behind action buttons & palettes with smooth bottom fade */}
            <div
              className="absolute inset-0 rounded-t-2xl border-t border-x border-zinc-900/90 overflow-hidden pointer-events-none select-none transform-gpu"
              style={{
                contain: 'layout paint',
                maskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.96) 52%, rgba(0,0,0,0.48) 78%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.96) 52%, rgba(0,0,0,0.48) 78%, rgba(0,0,0,0) 100%)',
              }}
            >
              <img
                src={coverGif}
                alt="Atmospheric cover"
                decoding="async"
                className="w-full h-full object-cover select-none pointer-events-none opacity-75"
              />
              {/* Ambient overlay gradient for typography & button readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/45 to-[#040405]/90" />
            </div>

            {/* Banner Foreground Content */}
            <div className="relative z-10 w-full h-[180px] sm:h-[220px] md:h-[260px]">
              {/* Digital Clock in Top Right (isolated state so Hero never re-renders every second) */}
              <LiveClock />

              {/* Profile Info Overlay at Bottom Left */}
              <div className="absolute bottom-4 sm:bottom-5 left-5 right-5 flex items-end gap-3 sm:gap-3.5 md:gap-4 overflow-hidden py-1">
                {/* Profile Image (Minimal smooth scale & fade) */}
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
                  className="relative z-20 w-[84px] h-[84px] sm:w-[120px] sm:h-[120px] md:w-[158px] md:h-[158px] rounded-2xl border-2 border-zinc-800/80 bg-zinc-950 overflow-hidden flex-shrink-0 shadow-lg"
                >
                  <img
                    src={profileImage}
                    alt="Mohd Saif Ansari"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </motion.div>

                {/* Text metadata — minimal subtle slide-out from behind PFP */}
                <div className="relative z-10 flex flex-col text-left mb-0.5 min-w-0">
                  {/* Sleek distinguished capsule for the name with GPU ambient orbs & particles */}
                  <motion.div
                    initial={{ x: -32, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.12, ease: [0.25, 1, 0.5, 1] }}
                    className="group relative overflow-hidden inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-black/75 border border-white/15 hover:border-[rgba(var(--accent-rgb),0.4)] shadow-[0_4px_24px_rgba(0,0,0,0.65)] transition-colors duration-300 w-fit mb-1.5 transform-gpu"
                  >
                    {/* Pre-feathered GPU drifting orbs (no runtime CSS blur) */}
                    <span
                      aria-hidden="true"
                      className="name-orb-a pointer-events-none absolute -left-6 -top-6 w-28 h-24 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(var(--accent-rgb), 0.24) 0%, transparent 70%)',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="name-orb-b pointer-events-none absolute -right-4 -bottom-6 w-28 h-22 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255, 255, 255, 0.14) 0%, transparent 70%)',
                      }}
                    />

                    {/* Diagonal glass sheen sweep */}
                    <span
                      aria-hidden="true"
                      className="name-capsule-sheen pointer-events-none absolute inset-y-0 w-1/3"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.12) 50%, transparent 100%)',
                      }}
                    />

                    {/* Subtle floating micro-particles */}
                    {[
                      { left: '10%', top: '72%', dur: '3.2s', delay: '0s', dx: '4px', accent: true, size: 'w-1 h-1' },
                      { left: '28%', top: '65%', dur: '4.1s', delay: '0.8s', dx: '-3px', accent: false, size: 'w-[3px] h-[3px]' },
                      { left: '49%', top: '74%', dur: '3.7s', delay: '1.5s', dx: '5px', accent: true, size: 'w-[3px] h-[3px]' },
                      { left: '68%', top: '68%', dur: '4.4s', delay: '0.4s', dx: '-4px', accent: false, size: 'w-1 h-1' },
                      { left: '84%', top: '70%', dur: '3.5s', delay: '2.1s', dx: '3px', accent: true, size: 'w-[3px] h-[3px]' },
                    ].map((p, idx) => (
                      <span
                        key={idx}
                        aria-hidden="true"
                        className={`name-particle pointer-events-none absolute rounded-full ${p.size}`}
                        style={{
                          left: p.left,
                          top: p.top,
                          backgroundColor: p.accent ? 'var(--accent)' : 'rgba(255,255,255,0.85)',
                          '--np-dur': p.dur,
                          '--np-delay': p.delay,
                          '--np-dx': p.dx,
                        }}
                      />
                    ))}

                    <h2
                      className="relative z-10 text-[20px] sm:text-[25px] md:text-[29px] font-bold text-white tracking-tight leading-none flex items-center gap-2"
                      style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
                    >
                      {personal.fullName || personal.name || 'Mohd Saif Ansari'}
                      <span className="name-badge-pulse w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[var(--accent)] text-black text-[9px] sm:text-[10.5px] flex items-center justify-center font-black select-none transition-transform duration-300 group-hover:scale-110">✓</span>
                    </h2>
                  </motion.div>

                  {/* Subtitle lines aligned directly under the letter 'M' */}
                  <motion.div
                    initial={{ x: -32, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                    className="pl-3.5 sm:pl-4 flex flex-col"
                  >
                    <p
                      className="text-[11.5px] sm:text-sm md:text-[14px] text-zinc-300 font-medium"
                      style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95), 0 2px 10px rgba(0,0,0,0.85)' }}
                    >
                      {personal.title || 'Software Developer · Open Source Contributor'}
                    </p>
                    {/* Status Row */}
                    <div
                      className="text-[10px] sm:text-[11px] text-zinc-300 font-sans mt-1 select-none"
                      style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
                    >
                      {personal.status || "CSE Undergrad '27"} · {contribLoading ? (
                        'loading contributions…'
                      ) : contribError ? (
                        <span className="text-red-400/90">contributions unavailable</span>
                      ) : totalContributions != null ? (
                        <><span className="font-bold text-white">{totalContributions.toLocaleString()}</span>{' contributions this year'}</>
                      ) : 'contributions unavailable'}
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Action Links + Color Palette Row sitting inside the fading GIF tail */}
            <div className="relative z-20 w-full flex flex-wrap items-center justify-center sm:justify-between gap-3 px-4 sm:px-5 pt-1 pb-4">
              {/* Expanded Action Links (GitHub, LinkedIn, Sponsor, Resume) */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                <a
                  href={personal.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hero-paper-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium"
                  style={{ textDecoration: 'none' }}
                >
                  <GithubIcon size={14} />
                  <span>GitHub</span>
                </a>
                <a
                  href={personal.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hero-paper-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium"
                  style={{ textDecoration: 'none' }}
                >
                  <LinkedinIcon size={14} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com/sponsors/seffhunnn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-paper-btn group inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium"
                  style={{ textDecoration: 'none' }}
                >
                  <Heart size={14} className="fill-none group-hover:fill-[var(--accent)] transition-all duration-200" />
                  <span>Sponsor</span>
                </a>
                <a
                  href={personal.resumeUrl}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="hero-paper-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium"
                  style={{ textDecoration: 'none' }}
                >
                  <FileDown size={14} />
                  <span>Resume</span>
                </a>
              </div>

              {/* Color Palette Swatches */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-3 px-1 py-1">
                {ACCENT_SWATCHES.map((swatch) => {
                  const isSelected = selectedAccent.toLowerCase() === swatch.hex.toLowerCase()
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      data-palette-swatch={swatch.id}
                      onClick={() => handleSelectAccent(swatch)}
                      aria-label={swatch.label}
                      aria-pressed={isSelected}
                      className="paper-swatch w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full flex items-center justify-center cursor-pointer outline-none"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isSelected && <Check size={10} strokeWidth={3} className="text-black/90" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>

          {/* Full-Width Pixel Space Scene */}
          <motion.div
            variants={itemVariants}
            className="w-full flex flex-col mt-1"
          >
            <PixelSpaceScene />
          </motion.div>

          {/* Section Divider */}
          <motion.div
            variants={itemVariants}
            className="w-full border-t border-zinc-900/60 mt-5 sm:mt-6"
          />

          {/* Two-Column Telemetry Dashboard: Left = Dynamic Activity Curve, Right = 6-Month Contribution Grid */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-6 mt-7 items-start">
            {/* Left Column: Dynamic Contribution Stats Wave Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.45, delay: 0.02, ease: [0.25, 1, 0.5, 1] }}
              className="flex flex-col gap-3 font-mono w-full transform-gpu"
            >
              <div className="flex items-center justify-between text-[11.5px] text-zinc-450">
                <div className="flex items-center gap-1.5">
                  <span className="w-0.5 h-3 rounded-full bg-[var(--accent)] transition-colors duration-300" />
                  <span className="font-bold text-zinc-200">Daily Activity</span>
                </div>
                <span className="text-[10px] text-zinc-500">Last 28 Days</span>
              </div>

              <div className="w-full h-[184px] p-2.5 sm:p-3 rounded-xl bg-[#060608]/85 border border-zinc-900/80 flex items-center">
                <ContributionStatsChart dailyData={recentDaily} loading={contribLoading} error={contribError} />
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-0.5 select-none">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full bg-[var(--accent)] ${
                      isDataReady ? 'telemetry-live-dot' : 'opacity-40 animate-pulse'
                    }`}
                  />
                  <span>Telemetry Curve</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: GitHub 6-Month Contributions Section (isolated state so hover never re-renders Hero) */}
            <HeatmapPanel
              grid={grid}
              days={days}
              monthLabels={monthLabels}
              isDataReady={isDataReady}
              contribLoading={contribLoading}
              contribError={contribError}
              sixMonthContributions={sixMonthContributions}
            />
          </div>

        </motion.div>

        {/* Centered Short Section Differentiating Divider */}
        <div className="h-px w-36 sm:w-48 mx-auto bg-zinc-800 rounded-full mt-8 sm:mt-10 mb-2 sm:mb-3" />
      </div>
    </section>
  )
}
