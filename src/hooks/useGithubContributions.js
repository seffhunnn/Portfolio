import { useState, useEffect } from 'react'

const CACHE_KEY = 'gh_contributions_cache_v7'
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour
const WEEKS_COUNT = 26 // Last 6 months (26 weeks)
const DAILY_STATS_DAYS = 28 // Last 28 days for the dynamic telemetry line wave chart

function getLocalDateKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isValidPayload(data) {
  return (
    data &&
    typeof data.totalContributions === 'number' &&
    Array.isArray(data.weeks) &&
    data.weeks.length > 0
  )
}

function getMaxCount(weeks) {
  const counts = weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount))
  return Math.max(...counts, 1)
}

function toLevel(count, maxCount) {
  if (count === 0) return 0
  const ratio = count / maxCount
  if (ratio <= 0.15) return 1
  if (ratio <= 0.40) return 2
  if (ratio <= 0.70) return 3
  return 4
}

/**
 * Builds a 26x7 grid of levels (0-4) for color rendering.
 */
function buildGrid(weeks) {
  const maxCount = getMaxCount(weeks)
  return weeks.map(week => {
    const col = Array(7).fill(0)
    week.contributionDays.forEach(day => {
      col[day.weekday] = toLevel(day.contributionCount, maxCount)
    })
    return col
  })
}

/**
 * Builds a 26x7 grid of { date, count, level } — used for tooltips.
 */
function buildDays(weeks) {
  const maxCount = getMaxCount(weeks)
  return weeks.map(week => {
    const col = Array(7).fill(null)
    week.contributionDays.forEach(day => {
      col[day.weekday] = {
        date: day.date,
        count: day.contributionCount,
        level: toLevel(day.contributionCount, maxCount),
      }
    })
    return col
  })
}

/**
 * Derives accurate month labels and column start positions for the 6-month window.
 */
function buildMonthLabels(weeks) {
  const labels = []
  let lastMonth = ''
  weeks.forEach((week, colIdx) => {
    const firstDay = week.contributionDays?.[0]
    if (firstDay) {
      try {
        const month = new Date(firstDay.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })
        if (month !== lastMonth) {
          labels.push({ name: month, colIndex: colIdx })
          lastMonth = month
        }
      } catch {
        // ignore date format fallback
      }
    }
  })
  return labels
}

function computeTotal(weeks) {
  return weeks
    .flatMap(w => w.contributionDays.map(d => d.contributionCount))
    .reduce((sum, count) => sum + count, 0)
}

function buildRecentDaily(allWeeks, count = DAILY_STATS_DAYS) {
  const allDays = (allWeeks || [])
    .flatMap(w => w.contributionDays || [])
    .filter(d => d && typeof d.date === 'string')
    .sort((a, b) => a.date.localeCompare(b.date))
  const recent = allDays.slice(-count)
  return recent.map(d => ({
    date: d.date,
    dayNumber: parseInt(d.date.split('-')[2], 10),
    count: Number(d.contributionCount) || 0,
    weekday: d.weekday,
  }))
}

function deriveState(data) {
  const recentWeeks = (data.weeks || []).slice(-WEEKS_COUNT)
  return {
    grid: buildGrid(recentWeeks),
    days: buildDays(recentWeeks),
    monthLabels: buildMonthLabels(recentWeeks),
    recentDaily: buildRecentDaily(data.weeks || []),
    total: data.totalContributions,
    sixMonthTotal: computeTotal(recentWeeks),
    restrictedCount: data.restrictedContributionsCount ?? 0,
    loading: false,
    error: null,
  }
}

function readSessionCache() {
  try {
    const todayKey = getLocalDateKey()
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { data, ts, dayKey } = JSON.parse(raw)
    if (
      isValidPayload(data) &&
      dayKey === todayKey &&
      Date.now() - ts < CACHE_TTL_MS
    ) {
      return deriveState(data)
    }
    sessionStorage.removeItem(CACHE_KEY)
  } catch {
    // Ignore cache parse errors
  }
  return null
}

export function useGithubContributions() {
  const [initialCache] = useState(() => readSessionCache())
  const [state, setState] = useState(() =>
    initialCache || {
      grid: null,
      days: null,
      monthLabels: null,
      recentDaily: null,
      total: null,
      sixMonthTotal: null,
      restrictedCount: 0,
      loading: true,
      error: null,
    }
  )

  useEffect(() => {
    if (initialCache) return undefined
    let cancelled = false

    async function load() {
      const todayKey = getLocalDateKey()

      // Fetch from secure API route
      try {
        const res = await fetch('/api/github-contributions')
        if (!res.ok) {
          let errMsg = `API returned ${res.status}`
          try {
            const errBody = await res.json()
            if (errBody?.error) errMsg = errBody.error
          } catch { /* non-JSON error body */ }
          throw new Error(errMsg)
        }

        const data = await res.json()
        if (!isValidPayload(data)) {
          throw new Error('Invalid contribution data received from API')
        }

        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data, ts: Date.now(), dayKey: todayKey })
          )
        } catch { /* full */ }

        if (!cancelled) {
          setState(deriveState(data))
        }
      } catch (err) {
        if (!cancelled) {
          setState(prev => ({
            ...prev,
            loading: false,
            error: err.message || 'Failed to fetch contributions',
          }))
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [initialCache])

  return state
}
