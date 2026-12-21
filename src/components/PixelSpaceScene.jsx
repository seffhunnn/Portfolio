import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart, ArrowDown } from 'lucide-react'
import {
  CHARACTER_EVENTS,
  EVENT_DIALOGUES,
  INTERVALS,
  MAJOR_EVENTS,
  MINOR_EVENTS,
  SCHEDULER_STATES,
  SPONSOR_URL,
  buildGeneralDialoguePool,
  computeCategoryPriority,
  createInitialSchedulerFields,
  getTimeGreeting,
  pickSmartDialogue,
  randInt,
  randRange,
  selectFairEvent,
  selectFairPromo,
} from '../utils/spaceScheduler'
import {
  ALIEN_SPRITES,
  ASTEROID_SPRITE,
  CHEST_CLOSED_SPRITE,
  CHEST_OPEN_SPRITE,
  CLONE_SPRITES,
  COFFEE_SPRITE,
  DELIVERY_SHIP_SPRITE,
  ONEKO_SPRITE_SETS,
  PACKAGE_SPRITE,
  ROBOT_SPRITE,
  SATELLITE_SPRITE,
  SPACE_BOOT_SPRITE,
  SPACE_FISH_SPRITE,
  TINY_SHIP_SPRITE,
  UFO_SPRITE,
  WARNING_ICON_SPRITE,
  drawPixelSprite,
  onekoGif,
} from './pixelSpaceSprites'

const GithubIcon = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
)

const LinkedinIcon = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0h.003z" />
  </svg>
)

const POKE_REACTIONS = [
  "HEY! DON'T POKE ME! 😤",
  'Careful, I have a tiny pixel laser!',
  'Hey! Personal space, please!',
  "Poke again and I'll inspect your CSS.",
  'Whoa! Watch the antennae!',
  'I am on official portfolio patrol!',
]

const PALETTE_REACTIONS = ['inspect', 'excited', 'proud', 'confused', 'headShake']

const PALETTE_DIALOGUES_EXCITED = [
  'OOOH! YOU CHANGED MY LOOK!',
  'DO YOU LIKE ME IN THIS COLOR?',
  'THIS SHADE LOOKS PRETTY COOL!',
  'I THINK THIS ONE SUITS ME!',
  'YOU HAVE GOOD TASTE!',
  "I'M LOOKING FABULOUS!",
  'THIS IS MY NEW FAVORITE!',
  'RATE MY NEW LOOK!',
]

const PALETTE_DIALOGUES_CONFUSED = [
  'WAIT... I LOOK DIFFERENT!',
  'IS THIS MY NEW LOOK?',
  'I LOOK LIKE A DIFFERENT ALIEN NOW!',
]

const PALETTE_DIALOGUES_SKEPTICAL = [
  'SHOULD I KEEP THIS ONE?',
  'CAN WE TRY ANOTHER ONE?',
  'WAIT... I LOOK DIFFERENT!',
]

const PALETTE_DIALOGUES_ALL = [
  ...PALETTE_DIALOGUES_EXCITED,
  ...PALETTE_DIALOGUES_CONFUSED,
  'SHOULD I KEEP THIS ONE?',
  'CAN WE TRY ANOTHER ONE?',
]

function pickDistinct(arr, lastVal) {
  if (arr.length <= 1) return arr[0]
  const filtered = arr.filter((item) => item !== lastVal)
  return filtered[Math.floor(Math.random() * filtered.length)]
}

function createStarfield(w, h) {
  // ~3x star density across 4 parallax layers, evenly distributed edge-to-edge
  const cols = Math.max(10, Math.round(w / 52))
  const rows = 4
  const cellW = w / cols
  const cellH = h / rows
  const stars = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const perCell = randInt(2, 4)
      for (let k = 0; k < perCell; k++) {
        const roll = Math.random()
        const layer = roll < 0.36 ? 0 : roll < 0.68 ? 1 : roll < 0.9 ? 2 : 3
        // Keep yellow accent stars sparse & tasteful (~12%) so sky feels authentic
        const isAccent = layer === 3 ? Math.random() < 0.25 : layer === 2 ? Math.random() < 0.14 : Math.random() < 0.05
        const size = layer === 3 && Math.random() < 0.55 ? 2 : layer === 2 && Math.random() < 0.25 ? 2 : 1
        stars.push({
          x: Math.round(c * cellW + randRange(2, Math.max(4, cellW - 2))),
          y: Math.round(r * cellH + randRange(2, Math.max(4, cellH - 2))),
          size,
          layer,
          accent: isAccent,
          baseAlpha:
            layer === 0
              ? randRange(0.16, 0.3)
              : layer === 1
                ? randRange(0.32, 0.52)
                : layer === 2
                  ? randRange(0.55, 0.78)
                  : randRange(0.76, 0.95),
          phase: randRange(0, Math.PI * 2),
          speed: randRange(0.9, 2.8),
          twinkles: Math.random() < 0.55,
          driftVx: layer === 0 ? -1.4 : layer === 1 ? -3.0 : layer === 2 ? -5.2 : -8.0,
        })
      }
    }
  }
  return stars
}

function createBgProps(w, h) {
  const planets = [
    { x: Math.round(w * 0.04), y: Math.round(h * 0.22), vx: 0.7, type: 'ringed', accent: true, phase: 0.4, alpha: 0.65 },
    { x: Math.round(w * 0.22), y: Math.round(h * 0.78), vx: 0.5, type: 'crescent', accent: false, phase: 1.4, alpha: 0.48 },
    { x: Math.round(w * 0.46), y: Math.round(h * 0.15), vx: 0.4, type: 'crater', accent: false, phase: 2.3, alpha: 0.38 },
    { x: Math.round(w * 0.71), y: Math.round(h * 0.8), vx: 0.6, type: 'sparkle', accent: true, phase: 3.1, alpha: 0.58 },
    { x: Math.round(w * 0.94), y: Math.round(h * 0.26), vx: 0.75, type: 'ringed', accent: true, phase: 1.1, alpha: 0.7 },
  ]

  // Small distant asteroid clusters distributed across the full width
  const bgAsteroids = [0.08, 0.32, 0.62, 0.86].map((frac, idx) => ({
    x: Math.round(w * frac),
    y: Math.round(randRange(12, Math.max(20, h - 18))),
    vx: (idx % 2 === 0 ? 1 : -1) * randRange(6, 13),
    vy: randRange(-2.5, 2.5),
    size: idx % 2 === 0 ? 2 : 3,
    cluster: idx % 2 === 0,
    alpha: randRange(0.26, 0.42),
  }))

  // Two tiny independent background micro-satellites at different depths
  const bgSatellites = [
    { x: Math.round(w * 0.18), y: Math.round(h * 0.2), vx: 14, phase: 0, alpha: 0.52 },
    { x: Math.round(w * 0.78), y: Math.round(h * 0.72), vx: -18, phase: 2.2, alpha: 0.4 },
  ]

  // Subtle slow ambient space dust particles
  const dustCount = Math.max(8, Math.round(w / 95))
  const bgDust = Array.from({ length: dustCount }, () => ({
    x: Math.round(randRange(6, w - 6)),
    y: Math.round(randRange(6, h - 6)),
    vx: randRange(-7, -2.5),
    vy: randRange(-2, 2),
    size: Math.random() < 0.3 ? 2 : 1,
    alpha: randRange(0.18, 0.42),
    accent: Math.random() < 0.22,
  }))

  return { planets, bgAsteroids, bgSatellites, bgDust }
}

