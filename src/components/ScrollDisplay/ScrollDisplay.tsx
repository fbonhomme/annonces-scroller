import { useContext, useEffect, useState, useRef } from 'react'
import { AppContext } from '../../App'
import { useScrollAnimation } from '../../hooks/useScrollAnimation'
import { useTextMeasurement } from '../../hooks/useTextMeasurement'
import styles from './ScrollDisplay.module.css'

export interface ScrollDisplayProps {
  /**
   * Scroll speed in pixels per second (optional)
   * If provided, overrides the default speed calculation
   */
  speed?: number
}

export function ScrollDisplay({ speed }: ScrollDisplayProps) {
  const context = useContext(AppContext)
  const [showControls, setShowControls] = useState(false)
  const [controlsTimeout, setControlsTimeout] = useState<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  if (!context) {
    throw new Error('ScrollDisplay must be used within AppContext')
  }

  const { sessionState, exitFullscreen } = context
  const { activeText, activeSettings } = sessionState

  // Get font specification from settings
  const fontSpec = `${activeSettings.fontSize}vw Arial, sans-serif`

  // Measure text to determine if scrolling is needed (T054)
  const { requiresScrolling, measurement } = useTextMeasurement({
    text: activeText.value,
    font: fontSpec,
    containerRef,
  })

  const { duration, startAnimation, stopAnimation, currentFPS } =
    useScrollAnimation(activeText.value, activeSettings, speed)

  // Only animate if scrolling is required (T055)
  useEffect(() => {
    if (requiresScrolling) {
      startAnimation()
    } else {
      stopAnimation()
    }
    return () => stopAnimation()
  }, [requiresScrolling, startAnimation, stopAnimation])

  // Log FPS warnings
  useEffect(() => {
    if (currentFPS > 0 && currentFPS < 55) {
      console.warn(`Low FPS: ${currentFPS}`)
    }
  }, [currentFPS])

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitFullscreen()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [exitFullscreen])

  // Show/hide controls on click
  const handleClick = () => {
    setShowControls(true)

    if (controlsTimeout) {
      clearTimeout(controlsTimeout)
    }

    const timeout = setTimeout(() => {
      setShowControls(false)
    }, 3000)

    setControlsTimeout(timeout)
  }

  const animationDirection =
    activeSettings.scrollDirection === 'rtl' ? 'normal' : 'reverse'

  return (
    <div
      ref={containerRef}
      className={styles.scrollDisplay}
      style={{
        backgroundColor: activeSettings.backgroundColor,
        color: activeSettings.textColor,
        overflow: 'hidden', // Single-line enforcement (T056)
        display: 'flex',
        justifyContent: requiresScrolling ? 'flex-start' : 'center', // Center when static
        alignItems: 'center',
      }}
      onClick={handleClick}
    >
      <div
        ref={textRef}
        className={`${styles.scrollingText} ${requiresScrolling ? styles[activeSettings.scrollDirection] : ''}`}
        style={{
          fontSize: `${activeSettings.fontSize}vw`,
          animationName: requiresScrolling ? undefined : 'none', // Disable animation for static text
          animationDuration: requiresScrolling ? `${duration}ms` : undefined,
          animationDirection: requiresScrolling ? animationDirection : undefined,
          whiteSpace: 'nowrap', // Single-line enforcement (T056)
          animationPlayState: requiresScrolling ? 'running' : 'paused', // Conditional animation (T055)
        }}
      >
        {activeText.value}
      </div>

      {showControls && (
        <button className={styles.exitButton} onClick={exitFullscreen}>
          Exit Full Screen (Esc)
        </button>
      )}

      {process.env.NODE_ENV === 'development' && (
        <div className={styles.fpsCounter}>
          {currentFPS > 0 && <div>FPS: {currentFPS}</div>}
          {measurement && (
            <div style={{ fontSize: '12px', marginTop: '4px' }}>
              <div>Text: {Math.round(measurement.textWidth)}px</div>
              <div>Container: {Math.round(measurement.containerWidth)}px</div>
              <div>Scroll: {requiresScrolling ? '✓ Active' : '✗ Static'}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
