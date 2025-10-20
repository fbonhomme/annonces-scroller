/**
 * SpeedControl Component
 * Feature: 002-scroll-speed-control
 *
 * Always-visible overlay control for adjusting scroll speed (0.5x - 3.0x).
 * Fixed positioning with configurable placement and opacity.
 *
 * Maps to US1 (adjust speed), FR-001 (always-visible), FR-014 (fixed positioning),
 * SC-005 (intuitive usage), SC-009 (<10% screen obstruction)
 */

import React, { useState } from 'react'
import type { SpeedControlProps } from '../../../specs/002-scroll-speed-control/contracts/SpeedControlProps'
import './SpeedControl.css'

/**
 * SpeedControl Component
 *
 * Renders a fixed-position overlay with a range slider for speed adjustment.
 * Includes accessibility features (ARIA labels, keyboard navigation) and
 * visual feedback for current speed value.
 *
 * @example
 * <SpeedControl
 *   value={1.5}
 *   onChange={(multiplier) => setSpeed(multiplier)}
 *   placement="bottom-right"
 *   opacity={0.8}
 * />
 */
export const SpeedControl: React.FC<SpeedControlProps> = ({
  value,
  onChange,
  placement = 'bottom-right',
  opacity = 0.8,
  showLabel = true,
  ariaLabel = 'Scroll speed control',
  className = '',
  disabled = false,
  step = 0.1,
  onInteractionStart,
  onInteractionEnd,
}) => {
  const [isInteracting, setIsInteracting] = useState(false)

  // Handle slider value change (T025)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value)
    onChange(newValue)
  }

  // Track interaction state (T026)
  const handleMouseDown = () => {
    setIsInteracting(true)
    onInteractionStart?.()
  }

  const handleMouseUp = () => {
    setIsInteracting(false)
    onInteractionEnd?.()
  }

  return (
    <div
      className={`speed-control speed-control--${placement} ${className}`}
      style={{ opacity }}
      data-interacting={isInteracting}
    >
      {/* ARIA label for screen readers (T027) */}
      <label htmlFor="speed-slider" className="speed-control__label">
        {ariaLabel}
      </label>

      {/* Range slider input (T025) */}
      <input
        id="speed-slider"
        type="range"
        min="0.1"
        max="1.0"
        step={step}
        value={value}
        onChange={handleChange}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={0.1}
        aria-valuemax={1.0}
        aria-valuenow={value}
        aria-valuetext={`${value.toFixed(1)} times speed`}
        className="speed-control__slider"
      />

      {/* Speed value display with live region (T028) */}
      {showLabel && (
        <div
          className="speed-control__value"
          aria-live="polite"
          aria-atomic="true"
        >
          {value.toFixed(1)}x
        </div>
      )}
    </div>
  )
}
