import { Preferences } from '@capacitor/preferences'
import {
  DisplaySettings,
  DEFAULT_DISPLAY_SETTINGS,
  validateDisplaySettings,
  migrateSettings,
  STORAGE_KEYS,
} from '../models'

export class PreferenceManager {
  async loadSettings(): Promise<DisplaySettings> {
    try {
      const { value } = await Preferences.get({
        key: STORAGE_KEYS.DISPLAY_SETTINGS,
      })

      if (value) {
        const stored = JSON.parse(value)
        const migrated = migrateSettings(stored)

        const validation = validateDisplaySettings(migrated)
        if (!validation.valid) {
          console.warn(
            'Stored settings invalid, using defaults:',
            validation.error
          )
          return DEFAULT_DISPLAY_SETTINGS
        }

        return migrated
      }

      return DEFAULT_DISPLAY_SETTINGS
    } catch (error) {
      console.error('Failed to load settings:', error)
      return DEFAULT_DISPLAY_SETTINGS
    }
  }

  async saveSettings(settings: DisplaySettings): Promise<void> {
    try {
      const validation = validateDisplaySettings(settings)
      if (!validation.valid) {
        throw new Error(`Invalid settings: ${validation.error}`)
      }

      const toSave = {
        ...settings,
        lastUpdated: Date.now(),
      }

      await Preferences.set({
        key: STORAGE_KEYS.DISPLAY_SETTINGS,
        value: JSON.stringify(toSave),
      })
    } catch (error) {
      console.error('Failed to save settings:', error)
      throw error
    }
  }

  async loadLastText(): Promise<string | null> {
    try {
      const { value } = await Preferences.get({
        key: STORAGE_KEYS.LAST_TEXT,
      })
      return value
    } catch (error) {
      console.error('Failed to load last text:', error)
      return null
    }
  }

  async saveLastText(text: string): Promise<void> {
    try {
      await Preferences.set({
        key: STORAGE_KEYS.LAST_TEXT,
        value: text,
      })
    } catch (error) {
      console.error('Failed to save last text:', error)
      throw error
    }
  }

  async clearAll(): Promise<void> {
    try {
      await Preferences.remove({ key: STORAGE_KEYS.DISPLAY_SETTINGS })
      await Preferences.remove({ key: STORAGE_KEYS.LAST_TEXT })
    } catch (error) {
      console.error('Failed to clear preferences:', error)
      throw error
    }
  }

  async isStorageAvailable(): Promise<boolean> {
    try {
      const testKey = '__storage_test__'
      await Preferences.set({ key: testKey, value: 'test' })
      await Preferences.remove({ key: testKey })
      return true
    } catch {
      return false
    }
  }
}
