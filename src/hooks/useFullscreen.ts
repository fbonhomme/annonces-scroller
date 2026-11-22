import { useState, useEffect, useCallback } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { FullscreenService } from '../services/FullscreenService'

export interface FullscreenState {
  isFullscreen: boolean
  error: Error | null
  enterFullscreen: () => Promise<void>
  exitFullscreen: () => Promise<void>
}

const fullscreenService = new FullscreenService()

export function useFullscreen(): FullscreenState {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState<Error | null>(null)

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

  // Android back button: leave the scroll display, or exit the app from the input view
  useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      if (isFullscreen) {
        exitFullscreen()
      } else {
        CapacitorApp.exitApp()
      }
    })
    return () => {
      listener.then((handle) => handle.remove())
    }
  }, [isFullscreen, exitFullscreen])

  return {
    isFullscreen,
    error,
    enterFullscreen,
    exitFullscreen,
  }
}
