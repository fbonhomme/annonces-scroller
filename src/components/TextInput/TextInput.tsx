import { ChangeEvent } from 'react'
import styles from './TextInput.module.css'

export interface TextInputProps {
  value: string
  onChange: (newValue: string) => void
  maxLength: number
  disabled?: boolean
}

export function TextInput({
  value,
  onChange,
  maxLength,
  disabled = false,
}: TextInputProps) {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  return (
    <textarea
      className={styles.textarea}
      value={value}
      onChange={handleChange}
      maxLength={maxLength}
      disabled={disabled}
      aria-label="Enter text to scroll"
      aria-describedby="char-count"
      placeholder="Enter your text here..."
      autoFocus
    />
  )
}
