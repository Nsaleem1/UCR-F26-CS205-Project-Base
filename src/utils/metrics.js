// Shared helpers for goals, daily totals and correlation math

export function readGoal(key, fallback) {
  try {
    const g = Number(localStorage.getItem(key))
    return g > 0 ? g : fallback
  } catch {
    return fallback
  }
}

const pad = (n) => String(n).padStart(2, '0')

export function keyFromDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Local calendar day of an entry, from its timestamp (falls back to its date text)
export function dayKeyOf(entry) {
  const d = new Date(entry.timestamp ?? entry.date)
  return Number.isNaN(d.getTime()) ? null : keyFromDate(d)
}

export const todayKey = () => keyFromDate(new Date())

export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number)
  return keyFromDate(new Date(y, m - 1, d + n))
}

export function prettyKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString()
}

export const METRICS = [
  { id: 'mood', label: 'Mood', noun: 'mood', unit: '1–5', emoji: '🙂', source: 'moodEntries', agg: 'avg', field: 'mood' },
  { id: 'water', label: 'Water', noun: 'water intake', unit: 'oz', emoji: '💧', source: 'waterEntries', agg: 'sum', field: 'oz', goalKey: 'waterGoalOz', goalDefault: 64 },
  { id: 'sleep', label: 'Sleep', noun: 'sleep', unit: 'h', emoji: '😴', source: 'sleepEntries', agg: 'sum', field: 'hours', goalKey: 'sleepGoalHrs', goalDefault: 8 },
  { id: 'exercise', label: 'Exercise', noun: 'exercise time', unit: 'min', emoji: '🏃', source: 'exerciseEntries', agg: 'sum', field: 'minutes', goalKey: 'exerciseGoalMin', goalDefault: 30 },
  { id: 'food', label: 'Food', noun: 'number of meals', unit: 'meals', emoji: '🍽️', source: 'foodEntries', agg: 'count', goalKey: 'foodGoalMeals', goalDefault: 3 },
]

// Map of day key -> that day's value (average for mood, total for most, count for food).
// Days with no entries are left out.
export function dailySeries(metric, entries) {
  const buckets = new Map()
  entries.forEach((e) => {
    const k = dayKeyOf(e)
    if (!k) return
    const b = buckets.get(k) || { sum: 0, count: 0 }
    b.count += 1
    b.sum += metric.field ? Number(e[metric.field]) || 0 : 1
    buckets.set(k, b)
  })
  const out = new Map()
  buckets.forEach((b, k) => {
    out.set(k, metric.agg === 'avg' ? b.sum / b.count : metric.agg === 'count' ? b.count : b.sum)
  })
  return out
}

// Pairs up two daily series. With lag, B is taken from the day after A.
export function buildPoints(seriesA, seriesB, lag) {
  const points = []
  seriesA.forEach((x, key) => {
    const other = lag ? addDays(key, 1) : key
    if (seriesB.has(other)) points.push({ date: key, x, y: seriesB.get(other) })
  })
  return points.sort((p, q) => (p.date < q.date ? -1 : 1))
}

// Pearson correlation. Returns null if there is nothing to measure (too few points or no variation).
export function pearson(points) {
  const n = points.length
  if (n < 2) return null
  const mx = points.reduce((s, p) => s + p.x, 0) / n
  const my = points.reduce((s, p) => s + p.y, 0) / n
  let sxx = 0, syy = 0, sxy = 0
  points.forEach((p) => {
    sxx += (p.x - mx) ** 2
    syy += (p.y - my) ** 2
    sxy += (p.x - mx) * (p.y - my)
  })
  if (sxx === 0 || syy === 0) return null
  return sxy / Math.sqrt(sxx * syy)
}

export function regression(points) {
  const n = points.length
  const mx = points.reduce((s, p) => s + p.x, 0) / n
  const my = points.reduce((s, p) => s + p.y, 0) / n
  let sxx = 0, sxy = 0
  points.forEach((p) => {
    sxx += (p.x - mx) ** 2
    sxy += (p.x - mx) * (p.y - my)
  })
  const slope = sxx === 0 ? 0 : sxy / sxx
  return { slope, intercept: my - slope * mx }
}

export function describeStrength(r) {
  const a = Math.abs(r)
  if (a < 0.2) return 'No clear relationship'
  const size = a < 0.4 ? 'Weak' : a < 0.6 ? 'Moderate' : a < 0.8 ? 'Strong' : 'Very strong'
  return `${size} ${r > 0 ? 'positive' : 'negative'}`
}
