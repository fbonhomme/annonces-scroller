import {
  DisplaySettings,
  validateTextContent as modelValidateText,
  validateDisplaySettings as modelValidateSettings,
  TextValidationResult,
  SettingsValidationResult,
} from '../models'

export class ValidationService {
  validateText(text: string): TextValidationResult {
    return modelValidateText(text)
  }

  validateSettings(settings: DisplaySettings): SettingsValidationResult {
    return modelValidateSettings(settings)
  }

  calculateContrastRatio(color1: string, color2: string): number {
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

  isValidHexColor(color: string): boolean {
    const hexColorRegex = /^#[0-9A-Fa-f]{6}$/
    return hexColorRegex.test(color)
  }

  containsEmoji(text: string): boolean {
    const emojiRegex = /\p{Emoji}/u
    return emojiRegex.test(text)
  }
}
