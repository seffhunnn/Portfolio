import { useState, useMemo, useRef, useEffect, memo } from 'react'

const WIDTH = 360
const HEIGHT = 105
const VIEWBOX_H = HEIGHT + 12
const PAD_LEFT = 24
const PAD_RIGHT = 10
const PAD_TOP = 12
const PAD_BOTTOM = 20
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM

const FONT_STYLE = {
  fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace",
  fontWeight: 500,
}

function buildSmoothPath(pts) {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`

  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i > 0 ? pts[i - 1] : pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = i < pts.length - 2 ? pts[i + 2] : p2

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return d
}

// Match CSS cubic-bezier(0.22, 1, 0.36, 1) for beacon ring
function easeOutQuinticApprox(t) {
  const u = 1 - t
  return 1 - u * u * u * u
}

/**
 * Memoized static SVG base layer: gridlines, area fill, and base curve.
 * Rendered beneath ChartLiveOverlay so the traveling pulse runs over the base curve
 * and under the data dots.
 */
const StaticChartBaseSvg = memo(function StaticChartBaseSvg({
  yTicks,
  maxVal,
  points,
  areaPath,
  linePath,
  isLoading,
}) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${VIEWBOX_H}`}
      className="w-full h-full overflow-visible"
    >
      <defs>
        <linearGradient id="amberCurveGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Y-Axis Clean Numeric Ticks & Dotted Grid Lines */}
      {yTicks.map((val) => {
        const y = PAD_TOP + PLOT_H - (val / maxVal) * PLOT_H
        return (
          <g key={val}>
            <text
              x={PAD_LEFT - 6}
              y={y + 3}
              textAnchor="end"
              fill="#71717a"
              fontSize="8"
              style={FONT_STYLE}
            >
              {val}
            </text>
            <line
              x1={PAD_LEFT}
              y1={y}
              x2={WIDTH - PAD_RIGHT}
              y2={y}
              stroke="#3f3f46"
              strokeWidth="0.8"
              strokeDasharray="2 2"
              strokeOpacity="0.85"
            />
          </g>
        )
      })}

      {/* Vertical dotted lines for all day columns */}
      {points.map((pt, idx) => (
        <line
          key={idx}
          x1={pt.x}
          y1={PAD_TOP}
          x2={pt.x}
          y2={PAD_TOP + PLOT_H}
          stroke="#3f3f46"
          strokeWidth="0.7"
          strokeDasharray="2 2"
          strokeOpacity="0.75"
        />
      ))}

      {/* Smooth Warm Amber Filled Area */}
      {areaPath && (
        <path
          key={isLoading ? 'area-loading' : 'area-live'}
          d={areaPath}
          fill="url(#amberCurveGradient)"
          className={isLoading ? 'animate-pulse' : 'chart-area-reveal'}
        />
      )}

      {/* Smooth Wave Line */}
      {linePath && (
        <path
          key={isLoading ? 'line-loading' : 'line-live'}
          d={linePath}
          pathLength="100"
          fill="none"
          stroke="var(--chart-line)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'stroke 250ms ease' }}
          className={isLoading ? 'animate-pulse' : 'chart-line-draw'}
        />
      )}
    </svg>
  )
})

/**
 * Memoized static SVG top layer: X-axis day labels, data dots, and hover hit targets.
 * Rendered above ChartLiveOverlay so the traveling pulse always flows under the dots.
 */
