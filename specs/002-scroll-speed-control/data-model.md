# Data Model: Scroll Speed Control

**Feature**: 002-scroll-speed-control
**Date**: 2025-10-20
**Source**: Derived from [spec.md](./spec.md) Key Entities section

## Overview

This document defines the data structures for scroll speed control functionality, including TypeScript interfaces, validation rules, and state transitions.

## Core Entities

### 1. ScrollSpeedSetting

**Purpose**: Represents the user's preferred scroll speed multiplier value, persisted in localStorage/Capacitor Preferences.

**Source**: Spec entity "Scroll Speed Setting"

```typescript
interface ScrollSpeedSetting {
  /**
   * Speed multiplier relative to base speed (100px/s)
   * @minimum 0.5
   * @maximum 3.0
   * @default 1.0
   */
  multiplier: number;

  /**
   * Calculated absolute speed in pixels per second
   * @computed multiplier * 100
   * @readonly
   */
  readonly pixelsPerSecond: number;

  /**
   * Timestamp when preference was last updated
   * @format ISO 8601 string
   */
  lastUpdated: string;
}
```

**Validation Rules** (from FR-008):
- `multiplier` MUST be >= 0.5 and <= 3.0
- `multiplier` SHOULD be rounded to 1 decimal place (e.g., 1.2, 1.5, 2.7)
- `pixelsPerSecond` MUST equal `multiplier * 100` (within ±5 for rounding)

**Storage Format**:
```typescript
// localStorage/Preferences key: 'scrollSpeed'
// Stored as string representation of number: "1.5"
type StoredScrollSpeed = string;
```

**Factory Function**:
```typescript
function createScrollSpeedSetting(multiplier: number = 1.0): ScrollSpeedSetting {
  const clampedMultiplier = Math.max(0.5, Math.min(3.0, multiplier));
  return {
    multiplier: Math.round(clampedMultiplier * 10) / 10,
    pixelsPerSecond: clampedMultiplier * 100,
    lastUpdated: new Date().toISOString(),
  };
}
```

---

### 2. TextDisplayMeasurement

**Purpose**: Represents calculated dimensions of single-line text and display area to determine scroll necessity.

**Source**: Spec entity "Text Display Measurement"

```typescript
interface TextDisplayMeasurement {
  /**
   * Width of rendered text in pixels
   * @minimum 0
   */
  textWidth: number;

  /**
   * Width of available display container in pixels
   * @minimum 0
   */
  containerWidth: number;

  /**
   * Whether scrolling is required
   * @computed textWidth > containerWidth
   * @readonly
   */
  readonly requiresScrolling: boolean;

  /**
   * Font specification used for measurement
   * @format CSS font string (e.g., "48px Arial")
   */
  font: string;

  /**
   * Raw text content being measured
   */
  text: string;

  /**
   * Timestamp of measurement
   * @format ISO 8601 string
   */
  measuredAt: string;
}
```

**Validation Rules** (from FR-002, FR-003, FR-004, FR-005):
- `textWidth` MUST be measured using canvas.measureText() or equivalent
- `containerWidth` MUST reflect actual rendered container dimensions
- `requiresScrolling` MUST be true if `textWidth > containerWidth`, false otherwise
- Measurement MUST complete within 100ms (from SC-007)

**Factory Function**:
```typescript
function measureTextDisplay(
  text: string,
  font: string,
  containerWidth: number
): TextDisplayMeasurement {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  context.font = font;
  const textWidth = context.measureText(text).width;

  return {
    textWidth,
    containerWidth,
    requiresScrolling: textWidth > containerWidth,
    font,
    text,
    measuredAt: new Date().toISOString(),
  };
}
```

---

### 3. ScrollAnimationState

**Purpose**: Represents current state of scrolling animation including position, speed, and active status.

**Source**: Spec entity "Scroll Animation State"

