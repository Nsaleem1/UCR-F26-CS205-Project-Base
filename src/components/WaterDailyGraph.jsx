import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useHealthData } from '../context/HealthDataContext'

function getGoal() {
  try {
    const g = Number(localStorage.getItem('waterGoalOz'))
    return g > 0 ? g : 64
  } catch {
    return 64
  }
}

function WaterDailyGraph() {
  const { waterEntries } = useHealthData()
  const goal = getGoal()

  // Running total of water logged today, one point per drink
  const data = useMemo(() => {
    const today = new Date().toLocaleDateString()
    let running = 0
    return waterEntries
      .filter((e) => e.date === today)
      .sort((a, b) => a.id - b.id)
      .map((e) => {
        running += e.oz
        return { time: e.time, total: running }
      })
  }, [waterEntries])

  const max = Math.max(goal, data.length ? data[data.length - 1].total : 0)

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Today – Water Intake</h3>
      {data.length === 0 ? (
        <p className="text-gray-500 text-center py-16">No water logged today yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis domain={[0, max]} unit=" oz" width={60} />
            <Tooltip formatter={(v) => [`${v} oz`, 'Total today']} />
            <ReferenceLine y={goal} stroke="#94a3b8" strokeDasharray="6 4" label={{ value: 'Goal', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 12 }} />
            <Line type="stepAfter" dataKey="total" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} name="Total today" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export default WaterDailyGraph
