import { useEffect, useState } from 'react'

const THEMES = [
  { id: 'default', label: 'Default' },
  { id: 'dark', label: 'Dark' },
  { id: 'neon', label: 'Neon' },
]
const KEY = 'healthAppTheme'

function loadTheme() {
  try {
    const saved = localStorage.getItem(KEY)
    return THEMES.some((t) => t.id === saved) ? saved : 'default'
  } catch {
    return 'default'
  }
}

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* storage unavailable */
    }
  }, [theme])

  return (
    <div
      role="group"
      aria-label="Color scheme"
      className="inline-flex shrink-0 rounded-lg border border-gray-300 bg-white p-1 text-sm"
    >
      {THEMES.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          aria-pressed={theme === t.id}
          className={`rounded-md px-3 py-1 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            theme === t.id
              ? 'bg-indigo-600 text-white'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