```typescript
interface ScrollAnimationState {
  /**
   * Whether scrolling is currently active
   */
  isActive: boolean;

  /**
   * Current horizontal offset in pixels
   * Negative value indicates leftward scroll
   * @minimum -Infinity (wraps around for continuous loop)
   */
  currentPosition: number;

  /**
   * Current speed in pixels per second
   * @computed ScrollSpeedSetting.pixelsPerSecond
   */
  currentSpeed: number;

  /**
   * RequestAnimationFrame ID for cancellation
   * @nullable
   */
  animationFrameId: number | null;

  /**
   * Timestamp of last position update (ms)
   * Used for delta calculations
   */
  lastUpdateTime: number;

  /**
   * Direction of scroll
   */
  direction: 'left' | 'paused';
}
```

**State Transitions** (from FR-004, FR-005, FR-011, FR-012):

```
[Static Text]
   ↓ (text width > container width)
[Scrolling Active] ← (speed change without interruption)
   ↓ (text width ≤ container width OR user stops)
[Static Text]
```

**Validation Rules**:
- `isActive` MUST be true only when `TextDisplayMeasurement.requiresScrolling === true`
- `currentSpeed` MUST match `ScrollSpeedSetting.pixelsPerSecond`
- Speed changes MUST apply within 1 second (from SC-001)
- Position MUST update at ~60fps (16.67ms intervals) for smooth animation
- Loop wraparound MUST be seamless (from FR-012, SC-008)

**Factory Function**:
```typescript
function createScrollAnimationState(
  isActive: boolean,
  speed: number
): ScrollAnimationState {
  return {
    isActive,
    currentPosition: 0,
    currentSpeed: speed,
    animationFrameId: null,
    lastUpdateTime: Date.now(),
    direction: isActive ? 'left' : 'paused',
  };
}
```

---

### 4. SpeedControlOverlay (UI State)

**Purpose**: Represents UI state for the always-visible speed control overlay.

**Source**: Spec entity "Speed Control Overlay"

```typescript
interface SpeedControlOverlay {
  /**
   * Whether overlay is visible
   * @default true (always visible per spec)
   */
  isVisible: boolean;

  /**
   * CSS position type
   * @default 'fixed'
   */
  position: 'fixed' | 'absolute';

  /**
   * Placement on screen
   * @default 'bottom-right'
   */
  placement: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

  /**
   * Opacity for non-intrusive display
   * @minimum 0.3
   * @maximum 1.0
   * @default 0.8
   */
  opacity: number;

  /**
   * Current slider value (0.5 to 3.0)
   * Synced with ScrollSpeedSetting.multiplier
   */
  sliderValue: number;

  /**
   * Whether user is currently interacting with slider
   */
  isInteracting: boolean;
}
```

**Validation Rules** (from FR-001, FR-014, SC-009):
- Overlay MUST remain visible at all times (`isVisible` always true)
- Overlay MUST NOT obstruct more than 10% of text display area
- `sliderValue` MUST sync bidirectionally with `ScrollSpeedSetting.multiplier`
- Position MUST be fixed to remain visible during scroll

---

## Relationships

```
┌─────────────────────────┐
│  ScrollSpeedSetting     │
│  - multiplier: 1.5      │
│  - pixelsPerSecond: 150 │
└───────────┬─────────────┘
            │ used by
            ↓
┌─────────────────────────┐      ┌──────────────────────────┐
│ ScrollAnimationState    │  ←───│ TextDisplayMeasurement   │
│ - isActive: true        │ determines │ - textWidth: 1200      │
│ - currentSpeed: 150     │      │ - containerWidth: 800    │
│ - currentPosition: -500 │      │ - requiresScrolling: true│
└───────────┬─────────────┘      └──────────────────────────┘
            │ controls
            ↓
┌─────────────────────────┐
│ SpeedControlOverlay     │
│ - sliderValue: 1.5      │ ← syncs with ScrollSpeedSetting
│ - isVisible: true       │
└─────────────────────────┘
```

