/**
 * Scroll Animation Controller Contract
 *
 * Controls continuous horizontal loop scrolling animation
 * Maps to FR-009 (immediate speed changes), FR-011 (no glitches during speed change),
 * FR-012 (continuous loop), SC-006 (instant speed updates), SC-008 (seamless loop)
 */

export interface ScrollAnimationConfig {
  speed: number; // pixels per second (50-300)
  textWidth: number; // total width of text to scroll
  containerWidth: number; // visible area width
}

export interface ScrollPosition {
  x: number; // current horizontal offset (negative for leftward scroll)
  timestamp: number; // ms since epoch
}

export interface IScrollAnimationController {
  /**
   * Start scroll animation
   * @param config - Animation configuration
   * @param onPositionUpdate - Callback invoked each frame with new position
   * @returns Animation ID for cancellation
   */
  start(
    config: ScrollAnimationConfig,
    onPositionUpdate: (position: ScrollPosition) => void
  ): number;

  /**
   * Stop scroll animation
   * @param animationId - ID returned from start()
   */
  stop(animationId: number): void;

  /**
   * Update scroll speed during active animation
   * @param animationId - Active animation ID
   * @param newSpeed - New speed in pixels per second
   * @performance Must apply within 1 second (SC-001)
   * @requirement No visual glitches (FR-011)
   */
  updateSpeed(animationId: number, newSpeed: number): void;

  /**
   * Check if animation is currently running
   * @param animationId - Animation ID to check
   * @returns true if animation is active
   */
  isRunning(animationId: number): boolean;

  /**
   * Calculate next position for seamless loop
   * @param currentPosition - Current X offset
   * @param deltaTime - Time since last update (seconds)
   * @param speed - Current speed (px/s)
   * @param textWidth - Total text width for wraparound
   * @returns New position with loop wraparound applied
   */
  calculateNextPosition(
    currentPosition: number,
    deltaTime: number,
    speed: number,
    textWidth: number
  ): number;
}
