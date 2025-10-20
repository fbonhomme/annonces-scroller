import { useState, useEffect, useCallback, useMemo } from 'react'
import { PreferenceManager } from '../services/PreferenceManager'
import { DisplaySettings, DEFAULT_DISPLAY_SETTINGS } from '../models'
import { debounce } from '../utils/debounce'

export interface PreferencesState {
  settings: DisplaySettings
  isLoading: boolean
  error: Error | null
  updateSettings: (updates: Partial<DisplaySettings>) => void
  resetSettings: () => Promise<void>
}

const preferenceManager = new PreferenceManager()

export function usePreferences(): PreferencesState {
  const [settings, setSettings] = useState<DisplaySettings>(
    DEFAULT_DISPLAY_SETTINGS
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const loaded = await preferenceManager.loadSettings()
        setSettings(loaded)
      } catch (err) {
        setError(err as Error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [])

  const debouncedSave = useMemo(
    () =>
      debounce(async (settingsToSave: DisplaySettings) => {
        try {
          await preferenceManager.saveSettings(settingsToSave)
        } catch (err) {
          setError(err as Error)
        }
      }, 500),
    []
  )

  const updateSettings = useCallback(
    (updates: Partial<DisplaySettings>) => {
      setSettings((prev) => {
        const updated = { ...prev, ...updates }
        debouncedSave(updated)
        return updated
      })
    },
    [debouncedSave]
  )

  const resetSettings = useCallback(async () => {
    try {
      await preferenceManager.clearAll()
      setSettings(DEFAULT_DISPLAY_SETTINGS)
    } catch (err) {
      setError(err as Error)
    }
  }, [])

  return {
    settings,
    isLoading,
    error,
    updateSettings,
    resetSettings,
  }
}
