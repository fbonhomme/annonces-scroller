import { useState, useEffect, useCallback, useMemo } from 'react'
import { ScrollController } from '../services/ScrollController'
import { DisplaySettings } from '../models'

export interface ScrollAnimationState {
  duration: number
  isAnimating: boolean
  currentFPS: number
  startAnimation: () => void
  stopAnimation: () => void
}

export function useScrollAnimation(
  text: string,
  settings: DisplaySettings,
  customSpeed?: number
): ScrollAnimationState {
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentFPS, setCurrentFPS] = useState(0)

  const scrollController = useMemo(() => new ScrollController(), [])

  const duration = useMemo(() => {
    // If custom speed is provided (in pixels per second), calculate duration based on that
    if (customSpeed !== undefined && customSpeed > 0) {
      // For now, use a simplified calculation: base duration / speed multiplier
      // This assumes the base duration corresponds to 100 px/s (1x speed)
      const baseDuration = scrollController.calculateDuration(text.length, settings.scrollSpeed)
      const speedMultiplier = customSpeed / 100 // Convert px/s to multiplier
      return baseDuration / speedMultiplier
    }

    // Otherwise, use the default calculation
    return scrollController.calculateDuration(text.length, settings.scrollSpeed)
  }, [text.length, settings.scrollSpeed, customSpeed, scrollController])

  useEffect(() => {
    if (isAnimating) {
      const cleanup = scrollController.startFPSMonitoring(setCurrentFPS)
      return cleanup
    }
  }, [isAnimating, scrollController])

  const startAnimation = useCallback(() => {
    setIsAnimating(true)
  }, [])

  const stopAnimation = useCallback(() => {
    setIsAnimating(false)
    setCurrentFPS(0)
  }, [])

  return {
    duration,
    isAnimating,
    currentFPS,
    startAnimation,
    stopAnimation,
  }
}
