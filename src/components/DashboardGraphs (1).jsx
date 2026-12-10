import { useHealthData } from '../context/HealthDataContext'
import DailyGraph from './DailyGraph'
import WeeklyGraph from './WeeklyGraph'
import WaterDailyGraph from './WaterDailyGraph'
import WaterWeeklyGraph from './WaterWeeklyGraph'
import { CumulativeDailyGraph, WeeklyBarsGraph, readGoal } from './MetricGraphs'

export const DASHBOARD_VIEWS = [
  { id: 'mood', label: 'Mood' },
  { id: 'water', label: 'Water' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'exercise', label: 'Exercise' },
  { id: 'food', label: 'Food' },
]

function DashboardGraphs({ view }) {
  const { sleepEntries, exerciseEntries, foodEntries } = useHealthData()

  if (view === 'water') {
    return (
      <>
        <WaterDailyGraph />
        <WaterWeeklyGraph />
      </>
    )
  }

  if (view === 'sleep') {
    const goal = readGoal('sleepGoalHrs', 8)
    return (
      <>
        <CumulativeDailyGraph
          title="Today – Sleep" entries={sleepEntries} valueKey="hours" unit="h"
          goal={goal} color="#6366f1" seriesName="Sleep today" emptyText="No sleep logged today yet."
        />
        <WeeklyBarsGraph
          title="Last 7 Days – Sleep" entries={sleepEntries} valueKey="hours" unit="h"
          goal={goal} color="#6366f1" seriesName="Sleep"
        />
      </>
    )
  }

  if (view === 'exercise') {
    const goal = readGoal('exerciseGoalMin', 30)
    return (
      <>
        <CumulativeDailyGraph
          title="Today – Exercise" entries={exerciseEntries} valueKey="minutes" unit="min"
          goal={goal} color="#f97316" seriesName="Exercise today" emptyText="No exercise logged today yet."
        />
        <WeeklyBarsGraph
          title="Last 7 Days – Exercise" entries={exerciseEntries} valueKey="minutes" unit="min"
          goal={goal} color="#f97316" seriesName="Exercise"
        />
      </>
    )
  }

  if (view === 'food') {
    const goal = readGoal('foodGoalMeals', 3)
    return (
      <>
        <CumulativeDailyGraph
          title="Today – Meals" entries={foodEntries} unit="meals" integer goal={goal}
          color="#22c55e" seriesName="Meals today" emptyText="No meals logged today yet."
        />
        <WeeklyBarsGraph
          title="Last 7 Days – Meals" entries={foodEntries} unit="meals" integer goal={goal}
          color="#22c55e" seriesName="Meals"
        />
      </>
    )
  }

  return (
    <>
      <DailyGraph />
      <WeeklyGraph />
    </>
  )
}

export default DashboardGraphs