## Computed Values

**From ScrollSpeedSetting**:
```typescript
pixelsPerSecond = multiplier * 100
// Examples:
// 0.5x = 50 px/s
// 1.0x = 100 px/s
// 3.0x = 300 px/s
```

**From TextDisplayMeasurement**:
```typescript
requiresScrolling = textWidth > containerWidth
// Examples:
// textWidth=1200, containerWidth=800 → true
// textWidth=500, containerWidth=800 → false
// textWidth=800, containerWidth=800 → false (exactly equal)
```

**Scroll Position Update** (per frame):
```typescript
deltaTime = (currentTime - lastUpdateTime) / 1000; // convert ms to seconds
deltaPosition = currentSpeed * deltaTime; // pixels moved this frame
newPosition = currentPosition - deltaPosition; // leftward scroll (negative)

// Wrap around for continuous loop:
if (newPosition <= -textWidth) {
  newPosition += textWidth; // reset to start
}
```

## Persistence Schema

**localStorage/Capacitor Preferences**:

```typescript
// Key: 'scrollSpeed'
// Value: String representation of multiplier
type PersistedData = {
  scrollSpeed: string; // e.g., "1.5"
};

// Serialization
function save(setting: ScrollSpeedSetting): Promise<void> {
  return Preferences.set({
    key: 'scrollSpeed',
    value: setting.multiplier.toString(),
  });
}

// Deserialization
async function load(): Promise<ScrollSpeedSetting> {
  const { value } = await Preferences.get({ key: 'scrollSpeed' });
  const multiplier = value ? parseFloat(value) : 1.0; // default
  return createScrollSpeedSetting(multiplier);
}
```

**Error Handling** (from FR-013):
```typescript
async function loadWithFallback(): Promise<ScrollSpeedSetting> {
  try {
    return await load();
  } catch (error) {
    console.warn('localStorage unavailable, using default speed', error);
    return createScrollSpeedSetting(1.0); // default 100 px/s
  }
}
```

## Validation Utilities

```typescript
/**
 * Validate scroll speed multiplier
 * @throws {Error} if multiplier out of range
 */
function validateSpeedMultiplier(multiplier: number): void {
  if (multiplier < 0.5 || multiplier > 3.0) {
    throw new Error(
      `Speed multiplier ${multiplier} out of range [0.5, 3.0]`
    );
  }
}

/**
 * Validate text measurement accuracy
 * @throws {Error} if measurement seems invalid
 */
function validateTextMeasurement(measurement: TextDisplayMeasurement): void {
  if (measurement.textWidth < 0 || measurement.containerWidth < 0) {
    throw new Error('Width values must be non-negative');
  }
  if (!measurement.font || measurement.font.trim() === '') {
    throw new Error('Font specification required for measurement');
  }
}

/**
 * Validate scroll speed accuracy (SC-010)
 * @returns true if within ±5% of target
 */
function validateSpeedAccuracy(
  actual: number,
  expected: number
): boolean {
  const tolerance = expected * 0.05; // 5%
  return Math.abs(actual - expected) <= tolerance;
}
```

## Type Guards

```typescript
function isScrollSpeedSetting(obj: unknown): obj is ScrollSpeedSetting {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'multiplier' in obj &&
    typeof obj.multiplier === 'number' &&
    'pixelsPerSecond' in obj &&
    typeof obj.pixelsPerSecond === 'number'
  );
}

function isTextDisplayMeasurement(obj: unknown): obj is TextDisplayMeasurement {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'textWidth' in obj &&
    'containerWidth' in obj &&
    'requiresScrolling' in obj
  );
}
```

## Next Steps

1. Create TypeScript interfaces in `src/models/ScrollSpeedControl.ts`
2. Implement validation utilities in `src/services/ScrollValidationService.ts`
3. Create React hooks: `useScrollSpeed`, `useScrollAnimation`
4. Generate API contracts in `contracts/` directory
