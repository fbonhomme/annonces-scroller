# Service Contracts

**Feature**: 001-fullscreen-text-scroller
**Date**: 2025-10-19
**Type**: Business Logic Service API Specifications

## Overview

This document defines the public API for all service modules (business logic layer) in the application.

---

## 1. ScrollController

**Purpose**: Manages scrolling animation logic and performance monitoring

**File**: `src/services/ScrollController.ts`

**Public API**:

```typescript
class ScrollController {
  /**
   * Calculate animation duration based on text length and speed
   * @param textLength - Number of characters in text
   * @param speed - ScrollSpeed enum value
   * @returns Duration in milliseconds
   */
  calculateDuration(textLength: number, speed: ScrollSpeed): number;

  /**
   * Start FPS monitoring
   * @param onFPSUpdate - Callback invoked every second with current FPS
   * @returns Cleanup function to stop monitoring
   */
  startFPSMonitoring(onFPSUpdate: (fps: number) => void): () => void;

  /**
   * Get recommended animation settings for optimal performance
   * @param textLength - Number of characters
   * @param screenWidth - Screen width in pixels
   * @returns Recommended CSS properties
   */
  getOptimalAnimationSettings(
    textLength: number,
    screenWidth: number
  ): AnimationSettings;
}

interface AnimationSettings {
  duration: number;           // milliseconds
  timingFunction: string;     // 'linear' for smooth scrolling
  willChange: string;         // 'transform' for GPU acceleration
  useHardwareAccel: boolean;  // Enable transform3d trick
}
```

**Implementation Details**:

### calculateDuration()

**Algorithm** (from data-model.md):
```typescript
calculateDuration(textLength: number, speed: ScrollSpeed): number {
  const baseMs = {
    [ScrollSpeed.SLOW]: 100,   // ~20s for 200 chars
    [ScrollSpeed.MEDIUM]: 50,  // ~10s for 200 chars
    [ScrollSpeed.FAST]: 25     // ~5s for 200 chars
  };

  const duration = textLength * baseMs[speed];

  // Constraints
  const MIN_DURATION = 2000;  // 2s minimum
  const MAX_DURATION = 60000; // 60s maximum

  return Math.min(Math.max(duration, MIN_DURATION), MAX_DURATION);
}
```

**Requirements Mapped**:
- FR-006: Supports three speed settings
- SC-002: Ensures smooth 60 FPS via linear timing

### startFPSMonitoring()

**Algorithm**:
```typescript
startFPSMonitoring(onFPSUpdate: (fps: number) => void): () => void {
  let frameCount = 0;
  let lastTime = performance.now();
  let animationId: number;

  const measureFPS = (currentTime: number) => {
    frameCount++;

    // Calculate FPS every second
    if (currentTime >= lastTime + 1000) {
      const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
      onFPSUpdate(fps);

      // Log warning if below 60 FPS (SC-002)
      if (fps < 60) {
        console.warn(`Performance warning: ${fps} FPS (target: 60)`);
      }

      frameCount = 0;
      lastTime = currentTime;
    }

    animationId = requestAnimationFrame(measureFPS);
  };

  animationId = requestAnimationFrame(measureFPS);

  // Return cleanup function
  return () => cancelAnimationFrame(animationId);
}
```

**Requirements Mapped**:
- SC-002: Validates 60 FPS target
- Performance monitoring for debugging

### getOptimalAnimationSettings()

**Algorithm**:
```typescript
getOptimalAnimationSettings(
  textLength: number,
  screenWidth: number
): AnimationSettings {
  const duration = this.calculateDuration(textLength, ScrollSpeed.MEDIUM);

  return {
    duration,
    timingFunction: 'linear',      // Constant speed for scrolling
    willChange: 'transform',        // Hint for browser optimization
    useHardwareAccel: true          // Enable GPU acceleration
  };
}
```

**Usage in Component**:
```tsx
const settings = scrollController.getOptimalAnimationSettings(
  text.length,
  window.innerWidth
);

<div style={{
  animationDuration: `${settings.duration}ms`,
  animationTimingFunction: settings.timingFunction,
  willChange: settings.willChange,
  transform: settings.useHardwareAccel ? 'translate3d(0, 0, 0)' : undefined
}} />
```

