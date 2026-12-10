import { useMemo, useState } from 'react'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { useHealthData } from '../context/HealthDataContext'
import {
  METRICS, dailySeries, buildPoints, pearson, regression, describeStrength, prettyKey,
} from '../utils/metrics'

const MIN_DAYS = 5
const round2 = (n) => Math.round(n * 100) / 100
const fmt = (n) => Math.round(n * 10) / 10

function PointTip({ active, payload, A, B, lag }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded px-3 py-2 text-sm shadow">
      <div className="font-medium text-gray-800">{prettyKey(p.date)}</div>
      <div className="text-gray-600">{A.label}: {fmt(p.x)} {A.unit}</div>
      <div className="text-gray-600">
        {B.label}{lag ? ' (next day)' : ''}: {fmt(p.y)} {B.unit}
      </div>
    </div>
  )
}

function CorrelationView() {
  const data = useHealthData()
  const [aId, setAId] = useState('sleep')
  const [bId, setBId] = useState('mood')
  const [lag, setLag] = useState(false)

  const A = METRICS.find((m) => m.id === aId)
  const B = METRICS.find((m) => m.id === bId)

  const series = useMemo(() => {
    const out = {}
    METRICS.forEach((m) => {
      out[m.id] = dailySeries(m, data[m.source])
    })
    return out
  }, [data.moodEntries, data.waterEntries, data.sleepEntries, data.exerciseEntries, data.foodEntries])

  const points = useMemo(() => buildPoints(series[aId], series[bId], lag), [series, aId, bId, lag])
  const enough = points.length >= MIN_DAYS
  const r = enough ? pearson(points) : null

  const trend = useMemo(() => {
    if (points.length < 2) return null
    const { slope, intercept } = regression(points)
    const xs = points.map((p) => p.x)
    const x1 = Math.min(...xs)
    const x2 = Math.max(...xs)
    if (x1 === x2) return null
    return [{ x: x1, y: slope * x1 + intercept }, { x: x2, y: slope * x2 + intercept }]
  }, [points])

  const rankings = useMemo(() => {
    const out = []
    METRICS.forEach((ma) => {
      METRICS.forEach((mb) => {
        if (ma.id === mb.id) return
        if (!lag && ma.id > mb.id) return // same-day pairs only need one direction
        const pts = buildPoints(series[ma.id], series[mb.id], lag)
        if (pts.length < MIN_DAYS) return
        const rr = pearson(pts)
        if (rr !== null) out.push({ a: ma, b: mb, r: rr, n: pts.length })
      })
    })
    return out.sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, 5)
  }, [series, lag])

  const pickA = (id) => {
    if (id === bId) setBId(aId)
    setAId(id)
  }
  const pickB = (id) => {
    if (id === aId) setAId(bId)
    setBId(id)
  }

  const nextDay = lag ? ' the next day' : ''
  let verdict = ''
  if (r !== null) {
    verdict =
      Math.abs(r) < 0.2
        ? `No clear link: your ${A.noun} doesn't seem to go along with your ${B.noun}${nextDay}.`
        : `When your ${A.noun} is higher, your ${B.noun}${nextDay} tends to be ${r > 0 ? 'higher' : 'lower'}.`
  }

  const selectClass = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800'

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">Correlations</h2>
        <p className="text-gray-600 mb-4">
          Pick two things and see whether they move together across your days.
        </p>

        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-gray-600">
            <span className="block mb-1">Compare</span>
            <select value={aId} onChange={(e) => pickA(e.target.value)} className={selectClass}>
              {METRICS.map((m) => (
                <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>
              ))}
            </select>
          </label>

          <button
            onClick={() => { setAId(bId); setBId(aId) }}
            aria-label="Swap the two choices"
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-700 hover:bg-gray-50"
          >
            ⇄
          </button>

          <label className="text-sm text-gray-600">
            <span className="block mb-1">with</span>
            <select value={bId} onChange={(e) => pickB(e.target.value)} className={selectClass}>
              {METRICS.map((m) => (
                <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-start gap-2 mt-4 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={lag}
            onChange={(e) => setLag(e.target.checked)}
            className="mt-1 accent-indigo-600"
          />
          <span>
            Look at the next day. Compare each day's {A.noun} with the following day's {B.noun}.
          </span>
        </label>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <h3 className="text-xl font-semibold text-gray-800">
            {A.emoji} {A.label} vs {B.emoji} {B.label}{lag ? ' (next day)' : ''}
          </h3>
          <span className="text-sm text-gray-500">{points.length} {points.length === 1 ? 'day' : 'days'} with both logged</span>
        </div>

        {!enough ? (
          <p className="text-gray-500 py-10 text-center">
            Not enough data yet. You need at least {MIN_DAYS} days where both were logged, and you have {points.length}.
          </p>
        ) : r === null ? (
          <p className="text-gray-500 py-10 text-center">
            One of these stayed exactly the same every day, so there's nothing to compare yet.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-1">
              <span className="text-4xl font-bold text-gray-800">r = {r > 0 ? '+' : ''}{round2(r)}</span>
              <span className="text-lg font-medium text-indigo-600">{describeStrength(r)}</span>
            </div>
            <p className="text-gray-700 mb-4">{verdict}</p>
          </>
        )}

        {points.length >= 2 && (
          <ResponsiveContainer width="100%" height={340}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number" dataKey="x" name={A.label} domain={['auto', 'auto']}
                tickFormatter={fmt}
                label={{ value: `${A.label} (${A.unit})`, position: 'insideBottom', offset: -15 }}
              />
              <YAxis
                type="number" dataKey="y" name={B.label} domain={['auto', 'auto']} width={60}
                tickFormatter={fmt}
                label={{ value: `${B.label}${lag ? ' next day' : ''} (${B.unit})`, angle: -90, position: 'insideLeft', offset: 0 }}
              />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<PointTip A={A} B={B} lag={lag} />} />
              {trend && enough && (
                <ReferenceLine segment={trend} stroke="#94a3b8" strokeDasharray="6 4" strokeWidth={2} />
              )}
              <Scatter data={points} fill="#6366f1" />
            </ScatterChart>
          </ResponsiveContainer>
        )}

        <p className="text-xs text-gray-500 mt-3">
          Correlation is not causation, and a few weeks of data can point the wrong way.
          Closer to +1 or −1 means a stronger link; near 0 means little or none.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-1">Your strongest links</h3>
        <p className="text-sm text-gray-500 mb-4">
          {lag ? 'Comparing each thing with the next day of the others.' : 'Comparing things on the same day.'} Tap one to open it.
        </p>
        {rankings.length === 0 ? (
          <p className="text-gray-500">
            Log a few more days (at least {MIN_DAYS} with both things tracked) and the best matches will show up here.
          </p>
        ) : (
          <ul className="space-y-2">
            {rankings.map((row) => (
              <li key={`${row.a.id}-${row.b.id}`}>
                <button
                  onClick={() => { setAId(row.a.id); setBId(row.b.id) }}
                  className="w-full flex items-center justify-between gap-3 text-left p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-800">
                    {row.a.emoji} {row.a.label} → {row.b.emoji} {row.b.label}{lag ? ' (next day)' : ''}
                  </span>
                  <span className="text-sm text-gray-600 shrink-0">
                    r = {row.r > 0 ? '+' : ''}{round2(row.r)} · {describeStrength(row.r)} · {row.n} days
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default CorrelationView
