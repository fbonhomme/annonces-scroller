# React Hooks Contracts

**Feature**: 001-fullscreen-text-scroller
**Date**: 2025-10-19
**Type**: Custom React Hook API Specifications

## Overview

This document defines the public API for custom React hooks that bridge components and services.

---

## 1. useScrollAnimation

**Purpose**: Manages scrolling animation state and performance

**File**: `src/hooks/useScrollAnimation.ts`

**Signature**:
```typescript
function useScrollAnimation(
  text: string,
  settings: DisplaySettings
): ScrollAnimationState;

interface ScrollAnimationState {
  duration: number;           // Animation duration in ms
  isAnimating: boolean;       // Animation active?
  currentFPS: number;         // Current frames per second
  startAnimation: () => void; // Start scrolling
  stopAnimation: () => void;  // Stop scrolling
}
```

**Implementation**:
```typescript
import { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollController } from '../services/ScrollController';

export function useScrollAnimation(
  text: string,
  settings: DisplaySettings
): ScrollAnimationState {
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentFPS, setCurrentFPS] = useState(0);

  const scrollController = useMemo(() => new ScrollController(), []);

  // Memoize duration calculation
  const duration = useMemo(
    () => scrollController.calculateDuration(text.length, settings.scrollSpeed),
    [text.length, settings.scrollSpeed, scrollController]
  );

  // Start FPS monitoring when animating
  useEffect(() => {
    if (isAnimating) {
      const cleanup = scrollController.startFPSMonitoring(setCurrentFPS);
      return cleanup;
    }
  }, [isAnimating, scrollController]);

  const startAnimation = useCallback(() => {
    setIsAnimating(true);
  }, []);

  const stopAnimation = useCallback(() => {
    setIsAnimating(false);
    setCurrentFPS(0);
  }, []);

  return {
    duration,
    isAnimating,
    currentFPS,
    startAnimation,
    stopAnimation
  };
}
```

**Usage in Component**:
```tsx
function ScrollDisplay() {
  const { activeText, activeSettings } = useContext(AppContext);

  const {
    duration,
    isAnimating,
    currentFPS,
    startAnimation,
    stopAnimation
  } = useScrollAnimation(activeText.value, activeSettings);

  useEffect(() => {
    startAnimation();
    return () => stopAnimation();
  }, [startAnimation, stopAnimation]);

  // Log FPS warnings
  useEffect(() => {
    if (currentFPS > 0 && currentFPS < 55) {
      console.warn(`Low FPS: ${currentFPS}`);
    }
  }, [currentFPS]);

  return (
    <div
      className="scrolling-text"
      style={{ animationDuration: `${duration}ms` }}
    >
      {activeText.value}
    </div>
  );
}
```

**Requirements Mapped**:
- FR-003: Continuous scrolling
- FR-006: Speed control
- SC-002: 60 FPS monitoring

---

## 2. usePreferences

**Purpose**: Manages preference loading, saving, and synchronization

**File**: `src/hooks/usePreferences.ts`

**Signature**:
```typescript
function usePreferences(): PreferencesState;

interface PreferencesState {
  settings: DisplaySettings;           // Current settings
  isLoading: boolean;                  // Loading from storage?
  error: Error | null;                 // Load/save error
  updateSettings: (updates: Partial<DisplaySettings>) => void;
  resetSettings: () => Promise<void>;
}
```

**Implementation**:
```typescript
import { useState, useEffect, useCallback } from 'react';
import { PreferenceManager } from '../services/PreferenceManager';
import { DEFAULT_DISPLAY_SETTINGS } from '../models';
import { debounce } from '../utils/debounce';

const preferenceManager = new PreferenceManager();

export function usePreferences(): PreferencesState {
  const [settings, setSettings] = useState<DisplaySettings>(
    DEFAULT_DISPLAY_SETTINGS
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const loaded = await preferenceManager.loadSettings();
        setSettings(loaded);
      } catch (err) {
        setError(err as Error);
        // Use defaults on error
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Debounced save function (500ms delay)
  const debouncedSave = useMemo(
    () =>
      debounce(async (settingsToSave: DisplaySettings) => {
        try {
          await preferenceManager.saveSettings(settingsToSave);
        } catch (err) {
          setError(err as Error);
        }
      }, 500),
    []
  );

  const updateSettings = useCallback(
    (updates: Partial<DisplaySettings>) => {
      setSettings(prev => {
        const updated = { ...prev, ...updates };
        debouncedSave(updated); // Persist asynchronously
        return updated;
      });
    },
    [debouncedSave]
  );

  const resetSettings = useCallback(async () => {
    try {
      await preferenceManager.clearAll();
      setSettings(DEFAULT_DISPLAY_SETTINGS);
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  return {
    settings,
    isLoading,
    error,
    updateSettings,
    resetSettings
  };
}
```

