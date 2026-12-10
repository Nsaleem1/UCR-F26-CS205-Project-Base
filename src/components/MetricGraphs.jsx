import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'

const round1 = (n) => Math.round(n * 10) / 10
const goalLabel = { value: 'Goal', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 12 }

export function readGoal(key, fallback) {
  try {
    const g = Number(localStorage.getItem(key))
    return g > 0 ? g : fallback
  } catch {
    return fallback
  }
}

// Running total for today, one point per entry. valueKey omitted = count entries.
export function CumulativeDailyGraph({ title, entries, valueKey, unit, goal, color, emptyText, seriesName, integer }) {
  const data = useMemo(() => {
    const today = new Date().toLocaleDateString()
    let running = 0
    return entries
      .filter((e) => e.date === today)
      .sort((a, b) => a.id - b.id)
      .map((e) => {
        running += valueKey ? e[valueKey] : 1
        return { time: e.time, total: round1(running) }
      })
  }, [entries, valueKey])

  const max = Math.max(goal || 0, data.length ? data[data.length - 1].total : 0)
  const suffix = unit ? ` ${unit}` : ''

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
      {data.length === 0 ? (
        <p className="text-gray-500 text-center py-16">{emptyText}</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis domain={[0, max]} unit={suffix} width={70} allowDecimals={!integer} />
            <Tooltip formatter={(v) => [`${v}${suffix}`, seriesName]} />
            {goal ? <ReferenceLine y={goal} stroke="#94a3b8" strokeDasharray="6 4" label={goalLabel} /> : null}
            <Line type="stepAfter" dataKey="total" stroke={color} strokeWidth={3} dot={{ r: 4 }} name={seriesName} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// Total per day for the last 7 days
export function WeeklyBarsGraph({ title, entries, valueKey, unit, goal, color, seriesName, integer }) {
  const data = useMemo(() => {
    const days = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString()
      const total = entries
        .filter((e) => e.date === dateStr)
        .reduce((sum, e) => sum + (valueKey ? e[valueKey] : 1), 0)
      days.push({ day: date.toLocaleDateString('en-US', { weekday: 'short' }), total: round1(total) })
    }
    return days
  }, [entries, valueKey])

  const max = Math.max(goal || 0, ...data.map((d) => d.total), 1)
  const suffix = unit ? ` ${unit}` : ''

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis domain={[0, max]} unit={suffix} width={70} allowDecimals={!integer} />
          <Tooltip formatter={(v) => [`${v}${suffix}`, seriesName]} />
          {goal ? <ReferenceLine y={goal} stroke="#94a3b8" strokeDasharray="6 4" label={goalLabel} /> : null}
          <Bar dataKey="total" fill={color} name={seriesName} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
