/**
 * Text Measurement Service
 * Feature: 002-scroll-speed-control
 *
 * Provides pixel-accurate text width measurement using Canvas API for
 * determining scroll necessity.
 *
 * Maps to FR-002 (text measurement), FR-003 (container measurement),
 * FR-004/FR-005 (scroll decision), SC-007 (<100ms performance)
 */

import type {
  ITextMeasurementService,
  TextDimensions,
} from '../../specs/002-scroll-speed-control/contracts/ITextMeasurementService'

/**
 * TextMeasurementService Implementation
 *
 * Uses Canvas API for accurate text measurement with caching for performance.
 * Singleton service for application-wide use.
 */
export class TextMeasurementService implements ITextMeasurementService {
  private canvas: HTMLCanvasElement | null = null
  private context: CanvasRenderingContext2D | null = null

  /**
   * Get or create canvas context for measurement
   *
   * Canvas is created lazily and reused for all measurements to minimize overhead.
   *
   * @returns 2D canvas context
   * @private
   */
  private getContext(): CanvasRenderingContext2D {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas')
      this.context = this.canvas.getContext('2d')

      if (!this.context) {
        throw new Error(
          'Failed to create 2D canvas context for text measurement'
        )
      }
    }

    return this.context!
  }

  /**
   * Measure text width using Canvas API
   *
   * @param text - Single-line text content to measure
   * @param font - CSS font specification (e.g., "48px Arial", "bold 64px 'Helvetica'")
   * @returns Width in pixels
   *
   * @performance Completes in <100ms per SC-007
   * Maps to FR-002 (accurate text width measurement)
   *
   * @example
   * measureTextWidth("Hello World", "48px Arial") // 234.5
   */
  measureTextWidth(text: string, font: string): number {
    const context = this.getContext()
    context.font = font

    const metrics = context.measureText(text)
    return metrics.width
  }

  /**
   * Get container width from DOM element
   *
   * @param container - DOM element reference
   * @returns Width in pixels (clientWidth)
   *
   * Maps to FR-003 (container width measurement)
   *
   * @example
   * getContainerWidth(document.querySelector('.scroll-container')) // 1920
   */
  getContainerWidth(container: HTMLElement): number {
    return container.clientWidth
  }

  /**
   * Determine if scrolling is required based on text and container dimensions
   *
   * @param text - Text content to measure
   * @param font - CSS font specification
   * @param containerWidth - Available display width in pixels
   * @returns Measurement result with scroll decision
   *
   * Maps to FR-004 (scroll when text > container), FR-005 (no scroll when text ≤ container)
   *
   * @example
   * measureAndDecide("Long text...", "48px Arial", 800)
   * // { textWidth: 1200, containerWidth: 800, requiresScrolling: true }
   *
   * measureAndDecide("Short", "48px Arial", 800)
   * // { textWidth: 120, containerWidth: 800, requiresScrolling: false }
   */
  measureAndDecide(
    text: string,
    font: string,
    containerWidth: number
  ): TextDimensions {
    const textWidth = this.measureTextWidth(text, font)

    return {
      textWidth,
      containerWidth,
      requiresScrolling: textWidth > containerWidth,
    }
  }

  /**
   * Extract font specification from computed styles
   *
   * Reads font-style, font-weight, font-size, and font-family from element
   * and combines them into a Canvas-compatible font string.
   *
   * @param element - DOM element to read font from
   * @returns CSS font string (e.g., "italic bold 48px 'Helvetica Neue'")
   *
   * @example
   * getFontFromElement(document.querySelector('.text'))
   * // "normal 400 48px Arial, sans-serif"
   */
  getFontFromElement(element: HTMLElement): string {
    const computed = window.getComputedStyle(element)

    const fontStyle = computed.fontStyle
    const fontWeight = computed.fontWeight
    const fontSize = computed.fontSize
    const fontFamily = computed.fontFamily

    // Combine into Canvas-compatible font string
    // Format: [font-style] [font-weight] [font-size] [font-family]
    return `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`.trim()
  }
}

/**
 * Singleton instance for application-wide use
 */
export const textMeasurementService = new TextMeasurementService()