**Requirements Mapped**:
- SC-002: 60 FPS performance
- SC-006: Handles 5000+ characters

---

## 2. PreferenceManager

**Purpose**: Manages user preferences persistence via Capacitor Preferences API

**File**: `src/services/PreferenceManager.ts`

**Public API**:

```typescript
class PreferenceManager {
  /**
   * Load display settings from storage
   * @returns Promise resolving to DisplaySettings (or defaults if none stored)
   */
  async loadSettings(): Promise<DisplaySettings>;

  /**
   * Save display settings to storage
   * @param settings - DisplaySettings to persist
   * @returns Promise resolving when save completes
   */
  async saveSettings(settings: DisplaySettings): Promise<void>;

  /**
   * Load last entered text (optional feature)
   * @returns Promise resolving to text or null
   */
  async loadLastText(): Promise<string | null>;

  /**
   * Save text for next session (optional feature)
   * @param text - Text to persist
   * @returns Promise resolving when save completes
   */
  async saveLastText(text: string): Promise<void>;

  /**
   * Clear all stored preferences (reset)
   * @returns Promise resolving when clear completes
   */
  async clearAll(): Promise<void>;

  /**
   * Check if storage is available
   * @returns Promise resolving to true if available
   */
  async isStorageAvailable(): Promise<boolean>;
}
```

**Implementation Details**:

### loadSettings()

```typescript
async loadSettings(): Promise<DisplaySettings> {
  try {
    const { value } = await Preferences.get({
      key: STORAGE_KEYS.DISPLAY_SETTINGS
    });

    if (value) {
      const stored = JSON.parse(value);

      // Migrate if old schema version
      const migrated = migrateSettings(stored);

      // Validate before returning
      const validation = validateDisplaySettings(migrated);
      if (!validation.valid) {
        console.warn('Stored settings invalid, using defaults:', validation.error);
        return DEFAULT_DISPLAY_SETTINGS;
      }

      return migrated;
    }

    return DEFAULT_DISPLAY_SETTINGS;
  } catch (error) {
    console.error('Failed to load settings:', error);
    return DEFAULT_DISPLAY_SETTINGS;
  }
}
```

**Requirements Mapped**:
- FR-011: Persist preferences between sessions
- SC-007: 100% persistence reliability

### saveSettings()

```typescript
async saveSettings(settings: DisplaySettings): Promise<void> {
  try {
    // Validate before saving
    const validation = validateDisplaySettings(settings);
    if (!validation.valid) {
      throw new Error(`Invalid settings: ${validation.error}`);
    }

    // Update lastUpdated timestamp
    const toSave = {
      ...settings,
      lastUpdated: Date.now()
    };

    await Preferences.set({
      key: STORAGE_KEYS.DISPLAY_SETTINGS,
      value: JSON.stringify(toSave)
    });
  } catch (error) {
    console.error('Failed to save settings:', error);
    throw error; // Propagate to UI for error handling
  }
}
```

**Debouncing**: Service does NOT debounce - calling code (hooks) should debounce

**Requirements Mapped**:
- FR-011: Persist preferences
- Validation prevents corrupted storage

### clearAll()

```typescript
async clearAll(): Promise<void> {
  try {
    await Preferences.remove({ key: STORAGE_KEYS.DISPLAY_SETTINGS });
    await Preferences.remove({ key: STORAGE_KEYS.LAST_TEXT });
  } catch (error) {
    console.error('Failed to clear preferences:', error);
    throw error;
  }
}
```

**Use Case**: "Reset to Defaults" button in SettingsPanel

---

## 3. ValidationService

**Purpose**: Centralized validation logic for all data types

**File**: `src/services/ValidationService.ts`

**Public API**:

