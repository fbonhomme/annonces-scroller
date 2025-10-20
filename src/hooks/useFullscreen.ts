import { useState, useEffect, useCallback } from 'react'
import { FullscreenService } from '../services/FullscreenService'

export interface FullscreenState {
  isFullscreen: boolean
  isSupported: boolean
  error: Error | null
  enterFullscreen: () => Promise<void>
  exitFullscreen: () => Promise<void>
}

const fullscreenService = new FullscreenService()

export function useFullscreen(): FullscreenState {
  const [isFullscreen, setIsFullscreen] = useState(
    fullscreenService.isFullscreen()
  )
  const [error, setError] = useState<Error | null>(null)

  const isSupported = fullscreenService.isSupported()

  useEffect(() => {
    const cleanup = fullscreenService.onFullscreenChange(setIsFullscreen)
    return cleanup
  }, [])

  const enterFullscreen = useCallback(async () => {
    try {
      await fullscreenService.enter()
      setIsFullscreen(true)
      setError(null)
    } catch (err) {
      setError(err as Error)
    }
  }, [])

  const exitFullscreen = useCallback(async () => {
    try {
      await fullscreenService.exit()
      setIsFullscreen(false)
      setError(null)
    } catch (err) {
      setError(err as Error)
    }
  }, [])

  return {
    isFullscreen,
    isSupported,
    error,
    enterFullscreen,
    exitFullscreen,
  }
}
