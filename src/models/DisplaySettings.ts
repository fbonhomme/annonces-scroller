// Display Settings Model
export enum ScrollSpeed {
  SLOW = 'slow',
  MEDIUM = 'medium',
  FAST = 'fast',
}

export enum ScrollDirection {
  LEFT_TO_RIGHT = 'ltr',
  RIGHT_TO_LEFT = 'rtl',
}

export interface DisplaySettings {
  scrollSpeed: ScrollSpeed
  scrollDirection: ScrollDirection
  fontSize: number
  textColor: string
  backgroundColor: string
  version: number
  lastUpdated: number
}

export interface ValidationResult {
  valid: boolean
  error?: string
  warnings?: string[]
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  scrollSpeed: ScrollSpeed.MEDIUM,
  scrollDirection: ScrollDirection.RIGHT_TO_LEFT,
  fontSize: 10,
  textColor: '#FFFFFF',
  backgroundColor: '#000000',
  version: 1,
  lastUpdated: Date.now(),
}

export function validateDisplaySettings(
  settings: DisplaySettings
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Font size validation
  if (settings.fontSize < 5 || settings.fontSize > 50) {
    errors.push('Font size must be between 5 and 50 vw')
  }

  // Color format validation
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/
  if (!hexColorRegex.test(settings.textColor)) {
    errors.push('Invalid text color format (must be hex: #RRGGBB)')
  }
  if (!hexColorRegex.test(settings.backgroundColor)) {
    errors.push('Invalid background color format (must be hex: #RRGGBB)')
  }

  // Contrast validation
  if (hexColorRegex.test(settings.textColor) && hexColorRegex.test(settings.backgroundColor)) {
    const contrast = calculateContrastRatio(
      settings.textColor,
      settings.backgroundColor
    )
    if (contrast < 4.5) {
      warnings.push(
        `Low contrast ratio: ${contrast.toFixed(2)}:1 (WCAG AA requires 4.5:1)`
      )
    }
  }

  if (errors.length > 0) {
    return {
      valid: false,
      error: errors.join('; '),
      warnings,
    }
  }

  return {
    valid: true,
    warnings: warnings.length > 0 ? warnings : undefined,
  }
}

export function calculateScrollDuration(
  textLength: number,
  speed: ScrollSpeed
): number {
  const baseMs = {
    [ScrollSpeed.SLOW]: 100,
    [ScrollSpeed.MEDIUM]: 50,
    [ScrollSpeed.FAST]: 25,
  }

  const duration = textLength * baseMs[speed]
  const MIN_DURATION = 2000
  const MAX_DURATION = 60000

  return Math.min(Math.max(duration, MIN_DURATION), MAX_DURATION)
}

export function migrateSettings(stored: any): DisplaySettings {
  const version = stored.version || 0

  switch (version) {
    case 0:
      return {
        ...DEFAULT_DISPLAY_SETTINGS,
        ...stored,
        version: 1,
      }
    case 1:
      return stored as DisplaySettings
    default:
      console.warn(`Unknown schema version: ${version}, using defaults`)
      return DEFAULT_DISPLAY_SETTINGS
  }
}

function calculateContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string): number => {
    const rgb = parseInt(hex.slice(1), 16)
    const r = ((rgb >> 16) & 0xff) / 255
    const g = ((rgb >> 8) & 0xff) / 255
    const b = (rgb & 0xff) / 255

    const [rs, gs, bs] = [r, g, b].map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    )

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
  }

  const lum1 = getLuminance(color1)
  const lum2 = getLuminance(color2)

  const lighter = Math.max(lum1, lum2)
  const darker = Math.min(lum1, lum2)

  return (lighter + 0.05) / (darker + 0.05)
}