```typescript
class ValidationService {
  /**
   * Validate text content
   * @param text - Text to validate
   * @returns ValidationResult with valid flag and optional error
   */
  validateText(text: string): ValidationResult;

  /**
   * Validate display settings
   * @param settings - DisplaySettings to validate
   * @returns ValidationResult
   */
  validateSettings(settings: DisplaySettings): ValidationResult;

  /**
   * Calculate contrast ratio between two colors
   * @param color1 - Hex color string
   * @param color2 - Hex color string
   * @returns Contrast ratio (1-21)
   */
  calculateContrastRatio(color1: string, color2: string): number;

  /**
   * Validate hex color format
   * @param color - Color string to validate
   * @returns true if valid hex color
   */
  isValidHexColor(color: string): boolean;

  /**
   * Check if emoji/Unicode characters are supported
   * @param text - Text to check
   * @returns true if contains emoji
   */
  containsEmoji(text: string): boolean;
}

interface ValidationResult {
  valid: boolean;
  error?: string;
  warnings?: string[];
}
```

**Implementation Details**:

### validateText()

```typescript
validateText(text: string): ValidationResult {
  const MAX_LENGTH = 5000;

  if (text.length === 0) {
    return {
      valid: false,
      error: 'Text cannot be empty'
    };
  }

  if (text.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `Text exceeds ${MAX_LENGTH} character limit (current: ${text.length})`
    };
  }

  return { valid: true };
}
```

**Requirements Mapped**:
- FR-014: Handle varying text lengths
- SC-006: 5000 character limit
- Edge case: Prevent empty text activation

### validateSettings()

```typescript
validateSettings(settings: DisplaySettings): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Font size validation
  if (settings.fontSize < 5 || settings.fontSize > 50) {
    errors.push('Font size must be between 5 and 50 vw');
  }

  // Color format validation
  if (!this.isValidHexColor(settings.textColor)) {
    errors.push('Invalid text color format (must be hex: #RRGGBB)');
  }
  if (!this.isValidHexColor(settings.backgroundColor)) {
    errors.push('Invalid background color format (must be hex: #RRGGBB)');
  }

  // Contrast validation
  const contrast = this.calculateContrastRatio(
    settings.textColor,
    settings.backgroundColor
  );
  if (contrast < 4.5) {
    warnings.push(
      `Low contrast ratio: ${contrast.toFixed(2)}:1 (WCAG AA requires 4.5:1)`
    );
  }

  if (errors.length > 0) {
    return {
      valid: false,
      error: errors.join('; '),
      warnings
    };
  }

  return {
    valid: true,
    warnings: warnings.length > 0 ? warnings : undefined
  };
}
```

**Requirements Mapped**:
- FR-008, FR-009, FR-010: Settings validation
- Accessibility: WCAG AA contrast

### calculateContrastRatio()

**Algorithm** (WCAG 2.1):
```typescript
calculateContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string): number => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = ((rgb >> 16) & 0xff) / 255;
    const g = ((rgb >> 8) & 0xff) / 255;
    const b = (rgb & 0xff) / 255;

    const [rs, gs, bs] = [r, g, b].map(c =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    );

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}
```

**Returns**: Ratio from 1 (no contrast) to 21 (black/white)

**WCAG Requirements**:
- AA: 4.5:1 for normal text
- AAA: 7:1 for normal text

### containsEmoji()

```typescript
containsEmoji(text: string): boolean {
  const emojiRegex = /\p{Emoji}/u;
  return emojiRegex.test(text);
}
```

**Requirements Mapped**:
- FR-015: Emoji support detection

---

## 4. FullscreenService

**Purpose**: Abstracts fullscreen API differences across platforms

**File**: `src/services/FullscreenService.ts`

**Public API**:

```typescript
class FullscreenService {
  /**
   * Enter fullscreen mode
   * @returns Promise resolving when fullscreen is active
   * @throws Error if fullscreen denied or unsupported
   */
  async enter(): Promise<void>;

  /**
   * Exit fullscreen mode
   * @returns Promise resolving when fullscreen is exited
   */
  async exit(): Promise<void>;

  /**
   * Check if currently in fullscreen
   * @returns true if fullscreen active
   */
  isFullscreen(): boolean;

  /**
   * Check if fullscreen is supported
   * @returns true if Fullscreen API available
   */
  isSupported(): boolean;

  /**
   * Listen for fullscreen changes
   * @param callback - Called when fullscreen state changes
   * @returns Cleanup function to remove listener
   */
  onFullscreenChange(callback: (isFullscreen: boolean) => void): () => void;
}
```

