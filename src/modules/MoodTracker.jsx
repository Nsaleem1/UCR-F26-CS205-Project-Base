import { useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const MOODS = {
  1: { emoji: '😢', label: 'Awful' },
  2: { emoji: '🙁', label: 'Bad' },
  3: { emoji: '😐', label: 'Okay' },
  4: { emoji: '🙂', label: 'Good' },
  5: { emoji: '😄', label: 'Great' },
}

function MoodTracker() {
  const { moodEntries, addMoodEntry, deleteMoodEntry } = useHealthData()
  const [mood, setMood] = useState(3)
  const [justLogged, setJustLogged] = useState(false)

  const today = new Date().toLocaleDateString('en-US')
  const todaysEntries = moodEntries
    .filter((e) => e.date === today)
    .sort((a, b) => a.id - b.id)

  const logMood = () => {
    const now = new Date()
    addMoodEntry({
      id: now.getTime(),
      mood,
      timestamp: now.toISOString(),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      date: now.toLocaleDateString('en-US'),
    })
    setJustLogged(true)
    setTimeout(() => setJustLogged(false), 1500)
  }

  const undoLast = () => {
    if (todaysEntries.length) {
      deleteMoodEntry(todaysEntries[todaysEntries.length - 1].id)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <style>{`
        @keyframes face-pop { 0% { transform: scale(0.7) rotate(-8deg); } 60% { transform: scale(1.12) rotate(3deg); } 100% { transform: scale(1) rotate(0); } }
        .face-pop { animation: face-pop 350ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .face-pop { animation: none; } }
      `}</style>

      <div className="bg-white rounded-lg shadow-lg p-6 text-center">
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">How are you feeling?</h2>
        <p className="text-gray-500 text-sm mb-4">Pick a number from 1 to 5</p>

        {/* key forces the pop animation to replay on each change */}
        <div
          key={mood}
          className="face-pop text-8xl leading-none select-none"
          role="img"
          aria-label={`${MOODS[mood].label} face`}
        >
          {MOODS[mood].emoji}
        </div>
        <p className="mt-3 text-xl font-medium text-gray-700" aria-live="polite">
          {mood} – {MOODS[mood].label}
        </p>

        <div className="grid grid-cols-5 gap-2 mt-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setMood(n)}
              aria-pressed={mood === n}
              aria-label={`Mood ${n}, ${MOODS[n].label}`}
              className={`rounded-lg border py-3 text-lg font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                mood === n
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <button
          onClick={logMood}
          className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-xl text-lg font-semibold hover:bg-indigo-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
        >
          Log mood
        </button>
        <p className="h-5 mt-2 text-sm text-gray-500" aria-live="polite">
          {justLogged ? 'Logged!' : ''}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800">Today</h3>
          <button
            onClick={undoLast}
            disabled={!todaysEntries.length}
            className="text-sm text-indigo-600 underline disabled:text-gray-300 disabled:no-underline"
          >
            Undo last
          </button>
        </div>
        {todaysEntries.length === 0 ? (
          <p className="text-gray-500 text-sm">Nothing logged yet today.</p>
        ) : (
          <ul className="space-y-2">
            {[...todaysEntries].reverse().map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <span className="font-medium text-gray-800">
                  <span className="mr-2 text-xl align-middle">{MOODS[e.mood]?.emoji}</span>
                  Mood: {e.mood}
                </span>
                <span className="text-gray-500 text-sm">{e.time}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default MoodTracker