**Usage in Component**:
```tsx
function SettingsPanel() {
  const { settings, updateSettings, resetSettings } = usePreferences();

  return (
    <div>
      <SpeedControl
        value={settings.scrollSpeed}
        onChange={speed => updateSettings({ scrollSpeed: speed })}
      />
      <button onClick={resetSettings}>Reset to Defaults</button>
    </div>
  );
}
```

**Requirements Mapped**:
- FR-011: Persist preferences
- SC-007: 100% persistence reliability
- SC-003: Debouncing prevents excessive writes

---

## 3. useFullscreen

**Purpose**: Manages fullscreen state and API interactions

**File**: `src/hooks/useFullscreen.ts`

**Signature**:
```typescript
function useFullscreen(): FullscreenState;

interface FullscreenState {
  isFullscreen: boolean;                  // Currently fullscreen?
  isSupported: boolean;                   // API supported?
  error: Error | null;                    // Enter/exit error
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
}
```

**Implementation**:
```typescript
import { useState, useEffect, useCallback } from 'react';
import { FullscreenService } from '../services/FullscreenService';

const fullscreenService = new FullscreenService();

export function useFullscreen(): FullscreenState {
  const [isFullscreen, setIsFullscreen] = useState(
    fullscreenService.isFullscreen()
  );
  const [error, setError] = useState<Error | null>(null);

  const isSupported = fullscreenService.isSupported();

  // Listen for fullscreen changes (e.g., user presses Escape)
  useEffect(() => {
    const cleanup = fullscreenService.onFullscreenChange(setIsFullscreen);
    return cleanup;
  }, []);

  const enterFullscreen = useCallback(async () => {
    try {
      await fullscreenService.enter();
      setError(null);
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      await fullscreenService.exit();
      setError(null);
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  return {
    isFullscreen,
    isSupported,
    error,
    enterFullscreen,
    exitFullscreen
  };
}
```

**Usage in Component**:
```tsx
function App() {
  const { isFullscreen, enterFullscreen, exitFullscreen, error } = useFullscreen();
  const [text, setText] = useState('');

  const handleActivate = async () => {
    if (text.trim() === '') {
      alert('Please enter text first');
      return;
    }
    await enterFullscreen();
  };

  return (
    <div>
      {!isFullscreen && (
        <div>
          <input value={text} onChange={e => setText(e.target.value)} />
          <button onClick={handleActivate}>Start Scrolling</button>
        </div>
      )}

      {isFullscreen && (
        <ScrollDisplay text={text} onExit={exitFullscreen} />
      )}

      {error && <ErrorToast error={error} />}
    </div>
  );
}
```

**Requirements Mapped**:
- FR-002: Full-screen display
- FR-005: Easy exit mechanism
- Edge case: Handle Escape key (syncs via event listener)

---

## 4. useTextContent

**Purpose**: Manages text input state and validation

**File**: `src/hooks/useTextContent.ts`

**Signature**:
```typescript
function useTextContent(): TextContentState;

interface TextContentState {
  text: string;                         // Current text
  length: number;                       // Character count
  validation: ValidationResult;         // Validation state
  updateText: (newText: string) => void;
  clearText: () => void;
}
```

**Implementation**:
```typescript
import { useState, useCallback, useMemo } from 'react';
import { ValidationService } from '../services/ValidationService';

const validationService = new ValidationService();

export function useTextContent(): TextContentState {
  const [text, setText] = useState('');

  const length = text.length;

  // Memoize validation (only recompute when text changes)
  const validation = useMemo(
    () => validationService.validateText(text),
    [text]
  );

  const updateText = useCallback((newText: string) => {
    setText(newText);
  }, []);

  const clearText = useCallback(() => {
    setText('');
  }, []);

  return {
    text,
    length,
    validation,
    updateText,
    clearText
  };
}
```

