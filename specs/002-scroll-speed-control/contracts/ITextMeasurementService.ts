/**
 * Text Measurement Service Contract
 *
 * Provides accurate text width measurement for scroll decision
 * Maps to FR-002 (measure text width), FR-003 (measure container),
 * FR-004/FR-005 (scroll decision logic), SC-007 (100ms measurement)
 */

export interface TextDimensions {
  textWidth: number;
  containerWidth: number;
  requiresScrolling: boolean;
}

export interface ITextMeasurementService {
  /**
   * Measure text width using canvas API
   * @param text - Single-line text content to measure
   * @param font - CSS font specification (e.g., "48px Arial")
   * @returns Width in pixels
   * @performance Must complete in <100ms (SC-007)
   */
  measureTextWidth(text: string, font: string): number;

  /**
   * Get container width from DOM element
   * @param container - DOM element reference
   * @returns Width in pixels (clientWidth or offsetWidth)
   */
  getContainerWidth(container: HTMLElement): number;

  /**
   * Determine if scrolling is required based on dimensions
   * @param text - Text content
   * @param font - CSS font specification
   * @param containerWidth - Available display width
   * @returns Measurement result with scroll decision
   */
  measureAndDecide(
    text: string,
    font: string,
    containerWidth: number
  ): TextDimensions;

  /**
   * Extract font specification from computed styles
   * @param element - Element to read font from
   * @returns CSS font string (e.g., "bold 48px 'Helvetica Neue'")
   */
  getFontFromElement(element: HTMLElement): string;
}
