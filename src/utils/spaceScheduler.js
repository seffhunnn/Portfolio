import { personal } from '../data.js'

export const SPONSOR_URL = 'https://github.com/sponsors/seffhunnn'

export const MINOR_EVENTS = [
  'sleepyAlien',
  'danceParty',
  'shootingStarEvent',
  'spaceTreasure',
  'spaceDelivery',
  'spaceTraffic',
  'invisibleVisitor',
  'spaceFishing',
  'sleepwalking',
]

export const MAJOR_EVENTS = [
  'ufo',
  'asteroid',
  'robot',
  'blackHole',
  'satellite',
  'alienClone',
  'meteorSurf',
  'emergencyAlarm',
]

export const PROMO_KINDS = ['projects', 'github', 'linkedin', 'sponsor']

export const TARGET_CATEGORY_WEIGHTS = {
  arcade: 0.35,
  dialogue: 0.2,
  promo: 0.2,
  character: 0.15,
  idle: 0.1,
}

export const CHARACTER_EVENTS = new Set(['robot', 'alienClone', 'invisibleVisitor'])

export const SCHEDULER_STATES = {
  IDLE: 'IDLE',
  SELECTING: 'SELECTING',
  RUNNING: 'RUNNING',
  COMPLETING: 'COMPLETING',
}

export const INTERVALS = {
  idle: [5000, 10000],
  dialogue: [10000, 16000],
  minor: [18000, 28000],
  major: [25000, 40000],
  promo: [25000, 35000],
  cat: [35000, 60000],
}

export function randRange(min, max) {
  return min + Math.random() * (max - min)
}

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning, human! ☀️'
  if (hour >= 12 && hour < 17) return 'Good afternoon!'
  if (hour >= 17 && hour < 21) return 'Good evening!'
  return 'Still coding? Respect. 🌙'
}

export function buildGeneralDialoguePool() {
  return [
    { text: getTimeGreeting(), group: 'greeting' },
    { text: 'WHAT A BEAUTIFUL DAY IN SPACE.', group: 'space' },
    { text: "I THINK I'M GETTING FAMOUS.", group: 'ego' },
    { text: 'IS ANYONE WATCHING ME?', group: 'fourthWall' },
    { text: 'I NEED A NEW SPACE SUIT.', group: 'gear' },
    { text: 'THIS PLANET IS GETTING BORING.', group: 'planet' },
    { text: "I'M JUST HERE DOING MY THING.", group: 'chill' },
    { text: 'WHY IS EVERYTHING SO EXPENSIVE?', group: 'money' },
    { text: 'Another peaceful day in space.', group: 'peace' },
    { text: 'I think I need a vacation.', group: 'vacation' },
    { text: 'My human is still coding...', group: 'coding' },
    { text: 'Is it lunch time yet?', group: 'food' },
    { text: 'Nothing suspicious happening here.', group: 'stealth' },
    { text: "I'm definitely not bored.", group: 'bored' },
    { text: 'Space is getting crowded.', group: 'traffic' },
    { text: 'Someone bring me coffee.', group: 'coffee' },
    { text: 'Just doing important alien things.', group: 'work' },
    { text: 'I should probably update my resume.', group: 'career' },
    { text: 'Just protecting this portfolio.', group: 'patrol' },
    { text: 'ANOTHER DAY, ANOTHER PROBLEM.', group: 'drama' },
    { text: "I'M TOO CUTE FOR THIS.", group: 'ego' },
    { text: 'I SHOULD HAVE STAYED IN BED.', group: 'sleep' },
    { text: 'SPACE IS NOT SAFE ANYMORE.', group: 'danger' },
    { text: 'BACK TO IMPORTANT ALIEN BUSINESS.', group: 'work' },
  ]
}

