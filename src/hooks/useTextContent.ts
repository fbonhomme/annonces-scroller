import { useState, useCallback, useMemo } from 'react'
import { ValidationService } from '../services/ValidationService'
import { TextValidationResult } from '../models'

export interface TextContentState {
  text: string
  length: number
  validation: TextValidationResult
  updateText: (newText: string) => void
  clearText: () => void
}

const validationService = new ValidationService()

export function useTextContent(): TextContentState {
  const [text, setText] = useState('')

  const length = text.length

  const validation = useMemo(
    () => validationService.validateText(text),
    [text]
  )

  const updateText = useCallback((newText: string) => {
    setText(newText)
  }, [])

  const clearText = useCallback(() => {
    setText('')
  }, [])

  return {
    text,
    length,
    validation,
    updateText,
    clearText,
  }
}
