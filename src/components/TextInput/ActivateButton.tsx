import './ActivateButton.css'

export interface ActivateButtonProps {
  onClick: () => void
  disabled?: boolean
}

export function ActivateButton({
  onClick,
  disabled = false,
}: ActivateButtonProps) {
  return (
    <button
      className="activate-button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Start scrolling in full-screen mode"
    >
      Start Scrolling
    </button>
  )
}
