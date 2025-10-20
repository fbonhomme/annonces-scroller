/**
 * Scroll Display Component Props
 *
 * React component interface for main scrolling text display
 * Maps to FR-004 (conditional scrolling), FR-010 (resize handling),
 * FR-015 (single-line display), SC-002/SC-003 (scroll activation rules)
 */

export interface ScrollDisplayProps {
  /**
   * Text content to display (single line)
   */
  text: string;

  /**
   * Current scroll speed in pixels per second (50-300)
   */
  speed: number;

  /**
   * CSS font specification for text rendering
   * @example "48px Arial"
   * @example "bold 64px 'Helvetica Neue'"
   */
  font: string;

  /**
   * Text color
   * @default '#000000'
   */
  color?: string;

  /**
   * Background color
   * @default 'transparent'
   */
  backgroundColor?: string;

  /**
   * Whether to force scrolling even if text fits
   * @default false (scroll only when text exceeds width)
   */
  forceScroll?: boolean;

  /**
   * Callback when scroll state changes
   * @param isScrolling - true if scrolling is active
   */
  onScrollStateChange?: (isScrolling: boolean) => void;

  /**
   * Callback on container resize
   * @param width - New container width
   */
  onResize?: (width: number) => void;

  /**
   * Custom CSS class for container
   */
  className?: string;

  /**
   * Test ID for E2E testing
   */
  testId?: string;
}
