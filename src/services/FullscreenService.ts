import { StatusBar } from '@capacitor/status-bar'

/**
 * Android full-screen: hides/shows the status bar.
 * The navigation bar is hidden natively by immersive mode in MainActivity.
 */
export class FullscreenService {
  async enter(): Promise<void> {
    await StatusBar.hide()
  }

  async exit(): Promise<void> {
    await StatusBar.show()
  }
}
