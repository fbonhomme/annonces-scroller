/**
 * Scroll Speed Control Data Models
 * Feature: 002-scroll-speed-control
 *
 * Core data structures for adjustable scroll speed functionality including
 * speed settings, text measurement, animation state, and UI overlay state.
 */

/**
 * ScrollSpeedSetting
 *
 * Represents the user's preferred scroll speed multiplier value,
 * persisted in localStorage/Capacitor Preferences.
 *
 * @property multiplier - Speed multiplier relative to base speed (100px/s)
 *                        Range: 0.5 to 3.0, Default: 1.0
 * @property pixelsPerSecond - Calculated absolute speed (multiplier * 100)
 * @property lastUpdated - ISO 8601 timestamp of last update
 */
export interface ScrollSpeedSetting {
  /**
   * Speed multiplier relative to base speed (100px/s)
   * @minimum 0.5
   * @maximum 3.0
   * @default 1.0
   */
  multiplier: number

  /**
   * Calculated absolute speed in pixels per second
   * @computed multiplier * 100
   * @readonly
   */
  readonly pixelsPerSecond: number

  /**
   * Timestamp when preference was last updated
   * @format ISO 8601 string
   */
  lastUpdated: string
}

/**
 * TextDisplayMeasurement
 *
 * Represents calculated dimensions of single-line text and display area
 * to determine scroll necessity.
 *
 * @property textWidth - Width of rendered text in pixels
 * @property containerWidth - Width of available display container in pixels
 * @property requiresScrolling - Whether scrolling is required (computed)
 * @property font - CSS font string (e.g., "48px Arial")
 * @property text - Raw text content being measured
 * @property measuredAt - ISO 8601 timestamp of measurement
 */
export interface TextDisplayMeasurement {
  /**
   * Width of rendered text in pixels
   * @minimum 0
   */
  textWidth: number

  /**
   * Width of available display container in pixels
   * @minimum 0
   */
  containerWidth: number

  /**
   * Whether scrolling is required
   * @computed textWidth > containerWidth
   * @readonly
   */
  readonly requiresScrolling: boolean

  /**
   * Font specification used for measurement
   * @format CSS font string (e.g., "48px Arial")
   */
  font: string

  /**
   * Raw text content being measured
   */
  text: string

  /**
   * Timestamp of measurement
   * @format ISO 8601 string
   */
  measuredAt: string
}

/**
 * ScrollAnimationState
 *
 * Represents current state of scrolling animation including position,
 * speed, and active status.
 *
 * @property isActive - Whether scrolling is currently active
 * @property currentPosition - Current horizontal offset in pixels (negative = leftward)
 * @property currentSpeed - Current speed in pixels per second
 * @property animationFrameId - RequestAnimationFrame ID for cancellation
 * @property lastUpdateTime - Timestamp of last position update (ms)
 * @property direction - Direction of scroll ('left' or 'paused')
 */
export interface ScrollAnimationState {
  /**
   * Whether scrolling is currently active
   */
  isActive: boolean

  /**
   * Current horizontal offset in pixels
   * Negative value indicates leftward scroll
   * @minimum -Infinity (wraps around for continuous loop)
   */
  currentPosition: number

  /**
   * Current speed in pixels per second
   * @computed ScrollSpeedSetting.pixelsPerSecond
   */
  currentSpeed: number

  /**
   * RequestAnimationFrame ID for cancellation
   * @nullable
   */
  animationFrameId: number | null

  /**
   * Timestamp of last position update (ms)
   * Used for delta calculations
   */
  lastUpdateTime: number

  /**
   * Direction of scroll
   */
  direction: 'left' | 'paused'
}

/**
 * SpeedControlOverlay
 *
 * Represents UI state for the always-visible speed control overlay.
 *
 * @property isVisible - Whether overlay is visible (always true per spec)
 * @property position - CSS position type ('fixed' or 'absolute')
 * @property placement - Placement on screen
 * @property opacity - Opacity for non-intrusive display (0.3 to 1.0)
 * @property sliderValue - Current slider value (synced with multiplier)
 * @property isInteracting - Whether user is currently interacting with slider
 */
export interface SpeedControlOverlay {
  /**
   * Whether overlay is visible
   * @default true (always visible per spec)
   */
  isVisible: boolean

  /**
   * CSS position type
   * @default 'fixed'
   */
  position: 'fixed' | 'absolute'

  /**
   * Placement on screen
   * @default 'bottom-right'
   */
  placement: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

  /**
   * Opacity for non-intrusive display
   * @minimum 0.3
   * @maximum 1.0
   * @default 0.8
   */
  opacity: number

