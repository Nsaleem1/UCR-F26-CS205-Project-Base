import { useState } from 'react'
import { HealthDataProvider } from './context/HealthDataContext'
import MoodTracker from './modules/MoodTracker'
import WaterTracker from './modules/WaterTracker'
import SleepTracker from './modules/SleepTracker'
import ExerciseTracker from './modules/ExerciseTracker'
import FoodTracker from './modules/FoodTracker'
import Journal from './modules/Journal'
import TodaySummary from './components/TodaySummary'
import DashboardGraphs, { DASHBOARD_VIEWS } from './components/DashboardGraphs'
import CorrelationView from './components/CorrelationView'
import HistoryView from './components/HistoryView'
import FileManager from './components/FileManager'
import Modal from './components/Modal'
import SettingsPanel, { useTheme } from './components/SettingsPanel'
import SharePanel from './components/SharePanel'
import './themes.css'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'mood', label: 'Mood' },
  { id: 'water', label: 'Water' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'exercise', label: 'Exercise' },
  { id: 'food', label: 'Food' },
  { id: 'correlations', label: 'Correlations' },
  { id: 'history', label: 'History' },
]

function Icon({ children }) {
  return (
    <svg
      width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function IconButton({ label, onClick, expanded, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <Icon>{children}</Icon>
    </button>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [dashboardView, setDashboardView] = useState('mood')
  const [openPanel, setOpenPanel] = useState(null) // null | 'share' | 'journal' | 'data' | 'settings'
  const [theme, setTheme] = useTheme()

  const closePanel = () => setOpenPanel(null)

  return (
    <HealthDataProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <header className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                {'Body&Mind'}
              </h1>
              <p className="text-gray-600">
                Track your mood, water, sleep, exercise, food, and thoughts in one place
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <IconButton label="Share your progress" onClick={() => setOpenPanel('share')} expanded={openPanel === 'share'}>
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <path d="m16 6-4-4-4 4" />
                <path d="M12 2v13" />
              </IconButton>
              <IconButton label="Journal and to-do list" onClick={() => setOpenPanel('journal')} expanded={openPanel === 'journal'}>
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </IconButton>
              <IconButton label="Data management" onClick={() => setOpenPanel('data')} expanded={openPanel === 'data'}>
                <path d="M12 5v14M5 12h14" />
              </IconButton>
              <IconButton label="Settings" onClick={() => setOpenPanel('settings')} expanded={openPanel === 'settings'}>
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </IconButton>
            </div>
          </header>

          <div className="mb-6 border-b border-gray-200 overflow-x-auto">
            <nav className="flex space-x-6 whitespace-nowrap">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <TodaySummary />

              <div
                role="group"
                aria-label="Dashboard view"
                className="inline-flex flex-wrap rounded-lg border border-gray-300 bg-white p-1 text-sm"
              >
                {DASHBOARD_VIEWS.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setDashboardView(v.id)}
                    aria-pressed={dashboardView === v.id}
                    className={`rounded-md px-4 py-1 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      dashboardView === v.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DashboardGraphs view={dashboardView} />
              </div>
            </div>
          )}

          {activeTab === 'mood' && <MoodTracker />}
          {activeTab === 'water' && <WaterTracker />}
          {activeTab === 'sleep' && <SleepTracker />}
          {activeTab === 'exercise' && <ExerciseTracker />}
          {activeTab === 'food' && <FoodTracker />}
          {activeTab === 'correlations' && <CorrelationView />}
          {activeTab === 'history' && <HistoryView />}
        </div>
      </div>

      <Modal open={openPanel === 'share'} onClose={closePanel} label="share" maxWidth="max-w-xl">
        <SharePanel />
      </Modal>

      <Modal open={openPanel === 'journal'} onClose={closePanel} label="journal" maxWidth="max-w-6xl">
        <Journal />
      </Modal>

      <Modal open={openPanel === 'data'} onClose={closePanel} label="data management" maxWidth="max-w-2xl">
        <FileManager />
      </Modal>

      <Modal open={openPanel === 'settings'} onClose={closePanel} label="settings" maxWidth="max-w-xl">
        <SettingsPanel theme={theme} setTheme={setTheme} />
      </Modal>
    </HealthDataProvider>
  )
}

export default App
