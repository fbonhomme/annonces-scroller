/**
 * useScrollSpeed Hook
 * Feature: 002-scroll-speed-control
 *
 * React hook for managing scroll speed preference with persistent storage.
 * Loads speed on mount and provides function to update and persist changes.
 *
 * Maps to US1 (adjust scroll speed), FR-007 (persistence), FR-008 (speed range)
 */

import { useState, useEffect } from 'react'
import { scrollSpeedService } from '../services/ScrollSpeedService'
import {
  createScrollSpeedSetting,
  type ScrollSpeedSetting,
} from '../models/ScrollSpeedControl'

/**
 * Hook return type
 */
export interface UseScrollSpeedResult {
  /**
   * Current speed setting with multiplier and pixelsPerSecond
   */
  speedSetting: ScrollSpeedSetting

  /**
   * Update speed and persist to storage
   * @param multiplier - New speed multiplier (0.5 - 3.0)
   */
  updateSpeed: (multiplier: number) => Promise<void>

  /**
   * Whether the initial preference is still loading
   */
  isLoading: boolean
}

/**
 * Custom hook for scroll speed management
 *
 * @returns Speed setting, update function, and loading state
 *
 * @example
 * function MyComponent() {
 *   const { speedSetting, updateSpeed, isLoading } = useScrollSpeed();
 *
 *   if (isLoading) return <div>Loading...</div>;
 *
 *   return (
 *     <div>
 *       <p>Current speed: {speedSetting.multiplier}x</p>
 *       <button onClick={() => updateSpeed(1.5)}>Set to 1.5x</button>
 *     </div>
 *   );
 * }
 */
export function useScrollSpeed(): UseScrollSpeedResult {
  const [speedSetting, setSpeedSetting] = useState<ScrollSpeedSetting>(
    createScrollSpeedSetting(0.5)
  )
  const [isLoading, setIsLoading] = useState(true)

  // Load preference on mount (T020)
  useEffect(() => {
    let mounted = true

    scrollSpeedService
      .loadSpeedPreference()
      .then((multiplier) => {
        if (mounted) {
          setSpeedSetting(createScrollSpeedSetting(multiplier))
        }
      })
      .catch((error) => {
        console.error('Failed to load speed preference', error)
        // Keep default value (1.0)
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, [])

  // Update speed and persist (T021)
  const updateSpeed = async (multiplier: number): Promise<void> => {
    const newSetting = createScrollSpeedSetting(multiplier)
    setSpeedSetting(newSetting)

    try {
      await scrollSpeedService.saveSpeedPreference(multiplier)
    } catch (error) {
      console.error('Failed to save speed preference', error)
      // Speed is still updated in UI even if persistence fails (graceful degradation)
    }
  }

  // Return hook result (T022)
  return {
    speedSetting,
    updateSpeed,
    isLoading,
  }
}