**Usage in Component**:
```tsx
function TextInputContainer() {
  const { text, length, validation, updateText } = useTextContent();
  const { enterFullscreen } = useFullscreen();

  const canActivate = validation.valid && text.trim() !== '';

  return (
    <div>
      <textarea
        value={text}
        onChange={e => updateText(e.target.value)}
        maxLength={5000}
      />
      <div>
        {length} / 5000 characters
      </div>
      {!validation.valid && <span className="error">{validation.error}</span>}
      <button disabled={!canActivate} onClick={enterFullscreen}>
        Start Scrolling
      </button>
    </div>
  );
}
```

**Requirements Mapped**:
- FR-001: Text input
- FR-014: Handle varying lengths
- SC-006: 5000 character limit
- Edge case: Prevent empty text activation

---

## 5. useDebounce

**Purpose**: Generic debouncing utility hook

**File**: `src/hooks/useDebounce.ts`

**Signature**:
```typescript
function useDebounce<T>(value: T, delay: number): T;
```

**Implementation**:
```typescript
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

**Usage**:
```tsx
function SettingsPanel() {
  const [fontSize, setFontSize] = useState(10);
  const debouncedFontSize = useDebounce(fontSize, 500);

  // Only save to preferences after 500ms of no changes
  useEffect(() => {
    updateSettings({ fontSize: debouncedFontSize });
  }, [debouncedFontSize]);

  return (
    <input
      type="range"
      value={fontSize}
      onChange={e => setFontSize(Number(e.target.value))}
    />
  );
}
```

**Benefits**:
- Prevents excessive preference saves
- Improves performance during rapid changes

---

## 6. useOrientation

**Purpose**: Detect screen orientation changes (edge case handling)

**File**: `src/hooks/useOrientation.ts`

**Signature**:
```typescript
function useOrientation(): OrientationState;

interface OrientationState {
  orientation: 'portrait' | 'landscape';
  width: number;
  height: number;
}
```

**Implementation**:
```typescript
import { useState, useEffect } from 'react';

export function useOrientation(): OrientationState {
  const [orientation, setOrientation] = useState<OrientationState>({
    orientation: window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const handleResize = () => {
      setOrientation({
        orientation: window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return orientation;
}
```

**Usage in Component**:
```tsx
function ScrollDisplay() {
  const { width } = useOrientation();
  const { duration } = useScrollAnimation(text, settings);

  // Recalculate animation when screen size changes
  useEffect(() => {
    // Animation duration depends on screen width
    // (more width = text travels farther = longer duration)
  }, [width]);

  return <div style={{ animationDuration: `${duration}ms` }} />;
}
```

**Requirements Mapped**:
- Edge case: Screen orientation changes
- SC-004: 5"-65" screen compatibility

---

## Hook Dependencies

```
Components
    ↓
Hooks
├── useTextContent → ValidationService
├── usePreferences → PreferenceManager
├── useFullscreen → FullscreenService
├── useScrollAnimation → ScrollController
├── useDebounce (utility)
└── useOrientation (utility)
```

**Key Principles**:
- Hooks encapsulate service interactions
- Hooks manage React-specific concerns (state, effects)
- Hooks are reusable across components
- Hooks handle side effects (API calls, storage, events)

---

## Testing Requirements

### Unit Tests (Vitest + React Hooks Testing Library)

**useScrollAnimation**:
- [ ] Returns correct duration for different speeds
- [ ] Updates duration when text or speed changes
- [ ] Starts FPS monitoring when animating
- [ ] Stops FPS monitoring when animation stops

**usePreferences**:
- [ ] Loads settings on mount
- [ ] Debounces save calls (500ms)
- [ ] Updates settings locally immediately
- [ ] Resets to defaults correctly

**useFullscreen**:
- [ ] Syncs state with browser fullscreen changes
- [ ] Handles enter/exit correctly
- [ ] Catches and exposes errors

**useTextContent**:
- [ ] Validates text on every change
- [ ] Prevents >5000 characters
- [ ] Memoizes validation (performance)

**useDebounce**:
- [ ] Debounces value updates
- [ ] Cancels pending updates on unmount

**useOrientation**:
- [ ] Detects orientation changes
- [ ] Updates width/height on resize

### Integration Tests

- [ ] usePreferences persists across hook remounts
- [ ] useFullscreen syncs with Escape key press
- [ ] useScrollAnimation + useOrientation recalculate on rotation

**Hooks Contracts Complete** ✅
