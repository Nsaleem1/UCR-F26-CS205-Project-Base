import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useHealthData } from '../context/HealthDataContext'

function getGoal() {
  try {
    const g = Number(localStorage.getItem('waterGoalOz'))
    return g > 0 ? g : 64
  } catch {
    return 64
  }
}

function WaterWeeklyGraph() {
  const { waterEntries } = useHealthData()
  const goal = getGoal()

  const weeklyData = useMemo(() => {
    const days = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString()
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })

      const total = waterEntries
        .filter((entry) => entry.date === dateStr)
        .reduce((sum, entry) => sum + entry.oz, 0)

      days.push({ day: dayName, total })
    }

    return days
  }, [waterEntries])

  const max = Math.max(goal, ...weeklyData.map((d) => d.total))

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Last 7 Days – Water Intake</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis domain={[0, max]} unit=" oz" width={60} />
          <Tooltip formatter={(v) => [`${v} oz`, 'Total']} />
          <ReferenceLine y={goal} stroke="#94a3b8" strokeDasharray="6 4" label={{ value: 'Goal', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 12 }} />
          <Bar dataKey="total" fill="#0ea5e9" name="Water (oz)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default WaterWeeklyGraph
