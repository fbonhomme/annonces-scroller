import { Capacitor } from '@capacitor/core'
import { StatusBar } from '@capacitor/status-bar'

export class FullscreenService {
  async enter(): Promise<void> {
    if (Capacitor.getPlatform() === 'android') {
      // Hide Android status bar
      await StatusBar.hide()
    } else if (this.isSupported()) {
      // Use web Fullscreen API
      try {
        const element = document.documentElement
        await element.requestFullscreen()
      } catch (error) {
        throw new Error('Fullscreen request denied')
      }
    } else {
      throw new Error('Fullscreen not supported on this device')
    }
  }

  async exit(): Promise<void> {
    if (Capacitor.getPlatform() === 'android') {
      // Show Android status bar
      await StatusBar.show()
    } else if (this.isFullscreen()) {
      await document.exitFullscreen()
    }
  }

  isFullscreen(): boolean {
    if (Capacitor.getPlatform() === 'android') {
      // On Android, we consider it fullscreen if status bar is hidden
      // This is a simplified check
      return true // StatusBar state not directly queryable
    }
    return !!document.fullscreenElement
  }

  isSupported(): boolean {
    return !!document.documentElement.requestFullscreen
  }

  onFullscreenChange(callback: (isFullscreen: boolean) => void): () => void {
    const handler = () => {
      callback(this.isFullscreen())
    }

    document.addEventListener('fullscreenchange', handler)

    return () => {
      document.removeEventListener('fullscreenchange', handler)
    }
  }
}
