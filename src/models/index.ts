// Core entities
export type { TextContent, ValidationResult as TextValidationResult } from './TextContent'
export type { DisplaySettings, ValidationResult as SettingsValidationResult } from './DisplaySettings'
export type { SessionState, AppError } from './SessionState'
export type {
  ScrollSpeedSetting,
  TextDisplayMeasurement,
  ScrollAnimationState,
  SpeedControlOverlay,
} from './ScrollSpeedControl'

// Enums
export { ScrollSpeed, ScrollDirection } from './DisplaySettings'
export { ErrorCode } from './SessionState'

// Constants
export {
  DEFAULT_TEXT_CONTENT,
  validateTextContent,
} from './TextContent'

export {
  DEFAULT_DISPLAY_SETTINGS,
  validateDisplaySettings,
  calculateScrollDuration,
  migrateSettings,
} from './DisplaySettings'

export { DEFAULT_SESSION_STATE } from './SessionState'

// Scroll Speed Control utilities
export {
  createScrollSpeedSetting,
  createScrollAnimationState,
  validateSpeedMultiplier,
  validateTextMeasurement,
  validateSpeedAccuracy,
  isScrollSpeedSetting,
  isTextDisplayMeasurement,
} from './ScrollSpeedControl'

// Storage keys
export const STORAGE_KEYS = {
  DISPLAY_SETTINGS: 'annonces.displaySettings',
  LAST_TEXT: 'annonces.lastText',
} as const
