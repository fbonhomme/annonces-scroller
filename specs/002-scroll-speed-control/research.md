# Research & Technology Decisions: Scroll Speed Control

**Feature**: 002-scroll-speed-control
**Date**: 2025-10-20
**Status**: Complete

## Overview

This document captures technology decisions and research findings for implementing adjustable scroll speed control for single-line horizontal text scrolling.

## Core Technology Decisions

### 1. Animation Library

**Decision**: CSS Animations with requestAnimationFrame fallback

**Rationale**:
- CSS animations provide hardware-accelerated performance for smooth scrolling
- `translate3d` CSS transform enables GPU acceleration
- requestAnimationFrame provides precise control for dynamic speed changes
- No additional library dependencies required (keeping bundle size minimal)
- Native Web Animations API available as progressive enhancement

**Alternatives Considered**:
- **Framer Motion**: Rejected - adds 25KB+ to bundle, overkill for simple horizontal scroll
- **GSAP**: Rejected - commercial license required for some uses, bundle size overhead
- **React Spring**: Rejected - physics-based animations not needed for constant-speed scrolling
- **Pure CSS @keyframes**: Rejected - cannot dynamically adjust speed without re-triggering animation

**Implementation Approach**:
- Use CSS `transform: translateX()` for position updates
- Control animation via React state + `useEffect` hook
- Calculate frame-by-frame position using `requestAnimationFrame` for smooth 60fps
- Speed multiplier (0.5x-3x) applied to base velocity (100px/s)

### 2. Scroll Speed Storage

**Decision**: Browser localStorage with Capacitor Preferences API wrapper

**Rationale**:
- localStorage already available in browser environment (from spec clarification)
- Capacitor Preferences API provides unified interface for web + Android
- Automatic fallback: Preferences API uses localStorage on web, native storage on Android
- Type-safe with TypeScript interfaces
- No migration needed when deploying to Android

**Alternatives Considered**:
- **Raw localStorage only**: Rejected - doesn't work on Android native
- **IndexedDB**: Rejected - overly complex for single key-value preference
- **Cookies**: Rejected - sent with every HTTP request (unnecessary overhead)
- **React Context only**: Rejected - doesn't persist across sessions

**Implementation**:
```typescript
import { Preferences } from '@capacitor/preferences';

// Save speed preference
await Preferences.set({ key: 'scrollSpeed', value: '1.5' });

// Load speed preference
const { value } = await Preferences.get({ key: 'scrollSpeed' });
const speed = value ? parseFloat(value) : 1.0; // default to 1x
```

### 3. Text Width Measurement

**Decision**: Canvas-based text measurement with DOM fallback

**Rationale**:
- Canvas `measureText()` provides pixel-accurate width before rendering
- Faster than DOM measurement (no reflow/repaint)
- Works for custom fonts after font loading
- Handles variable-width fonts correctly

**Alternatives Considered**:
- **DOM element offsetWidth**: Rejected - requires rendering element first, causes layout thrashing
- **SVG getBBox()**: Rejected - additional SVG overhead, less accurate for HTML text
- **Character count estimate**: Rejected - inaccurate for variable-width fonts

**Implementation**:
```typescript
function measureTextWidth(text: string, font: string): number {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  context.font = font; // e.g., "48px Arial"
  const metrics = context.measureText(text);
  return metrics.width;
}
```

### 4. Scroll Control UI Component

**Decision**: Custom React component with range input (slider)

**Rationale**:
- Native HTML `<input type="range">` provides accessible, keyboard-navigable control
- CSS styling for positioning as fixed overlay
- React state synchronization for instant feedback
- ARIA labels for screen reader accessibility

**Alternatives Considered**:
- **Button increment/decrement**: Rejected - less intuitive for continuous speed range
- **Number input**: Rejected - harder to use while text is scrolling
- **Gesture controls (swipe)**: Rejected - conflicts with scroll gestures, poor discoverability

**Component Design**:
- Fixed position overlay (bottom-right or user-configurable)
- Semi-transparent background to minimize obstruction
- Visual speed indicator (e.g., "1.5x")
- Smooth transitions when value changes

### 5. Responsive Layout & Orientation Handling

**Decision**: CSS media queries + ResizeObserver API

**Rationale**:
- ResizeObserver triggers callback on container size changes (rotation, window resize)
- More reliable than window resize events for container-based measurements
- Debounce strategy prevents excessive recalculations
- CSS media queries handle overlay repositioning

