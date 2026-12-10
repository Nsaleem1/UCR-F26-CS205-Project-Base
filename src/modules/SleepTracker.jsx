import { useEffect, useMemo, useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const GOAL_KEY = 'sleepGoalHrs'
const round1 = (n) => Math.round(n * 10) / 10

function loadGoal() {
  try {
    const g = Number(localStorage.getItem(GOAL_KEY))
    return g > 0 ? g : 8
  } catch {
    return 8
  }
}

function SleepTracker() {
  const { sleepEntries, addSleepEntry, deleteSleepEntry } = useHealthData()
  const [goal, setGoal] = useState(loadGoal)
  const [hours, setHours] = useState(7.5)
  const [justLogged, setJustLogged] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, String(goal))
    } catch {
      /* storage unavailable */
    }
  }, [goal])

  const today = new Date().toLocaleDateString()
  const todaysEntries = useMemo(
    () => sleepEntries.filter((e) => e.date === today).sort((a, b) => a.id - b.id),
    [sleepEntries, today]
  )
  const total = round1(todaysEntries.reduce((sum, e) => sum + e.hours, 0))
  const pct = Math.min(total / goal, 1)

  const logSleep = () => {
    if (hours <= 0) return
    addSleepEntry(hours)
    setJustLogged(true)
    setTimeout(() => setJustLogged(false), 1500)
  }

  const undoLast = () => {
    if (todaysEntries.length) deleteSleepEntry(todaysEntries[todaysEntries.length - 1].id)
  }

  const step = (delta) => setHours((h) => Math.min(14, Math.max(0, round1(h + delta))))

  return (
    <div className="max-w-md mx-auto p-4">
      <style>{`
        @keyframes zzz-float { 0% { transform: translateY(8px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-18px); opacity: 0; } }
        .zzz { animation: zzz-float 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .zzz { animation: none; opacity: 1; } }
      `}</style>

      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Sleep</h2>
      <p className="text-gray-500 mb-4">
        {pct >= 1 ? 'Sleep goal reached. Well rested.' : `${round1(goal - total)} h to go today.`}
      </p>

      {/* Bed */}
      <div className="relative mx-auto w-full max-w-sm">
        <svg
          viewBox="0 0 320 230"
          className="w-full h-auto"
          role="img"
          aria-label={`Bed, ${Math.round(pct * 100)} percent of the sleep goal`}
        >
          <defs>
            <clipPath id="mattress-clip">
              <rect x="40" y="104" width="250" height="52" rx="10" />
            </clipPath>
          </defs>

          {/* Moon and stars */}
          <path d="M276 22 a18 18 0 1 0 8 32 a14 14 0 0 1 -8 -32z" className="sleep-fill" />
          <circle cx="220" cy="30" r="2.5" className="art-ink-fill" opacity="0.6" />
          <circle cx="240" cy="58" r="2" className="art-ink-fill" opacity="0.5" />
          <circle cx="196" cy="56" r="1.8" className="art-ink-fill" opacity="0.5" />

          {/* Zzz */}
          <g className="sleep-fill" fontWeight="700">
            <text x="62" y="76" fontSize="24" className="zzz">Z</text>
            <text x="84" y="62" fontSize="18" className="zzz" style={{ animationDelay: '0.8s' }}>Z</text>
            <text x="102" y="50" fontSize="13" className="zzz" style={{ animationDelay: '1.6s' }}>Z</text>
          </g>

          {/* Frame, headboard and legs */}
          <rect x="18" y="52" width="26" height="130" rx="8" className="art-ink-fill" />
          <rect x="18" y="156" width="284" height="22" rx="6" className="art-ink-fill" />
          <rect x="26" y="178" width="10" height="22" className="art-ink-fill" />
          <rect x="284" y="178" width="10" height="22" className="art-ink-fill" />

          {/* Mattress */}
          <rect x="40" y="104" width="250" height="52" rx="10" className="art-soft-fill art-ink-stroke" strokeWidth="4" />

          {/* Blanket: grows over the bed as you log sleep */}
          <g clipPath="url(#mattress-clip)">
            <rect
              x="112" y="96" width="190" height="64"
              className="sleep-fill"
              style={{
                transform: `scaleX(${pct})`,
                transformOrigin: '112px 0px',
                transition: 'transform 900ms cubic-bezier(.3,.8,.3,1)',
              }}
            />
          </g>
          <rect x="40" y="104" width="250" height="52" rx="10" fill="none" className="art-ink-stroke" strokeWidth="4" />

          {/* Pillow */}
          <rect x="50" y="86" width="62" height="28" rx="13" className="art-soft-fill art-ink-stroke" strokeWidth="3" />
        </svg>
      </div>

      <div className="text-center mt-2">
        <span className="text-4xl font-bold text-gray-800">{total} h</span>
        <span className="text-gray-500"> of {goal} h</span>
      </div>

      {/* Hours picker */}
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={() => step(-0.5)}
          aria-label="Subtract half an hour"
          className="w-11 h-11 rounded-full border border-gray-300 bg-white text-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          −
        </button>
        <div className="w-28 text-center">
          <div className="text-3xl font-semibold text-gray-800">{hours} h</div>
          <div className="text-xs text-gray-500">to log</div>
        </div>
        <button
          onClick={() => step(0.5)}
          aria-label="Add half an hour"
          className="w-11 h-11 rounded-full border border-gray-300 bg-white text-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          +
        </button>
      </div>
      <input
        type="range"
        min="0"
        max="14"
        step="0.5"
        value={hours}
        onChange={(e) => setHours(Number(e.target.value))}
        aria-label="Hours slept"
        className="w-full mt-3 accent-indigo-600"
      />

      <button
        onClick={logSleep}
        disabled={hours <= 0}
        className="w-full mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-lg font-semibold py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
      >
        Log my sleep (+{hours} h)
      </button>
      <p className="h-5 mt-2 text-sm text-center text-gray-500" aria-live="polite">
        {justLogged ? 'Logged!' : ''}
      </p>

      <div className="flex items-center justify-between mt-2 text-sm text-gray-600">
        <label className="flex items-center gap-2">
          Daily goal
          <input
            type="number"
            min="1"
            max="14"
            step="0.5"
            value={goal}
            onChange={(e) => setGoal(Math.min(14, Math.max(Number(e.target.value) || 8, 1)))}
            className="w-20 rounded border border-gray-300 px-2 py-1"
          />
          h
        </label>
        <button
          onClick={undoLast}
          disabled={!todaysEntries.length}
          className="text-indigo-600 underline disabled:text-gray-300 disabled:no-underline"
        >
          Undo last
        </button>
      </div>

      <div className="mt-6">
        <h3 className="font-medium text-gray-800 mb-2">Today</h3>
        {todaysEntries.length === 0 ? (
          <p className="text-gray-500 text-sm">Nothing logged yet. Add last night's sleep or a nap.</p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {[...todaysEntries].reverse().map((e) => (
              <li key={e.id} className="flex justify-between px-3 py-2 text-sm">
                <span className="text-gray-600">{e.time}</span>
                <span className="font-medium text-gray-800">{e.hours} h</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default SleepTracker
