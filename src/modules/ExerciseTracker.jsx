import { useEffect, useMemo, useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const GOAL_KEY = 'exerciseGoalMin'
const MINUTES = [10, 20, 30, 45, 60]
const ACTIVITIES = ['Run', 'Walk', 'Cycle', 'Workout']

// Track runs from x=30 to x=290
const TRACK_START = 30
const TRACK_LENGTH = 260

function loadGoal() {
  try {
    const g = Number(localStorage.getItem(GOAL_KEY))
    return g > 0 ? g : 30
  } catch {
    return 30
  }
}

function ExerciseTracker() {
  const { exerciseEntries, addExerciseEntry, deleteExerciseEntry } = useHealthData()
  const [goal, setGoal] = useState(loadGoal)
  const [minutes, setMinutes] = useState(20)
  const [activity, setActivity] = useState('Run')
  const [running, setRunning] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, String(goal))
    } catch {
      /* storage unavailable */
    }
  }, [goal])

  const today = new Date().toLocaleDateString()
  const todaysEntries = useMemo(
    () => exerciseEntries.filter((e) => e.date === today).sort((a, b) => a.id - b.id),
    [exerciseEntries, today]
  )
  const total = todaysEntries.reduce((sum, e) => sum + e.minutes, 0)
  const pct = Math.min(total / goal, 1)

  const logExercise = () => {
    addExerciseEntry(minutes, activity)
    setRunning(true)
    setTimeout(() => setRunning(false), 2500)
  }

  const undoLast = () => {
    if (todaysEntries.length) deleteExerciseEntry(todaysEntries[todaysEntries.length - 1].id)
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <style>{`
        @keyframes limb-swing { from { transform: rotate(-38deg); } to { transform: rotate(38deg); } }
        .run-anim .limb-a { animation: limb-swing 0.45s ease-in-out infinite alternate; }
        .run-anim .limb-b { animation: limb-swing 0.45s ease-in-out infinite alternate-reverse; }
        @media (prefers-reduced-motion: reduce) { .run-anim .limb-a, .run-anim .limb-b { animation: none; } }
      `}</style>

      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Exercise</h2>
      <p className="text-gray-500 mb-4">
        {pct >= 1 ? 'Goal reached. Nice work.' : `${goal - total} min to go today.`}
      </p>

      {/* Runner on a track */}
      <div className="mx-auto w-full max-w-sm">
        <svg
          viewBox="0 0 320 150"
          className="w-full h-auto"
          role="img"
          aria-label={`Runner, ${Math.round(pct * 100)} percent of the exercise goal`}
        >
          {/* Track and progress */}
          <line x1={TRACK_START} x2={TRACK_START + TRACK_LENGTH} y1="122" y2="122" className="art-ink-stroke" strokeWidth="6" strokeLinecap="round" opacity="0.3" />
          <line
            x1={TRACK_START} x2={TRACK_START + TRACK_LENGTH} y1="122" y2="122"
            className="run-stroke" strokeWidth="6" strokeLinecap="round"
            style={{
              transform: `scaleX(${pct})`,
              transformOrigin: `${TRACK_START}px 0px`,
              transition: 'transform 900ms cubic-bezier(.3,.8,.3,1)',
            }}
          />

          {/* Finish flag */}
          <line x1="298" x2="298" y1="64" y2="122" className="art-ink-stroke" strokeWidth="3" strokeLinecap="round" />
          <path d="M298 64 L318 72 L298 80 Z" className="run-fill" />

          {/* Runner: ground is y=122, x position follows progress */}
          <g
            className={running ? 'run-anim' : ''}
            style={{
              transform: `translateX(${TRACK_START + pct * TRACK_LENGTH}px)`,
              transition: 'transform 900ms cubic-bezier(.3,.8,.3,1)',
            }}
          >
            <circle cx="0" cy="62" r="11" className="run-fill" />
            <g className="run-stroke" strokeWidth="6" strokeLinecap="round" fill="none">
              <line x1="0" y1="74" x2="0" y2="98" />
              <line className="limb-a" style={{ transformOrigin: '0px 80px' }} x1="0" y1="80" x2="13" y2="92" />
              <line className="limb-b" style={{ transformOrigin: '0px 80px' }} x1="0" y1="80" x2="-13" y2="92" />
              <line className="limb-a" style={{ transformOrigin: '0px 98px' }} x1="0" y1="98" x2="10" y2="120" />
              <line className="limb-b" style={{ transformOrigin: '0px 98px' }} x1="0" y1="98" x2="-10" y2="120" />
            </g>
          </g>
        </svg>
      </div>

      <div className="text-center mt-2">
        <span className="text-4xl font-bold text-gray-800">{total} min</span>
        <span className="text-gray-500"> of {goal} min</span>
      </div>

      {/* Activity */}
      <div className="grid grid-cols-4 gap-2 mt-6" role="group" aria-label="Activity">
        {ACTIVITIES.map((a) => (
          <button
            key={a}
            onClick={() => setActivity(a)}
            aria-pressed={activity === a}
            className={`rounded-lg border px-1 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activity === a
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {/* Minutes */}
      <div className="grid grid-cols-5 gap-2 mt-3" role="group" aria-label="Minutes">
        {MINUTES.map((m) => (
          <button
            key={m}
            onClick={() => setMinutes(m)}
            aria-pressed={minutes === m}
            className={`rounded-lg border py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              minutes === m
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="font-semibold">{m}</div>
            <div className="text-xs opacity-80">min</div>
          </button>
        ))}
      </div>

      <button
        onClick={logExercise}
        className="w-full mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
      >
        Log my exercise ({activity}, +{minutes} min)
      </button>

      <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
        <label className="flex items-center gap-2">
          Daily goal
          <input
            type="number"
            min="5"
            step="5"
            value={goal}
            onChange={(e) => setGoal(Math.max(Number(e.target.value) || 30, 5))}
            className="w-20 rounded border border-gray-300 px-2 py-1"
          />
          min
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
          <p className="text-gray-500 text-sm">Nothing logged yet. Tap the button to add your first workout.</p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {[...todaysEntries].reverse().map((e) => (
              <li key={e.id} className="flex justify-between px-3 py-2 text-sm">
                <span className="text-gray-600">{e.time} • {e.activity}</span>
                <span className="font-medium text-gray-800">{e.minutes} min</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default ExerciseTracker