export function buildPromoDialoguePool() {
  return [
    // Projects
    {
      kind: 'projects',
      text: "Have you checked out my human's projects?",
      actionLabel: 'Explore Projects',
      actionType: 'scroll',
      href: '#projects',
      group: 'proj_ask',
    },
    {
      kind: 'projects',
      text: 'Go explore the projects section!',
      actionLabel: 'Explore Projects',
      actionType: 'scroll',
      href: '#projects',
      group: 'proj_go',
    },
    {
      kind: 'projects',
      text: "THERE'S SOME COOL STUFF DOWN THERE!",
      actionLabel: 'Explore Projects',
      actionType: 'scroll',
      href: '#projects',
      group: 'proj_cool',
    },
    {
      kind: 'projects',
      text: 'MY HUMAN HAS BEEN BUSY CODING!',
      actionLabel: 'Explore Projects',
      actionType: 'scroll',
      href: '#projects',
      group: 'proj_busy',
    },
    {
      kind: 'projects',
      text: 'GO EXPLORE BEFORE I CHANGE MY MIND!',
      actionLabel: 'Explore Projects',
      actionType: 'scroll',
      href: '#projects',
      group: 'proj_hurry',
    },
    // GitHub
    {
      kind: 'github',
      text: 'Curious about the code?',
      actionLabel: 'GitHub',
      actionType: 'external',
      href: personal.github,
      group: 'gh_curious',
    },
    {
      kind: 'github',
      text: 'My human has some interesting repositories!',
      actionLabel: 'GitHub',
      actionType: 'external',
      href: personal.github,
      group: 'gh_repos',
    },
    {
      kind: 'github',
      text: "DON'T FORGET TO CHECK THE REPOSITORIES!",
      actionLabel: 'GitHub',
      actionType: 'external',
      href: personal.github,
      group: 'gh_forget',
    },
    {
      kind: 'github',
      text: "My human's GitHub is worth exploring!",
      actionLabel: 'GitHub',
      actionType: 'external',
      href: personal.github,
      group: 'gh_worth',
    },
    // LinkedIn
    {
      kind: 'linkedin',
      text: 'Want to connect with my human?',
      actionLabel: 'LinkedIn',
      actionType: 'external',
      href: personal.linkedin,
      group: 'li_connect',
    },
    {
      kind: 'linkedin',
      text: "Let's make a professional connection!",
      actionLabel: 'LinkedIn',
      actionType: 'external',
      href: personal.linkedin,
      group: 'li_pro',
    },
    {
      kind: 'linkedin',
      text: 'My human is on LinkedIn!',
      actionLabel: 'LinkedIn',
      actionType: 'external',
      href: personal.linkedin,
      group: 'li_here',
    },
    {
      kind: 'linkedin',
      text: 'Network with my human on LinkedIn!',
      actionLabel: 'LinkedIn',
      actionType: 'external',
      href: personal.linkedin,
      group: 'li_net',
    },
    // Sponsor
    {
      kind: 'sponsor',
      text: 'My human runs on coffee!',
      actionLabel: 'Sponsor',
      actionType: 'external',
      href: SPONSOR_URL,
      group: 'sp_coffee',
    },
    {
      kind: 'sponsor',
      text: 'I deserve a bonus for all this work!',
      actionLabel: 'Sponsor',
      actionType: 'external',
      href: SPONSOR_URL,
      group: 'sp_bonus',
    },
    {
      kind: 'sponsor',
      text: 'A little support would make our day!',
      actionLabel: 'Sponsor',
      actionType: 'external',
      href: SPONSOR_URL,
      group: 'sp_support',
    },
    {
      kind: 'sponsor',
      text: "I'm working overtime. Where's my coffee?",
      actionLabel: 'Sponsor',
      actionType: 'external',
      href: SPONSOR_URL,
      group: 'sp_overtime',
    },
  ]
}