**Implementation Details**:

### enter() - Web Platform

```typescript
async enter(): Promise<void> {
  if (!this.isSupported()) {
    throw new Error('Fullscreen not supported on this device');
  }

  try {
    const element = document.documentElement;
    await element.requestFullscreen();
  } catch (error) {
    throw new Error('Fullscreen request denied');
  }
}
```

### enter() - Android Platform (Capacitor)

```typescript
async enter(): Promise<void> {
  if (Capacitor.getPlatform() === 'android') {
    // Hide Android status bar
    await StatusBar.hide();

    // Optional: Keep screen awake
    await KeepAwake.keepAwake();
  } else {
    // Fallback to web Fullscreen API
    await document.documentElement.requestFullscreen();
  }
}
```

**Requirements Mapped**:
- FR-002: Full-screen mode
- FR-005: Easy exit mechanism
- Platform-specific handling

### onFullscreenChange()

```typescript
onFullscreenChange(callback: (isFullscreen: boolean) => void): () => void {
  const handler = () => {
    callback(this.isFullscreen());
  };

  document.addEventListener('fullscreenchange', handler);

  // Cleanup function
  return () => {
    document.removeEventListener('fullscreenchange', handler);
  };
}
```

**Use Case**: Sync React state with browser fullscreen state (user presses Escape)

---

## Service Dependencies

```
Components
    ↓
Custom Hooks (useScrollAnimation, usePreferences, useFullscreen)
    ↓
Services
    ├── ScrollController (no dependencies)
    ├── PreferenceManager (Capacitor Preferences)
    ├── ValidationService (no dependencies)
    └── FullscreenService (Capacitor StatusBar on Android)
```

**Key Principles**:
- Services have NO React dependencies (pure TypeScript)
- Services are independently testable
- Services throw errors (handled by hooks/components)
- Services are stateless (except caching if needed)

---

## Error Handling Strategy

**All services**:
1. Validate inputs
2. Try operation
3. Catch errors
4. Log error
5. Throw typed error for UI layer

**Example**:
```typescript
async saveSettings(settings: DisplaySettings): Promise<void> {
  // 1. Validate
  const validation = validateDisplaySettings(settings);
  if (!validation.valid) {
    throw new ValidationError(validation.error);
  }

  try {
    // 2. Try operation
    await Preferences.set({...});
  } catch (error) {
    // 3-4. Log error
    console.error('Failed to save settings:', error);

    // 5. Throw typed error
    throw new StorageError('Failed to persist settings');
  }
}
```

**Custom Error Types**:
```typescript
class ValidationError extends Error {
  code = ErrorCode.VALIDATION_ERROR;
}

class StorageError extends Error {
  code = ErrorCode.STORAGE_ERROR;
}

class FullscreenError extends Error {
  code = ErrorCode.FULLSCREEN_DENIED;
}
```

---

## Testing Requirements

### Unit Tests (Vitest)

**ScrollController**:
- [ ] calculateDuration returns correct values for all speeds
- [ ] Duration clamped to 2s-60s range
- [ ] FPS monitoring detects frame rate accurately
- [ ] Optimal settings include GPU acceleration hints

**PreferenceManager**:
- [ ] loadSettings returns defaults when storage empty
- [ ] saveSettings persists correctly
- [ ] Invalid settings trigger validation errors
- [ ] Schema migration works from v0 to v1
- [ ] clearAll removes all stored data

**ValidationService**:
- [ ] validateText rejects empty and >5000 char strings
- [ ] validateSettings catches all invalid inputs
- [ ] Contrast ratio calculation matches WCAG algorithm
- [ ] Emoji detection works for common emojis

**FullscreenService**:
- [ ] enter() requests fullscreen on web
- [ ] enter() hides StatusBar on Android
- [ ] isFullscreen() syncs with browser state
- [ ] onFullscreenChange fires on Escape key

### Integration Tests

- [ ] Settings persist across app restarts (SC-007)
- [ ] Full-screen works on Android via Capacitor
- [ ] FPS monitoring during actual scrolling animation

**Service Contracts Complete** ✅
