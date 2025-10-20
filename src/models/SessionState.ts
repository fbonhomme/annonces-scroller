// Session State Model
import { TextContent, DEFAULT_TEXT_CONTENT } from './TextContent'
import { DisplaySettings, DEFAULT_DISPLAY_SETTINGS } from './DisplaySettings'

export enum ErrorCode {
  FULLSCREEN_DENIED = 'fullscreen_denied',
  STORAGE_ERROR = 'storage_error',
  VALIDATION_ERROR = 'validation_error',
  UNKNOWN = 'unknown',
}

export interface AppError {
  code: ErrorCode
  message: string
  timestamp: number
  recoverable: boolean
}

export interface SessionState {
  isFullscreen: boolean
  isScrolling: boolean
  isPaused: boolean
  showSettings: boolean
  activeText: TextContent
  activeSettings: DisplaySettings
  currentFPS: number
  error: AppError | null
}

export const DEFAULT_SESSION_STATE: SessionState = {
  isFullscreen: false,
  isScrolling: false,
  isPaused: false,
  showSettings: false,
  activeText: DEFAULT_TEXT_CONTENT,
  activeSettings: DEFAULT_DISPLAY_SETTINGS,
  currentFPS: 0,
  error: null,
}
