import { useState } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const PROMPTS = [
  'What went well today?',
  'What is on your mind right now?',
  'What are you grateful for today?',
  'What drained you today, and what gave you energy?',
  'What is one thing you want to remember about today?',
  'How are you taking care of yourself lately?',
  'What would make tomorrow a good day?',
]

function todaysPrompt() {
  const dayNumber = Math.floor(Date.now() / 86400000)
  return PROMPTS[dayNumber % PROMPTS.length]
}

function Journal() {
  const {
    journalEntries = [], addJournalEntry, deleteJournalEntry,
    todoItems = [], addTodo, toggleTodo, deleteTodo, clearCompletedTodos,
  } = useHealthData()

  const [text, setText] = useState('')
  const [todoText, setTodoText] = useState('')

  const saveEntry = () => {
    if (!text.trim()) return
    addJournalEntry(text.trim())
    setText('')
  }

  const submitTodo = () => {
    if (!todoText.trim()) return
    addTodo(todoText.trim())
    setTodoText('')
  }

  // If HealthDataContext.jsx is an older copy without journal support, say so instead of crashing
  if (typeof addJournalEntry !== 'function' || typeof addTodo !== 'function') {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Journal needs an update</h2>
        <p className="text-gray-600">
          Your copy of <code>src/context/HealthDataContext.jsx</code> doesn't have the journal and to-do
          functions yet. Replace it with the latest version and refresh the page.
        </p>
      </div>
    )
  }

  const sortedEntries = [...journalEntries].sort((a, b) => b.id - a.id)
  const openTodos = todoItems.filter((t) => !t.done)
  const doneTodos = todoItems.filter((t) => t.done)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Journal */}
      <section className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">Journal</h2>
        <p className="text-gray-500 text-sm mb-4">{todaysPrompt()}</p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') saveEntry()
          }}
          rows={6}
          placeholder="Write whatever you like..."
          aria-label="New journal entry"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500">Tip: Cmd/Ctrl + Enter saves</span>
          <button
            onClick={saveEntry}
            disabled={!text.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2 px-5 rounded-lg transition-colors"
          >
            Save entry
          </button>
        </div>

        <div className="mt-6 space-y-3">
          {sortedEntries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">
              No entries yet. Your first one will show up here.
            </p>
          ) : (
            sortedEntries.map((entry) => (
              <article key={entry.id} className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {entry.date} <span className="text-gray-500 font-normal">• {entry.time}</span>
                  </span>
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this journal entry?')) deleteJournalEntry(entry.id)
                    }}
                    className="text-red-500 hover:text-red-700 text-sm px-2 py-0.5 rounded hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-gray-800 whitespace-pre-wrap break-words">{entry.text}</p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* To-do list */}
      <section className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">To-Do</h2>
          <span className="text-sm text-gray-500">
            {todoItems.length === 0 ? 'Nothing yet' : `${doneTodos.length} of ${todoItems.length} done`}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={todoText}
            onChange={(e) => setTodoText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') submitTodo() }}
            maxLength={120}
            placeholder="Add a task..."
            aria-label="New task"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
          />
          <button
            onClick={submitTodo}
            disabled={!todoText.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-4 rounded-lg transition-colors"
          >
            Add
          </button>
        </div>

        {todoItems.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-6">
            Your list is empty. Add something above.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-200 rounded-lg border border-gray-200">
            {[...openTodos, ...doneTodos].map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleTodo(item.id)}
                  aria-label={`Mark "${item.text}" ${item.done ? 'not done' : 'done'}`}
                  className="h-5 w-5 accent-indigo-600"
                />
                <span className={`flex-1 break-words ${item.done ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                  {item.text}
                </span>
                <button
                  onClick={() => deleteTodo(item.id)}
                  aria-label={`Delete "${item.text}"`}
                  className="text-gray-400 hover:text-red-500 text-lg leading-none px-1"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        {doneTodos.length > 0 && (
          <button
            onClick={clearCompletedTodos}
            className="mt-3 text-sm text-indigo-600 underline"
          >
            Clear completed ({doneTodos.length})
          </button>
        )}
      </section>
    </div>
  )
}

export default Journal
