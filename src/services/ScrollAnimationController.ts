/**
 * Scroll Animation Controller
 * Feature: 002-scroll-speed-control
 *
 * Controls continuous horizontal loop scrolling using requestAnimationFrame.
 * Supports real-time speed changes and seamless loop wraparound.
 *
 * Maps to FR-009 (immediate speed changes), FR-011 (no glitches),
 * FR-012 (continuous loop), SC-006 (instant updates), SC-008 (seamless loop)
 */

import type {
  IScrollAnimationController,
  ScrollAnimationConfig,
  ScrollPosition,
} from '../../specs/002-scroll-speed-control/contracts/IScrollAnimationController'

/**
 * Internal animation state
 */
interface AnimationState {
  config: ScrollAnimationConfig
  currentPosition: number
  lastTimestamp: number
  frameId: number
  onPositionUpdate: (position: ScrollPosition) => void
}

/**
 * ScrollAnimationController Implementation
 *
 * Uses requestAnimationFrame for smooth 60fps animation with delta-time
 * calculations for consistent speed across different frame rates.
 */
export class ScrollAnimationController implements IScrollAnimationController {
  private animations: Map<number, AnimationState> = new Map()
  private nextAnimationId: number = 1

  /**
   * Start scroll animation
   *
   * @param config - Animation configuration (speed, textWidth, containerWidth)
   * @param onPositionUpdate - Callback invoked each frame with new position
   * @returns Animation ID for later control (stop, updateSpeed)
   *
   * Maps to FR-012 (continuous loop scrolling)
   *
   * @example
   * const animId = controller.start(
   *   { speed: 100, textWidth: 1200, containerWidth: 800 },
   *   (pos) => console.log('Position:', pos.x)
   * );
   */
  start(
    config: ScrollAnimationConfig,
    onPositionUpdate: (position: ScrollPosition) => void
  ): number {
    const animationId = this.nextAnimationId++

    const state: AnimationState = {
      config: { ...config },
      currentPosition: 0,
      lastTimestamp: performance.now(),
      frameId: 0,
      onPositionUpdate,
    }

    // Start animation loop
    const animate = (timestamp: number) => {
      const currentState = this.animations.get(animationId)
      if (!currentState) return // Animation was stopped

      // Calculate delta time in seconds
      const deltaTime = (timestamp - currentState.lastTimestamp) / 1000

      // Calculate next position with wraparound
      const newPosition = this.calculateNextPosition(
        currentState.currentPosition,
        deltaTime,
        currentState.config.speed,
        currentState.config.textWidth
      )

      // Update state
      currentState.currentPosition = newPosition
      currentState.lastTimestamp = timestamp

      // Notify callback
      currentState.onPositionUpdate({
        x: newPosition,
        timestamp,
      })

      // Schedule next frame
      currentState.frameId = requestAnimationFrame(animate)
    }

    // Store state and start
    this.animations.set(animationId, state)
    state.frameId = requestAnimationFrame(animate)

    return animationId
  }

  /**
   * Stop scroll animation
   *
   * @param animationId - ID returned from start()
   *
   * @example
   * controller.stop(animId);
   */
  stop(animationId: number): void {
    const state = this.animations.get(animationId)
    if (!state) return

    // Cancel animation frame
    if (state.frameId) {
      cancelAnimationFrame(state.frameId)
    }

    // Remove from active animations
    this.animations.delete(animationId)
  }

  /**
   * Update scroll speed during active animation
   *
   * No visual glitches - position continues smoothly from current point.
   *
   * @param animationId - Active animation ID
   * @param newSpeed - New speed in pixels per second (50-300)
   *
   * Maps to FR-009, FR-011 (speed changes without interruption), SC-001 (<1s), SC-006 (instant)
   *
   * @example
   * controller.updateSpeed(animId, 200); // Change to 2x speed
   */
  updateSpeed(animationId: number, newSpeed: number): void {
    const state = this.animations.get(animationId)
    if (!state) return

    // Update speed in config - animation loop will use new speed on next frame
    state.config.speed = newSpeed

    // No need to restart animation - seamless speed change
  }

  /**
   * Check if animation is currently running
   *
   * @param animationId - Animation ID to check
   * @returns true if animation is active
   *
   * @example
   * if (controller.isRunning(animId)) {
   *   console.log('Animation is active');
   * }
   */
  isRunning(animationId: number): boolean {
    return this.animations.has(animationId)
  }

  /**
   * Calculate next position for seamless loop
   *
   * Implements wraparound logic: when text scrolls completely off-screen,
   * position wraps back to start for continuous loop effect.
   *
   * @param currentPosition - Current X offset (negative = leftward scroll)
   * @param deltaTime - Time since last update in seconds
   * @param speed - Current speed in pixels per second
   * @param textWidth - Total text width for wraparound calculation
   * @returns New position with loop wraparound applied
   *
   * Maps to FR-012 (continuous loop), SC-008 (seamless transitions)
   *
   * @example
   * // Text scrolling left at 100 px/s, 16ms frame time
   * const newPos = controller.calculateNextPosition(-500, 0.016, 100, 1200);
   * // newPos = -501.6 (moved 1.6 pixels left)
   *
   * // When text scrolls off screen completely:
   * const wrappedPos = controller.calculateNextPosition(-1200, 0.016, 100, 1200);
   * // wrappedPos = -1.6 (wrapped around to start)
   */
  calculateNextPosition(
    currentPosition: number,
    deltaTime: number,
    speed: number,
    textWidth: number
  ): number {
    // Calculate movement distance for this frame
    const deltaPosition = speed * deltaTime

    // Move left (negative direction)
    let newPosition = currentPosition - deltaPosition

    // Wraparound for continuous loop
    // When text has scrolled completely past (position <= -textWidth),
    // wrap back to start position (0)
    if (newPosition <= -textWidth) {
      newPosition += textWidth
    }

    return newPosition
  }

  /**
   * Stop all active animations
   * Useful for cleanup on unmount
   */
  stopAll(): void {
    for (const animationId of this.animations.keys()) {
      this.stop(animationId)
    }
  }
}

/**
 * Singleton instance for application-wide use
 */
export const scrollAnimationController = new ScrollAnimationController()