export default function PixelSpaceScene() {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const hitboxRef = useRef(null)
  const bubbleAnchorRef = useRef(null)

  const [bubble, setBubble] = useState(null)
  const [bubbleFlipBelow, setBubbleFlipBelow] = useState(false)

  const bubbleTimerRef = useRef(null)
  const hasBubbleRef = useRef(false)
  const promoActiveRef = useRef(false)
  const bubbleHoveredRef = useRef(false)
  const bubbleDeadlineRef = useRef(0)
  const bubbleRemainingRef = useRef(0)
  const isPokedRef = useRef(false)
  const pokeCountRef = useRef(0)
  const lastPokeIdxRef = useRef(-1)
  const lastDialogueGroupRef = useRef('')
  const bubbleFlipRef = useRef(false)

  // Centralized arcade state outside React render cycle
  const simRef = useRef({
    w: 640,
    h: 168,
    px: 5,
    objPx: 3,
    reducedMotion: false,
    accent: '#ffdd00',
    stars: [],
    bgPlanets: [],
    bgAsteroids: [],
    bgSatellites: [],
    bgDust: [],
    ambientShips: [],
    shootingStars: [],
    // Alien physics & expressions
    x: 300,
    y: 72,
    tx: 300,
    ty: 72,
    speed: 65,
    jumpY: 0,
    jumpVy: 0,
    jumpsQueued: 0,
    tilt: 0,
    wiggleLeft: 0,
    hoverUntil: 0,
    stepTimer: 0,
    stepFrame: 0,
    quirk: null, // { type, until }
    // Centralized event scheduler & history
    ...createInitialSchedulerFields(0),
    nextShootingStarAt: 0,
    nextBgMeteorAt: 0,
    // Palette reaction state
    pendingPalette: null,
    paletteCooldownUntil: 0,
    lastPaletteDialogue: '',
    lastPaletteReaction: '',
    // Random Oneko NPC cat state
    cat: null,
    nextCatSpawnAt: 0,
    catCooldownUntil: 0,
    // Dynamic projectiles/particles
    lasers: [],
    bgMeteors: [],
    particles: [],
    floatZs: [],
  })

  const scheduleBubbleHide = useCallback((delayMs) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    bubbleTimerRef.current = null
    if (!(delayMs > 0)) return

    bubbleRemainingRef.current = delayMs
    bubbleDeadlineRef.current = Date.now() + delayMs
    bubbleTimerRef.current = window.setTimeout(() => {
      if (bubbleHoveredRef.current) return
      const wasPromo = promoActiveRef.current
      bubbleTimerRef.current = null
      hasBubbleRef.current = false
      promoActiveRef.current = false
      setBubble(null)
      if (wasPromo) {
        const nowDone = performance.now()
        simRef.current.nextPromoAt = nowDone + randRange(...INTERVALS.promo)
        simRef.current.promoGraceUntil = nowDone + 1400
      }
    }, delayMs)
  }, [])

  const showBubble = useCallback(
    (nextBubble, durationMs, force = false) => {
      // Never allow alien events or dialogue animations to interrupt active promo/social links
      if (promoActiveRef.current) return
      if (!force && (isPokedRef.current || hasBubbleRef.current)) return

      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current)
        bubbleTimerRef.current = null
      }

      const isPromo = Boolean(nextBubble.actionLabel)
      const effectiveDuration = isPromo
        ? Math.max(8500, Math.min(12000, durationMs || 10000))
        : durationMs

      hasBubbleRef.current = true
      promoActiveRef.current = isPromo
      bubbleHoveredRef.current = false

      if (bubbleAnchorRef.current) {
        const s = simRef.current
        const alienW = 11 * s.px
        const alienH = 8 * s.px
        const margin = Math.min(148, Math.max(96, s.w * 0.42))
        const cx = Math.max(margin, Math.min(s.w - margin, s.x + alienW / 2))
        const flip = s.y < (isPromo ? 84 : 62)
        const anchorY = flip ? Math.min(s.h - 4, s.y + alienH + 8) : Math.max(4, s.y - 8)
        bubbleFlipRef.current = flip
        setBubbleFlipBelow(flip)
        bubbleAnchorRef.current.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(anchorY)}px, 0)`
      }

      setBubble(nextBubble)
      scheduleBubbleHide(effectiveDuration)
    },
    [scheduleBubbleHide]
  )

  const dismissBubble = useCallback(() => {
    const wasPromo = promoActiveRef.current
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current)
      bubbleTimerRef.current = null
    }
    bubbleHoveredRef.current = false
    hasBubbleRef.current = false
    promoActiveRef.current = false
    setBubble(null)
    if (wasPromo) {
      const nowDone = performance.now()
      simRef.current.nextPromoAt = nowDone + randRange(...INTERVALS.promo)
      simRef.current.promoGraceUntil = nowDone + 1400
    }
  }, [])

  const handleBubbleMouseEnter = useCallback(() => {
    bubbleHoveredRef.current = true
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current)
      bubbleTimerRef.current = null
    }
    const left = Math.max(0, bubbleDeadlineRef.current - Date.now())
    bubbleRemainingRef.current = Math.max(left, promoActiveRef.current ? 3200 : 1800)
  }, [])

  const handleBubbleMouseLeave = useCallback(() => {
    bubbleHoveredRef.current = false
    if (!hasBubbleRef.current) return
    const resumeDelay = promoActiveRef.current
      ? Math.max(2600, Math.min(8500, bubbleRemainingRef.current))
      : Math.max(1400, bubbleRemainingRef.current)
    scheduleBubbleHide(resumeDelay)
  }, [scheduleBubbleHide])

  const resetPromoTimer = useCallback(() => {
    if (!hasBubbleRef.current) return
    const freshDelay = promoActiveRef.current ? randInt(9000, 11500) : 3500
    bubbleRemainingRef.current = freshDelay
    bubbleDeadlineRef.current = Date.now() + freshDelay
    if (!bubbleHoveredRef.current) {
      scheduleBubbleHide(freshDelay)
    }
  }, [scheduleBubbleHide])

  const spawnBurst = useCallback((cx, cy, count = 10, burstSpeed = 70, accentOnly = false) => {
    const s = simRef.current
    if (s.reducedMotion) return
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + randRange(-0.25, 0.25)
      const spd = randRange(burstSpeed * 0.45, burstSpeed * 1.15)
      s.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 12,
        life: randRange(0.35, 0.75),
        maxLife: 0.75,
        size: Math.random() < 0.45 ? 3 : 2,
        color: accentOnly ? s.accent : Math.random() < 0.5 ? s.accent : '#ffffff',
      })
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const s = simRef.current

    const nekoImg = new Image()
    nekoImg.src = onekoGif

    const readAccent = () => {
      const val = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
      s.accent = val || '#ffdd00'
    }
    readAccent()

    const attrObserver = new MutationObserver(readAccent)
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    })

    const syncDimensions = () => {
      const rect = container.getBoundingClientRect()
      const w = Math.max(240, Math.round(rect.width))
      const h = Math.max(100, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = false

      const wasUninitialized = s.stars.length === 0
      s.w = w
      s.h = h
      s.px = w < 400 ? 3 : w < 720 ? 4 : 5
      s.objPx = w < 400 ? 2 : 3

      const alienW = 11 * s.px
      const alienH = 8 * s.px
      const minX = 8
      const maxX = Math.max(minX, w - alienW - 8)
      const minY = 8
      const maxY = Math.max(minY, h - alienH - 8)

      if (wasUninitialized) {
        s.x = Math.round((w - alienW) / 2)
        s.y = Math.round((h - alienH) / 2)
        s.tx = Math.round(randRange(minX, Math.max(minX + 6, maxX)))
        s.ty = Math.round(randRange(minY, Math.max(minY + 4, maxY)))
        s.speed = randRange(50, 82)
      } else {
        s.x = Math.max(minX, Math.min(maxX, s.x))
        s.y = Math.max(minY, Math.min(maxY, s.y))
        s.tx = Math.max(minX, Math.min(maxX, s.tx))
        s.ty = Math.max(minY, Math.min(maxY, s.ty))
        if (s.mode === 'paletteReact' && s.eventData?.swatchId) {
          const el = document.querySelector(`[data-palette-swatch="${s.eventData.swatchId}"]`)
          if (el) {
            const swRect = el.getBoundingClientRect()
            const centerRelX = swRect.left + swRect.width / 2 - rect.left
            s.tx = Math.max(minX, Math.min(maxX, centerRelX - alienW / 2))
          }
          s.ty = Math.min(maxY, Math.max(minY + 14, Math.round(h * 0.16)))
        }
        const headroom = Math.max(0, s.y - minY)
        if (s.jumpY < -headroom) s.jumpY = -headroom
      }

      s.stars = createStarfield(w, h)
      const bg = createBgProps(w, h)
      s.bgPlanets = bg.planets
      s.bgAsteroids = bg.bgAsteroids
      s.bgSatellites = bg.bgSatellites
      s.bgDust = bg.bgDust
    }

    syncDimensions()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncDimensions) : null
    ro?.observe(container)

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    s.reducedMotion = mediaQuery.matches
    const handleMotionPref = () => {
      s.reducedMotion = mediaQuery.matches
      if (s.reducedMotion) {
        const alienW = 11 * s.px
        const alienH = 8 * s.px
        s.x = Math.round((s.w - alienW) / 2)
        s.y = Math.round((s.h - alienH) / 2)
        s.jumpY = 0
        s.tilt = 0
        s.mode = 'roam'
        s.eventData = null
        s.pendingPalette = null
        s.lasers = []
        s.particles = []
        s.ambientShips = []
        s.cat = null
      }
    }
    mediaQuery.addEventListener?.('change', handleMotionPref)

    const nowInit = performance.now()
    Object.assign(s, createInitialSchedulerFields(nowInit), {
      nextShootingStarAt: nowInit + randRange(3500, 8500),
      nextBgMeteorAt: nowInit + randRange(5000, 10000),
      nextCatSpawnAt: nowInit + randRange(22000, 34000),
    })

    const pickLineFrom = (pool) => {
      const { item, lastGroup } = pickSmartDialogue(
        pool,
        s.recentDialogues,
        s.lastDialogueGroup,
        15
      )
      s.lastDialogueGroup = lastGroup
      lastDialogueGroupRef.current = lastGroup
      return item
    }

    // Brief time-based greeting after initial load
    const initDelay = randInt(900, 1800)
    const initTimer = window.setTimeout(() => {
      if (!isPokedRef.current && !hasBubbleRef.current && s.mode === 'roam') {
        showBubble(
          { id: 'init-greeting', text: getTimeGreeting(), variant: 'normal' },
          randInt(4400, 6000)
        )
      }
    }, initDelay)

    const PAD_X = 8
    const PAD_Y = 8

    const getAlienBounds = () => {
      const alienW = 11 * s.px
      const alienH = 8 * s.px
      const minX = PAD_X
      const maxX = Math.max(minX, s.w - alienW - PAD_X)
      const minY = PAD_Y
      const maxY = Math.max(minY, s.h - alienH - PAD_Y)
      return { alienW, alienH, minX, maxX, minY, maxY }
    }

    const getSafeJumpVy = (baseSpeed = 142) => {
      const headroom = Math.max(0, s.y - PAD_Y - 2)
      const maxSafe = Math.sqrt(2 * 620 * headroom)
      return -Math.min(baseSpeed, maxSafe)
    }

    const pickNewRoamTarget = (forceDash = false) => {
      const { minX, maxX, minY, maxY } = getAlienBounds()

      const zone = Math.random()
      let nx
      if (zone < 0.28) {
        nx = randRange(minX, minX + (maxX - minX) * 0.28)
      } else if (zone < 0.56) {
        nx = randRange(minX + (maxX - minX) * 0.72, maxX)
      } else {
        nx = randRange(minX, maxX)
      }
      const ny = randRange(minY, maxY)
      const dist = Math.hypot(nx - s.x, ny - s.y)
      if (dist < s.w * 0.25) {
        nx = s.x < s.w / 2 ? randRange(s.w * 0.62, maxX) : randRange(minX, s.w * 0.35)
      }
      s.tx = Math.max(minX, Math.min(maxX, nx))
      s.ty = Math.max(minY, Math.min(maxY, ny))
      const isDash = forceDash || Math.random() < 0.16
      s.speed = isDash ? randRange(135, 175) : randRange(42, 78)
      if (isDash && Math.random() < 0.5) {
        s.jumpsQueued = Math.max(s.jumpsQueued, 1)
      }
    }

    const triggerJump = (count = 1) => {
      if (s.reducedMotion) return
      if (s.jumpY === 0 && s.jumpVy === 0) {
        s.jumpVy = getSafeJumpVy(142)
        s.jumpsQueued = Math.max(0, count - 1)
      } else {
        s.jumpsQueued = Math.max(s.jumpsQueued, count)
      }
    }

    const recordCategory = (cat) => {
      s.categoryCounts[cat] = (s.categoryCounts[cat] || 0) + 1
      s.lastScheduledCat = cat
    }

    const spawnAmbientTraffic = (count = 1) => {
      for (let i = 0; i < count; i++) {
        const fromLeft = Math.random() < 0.5
        s.ambientShips.push({
          x: fromLeft ? -24 - i * 32 : s.w + 24 + i * 32,
          y: randRange(8, Math.max(16, s.h - 24)),
          vx: (fromLeft ? 1 : -1) * randRange(95, 145),
        })
      }
    }

    const getPaletteTargetPos = (swatchId) => {
      const { alienW, minX, maxX, minY, maxY } = getAlienBounds()
      const safeTy = Math.min(maxY, Math.max(minY + 14, Math.round(s.h * 0.16)))
      const el = swatchId ? document.querySelector(`[data-palette-swatch="${swatchId}"]`) : null
      if (!el) {
        return {
          tx: Math.max(minX, Math.min(maxX, s.w / 2 - alienW / 2)),
          ty: safeTy,
        }
      }
      const swRect = el.getBoundingClientRect()
      const sceneRect = container.getBoundingClientRect()
      if (swRect.width <= 0 || sceneRect.width <= 0) {
        return {
          tx: Math.max(minX, Math.min(maxX, s.w / 2 - alienW / 2)),
          ty: safeTy,
        }
      }
      const centerRelX = swRect.left + swRect.width / 2 - sceneRect.left
      return {
        tx: Math.max(minX, Math.min(maxX, centerRelX - alienW / 2)),
        ty: safeTy,
      }
    }

    const pickPaletteReactionAndLine = (swatchId) => {
      let pool = PALETTE_REACTIONS
      if (swatchId === 'electric-yellow' || swatchId === 'golden-yellow') {
        pool = ['excited', 'proud', 'inspect', 'confused']
      } else if (swatchId === 'champagne-gold' || swatchId === 'lemon-yellow') {
        pool = ['confused', 'headShake', 'proud', 'excited', 'inspect']
      }
      const reaction = pickDistinct(pool, s.lastPaletteReaction)
      s.lastPaletteReaction = reaction

      let linePool = PALETTE_DIALOGUES_EXCITED
      if (reaction === 'headShake') linePool = PALETTE_DIALOGUES_SKEPTICAL
      else if (reaction === 'confused') linePool = PALETTE_DIALOGUES_CONFUSED
      else if (reaction === 'inspect') linePool = PALETTE_DIALOGUES_ALL

      const msg = pickDistinct(linePool, s.lastPaletteDialogue)
      s.lastPaletteDialogue = msg
      return { reaction, msg }
    }

    const startPaletteReaction = (detail, now) => {
      const { tx, ty } = getPaletteTargetPos(detail.id)
      const accentColor = detail.accent || detail.hex || s.accent
      s.accent = accentColor
      s.pendingPalette = null
      s.quirk = null

      if (s.mode === 'paletteReact' && s.eventData) {
        s.tx = tx
        s.ty = ty
        s.eventData.swatchId = detail.id
        s.eventData.accentColor = accentColor
        s.eventData.phase = s.reducedMotion ? 'pose' : 'approach'
        s.eventData.arrivedAt = s.reducedMotion ? now : 0
        s.eventData.poseUntil = s.reducedMotion ? now + 2600 : 0
        s.modeUntil = now + 5600
        if (s.reducedMotion) {
          const { reaction, msg } = pickPaletteReactionAndLine(detail.id)
          s.eventData.reaction = reaction
          showBubble({ id: `pal-${Math.round(now)}`, text: msg, variant: 'normal' }, 2600, true)
        } else if (now >= s.paletteCooldownUntil) {
          s.paletteCooldownUntil = now + 380
          triggerJump(1)
        }
        return
      }

      s.mode = 'paletteReact'
      s.modeUntil = now + 5800
      s.tx = tx
      s.ty = ty
      s.speed = 185
      s.paletteCooldownUntil = now + 380
      if (!s.reducedMotion) triggerJump(1)

      s.eventData = {
        swatchId: detail.id,
        accentColor,
        phase: s.reducedMotion ? 'pose' : 'approach',
        arrivedAt: s.reducedMotion ? now : 0,
        reaction: '',
        poseUntil: s.reducedMotion ? now + 2600 : 0,
      }

      if (s.reducedMotion) {
        const { reaction, msg } = pickPaletteReactionAndLine(detail.id)
        s.eventData.reaction = reaction
        showBubble({ id: `pal-${Math.round(now)}`, text: msg, variant: 'normal' }, 2600, true)
      }
    }

    const handlePaletteSelected = (e) => {
      const detail = e?.detail
      if (!detail) return
      const now = performance.now()
      s.accent = detail.accent || detail.hex || s.accent
      if (s.mode !== 'roam' && s.mode !== 'paletteReact') {
        s.pendingPalette = { ...detail, requestedAt: now }
        return
      }
      startPaletteReaction(detail, now)
    }
    window.addEventListener('portfolio:palette-selected', handlePaletteSelected)

    const endEventToRoam = (now) => {
      const finishedMode = s.mode
      const finishedEventId = s.runningEventId || finishedMode
      s.schedulerState = SCHEDULER_STATES.COMPLETING

      if (finishedEventId && finishedEventId !== 'roam' && finishedEventId !== 'poked') {
        const cdMs = MAJOR_EVENTS.includes(finishedEventId)
          ? randRange(36000, 56000)
          : randRange(24000, 40000)
        s.eventCooldowns[finishedEventId] = now + cdMs
      }

      s.mode = 'roam'
      s.eventData = null
      s.quirk = null
      s.tilt = 0
      s.lasers = []
      s.runningCategory = ''
      s.runningEventId = ''
      s.schedulerState = SCHEDULER_STATES.IDLE

      // Brief breathing room between consecutive arcade events without delaying overdue promos
      const minArcadeGap = now + randRange(3500, 6500)
      if (MINOR_EVENTS.includes(finishedMode)) {
        s.nextMinorEventAt = Math.max(minArcadeGap, now + randRange(...INTERVALS.minor))
        s.nextMajorEventAt = Math.max(s.nextMajorEventAt, minArcadeGap)
      } else if (MAJOR_EVENTS.includes(finishedMode)) {
        s.nextMajorEventAt = Math.max(minArcadeGap, now + randRange(...INTERVALS.major))
        s.nextMinorEventAt = Math.max(s.nextMinorEventAt, minArcadeGap)
      } else {
        s.nextMinorEventAt = Math.max(s.nextMinorEventAt, minArcadeGap)
        s.nextMajorEventAt = Math.max(s.nextMajorEventAt, minArcadeGap + 2000)
      }

      if (s.pendingPalette) {
        const queued = s.pendingPalette
        s.pendingPalette = null
        startPaletteReaction(queued, now)
        return
      }
      if (s.queuedNext) {
        s.promoGraceUntil = Math.max(s.promoGraceUntil, now + 900)
      }
      pickNewRoamTarget()
    }

    const startMinorEvent = (now) => {
      s.schedulerState = SCHEDULER_STATES.SELECTING
      const chosen = selectFairEvent(
        MINOR_EVENTS,
        s.minorEventCounts,
        s.recentMinorEvents,
        s.eventCooldowns,
        now
      )
      const cat = CHARACTER_EVENTS.has(chosen) ? 'character' : 'arcade'
      recordCategory(cat)
      s.schedulerState = SCHEDULER_STATES.RUNNING
      s.runningCategory = cat
      s.runningEventId = chosen
      s.eventStartedAt = now
      s.maxRunMs = 10500
      s.quirk = null
      const alienW = 11 * s.px
      const alienH = 8 * s.px

      if (chosen !== 'spaceTraffic' && Math.random() < 0.2) {
        spawnAmbientTraffic(1)
      }

      if (chosen === 'sleepyAlien') {
        s.mode = 'sleepyAlien'
        s.modeUntil = now + 7200
        s.eventData = { phase: 'sleeping', wakeAt: now + randRange(3800, 5200) }
        const { text } = pickLineFrom(['FIVE MORE MINUTES...', "DON'T DISTURB.", 'I SHOULD HAVE STAYED IN BED.'])
        showBubble({ id: `slp-${Math.round(now)}`, text, variant: 'normal' }, 2800, true)
      } else if (chosen === 'danceParty') {
        s.mode = 'danceParty'
        s.modeUntil = now + 5000
        s.eventData = { phase: 'dancing', stopAt: now + 3400, hopTimer: 0, discoPhase: 0 }
        const { text } = pickLineFrom(['SPACE PARTY!', 'JUST TESTING MY MOVEMENT.', "I'M THE MAIN CHARACTER HERE."])
        showBubble({ id: `dnc-${Math.round(now)}`, text, variant: 'normal' }, 2400, true)
      } else if (chosen === 'shootingStarEvent') {
        s.mode = 'shootingStarEvent'
        s.modeUntil = now + 5200
        const dir = Math.random() < 0.5 ? 1 : -1
        s.shootingStars.push({
          x: dir > 0 ? -10 : s.w + 10,
          y: randRange(8, s.h * 0.32),
          vx: dir * randRange(230, 300),
          vy: randRange(34, 62),
          life: 2.0,
          maxLife: 2.0,
        })
        s.eventData = { phase: 'watching', wishAt: now + 1100, celebrateAt: now + 2600, celebrated: false }
        const { text } = pickLineFrom(['DID YOU SEE THAT?', 'MAKE A WISH!'])
        showBubble({ id: `star-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'spaceTreasure') {
        s.mode = 'spaceTreasure'
        s.modeUntil = now + 7600
        const chestX = s.x < s.w / 2 ? randRange(s.w * 0.62, Math.max(s.w * 0.65, s.w - 38)) : randRange(18, s.w * 0.35)
        const chestY = randRange(Math.max(18, s.h * 0.45), Math.max(24, s.h - 28))
        const roll = Math.random()
        const reward = roll < 0.38 ? 'gold' : roll < 0.72 ? 'coffee' : 'nothing'
        s.eventData = {
          x: chestX,
          y: chestY,
          phase: 'run',
          opened: false,
          reward,
          openAt: 0,
        }
        spawnBurst(chestX + 12, chestY + 8, 8, 55, true)
        const { text } = pickLineFrom(['Ooh, a space chest!', 'IS THAT TREASURE?!'])
        showBubble({ id: `trs-go-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'spaceDelivery') {
        s.mode = 'spaceDelivery'
        s.modeUntil = now + 8200
        const fromLeft = Math.random() < 0.5
        const dropX = Math.max(24, Math.min(s.w - 40, randRange(s.w * 0.25, s.w * 0.75)))
        const dropY = Math.max(28, Math.min(s.h - 24, s.y + alienH - 12))
        s.eventData = {
          shipX: fromLeft ? -36 : s.w + 36,
          shipY: 10,
          shipVx: (fromLeft ? 1 : -1) * 115,
          dropX,
          dropY,
          pkgX: dropX,
          pkgY: 18,
          phase: 'flyIn',
          openedAt: 0,
        }
        const { text } = pickLineFrom(['WHERE IS MY COFFEE?', 'SPECIAL SPACE DELIVERY!'])
        showBubble({ id: `del-in-${Math.round(now)}`, text, variant: 'normal' }, 2400, true)
      } else if (chosen === 'spaceTraffic') {
        s.mode = 'spaceTraffic'
        s.modeUntil = now + 5600
        const shipCount = randInt(3, 5)
        s.eventData = {
          ships: Array.from({ length: shipCount }, (_, idx) => {
            const fromLeft = idx % 2 === 0
            return {
              x: fromLeft ? -28 - idx * 42 : s.w + 28 + idx * 42,
              y: Math.max(8, Math.min(s.h - 22, (s.h / (shipCount + 1)) * (idx + 1) + randRange(-6, 6))),
              vx: (fromLeft ? 1 : -1) * randRange(110, 165),
              honkAt: randRange(12, 65),
              honked: false,
            }
          }),
          scoldAt: now + 1800,
          scolded: false,
        }
        s.wiggleLeft = 0.55
        const { text } = pickLineFrom(['WHO GAVE THEM LICENSES?!', 'RUSH HOUR IN SPACE AGAIN!'])
        showBubble({ id: `trf-1-${Math.round(now)}`, text, variant: 'angry' }, 2200, true)
      } else if (chosen === 'invisibleVisitor') {
        s.mode = 'invisibleVisitor'
        s.modeUntil = now + 6200
        const vx = Math.max(24, Math.min(s.w - 30, s.x + (s.x < s.w / 2 ? 75 : -75)))
        const vy = Math.max(12, Math.min(s.h - 24, s.y + 8))
        s.eventData = {
          x: vx,
          y: vy,
          vx: s.x < vx ? 26 : -26,
          nextStepAt: now + 450,
          glanceAt: now + 1300,
          firedLaser: false,
          endAt: now + 5800,
        }
        const { text } = pickLineFrom(["WHO'S SNEAKING AROUND?!", 'I KNOW SOMETHING IS THERE!'])
        showBubble({ id: `inv-1-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'spaceFishing') {
        s.mode = 'spaceFishing'
        s.modeUntil = now + 7600
        const dir = s.x > s.w * 0.65 ? -1 : 1
        s.eventData = {
          dir,
          phase: 'cast',
          nibbleAt: now + 2600,
          reelAt: now + 4300,
          catchKind: Math.random() < 0.6 ? 'fish' : 'boot',
          caughtAt: 0,
        }
        const { text } = pickLineFrom(['TIME TO CATCH SOME STARFISH.', 'GONNA CATCH SOMETHING GOOD!'])
        showBubble({ id: `fsh-1-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'sleepwalking') {
        s.mode = 'sleepwalking'
        s.modeUntil = now + 6800
        const dir = s.x < s.w / 2 ? 1 : -1
        const astX = Math.max(30, Math.min(s.w - 36, s.x + dir * randRange(85, 130)))
        s.eventData = {
          dir,
          astX,
          astY: Math.max(10, Math.min(s.h - 28, s.y + 4)),
          phase: 'walking',
          wakeAt: 0,
        }
        const { text } = pickLineFrom(['SNOOZE WALKING...', 'ZZZ... ALMOST THERE...'])
        showBubble({ id: `slw-1-${Math.round(now)}`, text, variant: 'normal' }, 2400, true)
      }
      void alienW
    }

    const startMajorEvent = (now) => {
      s.schedulerState = SCHEDULER_STATES.SELECTING
      const chosen = selectFairEvent(
        MAJOR_EVENTS,
        s.majorEventCounts,
        s.recentMajorEvents,
        s.eventCooldowns,
        now,
        ['ufo', 'asteroid']
      )
      const cat = CHARACTER_EVENTS.has(chosen) ? 'character' : 'arcade'
      recordCategory(cat)
      s.schedulerState = SCHEDULER_STATES.RUNNING
      s.runningCategory = cat
      s.runningEventId = chosen
      s.eventStartedAt = now
      s.maxRunMs = chosen === 'asteroid' || chosen === 'ufo' ? 12500 : 10000
      s.quirk = null
      const alienW = 11 * s.px
      const alienH = 8 * s.px

      if (Math.random() < 0.22) {
        spawnAmbientTraffic(1)
      }

      if (chosen === 'asteroid') {
        s.mode = 'asteroid'
        s.modeUntil = now + 11500
        const count = randInt(2, 3)
        s.eventData = {
          phase: 'detect', // detect -> fight -> celebrate
          fightAt: now + 700,
          asteroids: Array.from({ length: count }, (_, idx) => {
            const fromLeft = idx % 2 === 0
            return {
              x: fromLeft ? -22 - idx * 24 : s.w + 22 + idx * 24,
              y: Math.max(14, Math.min(s.h - 32, (s.h / (count + 1)) * (idx + 1))),
              vx: (fromLeft ? 1 : -1) * randRange(46, 68),
              vy: randRange(-12, 12),
              hp: 2,
              cracked: false,
              destroyed: false,
            }
          }),
          fragments: [],
          fireCooldown: 0.35,
          saidLock: false,
          celebrateUntil: 0,
        }
        const { text } = pickLineFrom(EVENT_DIALOGUES.asteroidDetect)
        showBubble({ id: `ast-det-${Math.round(now)}`, text, variant: 'angry' }, 2000, true)
        triggerJump(1)
      } else if (chosen === 'ufo') {
        s.mode = 'ufo'
        s.modeUntil = now + 11500
        const fromLeft = Math.random() < 0.5
        s.eventData = {
          x: fromLeft ? -42 : s.w + 42,
          y: 8,
          vx: (fromLeft ? 1 : -1) * randRange(82, 108),
          dir: fromLeft ? 1 : -1,
          phase: 'enter', // enter -> notice -> attack -> counter -> escape -> celebrate
          phaseUntil: 0,
          scanActive: false,
          beamActive: false,
          savedY: Math.min(s.y, Math.max(12, s.h - alienH - 8)),
          hp: 3,
          bolts: [],
          fireCooldown: 0.35,
          boltTimer: 0.45,
          celebrateUntil: 0,
        }
      } else if (chosen === 'robot') {
        s.mode = 'robot'
        s.modeUntil = now + 8600
        const fromLeft = Math.random() < 0.5
        s.eventData = {
          x: fromLeft ? -26 : s.w + 26,
          y: Math.max(10, Math.min(s.h - 28, s.y + 4)),
          vx: (fromLeft ? 1 : -1) * 58,
          phase: 'enter',
          phaseUntil: now + 1700,
          dir: fromLeft ? 1 : -1,
          sparkTimer: 0,
        }
        const { text } = pickLineFrom(['WHO INVITED THIS BOT?!', 'UH OH, ROGUE TOASTER!'])
        showBubble({ id: `rob-1-${Math.round(now)}`, text, variant: 'normal' }, 1800, true)
      } else if (chosen === 'blackHole') {
        s.mode = 'blackHole'
        s.modeUntil = now + 7800
        const bhX = s.x < s.w / 2 ? randRange(s.w * 0.65, s.w * 0.85) : randRange(s.w * 0.15, s.w * 0.35)
        const bhY = randRange(24, Math.max(30, s.h - 28))
        s.eventData = {
          x: bhX,
          y: bhY,
          radius: 2,
          phase: 'pull',
          escapeAt: now + 3900,
          escaped: false,
        }
        const { text } = pickLineFrom(['GRAVITY IS TOO STRONG!', "NOT TODAY, VOID!", 'SOMEONE CALL SPACE SUPPORT!'])
        showBubble({ id: `bh-1-${Math.round(now)}`, text, variant: 'angry' }, 2400, true)
      } else if (chosen === 'satellite') {
        s.mode = 'satellite'
        s.modeUntil = now + 8600
        const fromLeft = Math.random() < 0.5
        const willCrash = Math.random() < 0.6
        const baseY = randRange(16, Math.max(24, s.h * 0.48))
        s.eventData = {
          x: fromLeft ? -30 : s.w + 30,
          y: baseY,
          baseY,
          vx: (fromLeft ? 1 : -1) * randRange(78, 106),
          vy: 0,
          phase: 0,
          willCrash,
          crashPhase: 'fly',
          crashAt: now + randRange(1400, 2100),
          inspectUntil: 0,
          smokeTimer: 0,
          willCatch: !willCrash && Math.random() < 0.48,
          caught: false,
          reacted: false,
        }
        const { text } = willCrash
          ? pickLineFrom(['SATELLITE MALFUNCTION?!', 'WHO STEERS THESE THINGS?!'])
          : pickLineFrom(['GET BACK HERE, SATELLITE!', 'HOLD STILL FOR A SECOND!'])
        showBubble({ id: `sat-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'alienClone') {
        s.mode = 'alienClone'
        s.modeUntil = now + 7800
        const offsetX = s.x < s.w / 2 ? 64 : -64
        const cloneX = Math.max(8, Math.min(s.w - 32, s.x + offsetX))
        s.eventData = {
          x: cloneX,
          y: s.y + 4,
          phase: 'appear',
          nextMoveAt: now + 1400,
          confusedAt: now + 4600,
          saidCopy: false,
          saidOriginal: false,
        }
        spawnBurst(cloneX + 12, s.y + 12, 10, 60, false)
        const { text } = pickLineFrom(['WAIT, IS THAT ME?!', 'WHO CLONED MY PIXELS?!'])
        showBubble({ id: `cln-1-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'meteorSurf') {
        s.mode = 'meteorSurf'
        s.modeUntil = now + 6800
        const fromLeft = Math.random() < 0.5
        const my = Math.max(24, Math.min(s.h - alienH - 18, s.h * 0.52))
        s.eventData = {
          x: fromLeft ? -28 : s.w + 28,
          y: my,
          vx: (fromLeft ? 1 : -1) * randRange(95, 122),
          phase: 'approach',
          tumbleX: fromLeft ? s.w * randRange(0.68, 0.82) : s.w * randRange(0.18, 0.32),
          settleUntil: 0,
          savedY: Math.min(s.y, Math.max(8, s.h - alienH - 8)),
        }
        const { text } = pickLineFrom(['METEOR SURFING TIME!', 'COWABUNGA IN SPACE!'])
        showBubble({ id: `msf-1-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
      } else if (chosen === 'emergencyAlarm') {
        s.mode = 'emergencyAlarm'
        s.modeUntil = now + 6600
        s.eventData = {
          phase: 'panic',
          calmAt: now + 3900,
          dir: s.x < s.w / 2 ? 1 : -1,
          beaconX: Math.round(s.w / 2 - 8),
          beaconY: 8,
        }
        triggerJump(2)
        const { text } = pickLineFrom(['RED ALERT! RED ALERT!', 'SOMEONE CALL SPACE SUPPORT!'])
        showBubble({ id: `alm-1-${Math.round(now)}`, text, variant: 'angry' }, 2300, true)
      }
      void alienW
    }

    const getCatDir = (dx, dy) => {
      const d = Math.hypot(dx, dy)
      if (d < 0.001) return 'S'
      let dir = ''
      if (dy / d < -0.42) dir += 'N'
      else if (dy / d > 0.42) dir += 'S'
      if (dx / d < -0.42) dir += 'W'
      else if (dx / d > 0.42) dir += 'E'
      return dir || 'S'
    }

    const pickCatExitPoint = (x, y, preferAwayFromAlien = false) => {
      const minX = 2
      const maxX = Math.max(4, s.w - 34)
      const minY = 2
      const maxY = Math.max(4, s.h - 34)
      const alienCx = s.x + (11 * s.px) / 2
      const edges = ['left', 'right', 'top', 'bottom']
      let edge = edges[Math.floor(Math.random() * edges.length)]
      if (preferAwayFromAlien) {
        edge = x + 16 >= alienCx ? 'right' : 'left'
      }
      if (edge === 'left') return { x: -38, y: Math.max(minY, Math.min(maxY, y + randRange(-24, 24))) }
      if (edge === 'right') return { x: s.w + 6, y: Math.max(minY, Math.min(maxY, y + randRange(-24, 24))) }
      if (edge === 'top') return { x: Math.max(minX, Math.min(maxX, x + randRange(-32, 32))), y: -38 }
      return { x: Math.max(minX, Math.min(maxX, x + randRange(-32, 32))), y: s.h + 6 }
    }

    const spawnNpcCat = (now) => {
      const minX = 4
      const maxX = Math.max(minX + 12, s.w - 36)
      const minY = 4
      const maxY = Math.max(minY + 12, s.h - 36)
      const edges = ['left', 'right', 'top', 'bottom']
      const edge = edges[Math.floor(Math.random() * edges.length)]
      let x
      let y
      let tx
      let ty
      if (edge === 'left') {
        x = -34
        y = randRange(minY, maxY)
        tx = randRange(minX + 8, Math.min(maxX, Math.max(minX + 30, s.w * 0.34)))
        ty = randRange(minY, maxY)
      } else if (edge === 'right') {
        x = s.w + 2
        y = randRange(minY, maxY)
        tx = randRange(Math.max(minX, Math.min(maxX - 30, s.w * 0.66)), maxX - 8)
        ty = randRange(minY, maxY)
      } else if (edge === 'top') {
        x = randRange(minX, maxX)
        y = -34
        tx = randRange(minX, maxX)
        ty = randRange(minY + 4, Math.min(maxY, Math.max(minY + 20, s.h * 0.45)))
      } else {
        x = randRange(minX, maxX)
        y = s.h + 2
        tx = randRange(minX, maxX)
        ty = randRange(Math.max(minY, Math.min(maxY - 20, s.h * 0.55)), maxY - 4)
      }

      const willInteract = Math.random() < 0.78
      s.cat = {
        x,
        y,
        tx,
        ty,
        speed: randRange(48, 72),
        phase: 'enter',
        actionUntil: 0,
        stayUntil: now + randRange(8000, 15000),
        approachAt: now + randRange(1600, 4400),
        willInteract,
        interacted: false,
        jumpY: 0,
        jumpVy: 0,
        nextHopAt: now + randRange(1000, 2400),
        animFrame: 0,
        animTimer: 0,
        spriteSet: getCatDir(tx - x, ty - y),
      }
    }

    const triggerCatNpcInteraction = (now) => {
      if (!s.cat) return
      s.catCooldownUntil = now + randRange(12000, 18000)
      s.schedulerState = SCHEDULER_STATES.RUNNING
      s.runningCategory = 'character'
      s.runningEventId = 'cat'
      s.eventStartedAt = now
      s.maxRunMs = 11000
      s.quirk = null
      s.mode = 'cat'
      s.cat.interacted = true
      s.cat.phase = 'react'
      s.cat.spriteSet = 'alert'
      s.cat.jumpVy = -105
      s.modeUntil = now + 9500

      const { text: noticeMsg } = pickLineFrom(EVENT_DIALOGUES.catAppear)
      triggerJump(1)
      showBubble({ id: `cat-not-${Math.round(now)}`, text: noticeMsg, variant: 'normal' }, 1800, true)

      s.eventData = {
        phase: 'notice',
        angryAt: now + 1350,
        chaseAt: now + 2850,
        willAnnoyAgain: Math.random() < 0.38,
        annoyTriggered: false,
        annoyUntil: 0,
        celebrateUntil: 0,
      }
    }

    let rafId = 0
    let lastTime = performance.now()
    let isInView = true
    let pausedAt = 0

    let lastHitboxW = 0
    let lastHitboxH = 0

    const updateDomOverlays = (alienX, alienY) => {
      const alienW = 11 * s.px
      const alienH = 8 * s.px

      if (hitboxRef.current) {
        const pad = 10
        const hw = alienW + pad * 2
        const hh = alienH + pad * 2
        if (hw !== lastHitboxW || hh !== lastHitboxH) {
          lastHitboxW = hw
          lastHitboxH = hh
          hitboxRef.current.style.width = `${hw}px`
          hitboxRef.current.style.height = `${hh}px`
        }
        hitboxRef.current.style.transform = `translate3d(${Math.round(alienX - pad)}px, ${Math.round(alienY - pad)}px, 0)`
      }

      if (bubbleAnchorRef.current) {
        const margin = Math.min(148, Math.max(96, s.w * 0.42))
        const cx = Math.max(margin, Math.min(s.w - margin, alienX + alienW / 2))
        const flip = alienY < (promoActiveRef.current ? 84 : 62)
        if (flip !== bubbleFlipRef.current) {
          bubbleFlipRef.current = flip
          setBubbleFlipBelow(flip)
        }
        const anchorY = flip ? Math.min(s.h - 4, alienY + alienH + 8) : Math.max(4, alienY - 8)
        bubbleAnchorRef.current.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(anchorY)}px, 0)`
      }
    }

    const frame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const alienW = 11 * s.px
      const alienH = 8 * s.px

      if (!s.reducedMotion && !document.hidden) {
        // Step frame clock
        s.stepTimer += dt
        const stepSpeed = s.mode === 'danceParty' ? 0.16 : 0.56
        if (s.stepTimer >= stepSpeed) {
          s.stepTimer = 0
          s.stepFrame = s.stepFrame === 0 ? 1 : 0
        }

        // Jump physics (dynamically clamped so trajectory stays completely inside container)
        if (s.jumpY < 0 || s.jumpVy !== 0) {
          s.jumpVy += 620 * dt
          s.jumpY += s.jumpVy * dt
          const minJumpY = -(Math.max(0, s.y - PAD_Y - 2))
          if (s.jumpY < minJumpY) {
            s.jumpY = minJumpY
            if (s.jumpVy < 0) s.jumpVy = 0
          }
          if (s.jumpY >= 0) {
            s.jumpY = 0
            s.jumpVy = 0
            if (s.jumpsQueued > 0) {
              s.jumpsQueued -= 1
              s.jumpVy = getSafeJumpVy(138)
            }
          }
        }

        // Wiggle tilt decay
        if (s.wiggleLeft > 0) {
          s.wiggleLeft = Math.max(0, s.wiggleLeft - dt)
          s.tilt = Math.sin(s.wiggleLeft * 26) * 0.14
        } else {
          s.tilt *= 0.85
          if (Math.abs(s.tilt) < 0.005) s.tilt = 0
        }

        if (s.quirk && now >= s.quirk.until) {
          s.quirk = null
        }

        // Sleep Z particles
        if (
          (s.quirk?.type === 'sleep' ||
            (s.mode === 'sleepyAlien' && s.eventData?.phase === 'sleeping') ||
            (s.mode === 'sleepwalking' && s.eventData?.phase === 'walking')) &&
          Math.random() < dt * 2.2
        ) {
          s.floatZs.push({ x: s.x + alienW + 2, y: s.y - 2, vy: -15, vx: 5, life: 1.1 })
        }

        // Background star drift + planets + dust + props
        for (const star of s.stars) {
          star.x += star.driftVx * dt
          if (star.x < -2) star.x = s.w + 2
        }
        for (const pl of s.bgPlanets) {
          pl.x += (pl.vx || 0.5) * dt
          if (pl.x > s.w + 10) pl.x = -10
        }
        for (const dust of s.bgDust) {
          if (s.mode === 'blackHole' && s.eventData) {
            const dx = s.eventData.x - dust.x
            const dy = s.eventData.y - dust.y
            const d = Math.hypot(dx, dy)
            if (d > 4 && d < 140) {
              dust.x += (dx / d) * 32 * dt
              dust.y += (dy / d) * 32 * dt
              continue
            }
          }
          dust.x += dust.vx * dt
          dust.y += dust.vy * dt
          if (dust.x < -4) dust.x = s.w + 4
          if (dust.y < 4 || dust.y > s.h - 4) dust.vy *= -1
        }
        for (let i = s.ambientShips.length - 1; i >= 0; i--) {
          const sh = s.ambientShips[i]
          sh.x += sh.vx * dt
          if (sh.x < -48 || sh.x > s.w + 48) s.ambientShips.splice(i, 1)
        }
        for (const bga of s.bgAsteroids) {
          bga.x += bga.vx * dt
          bga.y += bga.vy * dt
          if (bga.x < -12) bga.x = s.w + 10
          if (bga.x > s.w + 12) bga.x = -10
          if (bga.y < 6 || bga.y > s.h - 10) bga.vy *= -1
        }
        for (const sat of s.bgSatellites) {
          sat.phase += dt * 2.1
          sat.x += sat.vx * dt
          if (sat.vx > 0 && sat.x > s.w + 20) {
            sat.x = -20
            sat.y = Math.round(randRange(10, Math.max(18, s.h * 0.55)))
          } else if (sat.vx < 0 && sat.x < -20) {
            sat.x = s.w + 20
            sat.y = Math.round(randRange(12, Math.max(20, s.h * 0.8)))
          }
        }
        if (now >= s.nextShootingStarAt) {
          s.nextShootingStarAt = now + randRange(4000, 9000)
          const dir = Math.random() < 0.5 ? 1 : -1
          s.shootingStars.push({
            x: dir > 0 ? randRange(0, s.w * 0.35) : randRange(s.w * 0.65, s.w),
            y: randRange(4, s.h * 0.38),
            vx: dir * randRange(240, 340),
            vy: randRange(36, 78),
            life: 1.2,
            maxLife: 1.2,
          })
        }
        if (now >= s.nextBgMeteorAt) {
          s.nextBgMeteorAt = now + randRange(4800, 10000)
          const dir = Math.random() < 0.5 ? 1 : -1
          s.bgMeteors.push({
            x: dir > 0 ? -12 : s.w + 12,
            y: randRange(8, s.h * 0.65),
            vx: dir * randRange(125, 175),
            vy: randRange(22, 48),
          })
        }
        for (let i = s.bgMeteors.length - 1; i >= 0; i--) {
          const bm = s.bgMeteors[i]
          bm.x += bm.vx * dt
          bm.y += bm.vy * dt
          if (bm.x < -30 || bm.x > s.w + 30 || bm.y > s.h + 20) s.bgMeteors.splice(i, 1)
        }

        // Random Oneko NPC Cat Scheduler & State Machine (35-60s)
        if (!s.cat && s.mode === 'roam' && !isPokedRef.current && now >= s.nextCatSpawnAt && s.w >= 240) {
          recordCategory('character')
          spawnNpcCat(now)
        }

        if (s.cat) {
          const cat = s.cat
          const minX = 2
          const maxX = Math.max(minX + 4, s.w - 34)
          const minY = 2
          const maxY = Math.max(minY + 4, s.h - 34)

          cat.animTimer += dt
          if (cat.animTimer >= 0.15) {
            cat.animTimer = 0
            cat.animFrame += 1
          }

          if (cat.jumpY < 0 || cat.jumpVy !== 0) {
            cat.jumpVy += 580 * dt
            cat.jumpY += cat.jumpVy * dt
            if (cat.jumpY >= 0) {
              cat.jumpY = 0
              cat.jumpVy = 0
            }
          }

          if (cat.phase === 'enter') {
            const dx = cat.tx - cat.x
            const dy = cat.ty - cat.y
            const dist = Math.hypot(dx, dy)
            cat.spriteSet = getCatDir(dx, dy)
            if (dist <= 5) {
              cat.x = Math.max(minX, Math.min(maxX, cat.tx))
              cat.y = Math.max(minY, Math.min(maxY, cat.ty))
              cat.phase = 'wander'
              cat.tx = randRange(minX, maxX)
              cat.ty = randRange(minY, maxY)
              cat.actionUntil = now + randRange(2200, 4200)
            } else {
              cat.x += (dx / dist) * Math.min(dist, cat.speed * dt)
              cat.y += (dy / dist) * Math.min(dist, cat.speed * dt)
            }
          } else if (cat.phase === 'wander') {
            if (now >= cat.nextHopAt && cat.jumpY === 0) {
              cat.jumpVy = -112
              cat.nextHopAt = now + randRange(1500, 3200)
            }
            const dx = cat.tx - cat.x
            const dy = cat.ty - cat.y
            const dist = Math.hypot(dx, dy)
            cat.spriteSet = getCatDir(dx, dy)
            if (dist <= 4 || now >= cat.actionUntil) {
              if (Math.random() < 0.36) {
                cat.phase = 'sit'
                cat.actionUntil = now + randRange(1100, 2200)
                const sitPoses = ['idle', 'scratchSelf', 'sleeping']
                cat.spriteSet = sitPoses[Math.floor(Math.random() * sitPoses.length)]
              } else {
                cat.tx = randRange(minX, maxX)
                cat.ty = randRange(minY, maxY)
                cat.speed = randRange(46, 72)
                cat.actionUntil = now + randRange(2000, 4000)
              }
            } else {
              cat.x = Math.max(minX, Math.min(maxX, cat.x + (dx / dist) * Math.min(dist, cat.speed * dt)))
              cat.y = Math.max(minY, Math.min(maxY, cat.y + (dy / dist) * Math.min(dist, cat.speed * dt)))
            }

            if (
              cat.willInteract &&
              !cat.interacted &&
              now >= cat.approachAt &&
              s.mode === 'roam' &&
              !isPokedRef.current &&
              now >= s.catCooldownUntil
            ) {
              cat.phase = 'approach'
              cat.speed = 76
            } else if (!cat.interacted && now >= cat.stayUntil) {
              const exitPt = pickCatExitPoint(cat.x, cat.y, false)
              cat.phase = 'leave'
              cat.tx = exitPt.x
              cat.ty = exitPt.y
              cat.speed = randRange(65, 90)
            }
          } else if (cat.phase === 'sit') {
            if (
              cat.willInteract &&
              !cat.interacted &&
              now >= cat.approachAt &&
              s.mode === 'roam' &&
              !isPokedRef.current &&
              now >= s.catCooldownUntil
            ) {
              cat.phase = 'approach'
              cat.speed = 76
            } else if (!cat.interacted && now >= cat.stayUntil) {
              const exitPt = pickCatExitPoint(cat.x, cat.y, false)
              cat.phase = 'leave'
              cat.tx = exitPt.x
              cat.ty = exitPt.y
              cat.speed = randRange(65, 90)
            } else if (now >= cat.actionUntil) {
              cat.phase = 'wander'
              cat.tx = randRange(minX, maxX)
              cat.ty = randRange(minY, maxY)
              cat.speed = randRange(46, 72)
              cat.actionUntil = now + randRange(2000, 4000)
            }
          } else if (cat.phase === 'approach') {
            if (s.mode !== 'roam' || isPokedRef.current) {
              cat.phase = 'wander'
              cat.tx = randRange(minX, maxX)
              cat.ty = randRange(minY, maxY)
              cat.actionUntil = now + randRange(1800, 3200)
            } else {
              const targetX = Math.max(minX, Math.min(maxX, s.x + alienW / 2 - 16))
              const targetY = Math.max(minY, Math.min(maxY, s.y + alienH / 2 - 16))
              const dx = targetX - cat.x
              const dy = targetY - cat.y
              const dist = Math.hypot(dx, dy)
              cat.spriteSet = getCatDir(dx, dy)
              if (dist < 92) {
                triggerCatNpcInteraction(now)
              } else {
                cat.x = Math.max(minX, Math.min(maxX, cat.x + (dx / dist) * Math.min(dist, cat.speed * dt)))
                cat.y = Math.max(minY, Math.min(maxY, cat.y + (dy / dist) * Math.min(dist, cat.speed * dt)))
              }
            }
          } else if (cat.phase === 'react') {
            cat.spriteSet = s.eventData?.phase === 'notice' ? 'alert' : 'idle'
            if (Math.random() < dt * 1.4 && cat.jumpY === 0) {
              cat.jumpVy = -85
            }
          } else if (cat.phase === 'escape' || cat.phase === 'leave') {
            const dx = cat.tx - cat.x
            const dy = cat.ty - cat.y
            const dist = Math.hypot(dx, dy)
            cat.spriteSet = getCatDir(dx, dy)
            if (cat.phase === 'escape' && cat.jumpY === 0 && Math.random() < dt * 2.2) {
              cat.jumpVy = -96
            }
            if (dist > 1) {
              cat.x += (dx / dist) * Math.min(dist, cat.speed * dt)
              cat.y += (dy / dist) * Math.min(dist, cat.speed * dt)
            }

            if (
              cat.phase === 'escape' &&
              s.mode === 'cat' &&
              s.eventData?.willAnnoyAgain &&
              !s.eventData.annoyTriggered &&
              now >= s.eventData.chaseAt + 750 &&
              cat.x > 16 &&
              cat.x < s.w - 48
            ) {
              cat.phase = 'annoyAgain'
              cat.jumpVy = -118
              cat.spriteSet = 'alert'
              s.eventData.annoyTriggered = true
              s.eventData.annoyUntil = now + 950
            }

            if (cat.x <= -36 || cat.x >= s.w + 4 || cat.y <= -36 || cat.y >= s.h + 4) {
              s.cat = null
              s.nextCatSpawnAt = now + randRange(...INTERVALS.cat)
              if (s.mode === 'cat' && s.eventData && s.eventData.phase !== 'celebrate') {
                s.eventData.phase = 'celebrate'
                s.eventData.celebrateUntil = now + 2200
                s.modeUntil = now + 2200
                triggerJump(2)
                spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 10, 75)
                const { text: winMsg } = pickLineFrom(EVENT_DIALOGUES.catPeace)
                showBubble({ id: `cat-win-${Math.round(now)}`, text: winMsg, variant: 'normal' }, 2100, true)
              }
            }
          } else if (cat.phase === 'annoyAgain') {
            const targetX = Math.max(minX, Math.min(maxX, s.x + alienW / 2 - 16))
            const targetY = Math.max(minY, Math.min(maxY, s.y + alienH / 2 - 16))
            const dx = targetX - cat.x
            const dy = targetY - cat.y
            const dist = Math.hypot(dx, dy)
            cat.spriteSet = dist > 56 ? getCatDir(dx, dy) : 'alert'
            if (dist > 56) {
              cat.x = Math.max(minX, Math.min(maxX, cat.x + (dx / dist) * Math.min(dist, 95 * dt)))
              cat.y = Math.max(minY, Math.min(maxY, cat.y + (dy / dist) * Math.min(dist, 95 * dt)))
            }
          }
        }

        // Safety watchdog: never allow any event to hang in RUNNING state
        if (
          s.schedulerState === SCHEDULER_STATES.RUNNING &&
          s.mode !== 'roam' &&
          now - s.eventStartedAt > s.maxRunMs
        ) {
          endEventToRoam(now)
        }

        // Queue overdue interactions while another event is RUNNING rather than dropping them
        if (
          s.mode !== 'roam' &&
          !s.queuedNext &&
          !isPokedRef.current &&
          !promoActiveRef.current
        ) {
          if (now >= s.nextPromoAt) {
            s.queuedNext = { key: 'promo', queuedAt: now }
          } else if (now >= s.nextMajorEventAt && s.w >= 260) {
            s.queuedNext = { key: 'major', queuedAt: now }
          } else if (now >= s.nextMinorEventAt && s.w >= 240) {
            s.queuedNext = { key: 'minor', queuedAt: now }
          }
        }

        // Poked expiry
        if (s.mode === 'poked' && now >= s.modeUntil) {
          isPokedRef.current = false
          endEventToRoam(now)
        }

        // --- CENTRALIZED MODE STATE MACHINE (IDLE -> SELECTING -> RUNNING -> COMPLETING) ---
        if (s.mode === 'roam') {
          let startedArcade = false

          if (now >= s.promoGraceUntil && !isPokedRef.current && !promoActiveRef.current) {
            let winner = null

            if (s.queuedNext) {
              const qKey = s.queuedNext.key
              if (
                (qKey === 'promo' && !hasBubbleRef.current) ||
                qKey === 'major' ||
                qKey === 'minor'
              ) {
                winner = qKey
                s.queuedNext = null
              }
            }

            if (!winner) {
              const candidates = []
              if (!hasBubbleRef.current && now >= s.nextPromoAt) {
                candidates.push({
                  key: 'promo',
                  score:
                    computeCategoryPriority(
                      s.categoryCounts,
                      s.lastScheduledCat,
                      'promo',
                      now - s.nextPromoAt
                    ) + 0.35,
                })
              }
              if (!hasBubbleRef.current && now >= s.nextDialogueAt) {
                const c = s.categoryCounts
                const totalCats = Math.max(1, c.arcade + c.dialogue + c.promo + c.character + c.idle)
                const dlgShare = c.dialogue / totalCats
                if (totalCats >= 8 && dlgShare > 0.25 && now - s.nextDialogueAt < 8000) {
                  s.nextDialogueAt = now + randRange(4000, 7000)
                } else {
                  candidates.push({
                    key: 'dialogue',
                    score: computeCategoryPriority(
                      s.categoryCounts,
                      s.lastScheduledCat,
                      'dialogue',
                      now - s.nextDialogueAt
                    ),
                  })
                }
              }
              if (now >= s.nextMajorEventAt && s.w >= 260) {
                candidates.push({
                  key: 'major',
                  score: computeCategoryPriority(
                    s.categoryCounts,
                    s.lastScheduledCat,
                    'arcade',
                    now - s.nextMajorEventAt
                  ),
                })
              }
              if (now >= s.nextMinorEventAt && s.w >= 240) {
                candidates.push({
                  key: 'minor',
                  score:
                    computeCategoryPriority(
                      s.categoryCounts,
                      s.lastScheduledCat,
                      'arcade',
                      now - s.nextMinorEventAt
                    ) - 0.1,
                })
              }

              if (candidates.length > 0) {
                candidates.sort((a, b) => b.score - a.score)
                winner = candidates[0].key
              }
            }

            if (winner === 'promo') {
              s.nextPromoAt = now + randRange(...INTERVALS.promo)
              recordCategory('promo')
              const { promoKind, promoItem } = selectFairPromo(
                s.promoKindCounts,
                s.lastPromoKind,
                s.recentDialogues,
                lastDialogueGroupRef
              )
              s.lastPromoKind = promoKind
              s.lastDialogueGroup = lastDialogueGroupRef.current
              if (Math.random() < 0.4) triggerJump(1)
              showBubble(
                { id: `prm-${Math.round(now)}`, ...promoItem, variant: 'normal' },
                randInt(8500, 12000)
              )
            } else if (winner === 'dialogue') {
              s.nextDialogueAt = now + randRange(...INTERVALS.dialogue)
              recordCategory('dialogue')
              const line = pickLineFrom(buildGeneralDialoguePool())
              if (Math.random() < 0.35) triggerJump(1)
              showBubble(
                { id: `dlg-${Math.round(now)}`, ...line, variant: 'normal' },
                randInt(4400, 6200)
              )
            } else if (winner === 'major') {
              s.nextMajorEventAt = now + randRange(...INTERVALS.major)
              startMajorEvent(now)
              startedArcade = true
            } else if (winner === 'minor') {
              s.nextMinorEventAt = now + randRange(...INTERVALS.minor)
              startMinorEvent(now)
              startedArcade = true
            }
          }

          if (!startedArcade) {
            // Roaming movement (slows smoothly when promo visible; holds steady when hovered for easy clicking)
            const dx = s.tx - s.x
            const dy = s.ty - s.y
            const dist = Math.hypot(dx, dy)

            if (bubbleHoveredRef.current && promoActiveRef.current) {
              // Pause roam drift cleanly under cursor while hovered so click never slips
            } else if (dist > 3) {
              const activeSpeed = promoActiveRef.current ? Math.min(s.speed, 32) : s.speed
              const step = Math.min(dist, activeSpeed * dt)
              s.x += (dx / dist) * step
              s.y += (dy / dist) * step
              if (s.speed > 130 && Math.random() < dt * 16) {
                s.particles.push({
                  x: s.x + alienW / 2,
                  y: s.y + alienH / 2,
                  vx: -(dx / dist) * 26,
                  vy: randRange(-10, 10),
                  life: 0.32,
                  maxLife: 0.32,
                  size: 2,
                  color: s.accent,
                })
              }
            } else if (s.hoverUntil === 0) {
              s.hoverUntil = now + randRange(900, 2200)
            } else if (now >= s.hoverUntil) {
              s.hoverUntil = 0
              pickNewRoamTarget()
            }

            // Small idle movements, blinking & jumps every 5-10s (non-blocking)
            if (now >= s.nextSmallActionAt) {
              s.nextSmallActionAt = now + randRange(5000, 10000)
              const r = Math.random()
              if (r < 0.35 && !s.quirk) {
                s.quirk = { type: 'blink', until: now + 240 }
              } else if (r < 0.68) {
                triggerJump(1)
              } else {
                s.hoverUntil = 0
                pickNewRoamTarget(Math.random() < 0.35)
              }
            }

            // Idle personality animations & unexpected mini-surprises every 5-10s (non-blocking)
            if (now >= s.nextIdleQuirkAt) {
              s.nextIdleQuirkAt = now + randRange(5000, 10000)
              if (Math.random() < 0.45) recordCategory('idle')
              const r = Math.random()
              if (r < 0.24) {
                s.quirk = { type: 'lookAround', until: now + 1150 }
                s.wiggleLeft = 0.48
              } else if (r < 0.46) {
                triggerJump(2)
              } else if (r < 0.68) {
                s.quirk = { type: 'celebrate', until: now + 1300 }
                triggerJump(1)
                spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 8, 60)
              } else if (r < 0.84) {
                s.quirk = { type: 'surprised', until: now + 1100 }
              } else {
                s.quirk = { type: 'angry', until: now + 1000 }
              }
            }
          }
        } else if (s.mode === 'cat' && s.eventData) {
          const ed = s.eventData
          if (ed.phase === 'notice' && now >= ed.angryAt) {
            ed.phase = 'angry'
            triggerJump(1)
            s.wiggleLeft = 0.65
            const { text: angryMsg } = pickLineFrom(EVENT_DIALOGUES.catAngry)
            showBubble({ id: `cat-ang-${Math.round(now)}`, text: angryMsg, variant: 'angry' }, 1800, true)
          } else if (ed.phase === 'angry' && now >= ed.chaseAt) {
            ed.phase = 'chase'
            const { text: chaseMsg } = pickLineFrom(EVENT_DIALOGUES.catChase)
            showBubble({ id: `cat-chs-${Math.round(now)}`, text: chaseMsg, variant: 'angry' }, 2000, true)
            if (s.cat) {
              const exitPt = pickCatExitPoint(s.cat.x, s.cat.y, true)
              s.cat.phase = 'escape'
              s.cat.tx = exitPt.x
              s.cat.ty = exitPt.y
              s.cat.speed = 165
            }
          } else if (ed.phase === 'chase') {
            if (s.cat) {
              if (s.cat.phase === 'annoyAgain' && now >= ed.annoyUntil) {
                const exitPt = pickCatExitPoint(s.cat.x, s.cat.y, true)
                s.cat.phase = 'leave'
                s.cat.tx = exitPt.x
                s.cat.ty = exitPt.y
                s.cat.speed = 175
                triggerJump(1)
                s.wiggleLeft = 0.5
                const { text: madAgain } = pickLineFrom(EVENT_DIALOGUES.catAngry)
                showBubble({ id: `cat-ang2-${Math.round(now)}`, text: madAgain, variant: 'angry' }, 1700, true)
              }
              const targetX = Math.max(4, Math.min(s.w - alienW - 4, s.cat.x + 16 - alienW / 2))
              const targetY = Math.max(4, Math.min(s.h - alienH - 4, s.cat.y + 16 - alienH / 2))
              const dx = targetX - s.x
              const dy = targetY - s.y
              const dist = Math.hypot(dx, dy)
              if (dist > 6) {
                s.x = Math.max(4, Math.min(s.w - alienW - 4, s.x + (dx / dist) * Math.min(dist, 146 * dt)))
                s.y = Math.max(4, Math.min(s.h - alienH - 4, s.y + (dy / dist) * Math.min(dist, 146 * dt)))
              }
              if (s.jumpY === 0 && Math.random() < dt * 1.8) triggerJump(1)
            }
          } else if (ed.phase === 'celebrate' && now >= ed.celebrateUntil) {
            endEventToRoam(now)
          }
          if (now >= s.modeUntil) {
            if (s.cat && (s.cat.phase === 'react' || s.cat.phase === 'annoyAgain')) {
              const exitPt = pickCatExitPoint(s.cat.x, s.cat.y, true)
              s.cat.phase = 'leave'
              s.cat.tx = exitPt.x
              s.cat.ty = exitPt.y
              s.cat.speed = 160
            }
            endEventToRoam(now)
          }
        } else if (s.mode === 'asteroid' && s.eventData) {
          const ev = s.eventData
          const live = ev.asteroids.filter((a) => !a.destroyed)

          // Update pixel debris fragments
          for (let i = ev.fragments.length - 1; i >= 0; i--) {
            const fr = ev.fragments[i]
            fr.life -= dt
            fr.x += fr.vx * dt
            fr.y += fr.vy * dt
            fr.vy += 35 * dt
            if (fr.life <= 0) ev.fragments.splice(i, 1)
          }

          if (ev.phase === 'detect') {
            for (const ast of live) {
              ast.x += ast.vx * dt
              ast.y += ast.vy * dt
            }
            if (now >= ev.fightAt) {
              ev.phase = 'fight'
            }
          } else if (ev.phase === 'fight') {
            for (const ast of live) {
              ast.x += ast.vx * dt
              ast.y += ast.vy * dt
              if (ast.y < 10 || ast.y > s.h - 26) ast.vy *= -1
              if (ast.x < 10 && ast.vx < 0) ast.vx *= -1
              if (ast.x > s.w - 30 && ast.vx > 0) ast.vx *= -1
              const distToAlien = Math.hypot(ast.x + 9 - (s.x + alienW / 2), ast.y + 9 - (s.y + alienH / 2))
              if (distToAlien < 48 && s.jumpY === 0) {
                triggerJump(1)
                s.x = Math.max(8, Math.min(s.w - alienW - 8, s.x + (ast.x > s.x ? -24 : 24)))
              }
            }

            if (live.length > 0) {
              const target = live.reduce((best, a) => {
                const da = Math.hypot(a.x - s.x, a.y - s.y)
                const db = Math.hypot(best.x - s.x, best.y - s.y)
                return da < db ? a : best
              }, live[0])

              const desiredY = Math.max(10, Math.min(s.h - alienH - 10, target.y - 4))
              const dy = desiredY - s.y
              if (Math.abs(dy) > 3) s.y += Math.sign(dy) * Math.min(Math.abs(dy), 125 * dt)

              // Keep comfortable shooting clearance horizontally
              const dxCenter = target.x - s.x
              if (Math.abs(dxCenter) < 62) {
                const pushDir = target.x >= s.x ? -1 : 1
                s.x = Math.max(8, Math.min(s.w - alienW - 8, s.x + pushDir * 95 * dt))
              }

              ev.fireCooldown -= dt
              if (ev.fireCooldown <= 0) {
                ev.fireCooldown = 0.34
                const dir = target.x + 9 >= s.x + alienW / 2 ? 1 : -1
                const dxLaser = target.x + 9 - (s.x + (dir > 0 ? alienW : 0))
                const dyLaser = target.y + 9 - (s.y + alienH / 2)
                const lDist = Math.max(30, Math.hypot(dxLaser, dyLaser))
                s.lasers.push({
                  x: s.x + (dir > 0 ? alienW : -6),
                  y: s.y + alienH / 2 - 1,
                  vx: (dxLaser / lDist) * 350,
                  vy: (dyLaser / lDist) * 350,
                })
                if (!ev.saidLock) {
                  ev.saidLock = true
                  const { text } = pickLineFrom(EVENT_DIALOGUES.asteroidShoot)
                  showBubble({ id: `ast-sht-${Math.round(now)}`, text, variant: 'angry' }, 2000, true)
                }
              }

              for (let i = s.lasers.length - 1; i >= 0; i--) {
                const l = s.lasers[i]
                for (const ast of live) {
                  if (!ast.destroyed && l.x >= ast.x - 6 && l.x <= ast.x + 24 && l.y >= ast.y - 6 && l.y <= ast.y + 24) {
                    s.lasers.splice(i, 1)
                    ast.hp -= 1
                    ast.cracked = true
                    spawnBurst(ast.x + 9, ast.y + 9, 6, 55)
                    if (ast.hp <= 0) {
                      ast.destroyed = true
                      spawnBurst(ast.x + 9, ast.y + 9, 14, 95)
                      for (let f = 0; f < 4; f++) {
                        const ang = (Math.PI * 2 * f) / 4 + randRange(-0.35, 0.35)
                        const spd = randRange(48, 92)
                        ev.fragments.push({
                          x: ast.x + 8,
                          y: ast.y + 8,
                          vx: Math.cos(ang) * spd,
                          vy: Math.sin(ang) * spd - 12,
                          life: 0.75,
                          size: f % 2 === 0 ? 4 : 3,
                        })
                      }
                    }
                    break
                  }
                }
              }
            } else {
              ev.phase = 'celebrate'
              ev.celebrateUntil = now + 1700
              triggerJump(2)
              const { text: winMsg } = pickLineFrom(EVENT_DIALOGUES.asteroidWin)
              showBubble({ id: `ast-win-${Math.round(now)}`, text: winMsg, variant: 'normal' }, 2200, true)
            }
            if (now >= s.modeUntil) endEventToRoam(now)
          } else if (now >= ev.celebrateUntil) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'ufo' && s.eventData) {
          const ufo = s.eventData

          // Update downward UFO plasma bolts
          for (let i = ufo.bolts.length - 1; i >= 0; i--) {
            const b = ufo.bolts[i]
            b.x += b.vx * dt
            b.y += b.vy * dt
            const nearAlien = Math.hypot(b.x - (s.x + alienW / 2), b.y - (s.y + alienH / 2))
            if (nearAlien < 34 && s.jumpY === 0) {
              triggerJump(1)
              s.x = Math.max(8, Math.min(s.w - alienW - 8, s.x + (s.x > s.w / 2 ? -28 : 28)))
            }
            if (b.y > s.h + 10) ufo.bolts.splice(i, 1)
          }

          if (ufo.phase === 'enter') {
            ufo.x += ufo.vx * dt
            const enteredScene = ufo.dir > 0 ? ufo.x > Math.max(36, s.w * 0.14) : ufo.x < Math.min(s.w - 60, s.w * 0.82)
            if (enteredScene) {
              ufo.phase = 'notice'
              ufo.phaseUntil = now + 1100
              triggerJump(1)
              const { text } = pickLineFrom(EVENT_DIALOGUES.ufoNotice)
              showBubble({ id: `ufo-not-${Math.round(now)}`, text, variant: 'normal' }, 2000, true)
            }
          } else if (ufo.phase === 'notice') {
            const desiredX = Math.max(12, Math.min(s.w - 44, s.x - 4))
            ufo.x += (desiredX - ufo.x) * Math.min(1, dt * 3.5)
            if (now >= ufo.phaseUntil) {
              ufo.phase = 'attack'
              ufo.scanActive = true
              ufo.phaseUntil = now + 2200
              const { text } = pickLineFrom(EVENT_DIALOGUES.ufoAttack)
              showBubble({ id: `ufo-atk-${Math.round(now)}`, text, variant: 'angry' }, 2100, true)
            }
          } else if (ufo.phase === 'attack') {
            const hoverX = Math.max(12, Math.min(s.w - 44, s.x + Math.sin(now * 0.005) * 26))
            ufo.x += (hoverX - ufo.x) * Math.min(1, dt * 4)
            ufo.boltTimer -= dt
            if (ufo.boltTimer <= 0) {
              ufo.boltTimer = 0.72
              ufo.bolts.push({
                x: ufo.x + 14,
                y: ufo.y + 18,
                vx: (s.x + alienW / 2 - (ufo.x + 14)) * 0.75,
                vy: 155,
              })
            }
            if (now >= ufo.phaseUntil) {
              ufo.scanActive = false
              ufo.phase = 'counter'
              ufo.phaseUntil = now + 3200
              triggerJump(1)
              s.x = Math.max(8, Math.min(s.w - alienW - 8, s.x + (s.x > s.w / 2 ? -32 : 32)))
              const { text } = pickLineFrom(EVENT_DIALOGUES.ufoCounter)
              showBubble({ id: `ufo-cnt-${Math.round(now)}`, text, variant: 'angry' }, 2100, true)
            }
          } else if (ufo.phase === 'counter') {
            const targetX = ufo.x + 14
            const dxMove = Math.max(10, Math.min(s.w - alienW - 10, targetX - alienW / 2)) - s.x
            if (Math.abs(dxMove) > 8) s.x += Math.sign(dxMove) * Math.min(Math.abs(dxMove), 95 * dt)

            ufo.fireCooldown -= dt
            if (ufo.fireCooldown <= 0) {
              ufo.fireCooldown = 0.36
              const sx = s.x + alienW / 2
              const sy = s.y + 2
              const ddx = targetX - sx
              const ddy = ufo.y + 10 - sy
              const dLen = Math.max(20, Math.hypot(ddx, ddy))
              s.lasers.push({ x: sx, y: sy, vx: (ddx / dLen) * 340, vy: (ddy / dLen) * 340 })
            }

            for (let i = s.lasers.length - 1; i >= 0; i--) {
              const l = s.lasers[i]
              if (l.x >= ufo.x - 4 && l.x <= ufo.x + 38 && l.y >= ufo.y - 4 && l.y <= ufo.y + 22) {
                s.lasers.splice(i, 1)
                ufo.hp -= 1
                spawnBurst(ufo.x + 16, ufo.y + 10, 9, 75, true)
                break
              }
            }

            if (ufo.hp <= 0 || now >= ufo.phaseUntil) {
              ufo.phase = 'escape'
              ufo.vx = (ufo.x >= s.w / 2 ? 1 : -1) * 185
              spawnBurst(ufo.x + 16, ufo.y + 10, 12, 85)
            }
          } else if (ufo.phase === 'escape') {
            ufo.x += ufo.vx * dt
            if (Math.random() < dt * 10) {
              s.particles.push({
                x: ufo.x + 16,
                y: ufo.y + 8,
                vx: randRange(-15, 15),
                vy: -16,
                life: 0.4,
                maxLife: 0.4,
                size: 2,
                color: '#71717a',
              })
            }
            if (ufo.x < -50 || ufo.x > s.w + 50) {
              ufo.phase = 'celebrate'
              ufo.celebrateUntil = now + 1800
              triggerJump(2)
              const { text } = pickLineFrom(EVENT_DIALOGUES.ufoWin)
              showBubble({ id: `ufo-win-${Math.round(now)}`, text, variant: 'normal' }, 2200, true)
            }
          } else if (ufo.phase === 'celebrate') {
            if (now >= ufo.celebrateUntil) endEventToRoam(now)
          }
          if (now >= s.modeUntil && ufo.phase !== 'celebrate') {
            endEventToRoam(now)
          }
        } else if (s.mode === 'spaceTreasure' && s.eventData) {
          const tr = s.eventData
          if (tr.phase === 'run') {
            const dx = tr.x - alienW - 4 - s.x
            const dy = tr.y - alienH / 2 - s.y
            const dist = Math.hypot(dx, dy)
            if (dist > 6) {
              s.x += (dx / dist) * Math.min(dist, 125 * dt)
              s.y += (dy / dist) * Math.min(dist, 125 * dt)
            } else {
              tr.phase = 'open'
              tr.opened = true
              tr.openAt = now + 2300
              if (tr.reward === 'gold') {
                triggerJump(2)
                spawnBurst(tr.x + 10, tr.y + 4, 16, 85, true)
                const { text: msg } = pickLineFrom(['JACKPOT!', "FINALLY, I'M RICH!"])
                showBubble({ id: `trs-g-${Math.round(now)}`, text: msg, variant: 'normal' }, 2400, true)
              } else if (tr.reward === 'coffee') {
                triggerJump(2)
                spawnBurst(tr.x + 10, tr.y + 2, 10, 65, true)
                const { text: msg } = pickLineFrom(['FREE SPACE COFFEE!', 'BEST TREASURE EVER.'])
                showBubble({ id: `trs-c-${Math.round(now)}`, text: msg, variant: 'normal' }, 2400, true)
              } else {
                const { text: msg } = pickLineFrom(['ALL THAT FOR NOTHING?', "WHERE'S MY TREASURE?", 'WHO EMPTIED THIS CHEST?!'])
                showBubble({ id: `trs-e-${Math.round(now)}`, text: msg, variant: 'angry' }, 2400, true)
              }
            }
          } else if (now >= tr.openAt) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'robot' && s.eventData) {
          const rob = s.eventData
          if (rob.phase === 'enter') {
            rob.x += rob.vx * dt
            if (now >= rob.phaseUntil) {
              rob.phase = 'intimidate'
              rob.phaseUntil = now + 1450
              triggerJump(1)
              showBubble({ id: `rob-2-${Math.round(now)}`, text: "I'M DEFINITELY STRONGER.", variant: 'normal' }, 1450, true)
            }
          } else if (rob.phase === 'intimidate') {
            rob.sparkTimer += dt
            if (rob.sparkTimer > 0.28) {
              rob.sparkTimer = 0
              spawnBurst(rob.x + 10, rob.y + 4, 4, 45, true)
            }
            if (now >= rob.phaseUntil) {
              rob.phase = 'chase'
              rob.phaseUntil = now + 2600
              s.tx = rob.x < s.w / 2 ? Math.max(4, s.w - alienW - 10) : 10
              s.ty = Math.max(6, Math.min(s.h - alienH - 6, s.y < s.h / 2 ? s.h - alienH - 8 : 8))
              s.speed = 185
              triggerJump(1)
              const { text: msg } = pickLineFrom(['OKAY, MAYBE NOT.', 'RETREAT! RETREAT!', 'SOMEONE CALL SPACE SUPPORT!'])
              showBubble({ id: `rob-3-${Math.round(now)}`, text: msg, variant: 'angry' }, 2300, true)
            }
          } else if (rob.phase === 'chase') {
            const dx = s.x - rob.x
            const dy = s.y - rob.y
            const dist = Math.hypot(dx, dy)
            if (dist > 4) {
              rob.x += (dx / dist) * Math.min(dist, 128 * dt) + randRange(-1.2, 1.2)
              rob.y += (dy / dist) * Math.min(dist, 128 * dt)
            }
            const adx = s.tx - s.x
            const ady = s.ty - s.y
            const adist = Math.hypot(adx, ady)
            if (adist > 3) {
              s.x += (adx / adist) * Math.min(adist, s.speed * dt)
              s.y += (ady / adist) * Math.min(adist, s.speed * dt)
            }
            if (now >= rob.phaseUntil) {
              rob.phase = 'leave'
              rob.vx = rob.x < s.w / 2 ? -145 : 145
            }
          } else {
            rob.x += rob.vx * dt
            if (rob.x < -36 || rob.x > s.w + 36 || now >= s.modeUntil) endEventToRoam(now)
          }
        } else if (s.mode === 'sleepyAlien' && s.eventData) {
          const slp = s.eventData
          if (slp.phase === 'sleeping' && now >= slp.wakeAt) {
            slp.phase = 'waking'
            const dir = Math.random() < 0.5 ? 1 : -1
            s.shootingStars.push({
              x: dir > 0 ? -10 : s.w + 10,
              y: Math.max(8, s.y - 12),
              vx: dir * 340,
              vy: 28,
              life: 0.9,
              maxLife: 0.9,
            })
            triggerJump(1)
            spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 6, 55)
            showBubble({ id: `slp-w-${Math.round(now)}`, text: "Whoa! I'm awake!", variant: 'normal' }, 2000, true)
          } else if (now >= s.modeUntil) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'danceParty' && s.eventData) {
          const dn = s.eventData
          if (dn.phase === 'dancing') {
            dn.hopTimer -= dt
            s.tilt = Math.sin(now * 0.02) * 0.16
            if (dn.hopTimer <= 0) {
              dn.hopTimer = 0.55
              triggerJump(1)
              spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 6, 65)
            }
            if (now >= dn.stopAt) {
              dn.phase = 'stopped'
              s.tilt = 0
              showBubble({ id: `dnc-end-${Math.round(now)}`, text: 'YOU SAW NOTHING.', variant: 'normal' }, 2000, true)
            }
          } else if (now >= s.modeUntil) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'shootingStarEvent' && s.eventData) {
          const ev = s.eventData
          if (ev.phase === 'watching' && now >= ev.wishAt) {
            ev.phase = 'wish'
            const { text: msg } = pickLineFrom(['I WISH FOR MORE RAM.', 'THAT WAS BEAUTIFUL.'])
            showBubble({ id: `star-w-${Math.round(now)}`, text: msg, variant: 'normal' }, 2400, true)
          } else if (ev.phase === 'wish' && !ev.celebrated && now >= ev.celebrateAt) {
            ev.celebrated = true
            if (Math.random() < 0.65) {
              triggerJump(2)
              spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 10, 70, true)
            }
          } else if (now >= s.modeUntil) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'blackHole' && s.eventData) {
          const bh = s.eventData
          if (bh.phase === 'pull') {
            bh.radius = Math.min(11, bh.radius + 12 * dt)
            const dx = bh.x - (s.x + alienW / 2)
            const dy = bh.y - (s.y + alienH / 2)
            const dist = Math.hypot(dx, dy)
            if (dist > 22) {
              s.x += (dx / dist) * 52 * dt
              s.y += (dy / dist) * 52 * dt
            }
            s.tilt = Math.sin(now * 0.025) * 0.16
            if (Math.random() < dt * 16) {
              const ang = randRange(0, Math.PI * 2)
              s.particles.push({
                x: bh.x + Math.cos(ang) * 28,
                y: bh.y + Math.sin(ang) * 28,
                vx: -Math.cos(ang) * 55,
                vy: -Math.sin(ang) * 55,
                life: 0.45,
                maxLife: 0.45,
                size: 2,
                color: Math.random() < 0.5 ? s.accent : '#ffffff',
              })
            }
            if (now >= bh.escapeAt) {
              bh.phase = 'escape'
              triggerJump(2)
              s.tx = bh.x < s.w / 2 ? Math.max(4, s.w - alienW - 14) : 14
              s.ty = Math.max(6, Math.min(s.h - alienH - 6, s.y))
              s.speed = 210
              showBubble({ id: `bh-esc-${Math.round(now)}`, text: 'THAT WAS CLOSE!', variant: 'normal' }, 2400, true)
            }
          } else {
            bh.radius = Math.max(0, bh.radius - 14 * dt)
            const dx = s.tx - s.x
            const dy = s.ty - s.y
            const dist = Math.hypot(dx, dy)
            if (dist > 3) {
              s.x += (dx / dist) * Math.min(dist, s.speed * dt)
              s.y += (dy / dist) * Math.min(dist, s.speed * dt)
            }
            if (bh.radius <= 0.2 || now >= s.modeUntil) endEventToRoam(now)
          }
        } else if (s.mode === 'spaceDelivery' && s.eventData) {
          const dl = s.eventData
          if (dl.phase === 'flyIn') {
            dl.shipX += dl.shipVx * dt
            if ((dl.shipVx > 0 && dl.shipX >= dl.dropX) || (dl.shipVx < 0 && dl.shipX <= dl.dropX)) {
              dl.phase = 'falling'
            }
          } else if (dl.phase === 'falling') {
            dl.shipX += dl.shipVx * dt
            dl.pkgY += 72 * dt
            if (dl.pkgY >= dl.dropY) {
              dl.pkgY = dl.dropY
              dl.phase = 'walk'
            }
          } else if (dl.phase === 'walk') {
            dl.shipX += dl.shipVx * dt
            const dx = dl.dropX - alienW - 4 - s.x
            const dy = dl.dropY - alienH / 2 - s.y
            const dist = Math.hypot(dx, dy)
            if (dist > 5) {
              s.x += (dx / dist) * Math.min(dist, 120 * dt)
              s.y += (dy / dist) * Math.min(dist, 120 * dt)
            } else {
              dl.phase = 'coffee'
              dl.openedAt = now + 2400
              triggerJump(1)
              spawnBurst(dl.dropX + 8, dl.dropY, 10, 60, true)
              const { text: msg } = pickLineFrom(['FINALLY, MY COFFEE!', 'BEST DELIVERY EVER.'])
              showBubble({ id: `del-cof-${Math.round(now)}`, text: msg, variant: 'normal' }, 2400, true)
            }
          } else if (now >= dl.openedAt) {
            endEventToRoam(now)
          }
        } else if (s.mode === 'alienClone' && s.eventData) {
          const cl = s.eventData
          if (now >= cl.nextMoveAt && now < cl.confusedAt) {
            cl.nextMoveAt = now + 1100
            const stepX = randRange(-40, 40)
            const stepY = randRange(-18, 18)
            s.tx = Math.max(8, Math.min(s.w - alienW - 48, s.x + stepX))
            s.ty = Math.max(6, Math.min(s.h - alienH - 6, s.y + stepY))
            s.speed = 95
            triggerJump(1)
            if (!cl.saidCopy) {
              cl.saidCopy = true
              showBubble({ id: `cln-2-${Math.round(now)}`, text: 'STOP COPYING ME!', variant: 'angry' }, 2200, true)
            }
          }
          const dx = s.tx - s.x
          const dy = s.ty - s.y
          const dist = Math.hypot(dx, dy)
          if (dist > 3) {
            s.x += (dx / dist) * Math.min(dist, s.speed * dt)
            s.y += (dy / dist) * Math.min(dist, s.speed * dt)
          }
          cl.x = Math.max(4, Math.min(s.w - 30, s.x + alienW + 14))
          cl.y = s.y + 4
          if (now >= cl.confusedAt && !cl.saidOriginal) {
            cl.saidOriginal = true
            triggerJump(2)
            showBubble({ id: `cln-3-${Math.round(now)}`, text: "I'M THE ORIGINAL!", variant: 'angry' }, 2200, true)
          }
          if (now >= s.modeUntil) {
            spawnBurst(cl.x + 12, cl.y + 8, 12, 65)
            endEventToRoam(now)
          }
        } else if (s.mode === 'satellite' && s.eventData) {
          const sat = s.eventData
          if (sat.willCrash) {
            if (sat.crashPhase === 'fly') {
              sat.phase += dt * 4
              sat.x += sat.vx * dt
              sat.y = Math.max(10, Math.min(s.h - 40, sat.baseY + Math.sin(sat.phase) * 10))
              if (now >= sat.crashAt) {
                sat.crashPhase = 'failing'
                sat.vy = 28
                spawnBurst(sat.x + 12, sat.y + 6, 8, 65, true)
                showBubble({ id: `sat-err-${Math.round(now)}`, text: 'THAT WAS DEFINITELY NOT PLANNED.', variant: 'angry' }, 2200, true)
              }
            } else if (sat.crashPhase === 'failing') {
              sat.x += sat.vx * 0.65 * dt
              sat.vy += 85 * dt
              sat.y += sat.vy * dt
              sat.smokeTimer += dt
              if (sat.smokeTimer > 0.14) {
                sat.smokeTimer = 0
                s.particles.push({
                  x: sat.x + 10,
                  y: sat.y + 4,
                  vx: randRange(-12, 12),
                  vy: -18,
                  life: 0.45,
                  maxLife: 0.45,
                  size: 3,
                  color: Math.random() < 0.5 ? '#71717a' : s.accent,
                })
              }
              const crashY = Math.max(24, s.h - 24)
              if (sat.y >= crashY) {
                sat.y = crashY
                sat.crashPhase = 'crashed'
                sat.x = Math.max(24, Math.min(s.w - 40, sat.x))
                spawnBurst(sat.x + 12, sat.y + 6, 14, 80, false)
              }
            } else if (sat.crashPhase === 'crashed') {
              const dx = sat.x - alienW - 8 - s.x
              const dy = sat.y - alienH / 2 - s.y
              const dist = Math.hypot(dx, dy)
              if (dist > 6) {
                s.x += (dx / dist) * Math.min(dist, 98 * dt)
                s.y += (dy / dist) * Math.min(dist, 98 * dt)
              } else {
                sat.crashPhase = 'inspected'
                sat.inspectUntil = now + 2000
                const { text: msg } = pickLineFrom(['WHO IS RESPONSIBLE FOR THIS?', 'ANOTHER BROKEN SATELLITE!'])
                showBubble({ id: `sat-ins-${Math.round(now)}`, text: msg, variant: 'normal' }, 2100, true)
              }
            } else if (now >= sat.inspectUntil) {
              endEventToRoam(now)
            }
            if (now >= s.modeUntil) endEventToRoam(now)
          } else {
            sat.phase += dt * 4
            sat.x += sat.vx * dt
            sat.y = Math.max(10, Math.min(s.h - 32, sat.baseY + Math.sin(sat.phase) * 14))
            const dx = sat.x - s.x
            const dy = sat.y - s.y
            const dist = Math.hypot(dx, dy)
            if (dist > 4) {
              const chaseSpeed = sat.willCatch ? 150 : 118
              s.x += (dx / dist) * Math.min(dist, chaseSpeed * dt)
              s.y += (dy / dist) * Math.min(dist, chaseSpeed * dt)
            }
            if (!sat.caught && dist < 26 && sat.willCatch) {
              sat.caught = true
              sat.reacted = true
              triggerJump(1)
              spawnBurst(sat.x + 12, sat.y + 8, 9, 65)
              showBubble({ id: `sat-hit-${Math.round(now)}`, text: 'MISSION ACCOMPLISHED!', variant: 'normal' }, 2200, true)
            } else if (!sat.reacted && ((sat.vx > 0 && sat.x > s.w * 0.78) || (sat.vx < 0 && sat.x < s.w * 0.22))) {
              sat.reacted = true
              if (!sat.willCatch) {
                triggerJump(1)
                showBubble({ id: `sat-miss-${Math.round(now)}`, text: 'Too fast! 😤', variant: 'normal' }, 2200, true)
              }
            }
            if (sat.x < -45 || sat.x > s.w + 45 || now >= s.modeUntil) endEventToRoam(now)
          }
        } else if (s.mode === 'spaceTraffic' && s.eventData) {
          const ev = s.eventData
          let anyActive = false
          for (const sh of ev.ships) {
            sh.x += sh.vx * dt
            if (sh.x > -40 && sh.x < s.w + 40) anyActive = true
            if (!sh.honked && Math.abs(sh.x - s.x) < 42) {
              sh.honked = true
              spawnBurst(sh.x + 8, sh.y + 4, 4, 35, true)
              triggerJump(1)
            }
          }
          if (!ev.scolded && now >= ev.scoldAt) {
            ev.scolded = true
            s.wiggleLeft = 0.65
            const { text: msg } = pickLineFrom(['WHY SO MANY SPACESHIPS?!', 'TRAFFIC JAM IN ORBIT!'])
            showBubble({ id: `trf-2-${Math.round(now)}`, text: msg, variant: 'angry' }, 2100, true)
          }
          if (!anyActive || now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'invisibleVisitor' && s.eventData) {
          const iv = s.eventData
          iv.x = Math.max(12, Math.min(s.w - 16, iv.x + iv.vx * dt))
          if (iv.x <= 14 || iv.x >= s.w - 18) iv.vx *= -1
          if (now >= iv.nextStepAt) {
            iv.nextStepAt = now + randRange(380, 620)
            s.particles.push({
              x: iv.x,
              y: iv.y,
              vx: 0,
              vy: -6,
              life: 0.45,
              maxLife: 0.45,
              size: 2,
              color: '#a1a1aa',
            })
          }
          if (now >= iv.glanceAt) {
            iv.glanceAt = now + 950
            s.wiggleLeft = 0.42
            triggerJump(1)
            if (!iv.firedLaser) {
              iv.firedLaser = true
              const dir = iv.x >= s.x ? 1 : -1
              s.lasers.push({ x: s.x + (dir > 0 ? alienW : -6), y: s.y + alienH / 2, vx: dir * 290, vy: 0 })
              showBubble({ id: `inv-2-${Math.round(now)}`, text: "DID ANYONE SEE THAT?", variant: 'normal' }, 2100, true)
            }
          }
          if (now >= iv.endAt || now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'spaceFishing' && s.eventData) {
          const fs = s.eventData
          if (fs.phase === 'cast' && now >= fs.nibbleAt) {
            fs.phase = 'nibble'
            spawnBurst(s.x + (fs.dir > 0 ? alienW + 24 : -24), s.y + alienH + 8, 5, 35, true)
          } else if (fs.phase === 'nibble' && now >= fs.reelAt) {
            fs.phase = 'caught'
            fs.caughtAt = now + 2300
            triggerJump(1)
            spawnBurst(s.x + (fs.dir > 0 ? alienW + 22 : -22), s.y + alienH, 10, 65, fs.catchKind === 'fish')
            const { text: msg } =
              fs.catchKind === 'fish'
                ? pickLineFrom(['MISSION SUCCESSFUL!', 'CAUGHT A SPACE FISH!'])
                : pickLineFrom(['OKAY, THAT WAS EMBARRASSING.', 'WHO THREW A BOOT IN ORBIT?!'])
            showBubble({ id: `fsh-c-${Math.round(now)}`, text: msg, variant: fs.catchKind === 'fish' ? 'normal' : 'angry' }, 2200, true)
          } else if (fs.phase === 'caught' && now >= fs.caughtAt) {
            endEventToRoam(now)
          }
          if (now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'sleepwalking' && s.eventData) {
          const sw = s.eventData
          if (sw.phase === 'walking') {
            s.x = Math.max(4, Math.min(s.w - alienW - 4, s.x + sw.dir * 34 * dt))
            const alienCx = s.x + alienW / 2
            const alienCy = s.y + alienH / 2
            if (Math.hypot(alienCx - (sw.astX + 10), alienCy - (sw.astY + 10)) < 26) {
              sw.phase = 'awake'
              sw.wakeAt = now + 2100
              triggerJump(2)
              s.wiggleLeft = 0.65
              spawnBurst(sw.astX + 10, sw.astY + 10, 10, 75)
              const { text: msg } = pickLineFrom(['OUCH! MY ANTENNA!', 'WHO PUT AN ASTEROID HERE?!'])
              showBubble({ id: `slw-bk-${Math.round(now)}`, text: msg, variant: 'angry' }, 2100, true)
            }
          } else if (now >= sw.wakeAt) {
            endEventToRoam(now)
          }
          if (now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'meteorSurf' && s.eventData) {
          const ms = s.eventData
          ms.x += ms.vx * dt
          if (ms.phase === 'approach') {
            const targetX = Math.max(4, Math.min(s.w - alienW - 4, ms.x - alienW / 2 + 12))
            const targetY = Math.max(4, ms.y - alienH + 4)
            const dx = targetX - s.x
            const dy = targetY - s.y
            const dist = Math.hypot(dx, dy)
            if (dist < 18) {
              ms.phase = 'surf'
              triggerJump(1)
            } else {
              s.x += (dx / dist) * Math.min(dist, 155 * dt)
              s.y += (dy / dist) * Math.min(dist, 155 * dt)
            }
          } else if (ms.phase === 'surf') {
            s.x = Math.max(4, Math.min(s.w - alienW - 4, ms.x - alienW / 2 + 12))
            s.y = Math.max(4, ms.y - alienH + 2)
            s.tilt = Math.sin(now * 0.022) * 0.2
            if (Math.random() < dt * 18) {
              s.particles.push({
                x: ms.x + 8,
                y: ms.y + 8,
                vx: -ms.vx * 0.35,
                vy: randRange(-14, 14),
                life: 0.35,
                maxLife: 0.35,
                size: 2,
                color: Math.random() < 0.5 ? s.accent : '#ffffff',
              })
            }
            const passedTumble = ms.vx > 0 ? ms.x >= ms.tumbleX : ms.x <= ms.tumbleX
            if (passedTumble || s.x <= 8 || s.x >= s.w - alienW - 8) {
              ms.phase = 'tumble'
              ms.settleUntil = now + 1800
              triggerJump(1)
              s.wiggleLeft = 0.7
              spawnBurst(s.x + alienW / 2, s.y + alienH, 10, 70)
              const { text: msg } = pickLineFrom(['THAT WAS NOT PART OF THE PLAN!', 'DID ANYONE SEE THAT?', 'ALMOST STUCK THE LANDING!'])
              showBubble({ id: `msf-tm-${Math.round(now)}`, text: msg, variant: 'angry' }, 2100, true)
            }
          } else if (ms.phase === 'tumble') {
            s.y += (ms.savedY - s.y) * Math.min(1, dt * 6)
            if (now >= ms.settleUntil) endEventToRoam(now)
          }
          if (ms.x < -60 || ms.x > s.w + 60 || now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'emergencyAlarm' && s.eventData) {
          const al = s.eventData
          if (al.phase === 'panic') {
            s.x += al.dir * 175 * dt
            if (s.x <= 8) {
              s.x = 8
              al.dir = 1
              triggerJump(1)
            } else if (s.x >= s.w - alienW - 8) {
              s.x = s.w - alienW - 8
              al.dir = -1
              triggerJump(1)
            }
            if (now >= al.calmAt) {
              al.phase = 'falseAlarm'
              s.wiggleLeft = 0
              const { text: msg } = pickLineFrom(['FALSE ALARM... WHEW.', 'WHO PRESSED THE PANIC BUTTON?!'])
              showBubble({ id: `alm-ok-${Math.round(now)}`, text: msg, variant: 'normal' }, 2200, true)
            }
          }
          if (now >= s.modeUntil) endEventToRoam(now)
        } else if (s.mode === 'paletteReact' && s.eventData) {
          const pr = s.eventData
          const { minX, maxX, minY, maxY } = getAlienBounds()
          if (pr.phase === 'approach') {
            const target = getPaletteTargetPos(pr.swatchId)
            s.tx = target.tx
            s.ty = target.ty
            const dx = s.tx - s.x
            const dy = s.ty - s.y
            const dist = Math.hypot(dx, dy)
            if (dist > 4) {
              const step = Math.min(dist, s.speed * dt)
              s.x = Math.max(minX, Math.min(maxX, s.x + (dx / dist) * step))
              s.y = Math.max(minY, Math.min(maxY, s.y + (dy / dist) * step))
              if (Math.random() < dt * 14) {
                s.particles.push({
                  x: s.x + alienW / 2,
                  y: s.y + alienH / 2,
                  vx: -(dx / dist) * 24,
                  vy: randRange(-10, 10),
                  life: 0.3,
                  maxLife: 0.3,
                  size: 2,
                  color: pr.accentColor || s.accent,
                })
              }
            } else {
              s.x = s.tx
              s.y = s.ty
              pr.phase = 'pose'
              pr.arrivedAt = now
              pr.poseUntil = now + 2650
              const { reaction, msg } = pickPaletteReactionAndLine(pr.swatchId)
              pr.reaction = reaction
              if (reaction === 'excited') {
                triggerJump(2)
                spawnBurst(s.x + alienW / 2, s.y + alienH / 2, 12, 75, true)
              } else if (reaction === 'proud') {
                triggerJump(1)
                spawnBurst(s.x + alienW / 2, s.y + 4, 8, 55, true)
              } else if (reaction === 'inspect') {
                s.wiggleLeft = 0.42
              } else if (reaction === 'confused') {
                triggerJump(1)
              } else if (reaction === 'headShake') {
                s.wiggleLeft = 0.85
              }
              showBubble({ id: `pal-${Math.round(now)}`, text: msg, variant: 'normal' }, 2700, true)
            }
          } else if (now >= pr.poseUntil) {
            endEventToRoam(now)
          }
          if (now >= s.modeUntil) endEventToRoam(now)
        }

        // Update lasers, particles, sleep Zs, shooting stars
        for (let i = s.lasers.length - 1; i >= 0; i--) {
          const l = s.lasers[i]
          l.x += l.vx * dt
          l.y += l.vy * dt
          if (l.x < -10 || l.x > s.w + 10 || l.y < -10 || l.y > s.h + 10) s.lasers.splice(i, 1)
        }
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i]
          p.life -= dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.vy += 45 * dt
          if (p.life <= 0) s.particles.splice(i, 1)
        }
        for (let i = s.floatZs.length - 1; i >= 0; i--) {
          const z = s.floatZs[i]
          z.life -= dt
          z.x += z.vx * dt
          z.y += z.vy * dt
          if (z.life <= 0) s.floatZs.splice(i, 1)
        }
        for (let i = s.shootingStars.length - 1; i >= 0; i--) {
          const st = s.shootingStars[i]
          st.life -= dt
          st.x += st.vx * dt
          st.y += st.vy * dt
          if (st.life <= 0) s.shootingStars.splice(i, 1)
        }
      }

      // Reduced-motion fallback for fair promotions & dialogues (when main animation block is skipped)
      if (!document.hidden && s.reducedMotion && s.mode === 'roam' && !isPokedRef.current && !hasBubbleRef.current && !promoActiveRef.current) {
        if (now >= s.nextPromoAt) {
          s.nextPromoAt = now + randRange(...INTERVALS.promo)
          recordCategory('promo')
          const { promoKind, promoItem } = selectFairPromo(
            s.promoKindCounts,
            s.lastPromoKind,
            s.recentDialogues,
            lastDialogueGroupRef
          )
          s.lastPromoKind = promoKind
          s.lastDialogueGroup = lastDialogueGroupRef.current
          showBubble({ id: `prm-${Math.round(now)}`, ...promoItem, variant: 'normal' }, randInt(8500, 12000))
        } else if (now >= s.nextDialogueAt) {
          s.nextDialogueAt = now + randRange(...INTERVALS.dialogue)
          recordCategory('dialogue')
          const line = pickLineFrom(buildGeneralDialoguePool())
          showBubble({ id: `dlg-${Math.round(now)}`, ...line, variant: 'normal' }, randInt(4400, 6200))
        }
      }

      // --- RENDER CRISP 8-BIT CANVAS ---
      ctx.clearRect(0, 0, s.w, s.h)

      // 1. Multi-layer twinkling pixel stars (~3x density, subtle white/grey + sparse yellow accents)
      for (const star of s.stars) {
        let alpha = star.baseAlpha
        if (star.twinkles && !s.reducedMotion) {
          const pulse = Math.sin((now / 1000) * star.speed + star.phase)
          alpha = pulse > 0 ? star.baseAlpha : star.baseAlpha * 0.25
        }
        ctx.globalAlpha = alpha
        ctx.fillStyle = star.accent
          ? s.accent
          : star.layer === 0
            ? '#52525b'
            : star.layer === 1
              ? '#a1a1aa'
              : '#ffffff'
        ctx.fillRect(Math.round(star.x), Math.round(star.y), star.size, star.size)
      }
      ctx.globalAlpha = 1

      // 2. Distant planets, asteroid clusters, micro-satellites, background meteors, shooting stars
      for (const pl of s.bgPlanets) {
        const py = Math.round(pl.y + (s.reducedMotion ? 0 : Math.sin(now / 1500 + pl.phase) * 2))
        ctx.globalAlpha = pl.alpha
        if (pl.type === 'ringed') {
          ctx.fillStyle = pl.accent ? s.accent : '#ffffff'
          ctx.fillRect(pl.x, py, 5, 5)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(pl.x - 3, py + 2, 3, 1)
          ctx.fillRect(pl.x + 5, py + 2, 3, 1)
        } else if (pl.type === 'crescent') {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(pl.x, py, 3, 1)
          ctx.fillRect(pl.x - 1, py + 1, 1, 2)
          ctx.fillRect(pl.x, py + 3, 3, 1)
        } else if (pl.type === 'crater') {
          ctx.fillStyle = '#71717a'
          ctx.fillRect(pl.x, py, 6, 6)
          ctx.fillStyle = '#a1a1aa'
          ctx.fillRect(pl.x + 1, py, 4, 1)
          ctx.fillStyle = '#27272a'
          ctx.fillRect(pl.x + 2, py + 2, 2, 2)
        } else {
          ctx.fillStyle = s.accent
          ctx.fillRect(pl.x, py - 2, 2, 2)
          ctx.fillRect(pl.x - 2, py, 2, 2)
          ctx.fillRect(pl.x + 2, py, 2, 2)
          ctx.fillRect(pl.x, py + 2, 2, 2)
        }
      }
      ctx.globalAlpha = 1

      for (const bga of s.bgAsteroids) {
        ctx.globalAlpha = bga.alpha
        ctx.fillStyle = '#a1a1aa'
        ctx.fillRect(Math.round(bga.x), Math.round(bga.y), bga.size * 2, bga.size)
        ctx.fillRect(Math.round(bga.x + 1), Math.round(bga.y - 1), bga.size, bga.size + 2)
        if (bga.cluster) {
          ctx.fillStyle = '#71717a'
          ctx.fillRect(Math.round(bga.x + 7), Math.round(bga.y + 4), 2, 2)
          ctx.fillRect(Math.round(bga.x - 5), Math.round(bga.y + 5), 2, 1)
        }
      }
      ctx.globalAlpha = 1

      for (const sat of s.bgSatellites) {
        const bx = Math.round(sat.x)
        const by = Math.round(sat.y + Math.sin(sat.phase) * 4)
        ctx.globalAlpha = sat.alpha
        ctx.fillStyle = '#a1a1aa'
        ctx.fillRect(bx - 4, by, 3, 2)
        ctx.fillRect(bx + 3, by, 3, 2)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(bx - 1, by - 1, 4, 4)
        if (Math.sin(now / 260 + sat.phase) > 0) {
          ctx.fillStyle = s.accent
          ctx.fillRect(bx, by - 3, 2, 2)
        }
      }
      ctx.globalAlpha = 1

      for (const bm of s.bgMeteors) {
        ctx.globalAlpha = 0.45
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(Math.round(bm.x), Math.round(bm.y), 2, 2)
        ctx.fillStyle = s.accent
        ctx.fillRect(Math.round(bm.x - Math.sign(bm.vx) * 4), Math.round(bm.y - 1), 3, 1)
        ctx.fillStyle = '#71717a'
        ctx.fillRect(Math.round(bm.x - Math.sign(bm.vx) * 8), Math.round(bm.y - 2), 3, 1)
      }
      ctx.globalAlpha = 1

      for (const st of s.shootingStars) {
        ctx.globalAlpha = Math.max(0, st.life / (st.maxLife || 1.15))
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(Math.round(st.x), Math.round(st.y), 3, 2)
        ctx.fillStyle = s.accent
        ctx.fillRect(Math.round(st.x - Math.sign(st.vx) * 5), Math.round(st.y - 1), 4, 1)
        ctx.fillStyle = '#a1a1aa'
        ctx.fillRect(Math.round(st.x - Math.sign(st.vx) * 10), Math.round(st.y - 2), 4, 1)
      }
      ctx.globalAlpha = 1

      for (const dust of s.bgDust) {
        ctx.globalAlpha = dust.alpha
        ctx.fillStyle = dust.accent ? s.accent : '#a1a1aa'
        ctx.fillRect(Math.round(dust.x), Math.round(dust.y), dust.size, dust.size)
      }
      ctx.globalAlpha = 1

      for (const sh of s.ambientShips) {
        drawPixelSprite(ctx, TINY_SHIP_SPRITE, sh.x, sh.y, Math.max(2, s.objPx - 1), s.accent)
      }

      // 3. Active Event Entities
      if (s.mode === 'danceParty' && s.eventData?.phase === 'dancing') {
        const beat = Math.floor(now / 220) % 3
        ctx.globalAlpha = 0.22
        ctx.fillStyle = beat === 0 ? s.accent : '#ffffff'
        ctx.fillRect(Math.round(s.x - 10), Math.round(s.y + alienH + 4), alienW + 20, 2)
        ctx.fillStyle = beat === 1 ? s.accent : '#ffffff'
        ctx.fillRect(Math.round(s.x + alienW / 2 - 2), 6, 4, 4)
        ctx.globalAlpha = 1
      }

      if (s.mode === 'blackHole' && s.eventData) {
        const bh = s.eventData
        const r = Math.round(bh.radius)
        if (r > 0) {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(Math.round(bh.x - r - 2), Math.round(bh.y - 2), 2, 4)
          ctx.fillRect(Math.round(bh.x + r), Math.round(bh.y - 2), 2, 4)
          ctx.fillStyle = s.accent
          ctx.fillRect(Math.round(bh.x - 2), Math.round(bh.y - r - 2), 4, 2)
          ctx.fillRect(Math.round(bh.x - 2), Math.round(bh.y + r), 4, 2)
          ctx.fillStyle = '#000000'
          ctx.fillRect(Math.round(bh.x - r), Math.round(bh.y - r), r * 2, r * 2)
        }
      }

      if (s.mode === 'spaceTreasure' && s.eventData) {
        const tr = s.eventData
        drawPixelSprite(
          ctx,
          tr.opened ? CHEST_OPEN_SPRITE : CHEST_CLOSED_SPRITE,
          tr.x,
          tr.y,
          s.objPx,
          s.accent
        )
        if (tr.opened && tr.reward === 'coffee') {
          drawPixelSprite(ctx, COFFEE_SPRITE, tr.x + 2, tr.y - 16, Math.max(2, s.objPx - 1), s.accent)
        } else if (tr.opened && tr.reward === 'gold') {
          ctx.fillStyle = s.accent
          ctx.fillRect(Math.round(tr.x + 6), Math.round(tr.y - 6), 3, 3)
          ctx.fillRect(Math.round(tr.x + 12), Math.round(tr.y - 8), 3, 3)
        }
      }

      if (s.mode === 'robot' && s.eventData) {
        drawPixelSprite(ctx, ROBOT_SPRITE, s.eventData.x, s.eventData.y, s.objPx, s.accent)
      }

      if (s.mode === 'spaceDelivery' && s.eventData) {
        const dl = s.eventData
        drawPixelSprite(ctx, DELIVERY_SHIP_SPRITE, dl.shipX, dl.shipY, s.objPx, s.accent)
        if (dl.phase === 'falling' || dl.phase === 'walk') {
          drawPixelSprite(ctx, PACKAGE_SPRITE, dl.pkgX, dl.pkgY, s.objPx, s.accent)
        } else if (dl.phase === 'coffee') {
          drawPixelSprite(ctx, COFFEE_SPRITE, dl.pkgX, dl.pkgY - 4, s.objPx, s.accent)
        }
      }

      if (s.mode === 'alienClone' && s.eventData) {
        const cl = s.eventData
        const cloneFrame = CLONE_SPRITES[s.stepFrame] || CLONE_SPRITES[0]
        drawPixelSprite(ctx, cloneFrame, cl.x, cl.y + s.jumpY * 0.7, Math.max(2, s.px - 1), s.accent)
      }

      if (s.mode === 'spaceTraffic' && s.eventData) {
        for (const sh of s.eventData.ships) {
          drawPixelSprite(ctx, TINY_SHIP_SPRITE, sh.x, sh.y, s.objPx, s.accent)
        }
      }

      if (s.mode === 'invisibleVisitor' && s.eventData) {
        const iv = s.eventData
        if (Math.sin(now * 0.015) > 0) {
          ctx.globalAlpha = 0.75
          ctx.fillStyle = s.accent
          ctx.font = 'bold 10px "JetBrains Mono", monospace'
          ctx.fillText('?', Math.round(iv.x), Math.round(iv.y - 6))
          ctx.globalAlpha = 1
        }
      }

      if (s.mode === 'spaceFishing' && s.eventData) {
        const fs = s.eventData
        const handX = Math.round(fs.dir > 0 ? s.x + alienW - 2 : s.x + 2)
        const handY = Math.round(s.y + alienH * 0.45 + s.jumpY)
        const tipX = handX + fs.dir * 16
        const tipY = handY - 8
        const bobX = tipX + fs.dir * 6
        const bobY = Math.min(s.h - 10, handY + 18 + (fs.phase === 'nibble' ? Math.sin(now * 0.03) * 3 : Math.sin(now * 0.005) * 1.5))

        ctx.fillStyle = '#ffffff'
        ctx.fillRect(Math.min(handX, tipX), tipY, Math.abs(tipX - handX), 1)
        ctx.fillStyle = '#a1a1aa'
        ctx.fillRect(bobX, tipY, 1, Math.max(4, Math.round(bobY - tipY)))

        if (fs.phase === 'caught') {
          drawPixelSprite(
            ctx,
            fs.catchKind === 'fish' ? SPACE_FISH_SPRITE : SPACE_BOOT_SPRITE,
            bobX - 6,
            Math.max(handY - 4, bobY - 12),
            Math.max(2, s.objPx - 1),
            s.accent
          )
        } else {
          ctx.fillStyle = s.accent
          ctx.fillRect(bobX - 1, Math.round(bobY), 3, 3)
        }
      }

      if (s.mode === 'sleepwalking' && s.eventData) {
        drawPixelSprite(ctx, ASTEROID_SPRITE, s.eventData.astX, s.eventData.astY, s.objPx, s.accent)
      }

      if (s.mode === 'meteorSurf' && s.eventData) {
        const ms = s.eventData
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(Math.round(ms.x), Math.round(ms.y), 14, 5)
        ctx.fillStyle = s.accent
        ctx.fillRect(Math.round(ms.x + 2), Math.round(ms.y + 1), 10, 3)
        ctx.fillRect(Math.round(ms.x - Math.sign(ms.vx) * 8), Math.round(ms.y + 1), 6, 2)
      }

      if (s.mode === 'emergencyAlarm' && s.eventData && s.eventData.phase === 'panic') {
        const pulseAlpha = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(now * 0.009))
        ctx.globalAlpha = pulseAlpha
        drawPixelSprite(ctx, WARNING_ICON_SPRITE, s.eventData.beaconX, s.eventData.beaconY, Math.max(2, s.objPx), s.accent)
        ctx.globalAlpha = 1
      }

      if (s.mode === 'asteroid' && s.eventData) {
        for (const ast of s.eventData.asteroids) {
          if (!ast.destroyed) {
            drawPixelSprite(ctx, ASTEROID_SPRITE, ast.x, ast.y, s.objPx, s.accent)
            if (ast.cracked) {
              ctx.fillStyle = '#000000'
              ctx.fillRect(Math.round(ast.x + 6), Math.round(ast.y + 6), 3, 2)
            }
          }
        }
        for (const fr of s.eventData.fragments) {
          ctx.globalAlpha = Math.max(0, fr.life / 0.75)
          ctx.fillStyle = fr.size > 3 ? '#ffffff' : s.accent
          ctx.fillRect(Math.round(fr.x), Math.round(fr.y), fr.size, fr.size)
        }
        ctx.globalAlpha = 1
      }

      if (s.mode === 'satellite' && s.eventData) {
        drawPixelSprite(ctx, SATELLITE_SPRITE, s.eventData.x, s.eventData.y, s.objPx, s.accent)
      }

      if (s.mode === 'ufo' && s.eventData) {
        const ufo = s.eventData
        if (ufo.scanActive) {
          const bx = Math.round(ufo.x + 4 * s.objPx)
          const by = Math.round(ufo.y + 6 * s.objPx)
          ctx.globalAlpha = 0.4
          ctx.fillStyle = s.accent
          ctx.fillRect(bx, by, 2, Math.max(10, Math.round(s.y - by)))
          ctx.globalAlpha = 1
        }
        for (const b of ufo.bolts) {
          ctx.fillStyle = '#ef4444'
          ctx.fillRect(Math.round(b.x), Math.round(b.y), 3, 6)
        }
        drawPixelSprite(ctx, UFO_SPRITE, ufo.x, ufo.y, s.objPx, s.accent)
      }

      // 4. Pixel Lasers & Sleep Zs
      ctx.fillStyle = s.accent
      for (const l of s.lasers) {
        ctx.fillRect(Math.round(l.x), Math.round(l.y), 6, 3)
      }

      ctx.fillStyle = s.accent
      ctx.font = 'bold 9px "JetBrains Mono", monospace'
      for (const z of s.floatZs) {
        ctx.globalAlpha = Math.max(0, z.life)
        ctx.fillText('z', Math.round(z.x), Math.round(z.y))
      }
      ctx.globalAlpha = 1

      // 4b. Random Oneko NPC Cat
      if (s.cat && !s.reducedMotion && nekoImg.complete && nekoImg.naturalWidth > 0) {
        const set = ONEKO_SPRITE_SETS[s.cat.spriteSet] || ONEKO_SPRITE_SETS.idle
        const [col, row] = set[s.cat.animFrame % set.length]
        const sx = Math.abs(col) * 32
        const sy = Math.abs(row) * 32
        ctx.drawImage(
          nekoImg,
          sx,
          sy,
          32,
          32,
          Math.round(s.cat.x),
          Math.round(s.cat.y + s.cat.jumpY),
          32,
          32
        )
      }

      // 5. Active Alien Sprite (enforcing strict container bounds across all moves, floats & jumps)
      const { minX: boundMinX, maxX: boundMaxX, minY: boundMinY, maxY: boundMaxY } = getAlienBounds()
      if (!(s.mode === 'ufo' && s.eventData?.beamActive)) {
        s.x = Math.max(boundMinX, Math.min(boundMaxX, s.x))
        s.y = Math.max(boundMinY, Math.min(boundMaxY, s.y))
      }
      const idleFloat =
        s.reducedMotion || (s.mode === 'ufo' && s.eventData?.beamActive)
          ? 0
          : Math.sin(now / 620) * 2.5
      const drawX = Math.max(4, Math.min(Math.max(4, s.w - alienW - 4), s.x))
      const drawY = Math.max(4, Math.min(Math.max(4, s.h - alienH - 4), s.y + s.jumpY + idleFloat))

      let spriteName = s.stepFrame === 0 ? 'idle0' : 'idle1'
      if (isPokedRef.current) {
        spriteName = 'angry'
      } else if (s.mode === 'cat' && s.eventData) {
        if (s.eventData.phase === 'notice') spriteName = 'surprised'
        else if (s.eventData.phase === 'celebrate') spriteName = 'excited'
        else spriteName = 'angry'
      } else if (s.mode === 'asteroid') {
        spriteName =
          s.eventData?.phase === 'celebrate'
            ? 'excited'
            : s.eventData?.phase === 'detect'
              ? 'surprised'
              : 'angry'
      } else if (s.mode === 'ufo') {
        spriteName =
          s.eventData?.phase === 'celebrate'
            ? 'excited'
            : s.eventData?.phase === 'notice' || s.eventData?.phase === 'enter'
              ? 'surprised'
              : 'angry'
      } else if (s.mode === 'robot') {
        spriteName = s.eventData?.phase === 'chase' ? 'surprised' : 'angry'
      } else if (s.mode === 'sleepyAlien') {
        spriteName = s.eventData?.phase === 'sleeping' ? 'sleepy' : 'surprised'
      } else if (s.mode === 'danceParty') {
        spriteName = s.eventData?.phase === 'dancing' ? (s.stepFrame === 0 ? 'excited' : 'idle1') : 'idle0'
      } else if (s.mode === 'shootingStarEvent') {
        spriteName = s.eventData?.celebrated ? 'excited' : 'surprised'
      } else if (s.mode === 'blackHole') {
        spriteName = s.eventData?.phase === 'escape' ? 'excited' : 'surprised'
      } else if (s.mode === 'spaceTreasure') {
        spriteName = s.eventData?.opened
          ? s.eventData.reward === 'nothing'
            ? 'angry'
            : 'excited'
          : s.stepFrame === 0
            ? 'idle0'
            : 'idle1'
      } else if (s.mode === 'spaceDelivery') {
        spriteName = s.eventData?.phase === 'coffee' ? 'excited' : 'idle0'
      } else if (s.mode === 'alienClone') {
        spriteName = s.eventData?.saidOriginal ? 'angry' : 'surprised'
      } else if (s.mode === 'satellite') {
        spriteName = s.eventData?.willCrash
          ? s.eventData.crashPhase === 'inspected'
            ? 'suspicious'
            : 'surprised'
          : s.eventData?.caught
            ? 'excited'
            : s.stepFrame === 0
              ? 'idle1'
              : 'idle0'
      } else if (s.mode === 'spaceTraffic') {
        spriteName = 'angry'
      } else if (s.mode === 'invisibleVisitor') {
        spriteName = 'suspicious'
      } else if (s.mode === 'spaceFishing') {
        spriteName =
          s.eventData?.phase === 'caught'
            ? s.eventData.catchKind === 'fish'
              ? 'excited'
              : 'surprised'
            : 'idle0'
      } else if (s.mode === 'sleepwalking') {
        spriteName = s.eventData?.phase === 'walking' ? 'sleepy' : 'surprised'
      } else if (s.mode === 'meteorSurf') {
        spriteName = s.eventData?.phase === 'surf' ? 'excited' : 'surprised'
      } else if (s.mode === 'emergencyAlarm') {
        spriteName = s.eventData?.phase === 'panic' ? 'surprised' : 'blink'
      } else if (s.mode === 'paletteReact' && s.eventData) {
        const pr = s.eventData
        if (pr.phase === 'approach') {
          spriteName = s.stepFrame === 0 ? 'excited' : 'idle1'
        } else if (pr.reaction === 'excited' || pr.reaction === 'proud') {
          spriteName = 'excited'
        } else if (pr.reaction === 'inspect') {
          spriteName = Math.floor((now - pr.arrivedAt) / 450) % 2 === 0 ? 'suspicious' : 'blink'
        } else if (pr.reaction === 'confused') {
          spriteName = 'surprised'
        } else if (pr.reaction === 'headShake') {
          spriteName = 'angry'
        } else {
          spriteName = 'excited'
        }
      } else if (s.quirk) {
        if (s.quirk.type === 'blink') spriteName = 'blink'
        else if (s.quirk.type === 'sleep') spriteName = 'sleepy'
        else if (s.quirk.type === 'surprised') spriteName = 'surprised'
        else if (s.quirk.type === 'celebrate') spriteName = 'excited'
        else if (s.quirk.type === 'angry') spriteName = 'angry'
      }

      const alienAccent = s.mode === 'paletteReact' && s.eventData?.accentColor ? s.eventData.accentColor : s.accent
      const spriteMatrix = ALIEN_SPRITES[spriteName] || ALIEN_SPRITES.idle0
      if (s.tilt !== 0) {
        const cx = Math.round(drawX + alienW / 2)
        const cy = Math.round(drawY + alienH / 2)
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(s.tilt)
        drawPixelSprite(ctx, spriteMatrix, -alienW / 2, -alienH / 2, s.px, alienAccent)
        ctx.restore()
      } else {
        drawPixelSprite(ctx, spriteMatrix, drawX, drawY, s.px, alienAccent)
      }

      if (s.mode === 'paletteReact' && s.eventData?.phase === 'pose' && Math.sin(now * 0.014) > 0) {
        ctx.fillStyle = alienAccent
        const spLeftX = Math.max(2, Math.round(drawX - 4))
        const spRightX = Math.min(s.w - 4, Math.round(drawX + alienW + 2))
        const spY = Math.max(2, Math.min(s.h - 4, Math.round(drawY + 2)))
        ctx.fillRect(spLeftX, spY, 2, 2)
        ctx.fillRect(spRightX, spY, 2, 2)
      }

      // 6. Burst Particles
      for (const p of s.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
        ctx.fillStyle = p.color
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
      }
      ctx.globalAlpha = 1

      updateDomOverlays(drawX, drawY)
      if (isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(frame)
      } else {
        rafId = 0
      }
    }

    const pauseLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
        pausedAt = performance.now()
      }
    }

    const startLoop = () => {
      if (rafId === 0 && isInView && !document.hidden) {
        const now = performance.now()
        if (pausedAt > 0) {
          const delta = now - pausedAt
          if (s.modeUntil) s.modeUntil += delta
          if (s.nextEventAt) s.nextEventAt += delta
          if (s.nextShootingStarAt) s.nextShootingStarAt += delta
          if (s.nextBgMeteorAt) s.nextBgMeteorAt += delta
          if (s.nextCatSpawnAt) s.nextCatSpawnAt += delta
          if (s.nextQuirkAt) s.nextQuirkAt += delta
          if (s.nextPromoAt) s.nextPromoAt += delta
          pausedAt = 0
        }
        lastTime = now
        rafId = window.requestAnimationFrame(frame)
      }
    }

    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry) return
          isInView = entry.isIntersecting
          if (isInView) {
            startLoop()
          } else {
            pauseLoop()
          }
        },
        { rootMargin: '120px 0px', threshold: 0 }
      )
      io.observe(container)
    }

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        startLoop()
      } else {
        pauseLoop()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    rafId = window.requestAnimationFrame(frame)

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.clearTimeout(initTimer)
      io?.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      ro?.disconnect()
      attrObserver.disconnect()
      mediaQuery.removeEventListener?.('change', handleMotionPref)
      window.removeEventListener('portfolio:palette-selected', handlePaletteSelected)
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    }
  }, [showBubble, spawnBurst])

  const handleAlienPoke = () => {
    const s = simRef.current
    const count = pokeCountRef.current
    pokeCountRef.current = count + 1

    let reactionIdx = 0
    if (count > 0) {
      reactionIdx = Math.floor(Math.random() * POKE_REACTIONS.length)
      if (reactionIdx === lastPokeIdxRef.current) {
        reactionIdx = (reactionIdx + 1) % POKE_REACTIONS.length
      }
    }
    lastPokeIdxRef.current = reactionIdx

    isPokedRef.current = true
    s.mode = 'poked'
    s.modeUntil = performance.now() + 2000
    s.eventData = null
    s.lasers = []
    s.quirk = null

    if (!s.reducedMotion) {
      const headroom = Math.max(0, s.y - 10)
      const maxSafeVy = Math.sqrt(2 * 620 * headroom)
      s.jumpVy = -Math.min(165, maxSafeVy)
      s.jumpsQueued = count > 0 && Math.random() < 0.35 ? 1 : 0
      s.wiggleLeft = 0.42
      spawnBurst(s.x + (11 * s.px) / 2, s.y + (8 * s.px) / 2, 12, 85)
    }

    showBubble(
      {
        id: `poke-${count}`,
        text: POKE_REACTIONS[reactionIdx],
        variant: 'angry',
      },
      2100,
      true
    )
  }

  const handleBubbleAction = (action) => {
    resetPromoTimer()
    if (action.actionType === 'scroll') {
      const el = document.querySelector(action.href)
      if (!el) return
      if (window.__lenis) {
        window.__lenis.scrollTo(el, { offset: -76 })
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY - 76
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[120px] sm:h-[144px] lg:h-[168px] overflow-visible select-none pointer-events-none"
    >
      {/* Crisp 8-bit Canvas Arcade Universe */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full pointer-events-none"
      />

      {/* Tight clickable hitbox tracking the alien's live position */}
      <button
        ref={hitboxRef}
        type="button"
        onClick={handleAlienPoke}
        aria-label="Interact with the pixel alien"
        className="pointer-events-auto absolute top-0 left-0 cursor-pointer bg-transparent border-0 outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
      />

      {/* Retro 8-bit Pixel Speech Bubble (always dynamically attached to alien coordinates) */}
      <div
        ref={bubbleAnchorRef}
        className={`absolute top-0 left-0 pointer-events-none ${bubble?.actionLabel ? 'z-40' : 'z-30'}`}
      >
        {bubble && (
          <div
            key={bubble.id}
            role="status"
            aria-live="polite"
            onMouseEnter={handleBubbleMouseEnter}
            onMouseLeave={handleBubbleMouseLeave}
            className={`pointer-events-auto relative -translate-x-1/2 ${
              bubble.actionLabel ? 'p-3 -m-3' : ''
            } ${bubbleFlipBelow ? 'translate-y-0' : '-translate-y-full'}`}
          >
            <div
              className={`pixel-bubble-enter relative w-max max-w-[235px] sm:max-w-[275px] px-2.5 py-2 bg-[#070709] border-2 font-mono text-[10.5px] sm:text-[11px] leading-snug text-zinc-100 ${
                bubble.variant === 'angry'
                  ? 'border-[var(--accent)] shadow-[3px_3px_0_0_rgba(var(--accent-rgb),0.45)]'
                  : 'border-zinc-300/90 shadow-[3px_3px_0_0_var(--accent)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className={bubble.variant === 'angry' ? 'text-[var(--accent)] font-bold' : 'text-zinc-100'}>
                  {bubble.text}
                </p>
                <button
                  type="button"
                  onClick={dismissBubble}
                  aria-label="Dismiss message"
                  className="text-zinc-500 hover:text-zinc-200 leading-none text-[12px] px-1 py-0.5 -mr-1 -mt-0.5 cursor-pointer shrink-0"
                >
                  ×
                </button>
              </div>

              {bubble.actionLabel && (
                <div className="mt-2 pt-1.5 border-t border-zinc-800/90">
                  {bubble.actionType === 'scroll' ? (
                    <button
                      type="button"
                      onClick={() => handleBubbleAction(bubble)}
                      onFocus={resetPromoTimer}
                      className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-zinc-900/85 border border-white/10 text-[10.5px] sm:text-[11px] font-semibold text-[var(--accent)] hover:border-[rgba(var(--accent-rgb),0.55)] hover:brightness-110 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 cursor-pointer text-left"
                    >
                      <ArrowDown size={13} />
                      <span>{bubble.actionLabel}</span>
                    </button>
                  ) : (
                    <a
                      href={bubble.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={resetPromoTimer}
                      onFocus={resetPromoTimer}
                      className="group inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-zinc-900/85 border border-white/10 text-[10.5px] sm:text-[11px] font-semibold text-[var(--accent)] hover:border-[rgba(var(--accent-rgb),0.55)] hover:brightness-110 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                      style={{ textDecoration: 'none' }}
                    >
                      {bubble.kind === 'github' && <GithubIcon size={14} />}
                      {bubble.kind === 'linkedin' && <LinkedinIcon size={14} />}
                      {bubble.kind === 'sponsor' && (
                        <Heart size={14} className="fill-none group-hover:fill-[var(--accent)] transition-all duration-200" />
                      )}
                      <span>{bubble.actionLabel}</span>
                    </a>
                  )}
                </div>
              )}

              {bubbleFlipBelow ? (
                <>
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -top-[6px] block w-[6px] h-[4px] bg-[#070709] border-l-2 border-r-2 ${
                      bubble.variant === 'angry' ? 'border-[var(--accent)]' : 'border-zinc-300/90'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -top-[8px] block w-[2px] h-[2px] ${
                      bubble.variant === 'angry' ? 'bg-[var(--accent)]' : 'bg-zinc-300/90'
                    }`}
                  />
                </>
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -bottom-[6px] block w-[6px] h-[4px] bg-[#070709] border-l-2 border-r-2 ${
                      bubble.variant === 'angry' ? 'border-[var(--accent)]' : 'border-zinc-300/90'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -bottom-[8px] block w-[2px] h-[2px] ${
                      bubble.variant === 'angry' ? 'bg-[var(--accent)]' : 'bg-zinc-300/90'
                    }`}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
