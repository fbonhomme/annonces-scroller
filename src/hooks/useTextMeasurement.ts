/**
 * useTextMeasurement Hook
 * Feature: 002-scroll-speed-control
 *
 * React hook for measuring text width vs container width to determine
 * if scrolling is required. Includes ResizeObserver for responsive updates.
 *
 * Maps to US2 (conditional scrolling), FR-002/FR-003 (measurement),
 * FR-004/FR-005 (scroll decision), FR-010 (resize handling)
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { textMeasurementService } from '../services/TextMeasurementService'
import type { TextDisplayMeasurement } from '../models/ScrollSpeedControl'

/**
 * Hook configuration
 */
export interface UseTextMeasurementConfig {
  /**
   * Text content to measure
   */
  text: string

  /**
   * CSS font specification (e.g., "48px Arial")
   */
  font: string

  /**
   * Container element to measure width from
   */
  containerRef: React.RefObject<HTMLElement>

  /**
   * Debounce delay for resize events in milliseconds
   * @default 150
   */
  debounceMs?: number
}

/**
 * Hook return type
 */
export interface UseTextMeasurementResult {
  /**
   * Current measurement result
   */
  measurement: TextDisplayMeasurement | null

  /**
   * Whether scrolling is required (textWidth > containerWidth)
   */
  requiresScrolling: boolean

  /**
   * Force remeasurement (useful after font changes)
   */
  remeasure: () => void

  /**
   * Whether initial measurement is in progress
   */
  isLoading: boolean
}

/**
 * Custom hook for text measurement with resize detection
 *
 * @param config - Measurement configuration
 * @returns Measurement result and control functions
 *
 * @example
 * function MyComponent() {
 *   const containerRef = useRef<HTMLDivElement>(null);
 *   const { requiresScrolling, measurement } = useTextMeasurement({
 *     text: "Very long text to scroll...",
 *     font: "48px Arial",
 *     containerRef,
 *   });
 *
 *   return (
 *     <div ref={containerRef}>
 *       {requiresScrolling ? "Will scroll" : "Static display"}
 *     </div>
 *   );
 * }
 */
export function useTextMeasurement(
  config: UseTextMeasurementConfig
): UseTextMeasurementResult {
  const { text, font, containerRef, debounceMs = 150 } = config

  const [measurement, setMeasurement] = useState<TextDisplayMeasurement | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(true)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Perform measurement (T048)
  const performMeasurement = useCallback(() => {
    if (!containerRef.current) {
      setIsLoading(false)
      return
    }

    try {
      const containerWidth = textMeasurementService.getContainerWidth(
        containerRef.current
      )
      const dimensions = textMeasurementService.measureAndDecide(
        text,
        font,
        containerWidth
      )

      const newMeasurement: TextDisplayMeasurement = {
        textWidth: dimensions.textWidth,
        containerWidth: dimensions.containerWidth,
        requiresScrolling: dimensions.requiresScrolling,
        font,
        text,
        measuredAt: new Date().toISOString(),
      }

      setMeasurement(newMeasurement)
    } catch (error) {
      console.error('Text measurement failed:', error)
      setMeasurement(null)
    } finally {
      setIsLoading(false)
    }
  }, [text, font, containerRef])

  // Debounced measurement (T047)
  const debouncedMeasure = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(() => {
      performMeasurement()
    }, debounceMs)
  }, [performMeasurement, debounceMs])

  // Manual remeasure function (T049)
  const remeasure = useCallback(() => {
    performMeasurement()
  }, [performMeasurement])

  // Initial measurement on mount and when text/font changes
  useEffect(() => {
    setIsLoading(true)
    performMeasurement()
  }, [performMeasurement])

  // ResizeObserver for container size changes (T046)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver(() => {
      // Use debounced measurement for resize events to avoid excessive recalculations
      debouncedMeasure()
    })

    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [containerRef, debouncedMeasure])

  return {
    measurement,
    requiresScrolling: measurement?.requiresScrolling ?? false,
    remeasure,
    isLoading,
  }
}
