import './CharacterCount.css'

export interface CharacterCountProps {
  current: number
  max: number
}

export function CharacterCount({ current, max }: CharacterCountProps) {
  const percentage = (current / max) * 100
  const isNearLimit = percentage > 90
  const isOverLimit = current > max

  return (
    <div className="character-count" id="char-count">
      <span
        className={`count ${isOverLimit ? 'over-limit' : ''} ${isNearLimit ? 'near-limit' : ''}`}
      >
        {current} / {max}
      </span>
      {isNearLimit && !isOverLimit && (
        <span className="warning">Approaching character limit</span>
      )}
      {isOverLimit && <span className="error">Character limit exceeded!</span>}
    </div>
  )
}
