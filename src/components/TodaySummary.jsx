import { useHealthData } from '../context/HealthDataContext'
import { METRICS, dailySeries, dayKeyOf, readGoal, todayKey } from '../utils/metrics'

const round1 = (n) => Math.round(n * 10) / 10

function TodaySummary() {
  const data = useHealthData()
  const key = todayKey()

  const rows = METRICS.map((m) => {
    const entries = data[m.source]

    if (m.id === 'mood') {
      const todays = entries.filter((e) => dayKeyOf(e) === key)
      const avg = todays.length ? todays.reduce((s, e) => s + e.mood, 0) / todays.length : null
      return {
        m,
        value: todays.length,
        goal: 1,
        unit: todays.length === 1 ? 'check-in' : 'check-ins',
        detail: avg === null ? 'No check-in yet' : `Average mood ${avg.toFixed(1)}`,
      }
    }

    return {
      m,
      value: round1(dailySeries(m, entries).get(key) ?? 0),
      goal: readGoal(m.goalKey, m.goalDefault),
      unit: m.unit,
      detail: null,
    }
  })

  const metCount = rows.filter((r) => r.value >= r.goal).length

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">Today's Goals</h2>
        <p className="text-gray-600">
          {metCount === rows.length
            ? 'All goals met today 🎉'
            : `${metCount} of ${rows.length} goals met`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {rows.map(({ m, value, goal, unit, detail }) => {
          const met = value >= goal
          const pct = Math.min(value / goal, 1) * 100
          return (
            <div key={m.id} className="p-4 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800">
                  <span className="mr-1 text-xl align-middle">{m.emoji}</span>
                  {m.label}
                </span>
                {met && (
                  <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                    ✓ Met
                  </span>
                )}
              </div>

              <div className="text-gray-800">
                <span className="text-2xl font-semibold">{value}</span>
                <span className="text-gray-500 text-sm"> / {goal} {unit}</span>
              </div>

              <div
                className="h-2 rounded-full bg-gray-200 mt-2 overflow-hidden"
                role="progressbar"
                aria-label={`${m.label} goal progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pct)}
              >
                <div
                  className={`h-full rounded-full transition-all duration-700 ${met ? 'bg-green-500' : 'bg-indigo-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {detail && <p className="text-xs text-gray-500 mt-2">{detail}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TodaySummary