const StaticChartDotsSvg = memo(function StaticChartDotsSvg({
  points,
  xTickInterval,
  isLoading,
  onHoverPoint,
}) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${VIEWBOX_H}`}
      className="absolute inset-0 w-full h-full overflow-visible"
    >
      {points.map((pt, idx) => {
        const isLatest = !isLoading && idx === points.length - 1
        const showXLabel = idx % xTickInterval === 0 || idx === points.length - 1

        return (
          <g key={idx} className="cursor-pointer">
            {showXLabel && (
              <text
                x={pt.x}
                y={PAD_TOP + PLOT_H + 9.5}
                textAnchor="middle"
                fill="#71717a"
                fontSize="7.5"
                style={FONT_STYLE}
              >
                {pt.dayNumber}
              </text>
            )}

            <circle
              cx={pt.x}
              cy={pt.y}
              r={isLatest ? 2.6 : 2.2}
              fill={isLatest ? 'var(--accent)' : 'var(--chart-dot-fill)'}
              stroke={isLatest ? 'var(--accent)' : 'var(--chart-line)'}
              strokeWidth={1}
              className={isLoading ? '' : 'chart-dot-reveal'}
              style={{
                transition: 'fill 180ms ease, stroke 180ms ease',
                animationDelay: isLoading ? undefined : `${Math.min(idx * 24, 650)}ms`,
              }}
            />

            <circle
              cx={pt.x}
              cy={pt.y}
              r={7}
              fill="transparent"
              onMouseEnter={() => onHoverPoint(pt)}
              onMouseLeave={() => onHoverPoint(null)}
            />
          </g>
        )
      })}
    </svg>
  )
})

/**
 * Single-canvas live signal pulse & beacon ring overlay.
 * Replaces continuous SVG stroke-dashoffset & fill-box transform repaints
 * with one lightweight RAF loop paused automatically when off-screen.
 */
const ChartLiveOverlay = memo(function ChartLiveOverlay({ linePath, latestPoint, isLoading }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (isLoading || !linePath || typeof window === 'undefined') return undefined

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mediaQuery.matches) return undefined

    const path2d = new Path2D(linePath)
    let totalLen = 100
    try {
      const tmpSvg = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      tmpSvg.setAttribute('d', linePath)
      const measured = tmpSvg.getTotalLength()
      if (measured > 0 && Number.isFinite(measured)) totalLen = measured
    } catch {
      // Fallback to 100
    }

    let accentColor = '#ffdd00'
    const readAccent = () => {
      accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ffdd00'
    }
    readAccent()

    const attrObserver = new MutationObserver(readAccent)
    attrObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('portfolio:palette-selected', readAccent)

    let cw = 0
    let ch = 0
    let dpr = 1
    let scale = 1
    let ox = 0
    let oy = 0

    const syncSize = () => {
      const rect = container.getBoundingClientRect()
      cw = Math.max(1, rect.width)
      ch = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
      scale = Math.min(cw / WIDTH, ch / VIEWBOX_H)
      ox = (cw - WIDTH * scale) / 2
      oy = (ch - VIEWBOX_H * scale) / 2
    }
    syncSize()

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    ro?.observe(container)

    const dashLen = totalLen * 0.16
    const gapLen = totalLen * 1.2
    const dashPattern = [dashLen, gapLen]
    const startTime = performance.now()

    let rafId = 0
    let isInView = true

    const draw = (now) => {
      const elapsed = now - startTime
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy)

      // 1. Live telemetry signal pulse traveling along Bezier curve (3.4s linear)
      const pt = (elapsed % 3400) / 3400
      const pulseAlpha =
        pt < 0.08
          ? 0.4 + 0.6 * (pt / 0.08)
          : pt > 0.92
            ? 1 - 0.6 * ((pt - 0.92) / 0.08)
            : 1

      ctx.save()
      ctx.globalAlpha = pulseAlpha
      ctx.strokeStyle = accentColor
      ctx.lineWidth = 2.1
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.setLineDash(dashPattern)
      ctx.lineDashOffset = totalLen * (0.16 - 1.16 * pt)
      ctx.stroke(path2d)
      ctx.restore()

      // 2. Live beacon ring on latest day (2.4s ease-out)
      if (latestPoint) {
        const bt = (elapsed % 2400) / 2400
        if (bt < 0.75) {
          const prog = easeOutQuinticApprox(bt / 0.75)
          const r = 2.5 * (1 + 1.8 * prog)
          const bAlpha = 0.72 * (1 - prog)
          ctx.save()
          ctx.globalAlpha = bAlpha
          ctx.strokeStyle = accentColor
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.arc(latestPoint.x, latestPoint.y, r, 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }
      }

      if (isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(draw)
      } else {
        rafId = 0
      }
    }

    const startLoop = () => {
      if (rafId === 0 && isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const pauseLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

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
      io.observe(container)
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
      ro?.disconnect()
      attrObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('portfolio:palette-selected', readAccent)
    }
  }, [linePath, latestPoint, isLoading])

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-visible">
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full" />
    </div>
  )
})

function ContributionStatsChart({ dailyData = [], loading = false, error = null }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  const { maxVal, yTicks, points, linePath, areaPath, xTickInterval, latestPoint } = useMemo(() => {
    const data = Array.isArray(dailyData) ? dailyData : []
    const counts = data.map((d) => (d && typeof d.count === 'number' && !isNaN(d.count) ? d.count : 0))
    const rawMax = Math.max(...counts, 0)
    const computedMax = Math.max(isNaN(rawMax) ? 0 : rawMax, 3)

    const ticks =
      computedMax <= 4
        ? Array.from({ length: computedMax + 1 }, (_, i) => computedMax - i)
        : [computedMax, Math.round(computedMax * 0.66), Math.round(computedMax * 0.33), 0]

    const divisor = Math.max(data.length - 1, 1)
    const pts = data.map((d, i) => {
      const count = d && typeof d.count === 'number' && !isNaN(d.count) ? d.count : 0
      const dayNumber = d?.dayNumber ?? i + 1
      const x = PAD_LEFT + (i / divisor) * PLOT_W
      const y = PAD_TOP + PLOT_H - (count / computedMax) * PLOT_H
      return { ...d, dayNumber, count, x: isNaN(x) ? PAD_LEFT : x, y: isNaN(y) ? PAD_TOP : y, index: i }
    })

    const lp = buildSmoothPath(pts)
    const ap =
      pts.length > 0
        ? `${lp} L ${pts[pts.length - 1].x} ${PAD_TOP + PLOT_H} L ${pts[0].x} ${PAD_TOP + PLOT_H} Z`
        : ''

    return {
      maxVal: computedMax,
      yTicks: ticks,
      points: pts,
      linePath: lp,
      areaPath: ap,
      xTickInterval: Math.max(Math.floor(data.length / 7), 1),
      latestPoint: pts.length > 0 ? pts[pts.length - 1] : null,
    }
  }, [dailyData])

  if (error && !loading) {
    return (
      <div className="flex items-center justify-center w-full h-full font-mono text-[11px] text-red-400/90 select-none text-center px-2">
        Unable to load daily activity ({error})
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full font-mono select-none relative">
      {/* Chart Canvas */}
      <div className="relative w-full" style={{ minHeight: 105 }}>
        <StaticChartBaseSvg
          yTicks={yTicks}
          maxVal={maxVal}
          points={points}
          areaPath={areaPath}
          linePath={linePath}
          isLoading={loading}
        />

        {/* Single-canvas GPU overlay for traveling pulse + beacon ring (under dots) */}
        <ChartLiveOverlay linePath={linePath} latestPoint={latestPoint} isLoading={loading} />

        {/* Data dots, labels & hit targets layered above the animated pulse line */}
        <StaticChartDotsSvg
          points={points}
          xTickInterval={xTickInterval}
          isLoading={loading}
          onHoverPoint={setHoveredPoint}
        />

        {/* Lightweight Hover Crosshair + Halo + Dot Overlay (does not re-render base chart) */}
        {hoveredPoint && !loading && (
          <svg
            viewBox={`0 0 ${WIDTH} ${VIEWBOX_H}`}
            className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          >
            <line
              x1={hoveredPoint.x}
              y1={PAD_TOP}
              x2={hoveredPoint.x}
              y2={PAD_TOP + PLOT_H}
              stroke="var(--accent)"
              strokeWidth="0.9"
              strokeDasharray="2 2"
              strokeOpacity="0.45"
            />
            <circle
              cx={hoveredPoint.x}
              cy={hoveredPoint.y}
              r={5.5}
              fill="var(--accent)"
              fillOpacity="0.16"
            />
            <circle
              cx={hoveredPoint.x}
              cy={hoveredPoint.y}
              r={3.5}
              fill="var(--accent)"
              stroke="var(--accent)"
              strokeWidth={1.5}
            />
          </svg>
        )}

        {/* Dynamic Tooltip on Dot Hover */}
        {hoveredPoint && (
          <div
            className="pointer-events-none absolute z-30 px-2.5 py-1.5 rounded-[5px] bg-[#0a0a0a] border border-zinc-800 text-[10px] shadow-lg whitespace-nowrap"
            style={{
              left: `${(hoveredPoint.x / WIDTH) * 100}%`,
              top: `${(hoveredPoint.y / HEIGHT) * 100}%`,
              transform: 'translate(-50%, -130%)',
            }}
          >
            <div className="text-zinc-400 text-[9px] leading-none mb-1">{hoveredPoint.date}</div>
            <div className="font-bold text-white leading-none">
              <span className="text-[var(--accent)]">{hoveredPoint.count}</span>
              <span className="text-zinc-400 font-normal"> contribution{hoveredPoint.count !== 1 ? 's' : ''}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default memo(ContributionStatsChart)
