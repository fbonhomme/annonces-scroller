import { ScrollSpeed, calculateScrollDuration } from '../models'

export interface AnimationSettings {
  duration: number
  timingFunction: string
  willChange: string
  useHardwareAccel: boolean
}

export class ScrollController {
  calculateDuration(textLength: number, speed: ScrollSpeed): number {
    return calculateScrollDuration(textLength, speed)
  }

  startFPSMonitoring(onFPSUpdate: (fps: number) => void): () => void {
    let frameCount = 0
    let lastTime = performance.now()
    let animationId: number

    const measureFPS = (currentTime: number) => {
      frameCount++

      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime))
        onFPSUpdate(fps)

        if (fps < 60) {
          console.warn(`Performance warning: ${fps} FPS (target: 60)`)
        }

        frameCount = 0
        lastTime = currentTime
      }

      animationId = requestAnimationFrame(measureFPS)
    }

    animationId = requestAnimationFrame(measureFPS)

    return () => cancelAnimationFrame(animationId)
  }

  getOptimalAnimationSettings(
    textLength: number,
    _screenWidth: number
  ): AnimationSettings {
    const duration = this.calculateDuration(textLength, ScrollSpeed.MEDIUM)

    return {
      duration,
      timingFunction: 'linear',
      willChange: 'transform',
      useHardwareAccel: true,
    }
  }
}
