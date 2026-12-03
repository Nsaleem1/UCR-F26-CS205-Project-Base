import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { loadData, saveData, saveFileHandleInfo, getFileHandleInfo } from '../utils/storage'
import { createFile, openFile, writeFile, readFile } from '../utils/fileOperations'

const HealthDataContext = createContext()

// Water entries get their own localStorage key so utils/storage.js stays untouched
const WATER_KEY = 'waterEntries'

function loadWater() {
  try {
    const raw = localStorage.getItem(WATER_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveWater(entries) {
  try {
    localStorage.setItem(WATER_KEY, JSON.stringify(entries))
  } catch (error) {
    console.error('Error saving water entries:', error)
  }
}

export function HealthDataProvider({ children }) {
  const [moodEntries, setMoodEntries] = useState([])
  const [waterEntries, setWaterEntries] = useState(loadWater)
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
              // Older files have no water data, so only replace it when present
              if (Array.isArray(fileData.waterEntries)) {
                setWaterEntries(fileData.waterEntries)
                saveWater(fileData.waterEntries)
              }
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
            waterEntries: loadWater(),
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
      saveWater(waterEntries)
      saveToFile()
    }
  }, [moodEntries, waterEntries, isLoaded])

  async function saveToFile() {
    const handle = fileHandleRef.current
    if (!handle) return

    setFileStatus('saving')
    const success = await writeFile(handle, {
      moodEntries,
      waterEntries,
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
        if (Array.isArray(data.waterEntries)) {
          setWaterEntries(data.waterEntries)
          saveWater(data.waterEntries)
        }
        return true
      }
    }
    return false
  }

  const addMoodEntry = (entry) => {
    setMoodEntries([...moodEntries, entry])
  }

  const deleteMoodEntry = (id) => {
    setMoodEntries(moodEntries.filter(entry => entry.id !== id))
  }

  const addWaterEntry = (oz) => {
    const now = new Date()
    setWaterEntries(prev => [
      ...prev,
      {
        id: now.getTime(),
        oz,
        timestamp: now.toISOString(),
        time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        date: now.toLocaleDateString(),
      },
    ])
  }

  const deleteWaterEntry = (id) => {
    setWaterEntries(prev => prev.filter(entry => entry.id !== id))
  }

  const setAllData = (moodEntries, waterEntries) => {
    setMoodEntries(moodEntries)
    if (Array.isArray(waterEntries)) setWaterEntries(waterEntries)
  }

  const exportData = () => {
    const data = {
      moodEntries,
      waterEntries,
      exportedAt: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  }

  const importData = (jsonString) => {
    try {
      const data = JSON.parse(jsonString)
      if (data.moodEntries && Array.isArray(data.moodEntries)) {
        // Exports made before the water tab have no waterEntries; keep current water data then
        setAllData(data.moodEntries, data.waterEntries)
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
        waterEntries,
        addWaterEntry,
        deleteWaterEntry,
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