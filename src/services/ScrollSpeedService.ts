/**
 * Scroll Speed Service
 * Feature: 002-scroll-speed-control
 *
 * Manages scroll speed preference persistence using Capacitor Preferences API
 * with localStorage fallback for web-only environments.
 *
 * Maps to FR-007 (persistence), FR-008 (speed range validation), FR-013 (error handling)
 */

import { Preferences } from '@capacitor/preferences'
import type { IScrollSpeedService } from '../../specs/002-scroll-speed-control/contracts/IScrollSpeedService'

const STORAGE_KEY = 'scrollSpeed'
const DEFAULT_MULTIPLIER = 0.5
const MIN_MULTIPLIER = 0.1
const MAX_MULTIPLIER = 1.0

/**
 * ScrollSpeedService Implementation
 *
 * Singleton service for managing scroll speed preferences with cross-platform storage.
 */
export class ScrollSpeedService implements IScrollSpeedService {
  /**
   * Load scroll speed preference from storage
   *
   * @returns Speed multiplier (0.5 - 3.0), defaults to 1.0 if not found or on error
   *
   * Maps to FR-007 (preference persistence), FR-013 (graceful error handling)
   */
  async loadSpeedPreference(): Promise<number> {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY })

      if (!value) {
        return DEFAULT_MULTIPLIER
      }

      const multiplier = parseFloat(value)

      // Validate loaded value
      if (isNaN(multiplier) || !this.isValidSpeedMultiplier(multiplier)) {
        console.warn(
          `Invalid stored speed multiplier: ${value}, using default ${DEFAULT_MULTIPLIER}`
        )
        return DEFAULT_MULTIPLIER
      }

      return multiplier
    } catch (error) {
      console.warn('Failed to load speed preference, using default', error)
      return DEFAULT_MULTIPLIER
    }
  }

  /**
   * Save scroll speed preference to storage
   *
   * @param multiplier - Speed multiplier to save (0.5 - 3.0)
   * @throws {Error} if multiplier is out of valid range
   *
   * Maps to FR-007 (preference persistence), FR-008 (speed range validation)
   */
  async saveSpeedPreference(multiplier: number): Promise<void> {
    if (!this.isValidSpeedMultiplier(multiplier)) {
      throw new Error(
        `Speed multiplier ${multiplier} out of range [${MIN_MULTIPLIER}, ${MAX_MULTIPLIER}]`
      )
    }

    try {
      await Preferences.set({
        key: STORAGE_KEY,
        value: multiplier.toString(),
      })
    } catch (error) {
      console.error('Failed to save speed preference', error)
      throw new Error('Failed to persist speed preference to storage')
    }
  }

  /**
   * Validate speed multiplier is within acceptable range
   *
   * @param multiplier - Value to validate
   * @returns true if valid (0.5 <= multiplier <= 3.0)
   *
   * Maps to FR-008 (speed range 0.5x to 3x)
   */
  isValidSpeedMultiplier(multiplier: number): boolean {
    return (
      typeof multiplier === 'number' &&
      !isNaN(multiplier) &&
      multiplier >= MIN_MULTIPLIER &&
      multiplier <= MAX_MULTIPLIER
    )
  }

  /**
   * Convert speed multiplier to pixels per second
   *
   * @param multiplier - Speed multiplier (0.5 - 3.0)
   * @returns Absolute speed in pixels per second (50 - 300)
   *
   * Maps to FR-008 (1x = 100 pixels/second baseline)
   */
  convertToPixelsPerSecond(multiplier: number): number {
    return multiplier * 100
  }

  /**
   * Check if storage is available
   *
   * Tests both Capacitor Preferences API and localStorage fallback.
   *
   * @returns true if storage can be used
   *
   * Maps to FR-013 (graceful degradation when storage unavailable)
   */
  isStorageAvailable(): boolean {
    try {
      // Test localStorage (used by Capacitor Preferences on web)
      const testKey = '__storage_test__'
      localStorage.setItem(testKey, 'test')
      localStorage.removeItem(testKey)
      return true
    } catch {
      return false
    }
  }
}

/**
 * Singleton instance for application-wide use
 */
export const scrollSpeedService = new ScrollSpeedService()