export const EVENT_DIALOGUES = {
  asteroidDetect: [
    { text: 'INCOMING! INCOMING!', group: 'ast_in' },
    { text: 'ASTEROID ALERT!', group: 'ast_alert' },
    { text: 'WHO LEFT ROCKS IN MY ORBIT?!', group: 'ast_rocks' },
  ],
  asteroidShoot: [
    { text: 'TARGET LOCKED!', group: 'ast_lock' },
    { text: 'THAT WAS NOT PART OF THE PLAN!', group: 'ast_plan' },
    { text: 'I ALMOST LOST MY ANTENNA!', group: 'ast_antenna' },
  ],
  asteroidWin: [
    { text: 'MISSION SUCCESSFUL!', group: 'ast_win' },
    { text: 'THREAT ELIMINATED!', group: 'ast_clear' },
    { text: 'SOMEONE CALL SPACE SUPPORT!', group: 'ast_support' },
  ],
  ufoNotice: [
    { text: 'IS THAT ANOTHER UFO?!', group: 'ufo_who' },
    { text: 'HEY! THIS IS MY SECTOR!', group: 'ufo_sector' },
    { text: 'WHAT WAS THAT?!', group: 'ufo_what' },
  ],
  ufoAttack: [
    { text: 'INCOMING! INCOMING!', group: 'ufo_in' },
    { text: 'STOP SCANNING ME!', group: 'ufo_scan' },
    { text: 'THAT WAS NOT PART OF THE PLAN!', group: 'ufo_plan' },
    { text: 'I ALMOST LOST MY ANTENNA!', group: 'ufo_antenna' },
  ],
  ufoCounter: [
    { text: 'TARGET LOCKED!', group: 'ufo_lock' },
    { text: 'SOMEONE CALL SPACE SUPPORT!', group: 'ufo_support' },
    { text: 'EAT PIXEL LASERS!', group: 'ufo_fire' },
  ],
  ufoWin: [
    { text: 'MISSION SUCCESSFUL!', group: 'ufo_win' },
    { text: 'AND STAY OUT OF MY SPACE!', group: 'ufo_gone' },
    { text: 'NOT TODAY, MOTHERSHIP!', group: 'ufo_not' },
  ],
  catAppear: [
    { text: 'WHY ARE YOU BACK?', group: 'cat_back' },
    { text: 'OH NO, NOT THIS GUY AGAIN!', group: 'cat_again' },
    { text: 'WHO LET YOU IN?', group: 'cat_in' },
    { text: 'MY PERSONAL SPACE!', group: 'cat_space' },
  ],
  catAngry: [
    { text: 'THIS IS MY TERRITORY!', group: 'cat_terr' },
    { text: "YOU'RE IMPOSSIBLE!", group: 'cat_imp' },
    { text: 'GET OUT OF MY SPACE!', group: 'cat_out' },
    { text: 'STOP ANNOYING ME!', group: 'cat_stop' },
  ],
  catChase: [
    { text: 'COME BACK HERE!', group: 'cat_come' },
    { text: "YOU CAN'T ESCAPE!", group: 'cat_esc' },
    { text: 'WHY AM I CHASING A CAT?', group: 'cat_why' },
  ],
  catPeace: [
    { text: 'I JUST WANT FIVE MINUTES OF PEACE!', group: 'cat_5min' },
    { text: 'FINALLY! PEACE.', group: 'cat_peace' },
    { text: 'I WON THIS TIME!', group: 'cat_won' },
    { text: 'THAT WAS EXHAUSTING.', group: 'cat_tired' },
  ],
  arcadeFallback: [
    { text: 'THAT WAS NOT PART OF THE PLAN!', group: 'arc_plan' },
    { text: 'SOMEONE CALL SPACE SUPPORT!', group: 'arc_support' },
    { text: 'I ALMOST LOST MY ANTENNA!', group: 'arc_antenna' },
    { text: 'MISSION SUCCESSFUL!', group: 'arc_win' },
  ],
}

/**
 * Pick a contextual dialogue while avoiding duplicates in the last 15 messages
 * and avoiding back-to-back repeats from the same semantic group.
 */
export function pickSmartDialogue(pool, recentDialogues, lastGroup = '', windowSize = 15) {
  if (!pool || pool.length === 0) return { item: { text: '...', group: 'none' }, lastGroup }

  const normalizedPool = pool.map((entry) =>
    typeof entry === 'string' ? { text: entry, group: entry } : entry
  )
  const historySlice = recentDialogues.slice(0, windowSize)

  let eligible = normalizedPool.filter(
    (entry) => !historySlice.includes(entry.text) && entry.group !== lastGroup
  )
  if (eligible.length === 0) {
    eligible = normalizedPool.filter((entry) => !historySlice.includes(entry.text))
  }
  if (eligible.length === 0) {
    const nonImmediate = normalizedPool.filter((entry) => entry.text !== historySlice[0])
    eligible = nonImmediate.length > 0 ? nonImmediate : normalizedPool
  }

  // Prefer entries unseen longest in history when falling back within small pools
  let candidates = eligible
  if (historySlice.length > 0 && eligible.length > 1) {
    const unseen = eligible.filter((e) => !historySlice.includes(e.text))
    if (unseen.length > 0) candidates = unseen
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)]
  recentDialogues.unshift(chosen.text)
  if (recentDialogues.length > windowSize) recentDialogues.length = windowSize

  return { item: chosen, lastGroup: chosen.group || chosen.text }
}

/**
 * Select the least-played off-cooldown event while forbidding immediate repeats.
 */
