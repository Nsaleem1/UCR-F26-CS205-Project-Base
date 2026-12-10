import { useLayoutEffect, useState } from 'react'

const KEY = 'healthAppTheme'

const THEMES = [
  { id: 'default', label: 'Default', blurb: 'Light and clean', swatch: ['#eef2ff', '#6366f1', '#1f2937'] },
  { id: 'dark', label: 'Dark', blurb: 'Easy on the eyes', swatch: ['#0f172a', '#a5b4fc', '#e2e8f0'] },
  { id: 'neon', label: 'Neon', blurb: 'Glowing and loud', swatch: ['#080818', '#00f0ff', '#d4119e'] },
]

function loadTheme() {
  try {
    const saved = localStorage.getItem(KEY)
    return THEMES.some((t) => t.id === saved) ? saved : 'default'
  } catch {
    return 'default'
  }
}

// Keeps the chosen theme on the page and in localStorage. Call once, near the top of the app.
export function useTheme() {
  const [theme, setTheme] = useState(loadTheme)

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* storage unavailable */
    }
  }, [theme])

  return [theme, setTheme]
}

function SettingsPanel({ theme, setTheme }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-1">Settings</h2>
      <p className="text-gray-600 text-sm mb-5">Choose how the app looks.</p>

      <h3 className="text-lg font-medium text-gray-700 mb-3">Color scheme</h3>
      <div role="radiogroup" aria-label="Color scheme" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {THEMES.map((t) => {
          const selected = theme === t.id
          return (
            <button
              key={t.id}
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(t.id)}
              className={`text-left rounded-lg border-2 p-3 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                selected ? 'border-indigo-500' : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {/* Preview uses fixed colors so each scheme looks like itself */}
              <div
                className="h-16 rounded-md mb-3 p-2 flex flex-col justify-between"
                style={{ backgroundColor: t.swatch[0], border: '1px solid rgba(128,128,128,0.35)' }}
                aria-hidden="true"
              >
                <div className="h-2 w-2/3 rounded-full" style={{ backgroundColor: t.swatch[2] }} />
                <div className="h-3 w-1/2 rounded" style={{ backgroundColor: t.swatch[1] }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-800">{t.label}</span>
                {selected && <span className="text-xs font-medium text-indigo-600">✓ Selected</span>}
              </div>
              <span className="text-xs text-gray-500">{t.blurb}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SettingsPanel
