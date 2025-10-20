import { createContext, useState, useCallback, useEffect } from 'react'
import {
  SessionState,
  DEFAULT_SESSION_STATE,
  DisplaySettings,
} from './models'
import { useFullscreen } from './hooks/useFullscreen'
import { usePreferences } from './hooks/usePreferences'
import { useScrollSpeed } from './hooks/useScrollSpeed'
import { TextInputContainer } from './components/TextInputContainer/TextInputContainer'
import { ScrollDisplay } from './components/ScrollDisplay/ScrollDisplay'
import { SpeedControl } from './components/SpeedControl'
import './App.css'

// App Context
export interface AppContextType {
  sessionState: SessionState
  updateText: (text: string) => void
  updateSettings: (settings: Partial<DisplaySettings>) => void
  enterFullscreen: () => Promise<void>
  exitFullscreen: () => Promise<void>
  toggleSettings: () => void
  clearError: () => void
}

export const AppContext = createContext<AppContextType | null>(null)

function App() {
  const [sessionState, setSessionState] =
    useState<SessionState>(DEFAULT_SESSION_STATE)

  const { isFullscreen, enterFullscreen: enterFS, exitFullscreen: exitFS } = useFullscreen()
  const { settings, isLoading, updateSettings: updatePrefs } = usePreferences()
  const { speedSetting, updateSpeed, isLoading: isSpeedLoading } = useScrollSpeed()

  // Load settings when preferences are loaded
  useEffect(() => {
    if (!isLoading) {
      setSessionState((prev) => ({
        ...prev,
        activeSettings: settings,
      }))
    }
  }, [isLoading, settings])

  // Sync fullscreen state
  useEffect(() => {
    setSessionState((prev) => ({
      ...prev,
      isFullscreen,
    }))
  }, [isFullscreen])

  const updateText = useCallback((text: string) => {
    setSessionState((prev) => ({
      ...prev,
      activeText: {
        value: text,
        length: text.length,
        lastModified: Date.now(),
      },
    }))
  }, [])

  const updateSettings = useCallback(
    (updates: Partial<DisplaySettings>) => {
      updatePrefs(updates)
    },
    [updatePrefs]
  )

  const enterFullscreen = useCallback(async () => {
    await enterFS()
  }, [enterFS])

  const exitFullscreen = useCallback(async () => {
    await exitFS()
  }, [exitFS])

  const toggleSettings = useCallback(() => {
    setSessionState((prev) => ({
      ...prev,
      showSettings: !prev.showSettings,
    }))
  }, [])

  const clearError = useCallback(() => {
    setSessionState((prev) => ({
      ...prev,
      error: null,
    }))
  }, [])

  const contextValue: AppContextType = {
    sessionState,
    updateText,
    updateSettings,
    enterFullscreen,
    exitFullscreen,
    toggleSettings,
    clearError,
  }

  if (isLoading || isSpeedLoading) {
    return (
      <div className="loading">
        <p>Loading preferences...</p>
      </div>
    )
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="app">
        {!isFullscreen ? (
          <div className="input-view">
            <h1>Text Scroller</h1>
            <p className="subtitle">
              Enter your text to display in full-screen scrolling mode
            </p>
            <TextInputContainer />
          </div>
        ) : (
          <>
            <ScrollDisplay speed={speedSetting.pixelsPerSecond} />
            <SpeedControl
              value={speedSetting.multiplier}
              onChange={updateSpeed}
              placement="bottom-right"
            />
          </>
        )}
        {sessionState.error && (
          <div className="error-toast">
            <p>{sessionState.error.message}</p>
            <button onClick={clearError}>Dismiss</button>
          </div>
        )}
      </div>
    </AppContext.Provider>
  )
}

export default App
