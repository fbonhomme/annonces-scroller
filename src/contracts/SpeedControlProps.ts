/**
 * Speed Control Overlay Component Props
 *
 * React component interface for always-visible speed control
 * Maps to FR-001 (always-visible overlay), FR-014 (fixed positioning),
 * SC-005 (80% first-attempt success), SC-009 (<10% obstruction)
 */

export type OverlayPlacement = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface SpeedControlProps {
  /**
   * Current speed multiplier value (0.5 - 3.0)
   */
  value: number;

  /**
   * Callback when user changes speed
   * @param newMultiplier - New speed value (0.5 - 3.0)
   */
  onChange: (newMultiplier: number) => void;

  /**
   * Overlay placement on screen
   * @default 'bottom-right'
   */
  placement?: OverlayPlacement;

  /**
   * Overlay opacity (0.3 - 1.0)
   * @default 0.8
   */
  opacity?: number;

  /**
   * Whether to show current speed value label
   * @default true
   */
  showLabel?: boolean;

  /**
   * Accessible label for screen readers
   * @default 'Scroll speed control'
   */
  ariaLabel?: string;

  /**
   * CSS class name for custom styling
   */
  className?: string;

  /**
   * Disable control (read-only mode)
   * @default false
   */
  disabled?: boolean;

  /**
   * Step size for slider increments
   * @default 0.1
   */
  step?: number;

  /**
   * Callback when user starts interacting
   */
  onInteractionStart?: () => void;

  /**
   * Callback when user stops interacting
   */
  onInteractionEnd?: () => void;
}