  /**
   * Current slider value (0.5 to 3.0)
   * Synced with ScrollSpeedSetting.multiplier
   */
  sliderValue: number

  /**
   * Whether user is currently interacting with slider
   */
  isInteracting: boolean
}

/**
 * Factory Functions
 */

/**
 * Create a new ScrollSpeedSetting with validated multiplier
 *
 * @param multiplier - Speed multiplier (0.5 to 3.0), defaults to 1.0
 * @returns ScrollSpeedSetting with clamped and rounded multiplier
 *
 * @example
 * createScrollSpeedSetting(1.5) // { multiplier: 1.5, pixelsPerSecond: 150, ... }
 * createScrollSpeedSetting(5.0) // { multiplier: 3.0, pixelsPerSecond: 300, ... } (clamped)
 */
export function createScrollSpeedSetting(
  multiplier: number = 0.5
): ScrollSpeedSetting {
  const clampedMultiplier = Math.max(0.1, Math.min(1.0, multiplier))
  return {
    multiplier: Math.round(clampedMultiplier * 10) / 10,
    get pixelsPerSecond() {
      return this.multiplier * 100
    },
    lastUpdated: new Date().toISOString(),
  }
}

/**
 * Create a new ScrollAnimationState
 *
 * @param isActive - Whether scrolling should be active
 * @param speed - Speed in pixels per second
 * @returns ScrollAnimationState with initial values
 *
 * @example
 * createScrollAnimationState(true, 150) // Active scrolling at 150 px/s
 * createScrollAnimationState(false, 100) // Paused
 */
export function createScrollAnimationState(
  isActive: boolean,
  speed: number
): ScrollAnimationState {
  return {
    isActive,
    currentPosition: 0,
    currentSpeed: speed,
    animationFrameId: null,
    lastUpdateTime: Date.now(),
    direction: isActive ? 'left' : 'paused',
  }
}

/**
 * Validation Utilities
 */

/**
 * Validate scroll speed multiplier
 *
 * @param multiplier - Speed multiplier to validate
 * @throws {Error} if multiplier out of range [0.5, 3.0]
 *
 * @example
 * validateSpeedMultiplier(1.5) // OK
 * validateSpeedMultiplier(0.3) // Throws error
 */
export function validateSpeedMultiplier(multiplier: number): void {
  if (multiplier < 0.1 || multiplier > 1.0) {
    throw new Error(`Speed multiplier ${multiplier} out of range [0.1, 1.0]`)
  }
}

/**
 * Validate text measurement accuracy
 *
 * @param measurement - TextDisplayMeasurement to validate
 * @throws {Error} if measurement seems invalid
 *
 * @example
 * validateTextMeasurement({ textWidth: 1200, containerWidth: 800, ... }) // OK
 * validateTextMeasurement({ textWidth: -10, containerWidth: 800, ... }) // Throws error
 */
export function validateTextMeasurement(
  measurement: TextDisplayMeasurement
): void {
  if (measurement.textWidth < 0 || measurement.containerWidth < 0) {
    throw new Error('Width values must be non-negative')
  }
  if (!measurement.font || measurement.font.trim() === '') {
    throw new Error('Font specification required for measurement')
  }
}

/**
 * Validate scroll speed accuracy (SC-010)
 *
 * @param actual - Actual measured speed in pixels per second
 * @param expected - Expected speed in pixels per second
 * @returns true if within ±5% of target
 *
 * @example
 * validateSpeedAccuracy(98, 100) // true (within 5%)
 * validateSpeedAccuracy(80, 100) // false (outside 5%)
 */
export function validateSpeedAccuracy(
  actual: number,
  expected: number
): boolean {
  const tolerance = expected * 0.05 // 5%
  return Math.abs(actual - expected) <= tolerance
}

/**
 * Type Guards
 */

/**
 * Type guard for ScrollSpeedSetting
 *
 * @param obj - Object to check
 * @returns true if obj is a valid ScrollSpeedSetting
 */
export function isScrollSpeedSetting(obj: unknown): obj is ScrollSpeedSetting {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'multiplier' in obj &&
    typeof obj.multiplier === 'number' &&
    'pixelsPerSecond' in obj &&
    typeof obj.pixelsPerSecond === 'number'
  )
}

/**
 * Type guard for TextDisplayMeasurement
 *
 * @param obj - Object to check
 * @returns true if obj is a valid TextDisplayMeasurement
 */
export function isTextDisplayMeasurement(
  obj: unknown
): obj is TextDisplayMeasurement {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'textWidth' in obj &&
    'containerWidth' in obj &&
    'requiresScrolling' in obj
  )
}