**Alternatives Considered**:
- **Window resize event only**: Rejected - doesn't detect all container size changes
- **MatchMedia API**: Rejected - requires manual breakpoint management
- **React useEffect with window resize listener**: Rejected - more verbose, less performant

**Implementation**:
```typescript
useEffect(() => {
  const observer = new ResizeObserver((entries) => {
    const containerWidth = entries[0].contentRect.width;
    recalculateScrollNeed(containerWidth);
  });
  observer.observe(containerRef.current);
  return () => observer.disconnect();
}, []);
```

## Performance Considerations

### Target Metrics (from spec SC-007, SC-010)
- Scroll speed accuracy: ±5% of target (95-105 px/s for 1x)
- Measurement latency: <100ms for scroll decision
- Speed change responsiveness: <1 second visual feedback

### Optimization Strategies

**1. Debounce Resize Events**
- 150ms debounce for resize observer callbacks
- Prevents excessive remeasurement during continuous resizing
- Use existing `useDebounce` hook in codebase

**2. Memoization**
- Memoize text width calculations (expensive canvas operations)
- Cache font metrics per font family/size combination
- React.useMemo for derived scroll state values

**3. RequestAnimationFrame Throttling**
- Only update position if scrolling is active
- Cancel animation frame on component unmount
- Avoid unnecessary state updates when text is static

## Testing Strategy

### Unit Tests (Vitest)
- Text width measurement accuracy
- Speed multiplier calculations (0.5x, 1x, 3x)
- localStorage persistence/retrieval
- Edge cases: empty text, special characters

### Integration Tests (Vitest + Testing Library)
- Speed control UI interaction
- Scroll activation/deactivation based on text width
- Real-time speed changes during active scroll
- Orientation change handling

### E2E Tests (Playwright)
- Cross-browser scroll smoothness (Chrome, Firefox, Safari)
- localStorage persistence across page reloads
- Mobile viewport testing (portrait/landscape)
- Performance profiling (60fps target)

## Accessibility Considerations

**WCAG 2.1 AA Compliance**:
- Speed control slider: ARIA label "Scroll speed control"
- Keyboard navigation: Arrow keys adjust speed
- Focus indicators: Visible outline on control
- Reduced motion: Respect `prefers-reduced-motion` media query
- Contrast ratio: Overlay control text minimum 4.5:1

**Screen Reader Support**:
- Live region announces speed changes
- Descriptive labels for current speed value
- Instructions available via `aria-describedby`

## Security & Privacy

**localStorage Security**:
- No sensitive data stored (only numeric speed preference)
- XSS protection via React's default escaping
- Content Security Policy allows localStorage

**No PII Collection**:
- Speed preference is user-specific device setting only
- No telemetry or analytics for this feature
- No cross-device synchronization

## Browser Compatibility

**Target Browsers** (from existing Vite config):
- Chrome/Edge 90+ (ES2020 support)
- Firefox 90+
- Safari 14.1+ (iOS 14.5+)

**Feature Detection**:
- Check for Capacitor Preferences API availability
- Fallback to localStorage if Preferences API unavailable
- Graceful degradation: Fixed speed if localStorage disabled

**Polyfills**: None required - ResizeObserver, requestAnimationFrame, localStorage all supported in target browsers

## Dependencies Added

**None** - All required APIs are already available:
- ✅ React 18.3.1 (existing)
- ✅ @capacitor/preferences 7.0.2 (existing)
- ✅ TypeScript 5.3.3 (existing)
- ✅ Vitest 1.5.0 for testing (existing)
- ✅ Playwright for E2E (existing)

**Bundle Size Impact**: +0 KB (zero new dependencies)

## Open Questions Resolved

~~1. Which animation library to use?~~
**Resolved**: Native CSS + requestAnimationFrame (no library needed)

~~2. How to store scroll speed preference?~~
**Resolved**: Capacitor Preferences API (wraps localStorage on web, native on Android)

~~3. How to measure text width accurately?~~
**Resolved**: Canvas measureText() API

~~4. What UI control for speed adjustment?~~
**Resolved**: HTML range input (slider) as fixed overlay

~~5. How to handle screen orientation changes?~~
**Resolved**: ResizeObserver API with debouncing

## Next Steps

Proceed to **Phase 1: Design & Contracts** to create:
1. `data-model.md` - TypeScript interfaces for scroll state, speed settings
2. `contracts/` - Component prop interfaces, service APIs
3. `quickstart.md` - Developer onboarding guide
