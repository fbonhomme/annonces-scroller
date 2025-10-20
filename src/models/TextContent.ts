// Text Content Model
export interface TextContent {
  value: string
  length: number
  lastModified: number
}

export interface ValidationResult {
  valid: boolean
  error?: string
  warnings?: string[]
}

export const DEFAULT_TEXT_CONTENT: TextContent = {
  value: '',
  length: 0,
  lastModified: Date.now(),
}

export function validateTextContent(text: string): ValidationResult {
  const MAX_LENGTH = 5000

  if (text.length === 0) {
    return {
      valid: false,
      error: 'Text cannot be empty',
    }
  }

  if (text.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `Text exceeds ${MAX_LENGTH} character limit (current: ${text.length})`,
    }
  }

  return { valid: true }
}
