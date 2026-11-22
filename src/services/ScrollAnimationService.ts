/**
 * Scroll Animation Service
 *
 * Provides JavaScript-based scrolling animation using requestAnimationFrame
 * for better compatibility with Android WebView.
 */

export interface ScrollAnimationConfig {
  element: HTMLElement
  speed: number // pixels per second
  direction: 'ltr' | 'rtl'
  containerWidth: number
  textWidth: number
}

export class ScrollAnimationService {
  private animationId: number | null = null
  private startTime: number | null = null
  private element: HTMLElement | null = null
  private config: ScrollAnimationConfig | null = null

  /**
   * Start scrolling animation
   */
  start(config: ScrollAnimationConfig): void {
    this.stop() // Stop any existing animation
    this.config = config
    this.element = config.element
    this.startTime = null

    // Set initial position based on direction (preserve vertical centering)
    if (config.direction === 'rtl') {
      this.element.style.transform = `translate(${config.containerWidth}px, -50%)`
    } else {
      this.element.style.transform = `translate(-${config.textWidth}px, -50%)`
    }

    this.animate()
  }

  /**
   * Animation loop using requestAnimationFrame
   */
  private animate = (): void => {
    if (!this.element || !this.config) return

    const now = performance.now()

    if (!this.startTime) {
      this.startTime = now
    }

    const elapsed = now - this.startTime
    const { speed, direction, containerWidth, textWidth } = this.config

    // Calculate current position based on elapsed time and speed
    const pixelsMoved = (elapsed / 1000) * speed

    let position: number
    if (direction === 'rtl') {
      // Move from right (containerWidth) to left (-textWidth)
      position = containerWidth - pixelsMoved

      // Loop when text completely exits on the left
      if (position < -textWidth) {
        this.startTime = now
        position = containerWidth
      }
    } else {
      // Move from left (-textWidth) to right (containerWidth)
      position = -textWidth + pixelsMoved

      // Loop when text completely exits on the right
      if (position > containerWidth) {
        this.startTime = now
        position = -textWidth
      }
    }

    // Combine horizontal movement with vertical centering
    this.element.style.transform = `translate(${position}px, -50%)`

    // Continue animation
    this.animationId = requestAnimationFrame(this.animate)
  }

  /**
   * Stop the animation
   */
  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
    this.startTime = null
  }

  /**
   * Check if animation is running
   */
  isRunning(): boolean {
    return this.animationId !== null
  }
}
