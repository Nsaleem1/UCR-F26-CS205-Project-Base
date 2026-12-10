import { useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'
import { METRICS, addDays, dailySeries, prettyKey, readGoal, todayKey } from '../utils/metrics'

const round1 = (n) => Math.round(n * 10) / 10

function buildSummary({ data, included, days, note }) {
  const today = todayKey()
  const keys = Array.from({ length: days }, (_, i) => addDays(today, -(days - 1 - i)))
  const rangeLabel =
    days === 1 ? `Today (${prettyKey(today)})` : `Last ${days} days (${prettyKey(keys[0])} – ${prettyKey(today)})`

  const lines = []
  if (note.trim()) lines.push(note.trim(), '')
  lines.push(`My Body&Mind progress – ${rangeLabel}`, '')

  const chosen = METRICS.filter((m) => included[m.id])
  if (chosen.length === 0) lines.push('(Nothing selected to share)')

  chosen.forEach((m) => {
    const series = dailySeries(m, data[m.source])
    const values = keys.map((k) => series.get(k)).filter((v) => v !== undefined)

    if (values.length === 0) {
      lines.push(`${m.emoji} ${m.label}: nothing logged`)
      return
    }

    if (m.id === 'mood') {
      const avg = round1(values.reduce((s, v) => s + v, 0) / values.length)
      lines.push(
        days === 1
          ? `${m.emoji} Mood: ${avg}/5`
          : `${m.emoji} Mood: ${avg}/5 on average (logged on ${values.length} of ${days} days)`
      )
      return
    }

    const goal = readGoal(m.goalKey, m.goalDefault)
    if (days === 1) {
      const v = round1(values[0])
      lines.push(`${m.emoji} ${m.label}: ${v} of ${goal} ${m.unit}${v >= goal ? ' ✓ goal met' : ''}`)
    } else {
      const avg = round1(values.reduce((s, v) => s + v, 0) / values.length)
      const met = values.filter((v) => v >= goal).length
      lines.push(
        `${m.emoji} ${m.label}: ${avg} ${m.unit}/day on average (goal ${goal}), goal met on ${met} of ${days} days` +
          (values.length < days ? `, ${values.length} days logged` : '')
      )
    }
  })

  lines.push('', 'Shared from Body&Mind')
  return lines.join('\n')
}

function SharePanel() {
  const data = useHealthData()
  const [range, setRange] = useState('week')
  const [included, setIncluded] = useState({ mood: true, water: true, sleep: true, exercise: true, food: true })
  const [note, setNote] = useState('')
  const [email, setEmail] = useState('')
  const [copied, setCopied] = useState(false)

  const days = range === 'today' ? 1 : 7
  const text = buildSummary({ data, included, days, note })
  const subject = `My Body&Mind progress – ${days === 1 ? 'today' : 'last 7 days'}`
  const anyChosen = METRICS.some((m) => included[m.id])

  const recipients = email.replace(/\s+/g, '')
  const mailto =
    `mailto:${encodeURI(recipients)}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title: subject, text })
    } catch {
      /* cancelled */
    }
  }

  const toggle = (id) => setIncluded((prev) => ({ ...prev, [id]: !prev[id] }))
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Share your progress</h2>
      <p className="text-gray-600 text-sm mb-5">
        Pick what to include, then send it by email. Your journal and to-do list are never included.
      </p>

      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Time range</h3>
          <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-gray-300 bg-white p-1 text-sm">
            {[
              { id: 'week', label: 'Last 7 days' },
              { id: 'today', label: 'Today' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                aria-pressed={range === r.id}
                className={`rounded-md px-4 py-1 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  range === r.id ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-gray-700 mb-2">Include</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {METRICS.map((m) => (
              <label key={m.id} className="flex items-center gap-2 text-gray-700">
                <input
                  type="checkbox"
                  checked={!!included[m.id]}
                  onChange={() => toggle(m.id)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span>{m.emoji} {m.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm font-medium text-gray-700">
          Add a note (optional)
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={400}
            rows={2}
            placeholder="Hey! Here's how my week went..."
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal"
          />
        </label>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Preview</h3>
          <pre className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm text-gray-800 font-sans">
            {text}
          </pre>
        </div>

        <label className="block text-sm font-medium text-gray-700">
          Send to (optional)
          <input
            type="email"
            multiple
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="friend@example.com"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <a
            href={anyChosen ? mailto : undefined}
            aria-disabled={!anyChosen}
            className={`flex-1 min-w-[10rem] text-center bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors ${
              anyChosen ? '' : 'opacity-50 pointer-events-none'
            }`}
          >
            Open in email app
          </a>
          <button
            onClick={copyText}
            className="flex-1 min-w-[8rem] rounded-lg border border-gray-300 bg-white py-2 px-4 font-medium text-gray-700 hover:bg-gray-50"
          >
            {copied ? 'Copied!' : 'Copy text'}
          </button>
          {canNativeShare && (
            <button
              onClick={nativeShare}
              className="flex-1 min-w-[8rem] rounded-lg border border-gray-300 bg-white py-2 px-4 font-medium text-gray-700 hover:bg-gray-50"
            >
              Share…
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500">
          Nothing is sent from this app. "Open in email app" fills in a draft in your own email program, and you
          press send there.
        </p>
      </div>
    </div>
  )
}

export default SharePanel
