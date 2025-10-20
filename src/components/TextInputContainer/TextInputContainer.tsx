import { useContext } from 'react'
import { AppContext } from '../../App'
import { TextInput } from '../TextInput/TextInput'
import { CharacterCount } from '../TextInput/CharacterCount'
import { ActivateButton } from '../TextInput/ActivateButton'
import './TextInputContainer.css'

export function TextInputContainer() {
  const context = useContext(AppContext)

  if (!context) {
    throw new Error('TextInputContainer must be used within AppContext')
  }

  const { sessionState, updateText, enterFullscreen } = context

  const handleActivate = async () => {
    if (sessionState.activeText.value.trim()) {
      await enterFullscreen()
    }
  }

  const canActivate =
    sessionState.activeText.value.trim() !== '' &&
    sessionState.activeText.length <= 5000

  return (
    <div className="text-input-container">
      <TextInput
        value={sessionState.activeText.value}
        onChange={updateText}
        maxLength={5000}
      />
      <CharacterCount
        current={sessionState.activeText.length}
        max={5000}
      />
      <ActivateButton onClick={handleActivate} disabled={!canActivate} />
      {!canActivate && sessionState.activeText.value.trim() === '' && (
        <p className="validation-message">Please enter some text first</p>
      )}
      {sessionState.activeText.length > 5000 && (
        <p className="validation-message error">
          Text exceeds maximum length of 5000 characters
        </p>
      )}
    </div>
  )
}
