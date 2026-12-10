import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { loadData, saveData, saveFileHandleInfo, getFileHandleInfo } from '../utils/storage'
import { createFile, openFile, writeFile, readFile } from '../utils/fileOperations'

const HealthDataContext = createContext()

// Everything except mood lives under its own localStorage key, so utils/storage.js stays untouched
const EXTRA_KEYS = [
  'waterEntries', 'sleepEntries', 'exerciseEntries', 'foodEntries',
  'journalEntries', 'todoItems',
]

function loadExtras() {
  const out = {}
  EXTRA_KEYS.forEach((key) => {
    try {
      const raw = localStorage.getItem(key)
      out[key] = raw ? JSON.parse(raw) : []
    } catch {
      out[key] = []
    }
  })
  return out
}

function saveExtras(extras) {
  EXTRA_KEYS.forEach((key) => {
    try {
      localStorage.setItem(key, JSON.stringify(extras[key] || []))
    } catch (error) {
      console.error(`Error saving ${key}:`, error)
    }
  })
}

// Keeps only the extra collections that are actually present (as arrays) in some data
function pickExtras(data) {
  const out = {}
  EXTRA_KEYS.forEach((key) => {
    if (Array.isArray(data?.[key])) out[key] = data[key]
  })
  return out
}

function makeEntry(fields) {
  const now = new Date()
  return {
    id: now.getTime(),
    ...fields,
    timestamp: now.toISOString(),
    time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    date: now.toLocaleDateString(),
  }
}

