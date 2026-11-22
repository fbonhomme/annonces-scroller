/**
 * useScrollAnimationJS Hook
 *
 * React hook for JavaScript-based scrolling animation using requestAnimationFrame
 * for better Android WebView compatibility.
 */

import { useEffect, useRef } from 'react'
import { ScrollAnimationService } from '../services/ScrollAnimationService'

export interface UseScrollAnimationJSConfig {
  /**
   * Reference to the element to animate
   */
  elementRef: React.RefObject<HTMLElement>

  /**
   * Whether scrolling is required
   */
  requiresScrolling: boolean

  /**
   * Scroll speed in pixels per second
   */
  speed: number

  /**
   * Scroll direction
   */
  direction: 'ltr' | 'rtl'

  /**
   * Container width in pixels
   */
  containerWidth: number

  /**
   * Text width in pixels
   */
  textWidth: number
}

/**
 * Custom hook for JavaScript-based scroll animation
 *
 * @param config - Animation configuration
 *
 * @example
 * function MyComponent() {
 *   const textRef = useRef<HTMLDivElement>(null);
 *   useScrollAnimationJS({
 *     elementRef: textRef,
 *     requiresScrolling: true,
 *     speed: 100,
 *     direction: 'rtl',
 *     containerWidth: 1920,
 *     textWidth: 3000
 *   });
 *
 *   return <div ref={textRef}>Long scrolling text...</div>;
 * }
 */
export function useScrollAnimationJS(config: UseScrollAnimationJSConfig): void {
  const {
    elementRef,
    requiresScrolling,
    speed,
    direction,
    containerWidth,
    textWidth,
  } = config

  const serviceRef = useRef<ScrollAnimationService | null>(null)

  // Initialize service
  useEffect(() => {
    serviceRef.current = new ScrollAnimationService()

    return () => {
      serviceRef.current?.stop()
      serviceRef.current = null
    }
  }, [])

  // Start/stop animation based on requirements
  useEffect(() => {
    const element = elementRef.current
    const service = serviceRef.current

    if (!element || !service) return

    if (requiresScrolling && speed > 0 && containerWidth > 0 && textWidth > 0) {
      // Set element to absolute positioning for animation
      element.style.position = 'absolute'
      element.style.left = '0'
      element.style.top = '50%'

      service.start({
        element,
        speed,
        direction,
        containerWidth,
        textWidth,
      })
    } else {
      service.stop()
      // Reset to normal flow for static text (will be centered by flexbox)
      element.style.position = 'relative'
      element.style.left = 'auto'
      element.style.top = 'auto'
      element.style.transform = 'none'
    }

    return () => {
      service.stop()
    }
  }, [
    elementRef,
    requiresScrolling,
    speed,
    direction,
    containerWidth,
    textWidth,
  ])
}
