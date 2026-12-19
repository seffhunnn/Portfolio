import { useState, memo } from 'react'

function ContributionStatsChart({ dailyData = [], loading = false, error = null }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  if (error && !loading) {
    return (
      <div className="flex items-center justify-center w-full h-full font-mono text-[11px] text-red-400/90 select-none text-center px-2">
        Unable to load daily activity ({error})
      </div>
    )
  }

  // Safe data extraction
  const data = Array.isArray(dailyData) ? dailyData : []
  const isLoading = loading

  const counts = data.map(d => (d && typeof d.count === 'number' && !isNaN(d.count)) ? d.count : 0)
  const rawMax = Math.max(...counts, 0)
  const maxVal = Math.max(isNaN(rawMax) ? 0 : rawMax, 3)

  // Clean Y-axis ticks: 3 or 4 clean evenly spaced integers
  const yTicks = maxVal <= 4 
    ? Array.from({ length: maxVal + 1 }, (_, i) => maxVal - i)
    : [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0]

  // Chart dimensions & margins
  const width = 360
  const height = 105
  const padLeft = 24
  const padRight = 10
  const padTop = 12
  const padBottom = 20

  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  // Calculate coordinates with zero-division safety
  const divisor = Math.max(data.length - 1, 1)
  const points = data.map((d, i) => {
    const count = d && typeof d.count === 'number' && !isNaN(d.count) ? d.count : 0
    const dayNumber = d?.dayNumber ?? (i + 1)
    const x = padLeft + (i / divisor) * plotW
    const y = padTop + plotH - (count / maxVal) * plotH
    return { ...d, dayNumber, count, x: isNaN(x) ? padLeft : x, y: isNaN(y) ? padTop : y, index: i }
  })

  // Generate smooth SVG curve path (Catmull-Rom to Cubic Bezier)
  const buildSmoothPath = (pts) => {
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

  const linePath = buildSmoothPath(points)
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
    : ''

  // Filter X-axis labels to avoid congestion
  const xTickInterval = Math.max(Math.floor(data.length / 7), 1)

  const fontStyle = {
    fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace",
    fontWeight: 500,
  }

  return (
    <div className="flex flex-col w-full font-mono select-none relative">
      {/* Chart Canvas */}
      <div className="relative w-full" style={{ minHeight: 105 }}>
        <svg 
          viewBox={`0 0 ${width} ${height + 12}`} 
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id="amberCurveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0.0" />
            </linearGradient>
            <filter id="amberGlowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="var(--chart-line)" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Y-Axis Clean Numeric Ticks & Dotted Grid Lines */}
          {yTicks.map((val) => {
            const y = padTop + plotH - (val / maxVal) * plotH
            return (
              <g key={val}>
                <text
                  x={padLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  fill="#71717a"
                  fontSize="8"
                  style={fontStyle}
                >
                  {val}
                </text>
                {/* Horizontal dotted grid line */}
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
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
              y1={padTop}
              x2={pt.x}
              y2={padTop + plotH}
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

          {/* Live Telemetry Signal Pulse Traveling Along Curve */}
          {!isLoading && linePath && (
            <path
              d={linePath}
              pathLength="100"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.1"
              strokeLinecap="round"
              className="chart-signal-pulse pointer-events-none"
            />
          )}

          {/* Hovered Vertical Crosshair Guide */}
          {hoveredPoint && !isLoading && (
            <line
              x1={hoveredPoint.x}
              y1={padTop}
              x2={hoveredPoint.x}
              y2={padTop + plotH}
              stroke="var(--accent)"
              strokeWidth="0.9"
              strokeDasharray="2 2"
              strokeOpacity="0.45"
              className="pointer-events-none"
            />
          )}

          {/* Data Points (Dots) & X-Axis Labels */}
          {points.map((pt, idx) => {
            const isHovered = hoveredPoint?.index === idx
            const isLatest = !isLoading && idx === points.length - 1
            const showXLabel = idx % xTickInterval === 0 || idx === points.length - 1

            return (
              <g key={idx} className="cursor-pointer">
                {/* X-axis day numbers */}
                {showXLabel && (
                  <text
                    x={pt.x}
                    y={padTop + plotH + 9.5}
                    textAnchor="middle"
                    fill={isHovered ? '#e4e4e7' : '#71717a'}
                    fontSize="7.5"
                    style={fontStyle}
                  >
                    {pt.dayNumber}
                  </text>
                )}

                {/* Live Beacon Ring on Latest Day */}
                {isLatest && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={2.5}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.1"
                    className="chart-beacon-ring pointer-events-none"
                  />
                )}

                {/* Hovered Outer Halo */}
                {isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={5.5}
                    fill="var(--accent)"
                    fillOpacity="0.16"
                    className="pointer-events-none"
                  />
                )}

                {/* Visible Data Dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 3.5 : isLatest ? 2.6 : 2.2}
                  fill={isHovered || isLatest ? 'var(--accent)' : 'var(--chart-dot-fill)'}
                  stroke={isHovered || isLatest ? 'var(--accent)' : 'var(--chart-line)'}
                  strokeWidth={isHovered ? 1.5 : 1}
                  className={isLoading ? '' : 'chart-dot-reveal'}
                  style={{
                    transition: 'r 150ms ease, fill 180ms ease, stroke 180ms ease',
                    animationDelay: isLoading ? undefined : `${Math.min(idx * 24, 650)}ms`,
                  }}
                />

                {/* Generous Hit Target for Smooth Hover */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={7}
                  fill="transparent"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
              </g>
            )
          })}
        </svg>

        {/* Dynamic Tooltip on Dot Hover */}
        {hoveredPoint && (
          <div
            className="pointer-events-none absolute z-30 px-2.5 py-1.5 rounded-[5px] bg-[#0a0a0a] border border-zinc-800 text-[10px] shadow-lg whitespace-nowrap"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100}%`,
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