export function selectFairEvent(pool, countsMap, recentArr, cooldownsMap, now, priorityList = []) {
  let eligible = pool.filter((id) => id !== recentArr[0] && (cooldownsMap[id] || 0) <= now)

  if (eligible.length === 0) {
    eligible = pool.filter((id) => (cooldownsMap[id] || 0) <= now)
  }
  if (eligible.length === 0) {
    eligible = pool.filter((id) => id !== recentArr[0])
  }
  if (eligible.length === 0) eligible = pool

  const unplayedRecentSafe = eligible.filter((id) => !recentArr.includes(id))
  const activePool = unplayedRecentSafe.length > 0 ? unseenOrFallback(unplayedRecentSafe, eligible) : eligible

  // On early rounds, prefer flagship priority events (e.g. 'ufo', 'asteroid') if still at min play count
  const minCount = Math.min(...activePool.map((id) => countsMap[id] || 0))
  const leastPlayed = activePool.filter((id) => (countsMap[id] || 0) === minCount)

  const prioritized = leastPlayed.filter((id) => priorityList.includes(id))
  const pickPool = prioritized.length > 0 && Math.random() < 0.72 ? prioritized : leastPlayed

  const chosen = pickPool[Math.floor(Math.random() * pickPool.length)]
  countsMap[chosen] = (countsMap[chosen] || 0) + 1
  recentArr.unshift(chosen)
  if (recentArr.length > 3) recentArr.length = 3
  return chosen
}

function unseenOrFallback(subset, fallback) {
  return subset.length > 0 ? subset : fallback
}

/**
 * Select next promotional category fairly across projects, github, linkedin, sponsor.
 */
export function selectFairPromo(promoKindCounts, lastPromoKind, recentDialogues, lastGroupRef) {
  const eligibleKinds = PROMO_KINDS.filter((kind) => kind !== lastPromoKind)
  const minCount = Math.min(...eligibleKinds.map((kind) => promoKindCounts[kind] || 0))
  const topKinds = eligibleKinds.filter((kind) => (promoKindCounts[kind] || 0) === minCount)
  const chosenKind = topKinds[Math.floor(Math.random() * topKinds.length)]

  promoKindCounts[chosenKind] = (promoKindCounts[chosenKind] || 0) + 1

  const kindPool = buildPromoDialoguePool().filter((d) => d.kind === chosenKind)
  const { item, lastGroup } = pickSmartDialogue(kindPool, recentDialogues, lastGroupRef.current, 15)
  lastGroupRef.current = lastGroup

  return { promoKind: chosenKind, promoItem: item }
}

/**
 * Compute deficit priority score toward target shares:
 * 35% arcade, 20% dialogue, 20% promo, 15% character, 10% idle.
 */
export function computeCategoryPriority(categoryCounts, lastCategory, cat, overdueMs) {
  const total = Math.max(
    1,
    categoryCounts.arcade +
      categoryCounts.dialogue +
      categoryCounts.promo +
      categoryCounts.character +
      categoryCounts.idle
  )
  const share = (categoryCounts[cat] || 0) / total
  const deficit = (TARGET_CATEGORY_WEIGHTS[cat] || 0.2) - share
  const overdueBoost = Math.min(1.6, Math.max(0, overdueMs) / 12000)
  const repeatPenalty = lastCategory === cat ? -0.35 : 0
  return deficit * 3.0 + overdueBoost + repeatPenalty
}

export function createInitialSchedulerFields(nowInit) {
  return {
    schedulerState: SCHEDULER_STATES.IDLE,
    runningCategory: '',
    runningEventId: '',
    eventStartedAt: 0,
    maxRunMs: 14000,
    queuedNext: null,
    mode: 'roam',
    modeUntil: 0,
    eventData: null,
    nextSmallActionAt: nowInit + randRange(...INTERVALS.idle),
    nextIdleQuirkAt: nowInit + randRange(...INTERVALS.idle),
    nextDialogueAt: nowInit + randRange(6500, 11000),
    nextPromoAt: nowInit + randRange(14000, 21000),
    nextMinorEventAt: nowInit + randRange(11000, 17000),
    nextMajorEventAt: nowInit + randRange(15000, 23000),
    promoGraceUntil: 0,
    categoryCounts: { arcade: 0, dialogue: 0, promo: 0, character: 0, idle: 0 },
    lastScheduledCat: '',
    promoKindCounts: { projects: 0, github: 0, linkedin: 0, sponsor: 0 },
    lastPromoKind: '',
    majorEventCounts: {},
    minorEventCounts: {},
    recentMajorEvents: [],
    recentMinorEvents: [],
    eventCooldowns: {},
    recentDialogues: [],
    lastDialogueGroup: '',
  }
}
