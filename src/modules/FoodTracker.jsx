import { useEffect, useMemo, useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const MEALS = [
  { id: 'Breakfast', emoji: '🍳' },
  { id: 'Lunch', emoji: '🥗' },
  { id: 'Dinner', emoji: '🍝' },
  { id: 'Snack', emoji: '🍎' },
]
const EMOJI = Object.fromEntries(MEALS.map((m) => [m.id, m.emoji]))

// Where each meal lands on the plate, in the order they are logged
const SPOTS = [
  [180, 150], [130, 112], [230, 112], [130, 188], [230, 188], [180, 80], [180, 220],
]

const GOAL_KEY = 'foodGoalMeals'

function loadGoal() {
  try {
    const g = Number(localStorage.getItem(GOAL_KEY))
    return g > 0 ? g : 3
  } catch {
    return 3
  }
}

function guessMeal() {
  const h = new Date().getHours()
  if (h < 11) return 'Breakfast'
  if (h < 16) return 'Lunch'
  if (h < 21) return 'Dinner'
  return 'Snack'
}

function FoodTracker() {
  const { foodEntries, addFoodEntry, deleteFoodEntry } = useHealthData()
  const [meal, setMeal] = useState(guessMeal)
  const [note, setNote] = useState('')
  const [justLogged, setJustLogged] = useState(false)
  const [goal, setGoal] = useState(loadGoal)

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, String(goal))
    } catch {
      /* storage unavailable */
    }
  }, [goal])

  const today = new Date().toLocaleDateString()
  const todaysEntries = useMemo(
    () => foodEntries.filter((e) => e.date === today).sort((a, b) => a.id - b.id),
    [foodEntries, today]
  )
  const extra = Math.max(todaysEntries.length - SPOTS.length, 0)

  const logMeal = () => {
    addFoodEntry(meal, note.trim())
    setNote('')
    setJustLogged(true)
    setTimeout(() => setJustLogged(false), 1500)
  }

  const undoLast = () => {
    if (todaysEntries.length) deleteFoodEntry(todaysEntries[todaysEntries.length - 1].id)
  }

  const count = todaysEntries.length

  return (
    <div className="max-w-md mx-auto p-4">
      <style>{`
        @keyframes food-pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .food-pop { animation: food-pop 350ms cubic-bezier(.3,1.4,.5,1); transform-box: fill-box; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .food-pop { animation: none; } }
      `}</style>

      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Food</h2>
      <p className="text-gray-500 mb-4">
        {count === 0 ? 'Your plate is empty.' : `${count} ${count === 1 ? 'meal' : 'meals'} logged today.`}
      </p>

      {/* Plate */}
      <div className="mx-auto w-full max-w-sm">
        <svg
          viewBox="0 0 360 300"
          className="w-full h-auto"
          role="img"
          aria-label={`Plate with ${count} ${count === 1 ? 'meal' : 'meals'}`}
        >
          {/* Fork */}
          <g className="art-ink-stroke" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M14 70 V104 Q14 124 28 124 Q42 124 42 104 V70" />
            <path d="M28 70 V124" />
            <path d="M28 124 V252" />
          </g>

          {/* Knife */}
          <g className="art-ink-stroke" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M326 70 Q352 100 346 146 H326 Z" className="art-soft-fill" />
            <path d="M326 146 V252" fill="none" />
          </g>

          {/* Plate */}
          <circle cx="180" cy="150" r="128" className="art-soft-fill art-ink-stroke" strokeWidth="6" />
          <circle cx="180" cy="150" r="98" fill="none" className="art-ink-stroke" strokeWidth="3" opacity="0.4" />

          {count === 0 && (
            <text x="180" y="156" textAnchor="middle" fontSize="16" className="art-ink-fill" opacity="0.5">
              Empty plate
            </text>
          )}

          {todaysEntries.slice(0, SPOTS.length).map((e, i) => (
            <text
              key={e.id}
              x={SPOTS[i][0]}
              y={SPOTS[i][1] + 14}
              textAnchor="middle"
              fontSize="44"
              className="food-pop"
            >
              {EMOJI[e.meal] || '🍽️'}
            </text>
          ))}

          {extra > 0 && (
            <text x="180" y="262" textAnchor="middle" fontSize="14" className="art-ink-fill">
              +{extra} more
            </text>
          )}
        </svg>
      </div>

      {/* Meal type */}
      <div className="grid grid-cols-4 gap-2 mt-6" role="group" aria-label="Meal type">
        {MEALS.map((m) => (
          <button
            key={m.id}
            onClick={() => setMeal(m.id)}
            aria-pressed={meal === m.id}
            className={`rounded-lg border px-1 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              meal === m.id
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="text-xl">{m.emoji}</div>
            <div className="font-medium">{m.id}</div>
          </button>
        ))}
      </div>

      <label className="block mt-3 text-sm text-gray-600">
        What did you eat? (optional)
        <input
          type="text"
          value={note}
          maxLength={60}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') logMeal() }}
          placeholder="e.g. Oatmeal with berries"
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <button
        onClick={logMeal}
        className="w-full mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-semibold py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
      >
        Log my {meal.toLowerCase()}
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
            max="10"
            value={goal}
            onChange={(e) => setGoal(Math.min(10, Math.max(Number(e.target.value) || 3, 1)))}
            className="w-20 rounded border border-gray-300 px-2 py-1"
          />
          meals
        </label>
        <button
          onClick={undoLast}
          disabled={!todaysEntries.length}
          className="text-indigo-600 underline disabled:text-gray-300 disabled:no-underline"
        >
          Undo last
        </button>
      </div>

      <div className="mt-4">
        <h3 className="font-medium text-gray-800 mb-2">Today</h3>
        {todaysEntries.length === 0 ? (
          <p className="text-gray-500 text-sm">Nothing logged yet. Pick a meal and tap the button.</p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {[...todaysEntries].reverse().map((e) => (
              <li key={e.id} className="flex justify-between gap-3 px-3 py-2 text-sm">
                <span className="font-medium text-gray-800">
                  <span className="mr-1">{EMOJI[e.meal] || '🍽️'}</span>
                  {e.meal}
                  {e.note ? <span className="font-normal text-gray-600"> – {e.note}</span> : null}
                </span>
                <span className="text-gray-500 shrink-0">{e.time}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default FoodTracker