export function HealthDataProvider({ children }) {
  const [moodEntries, setMoodEntries] = useState([])
  const [extras, setExtras] = useState(loadExtras)
  const [isLoaded, setIsLoaded] = useState(false)
  const [fileHandle, setFileHandle] = useState(null)
  const [fileStatus, setFileStatus] = useState('none') // 'none', 'saving', 'saved', 'error'
  const fileHandleRef = useRef(null)

  // Load data on startup
  useEffect(() => {
    async function initialize() {
      // Load from localStorage first
      const loaded = loadData()
      setMoodEntries(loaded.moodEntries)
      setIsLoaded(true)
      
      // Try to set up file auto-save
      const handleInfo = getFileHandleInfo()
      if (handleInfo && 'showOpenFilePicker' in window) {
        const handle = await openFile()
        if (handle) {
          fileHandleRef.current = handle
          setFileHandle(handle)
          
          // Load data from file if it's newer
          const fileData = await readFile(handle)
          if (fileData?.moodEntries) {
            const fileDate = fileData.lastSaved ? new Date(fileData.lastSaved) : null
            const storageDate = loaded.moodEntries.length > 0 
              ? new Date(Math.max(...loaded.moodEntries.map(e => e.id))) 
              : null
            
            if (!storageDate || (fileDate && fileDate > storageDate)) {
              setMoodEntries(fileData.moodEntries)
              saveData(fileData.moodEntries)
              // Older files may lack some collections, so only replace the ones present
              setExtras((prev) => ({ ...prev, ...pickExtras(fileData) }))
            }
          }
        }
      } else {
        // Auto-setup file on first use
        const handle = await createFile()
        if (handle) {
          fileHandleRef.current = handle
          setFileHandle(handle)
          saveFileHandleInfo(handle)
          await writeFile(handle, {
            moodEntries: loaded.moodEntries,
            ...loadExtras(),
            lastSaved: new Date().toISOString()
          })
        }
      }
    }
    
    initialize()
  }, [])

  // Auto-save to localStorage and file when data changes
  useEffect(() => {
    if (isLoaded) {
      saveData(moodEntries)
      saveExtras(extras)
      saveToFile()
    }
  }, [moodEntries, extras, isLoaded])

  async function saveToFile() {
    const handle = fileHandleRef.current
    if (!handle) return

    setFileStatus('saving')
    const success = await writeFile(handle, {
      moodEntries,
      ...extras,
      lastSaved: new Date().toISOString()
    })
    
    if (success) {
      setFileStatus('saved')
      setTimeout(() => setFileStatus('none'), 2000)
    } else {
      setFileStatus('error')
      setTimeout(() => setFileStatus('none'), 3000)
    }
  }

  async function setupFileHandle() {
    const handle = await createFile()
    if (handle) {
      fileHandleRef.current = handle
      setFileHandle(handle)
      saveFileHandleInfo(handle)
      await saveToFile()
      return true
    }
    return false
  }

  async function loadFromFile() {
    const handle = await openFile()
    if (handle) {
      fileHandleRef.current = handle
      setFileHandle(handle)
      saveFileHandleInfo(handle)
      
      const data = await readFile(handle)
      if (data?.moodEntries) {
        setMoodEntries(data.moodEntries)
        saveData(data.moodEntries)
        setExtras((prev) => ({ ...prev, ...pickExtras(data) }))
        return true
      }
    }
    return false
  }

  // ----- Mood -----
  const addMoodEntry = (entry) => {
    setMoodEntries([...moodEntries, entry])
  }

  const deleteMoodEntry = (id) => {
    setMoodEntries(moodEntries.filter(entry => entry.id !== id))
  }

  // ----- Water, sleep, exercise, food -----
  const addExtra = (key, fields) => {
    setExtras((prev) => ({ ...prev, [key]: [...prev[key], makeEntry(fields)] }))
  }

  const deleteExtra = (key, id) => {
    setExtras((prev) => ({ ...prev, [key]: prev[key].filter((e) => e.id !== id) }))
  }

  const updateExtra = (key, id, patch) => {
    setExtras((prev) => ({
      ...prev,
      [key]: prev[key].map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }))
  }

  const addWaterEntry = (oz) => addExtra('waterEntries', { oz })
  const deleteWaterEntry = (id) => deleteExtra('waterEntries', id)
  const addSleepEntry = (hours) => addExtra('sleepEntries', { hours })
  const deleteSleepEntry = (id) => deleteExtra('sleepEntries', id)
  const addExerciseEntry = (minutes, activity) => addExtra('exerciseEntries', { minutes, activity })
  const deleteExerciseEntry = (id) => deleteExtra('exerciseEntries', id)
  const addFoodEntry = (meal, note) => addExtra('foodEntries', { meal, note })
  const deleteFoodEntry = (id) => deleteExtra('foodEntries', id)
  const addJournalEntry = (text) => addExtra('journalEntries', { text })
  const deleteJournalEntry = (id) => deleteExtra('journalEntries', id)
  const addTodo = (text) => addExtra('todoItems', { text, done: false })
  const toggleTodo = (id) => {
    const item = extras.todoItems.find((t) => t.id === id)
    if (item) updateExtra('todoItems', id, { done: !item.done })
  }
  const deleteTodo = (id) => deleteExtra('todoItems', id)
  const clearCompletedTodos = () => {
    setExtras((prev) => ({ ...prev, todoItems: prev.todoItems.filter((t) => !t.done) }))
  }

  // extraData is optional; any collection it leaves out keeps its current data
  const setAllData = (moodEntries, extraData) => {
    setMoodEntries(moodEntries)
    const picked = pickExtras(extraData)
    if (Object.keys(picked).length) {
      setExtras((prev) => ({ ...prev, ...picked }))
    }
  }

  const exportData = () => {
    const data = {
      moodEntries,
      ...extras,
      exportedAt: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  }

  const importData = (jsonString) => {
    try {
      const data = JSON.parse(jsonString)
      if (data.moodEntries && Array.isArray(data.moodEntries)) {
        setAllData(data.moodEntries, data)
        return true
      }
      return false
    } catch (error) {
      console.error('Error importing data:', error)
      return false
    }
  }

  return (
    <HealthDataContext.Provider
      value={{
        moodEntries,
        addMoodEntry,
        deleteMoodEntry,
        waterEntries: extras.waterEntries,
        addWaterEntry,
        deleteWaterEntry,
        sleepEntries: extras.sleepEntries,
        addSleepEntry,
        deleteSleepEntry,
        exerciseEntries: extras.exerciseEntries,
        addExerciseEntry,
        deleteExerciseEntry,
        foodEntries: extras.foodEntries,
        addFoodEntry,
        deleteFoodEntry,
        journalEntries: extras.journalEntries,
        addJournalEntry,
        deleteJournalEntry,
        todoItems: extras.todoItems,
        addTodo,
        toggleTodo,
        deleteTodo,
        clearCompletedTodos,
        exportData,
        importData,
        setAllData,
        setupFileHandle,
        loadFromFile,
        fileHandle,
        fileStatus,
      }}
    >
      {children}
    </HealthDataContext.Provider>
  )
}

export function useHealthData() {
  const context = useContext(HealthDataContext)
  if (!context) {
    throw new Error('useHealthData must be used within HealthDataProvider')
  }
  return context
}
