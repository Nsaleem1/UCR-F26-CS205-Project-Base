import { useMemo } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const round1 = (n) => Math.round(n * 10) / 10

// One box per tracker: entries grouped by date, newest first, with a daily total
function HistorySection({ title, emptyText, entries, onDelete, describe, totalText }) {
  const byDate = useMemo(() => {
    const grouped = {}
    ;[...entries].sort((a, b) => b.id - a.id).forEach((entry) => {
      if (!grouped[entry.date]) grouped[entry.date] = []
      grouped[entry.date].push(entry)
    })
    return grouped
  }, [entries])

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">{title}</h2>

      {Object.keys(byDate).length === 0 ? (
        <p className="text-gray-500 text-center py-8">{emptyText}</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(byDate)
            .sort((a, b) => new Date(b[0]) - new Date(a[0]))
            .map(([date, dayEntries]) => (
              <div key={date} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-700">{date}</h3>
                  <span className="text-sm font-medium text-sky-700">{totalText(dayEntries)}</span>
                </div>
                <div className="space-y-2">
                  {dayEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <span className="font-medium text-gray-800">{describe(entry)}</span>
                        <span className="text-gray-500 text-sm ml-2">• {entry.time}</span>
                      </div>
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this entry?')) onDelete(entry.id)
                        }}
                        className="text-red-500 hover:text-red-700 font-medium text-sm ml-4 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                        title="Delete this entry"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

function HistoryView() {
  const {
    moodEntries, deleteMoodEntry,
    waterEntries, deleteWaterEntry,
    sleepEntries, deleteSleepEntry,
    exerciseEntries, deleteExerciseEntry,
    foodEntries, deleteFoodEntry,
  } = useHealthData()

  const sortedEntries = useMemo(() => {
    return [...moodEntries].sort((a, b) => b.id - a.id)
  }, [moodEntries])

  const groupedByDate = useMemo(() => {
    const grouped = {}
    sortedEntries.forEach(entry => {
      if (!grouped[entry.date]) {
        grouped[entry.date] = []
      }
      grouped[entry.date].push(entry)
    })
    return grouped
  }, [sortedEntries])

  return (
    <div className="space-y-6">
      {/* Mood history (unchanged) */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Mood History</h2>
        
        {Object.keys(groupedByDate).length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No history yet. Start logging your mood to see it here.
          </p>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByDate)
              .sort((a, b) => new Date(b[0]) - new Date(a[0]))
              .map(([date, entries]) => (
                <div key={date} className="border-b border-gray-200 pb-4 last:border-b-0">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">{date}</h3>
                  <div className="space-y-2">
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex-1">
                          <span className="font-medium text-gray-800">
                            Mood: {entry.mood}
                          </span>
                          <span className="text-gray-500 text-sm ml-2">
                            • {entry.time}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this mood entry?')) {
                              deleteMoodEntry(entry.id)
                            }
                          }}
                          className="text-red-500 hover:text-red-700 font-medium text-sm ml-4 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                          title="Delete this entry"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      <HistorySection
        title="Water History"
        emptyText="No history yet. Log your water to see it here."
        entries={waterEntries}
        onDelete={deleteWaterEntry}
        describe={(e) => `Water: ${e.oz} oz`}
        totalText={(list) => `${list.reduce((s, e) => s + e.oz, 0)} oz total`}
      />

      <HistorySection
        title="Sleep History"
        emptyText="No history yet. Log your sleep to see it here."
        entries={sleepEntries}
        onDelete={deleteSleepEntry}
        describe={(e) => `Sleep: ${e.hours} h`}
        totalText={(list) => `${round1(list.reduce((s, e) => s + e.hours, 0))} h total`}
      />

      <HistorySection
        title="Exercise History"
        emptyText="No history yet. Log some exercise to see it here."
        entries={exerciseEntries}
        onDelete={deleteExerciseEntry}
        describe={(e) => `${e.activity || 'Exercise'}: ${e.minutes} min`}
        totalText={(list) => `${list.reduce((s, e) => s + e.minutes, 0)} min total`}
      />

      <HistorySection
        title="Food History"
        emptyText="No history yet. Log a meal to see it here."
        entries={foodEntries}
        onDelete={deleteFoodEntry}
        describe={(e) => (e.note ? `${e.meal}: ${e.note}` : e.meal)}
        totalText={(list) => `${list.length} ${list.length === 1 ? 'meal' : 'meals'}`}
      />
    </div>
  )
}

export default HistoryView
