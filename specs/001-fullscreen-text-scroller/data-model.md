# Data Model: Full-Screen Text Scroller

**Feature**: 001-fullscreen-text-scroller
**Date**: 2025-10-19
**Stack**: React + TypeScript + Capacitor

## Overview

This document defines the data structures for the full-screen text scroller application. All models are implemented as TypeScript interfaces/types with validation rules.

---

## Core Entities

### 1. TextContent

Represents the user-entered text to be displayed.

**TypeScript Interface**:
```typescript
interface TextContent {
  value: string;          // The actual text content
  length: number;         // Character count (computed)
  lastModified: number;   // Timestamp of last edit (milliseconds)
}
```

**Validation Rules**:
- `value`:
  - MUST support Unicode characters (UTF-8)
  - MUST support emojis (emoji regex validation)
  - MUST handle strings up to 5000 characters (FR-014, SC-006)
  - Empty string allowed (but prevents full-screen activation per edge case handling)
- `length`:
  - Read-only computed property: `value.length`
  - Used for scroll duration calculations
- `lastModified`:
  - Auto-populated via `Date.now()`
  - Used for dirty state tracking

**Default State**:
```typescript
const DEFAULT_TEXT_CONTENT: TextContent = {
  value: '',
  length: 0,
  lastModified: Date.now()
};
```

**Validation Function**:
```typescript
function validateTextContent(text: string): ValidationResult {
  if (text.length > 5000) {
    return { valid: false, error: 'Text exceeds 5000 character limit' };
  }
  return { valid: true };
}
```

---

### 2. DisplaySettings

Represents user preferences for visual appearance and scrolling behavior.

**TypeScript Interface**:
```typescript
interface DisplaySettings {
  // Scrolling Behavior
  scrollSpeed: ScrollSpeed;           // Enum: slow, medium, fast
  scrollDirection: ScrollDirection;   // Enum: ltr, rtl

  // Visual Appearance
  fontSize: number;                   // Font size in viewport units (vw)
  textColor: string;                  // Hex color code
  backgroundColor: string;            // Hex color code

  // Metadata
  version: number;                    // Schema version for migration
  lastUpdated: number;                // Timestamp of last change
}
```

**Enumerations**:
```typescript
enum ScrollSpeed {
  SLOW = 'slow',     // ~20 seconds per full scroll
  MEDIUM = 'medium', // ~10 seconds per full scroll (default)
  FAST = 'fast'      // ~5 seconds per full scroll
}

enum ScrollDirection {
  LEFT_TO_RIGHT = 'ltr',  // →
  RIGHT_TO_LEFT = 'rtl'   // ← (default per FR-004)
}
```

**Validation Rules**:
- `scrollSpeed`:
  - MUST be one of: 'slow', 'medium', 'fast' (FR-006)
  - Default: 'medium'
- `scrollDirection`:
  - MUST be one of: 'ltr', 'rtl' (FR-007)
  - Default: 'rtl' (FR-004)
- `fontSize`:
  - Range: 5 to 50 vw (viewport width units)
  - Default: 10 vw
  - Ensures readability on 5-65" screens (SC-004)
- `textColor`:
  - MUST be valid hex color (regex: `/^#[0-9A-Fa-f]{6}$/`)
  - Default: '#FFFFFF' (white)
- `backgroundColor`:
  - MUST be valid hex color (regex: `/^#[0-9A-Fa-f]{6}$/`)
  - Default: '#000000' (black)
  - MUST have sufficient contrast with textColor (WCAG AA: 4.5:1 ratio)
- `version`:
  - Current version: 1
  - For future schema migrations
- `lastUpdated`:
  - Auto-populated via `Date.now()`

**Default State**:
```typescript
const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  scrollSpeed: ScrollSpeed.MEDIUM,
  scrollDirection: ScrollDirection.RIGHT_TO_LEFT,
  fontSize: 10,
  textColor: '#FFFFFF',
  backgroundColor: '#000000',
  version: 1,
  lastUpdated: Date.now()
};
```

**Validation Function**:
```typescript
function validateDisplaySettings(settings: DisplaySettings): ValidationResult {
  // Font size range
  if (settings.fontSize < 5 || settings.fontSize > 50) {
    return { valid: false, error: 'Font size must be between 5 and 50 vw' };
  }

  // Color validation
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
  if (!hexColorRegex.test(settings.textColor)) {
    return { valid: false, error: 'Invalid text color format' };
  }
  if (!hexColorRegex.test(settings.backgroundColor)) {
    return { valid: false, error: 'Invalid background color format' };
  }

  // Contrast validation (optional but recommended)
  const contrastRatio = calculateContrastRatio(
    settings.textColor,
    settings.backgroundColor
  );
  if (contrastRatio < 4.5) {
    return {
      valid: false,
      error: 'Insufficient contrast between text and background (WCAG AA requires 4.5:1)'
    };
  }

  return { valid: true };
}
```

---

### 3. SessionState

Represents the current runtime state of the application.

**TypeScript Interface**:
```typescript
interface SessionState {
  // UI State
  isFullscreen: boolean;           // Full-screen mode active?
  isScrolling: boolean;            // Animation running?
  isPaused: boolean;               // Animation paused?
  showSettings: boolean;           // Settings panel visible?

  // Current Content
  activeText: TextContent;         // Current text being displayed
  activeSettings: DisplaySettings; // Current display settings

  // Performance
  currentFPS: number;              // Current animation FPS (for monitoring)

  // Error State
  error: AppError | null;          // Current error if any
}
```

**Supporting Type**:
```typescript
interface AppError {
  code: ErrorCode;
  message: string;
  timestamp: number;
  recoverable: boolean;
}

enum ErrorCode {
  FULLSCREEN_DENIED = 'fullscreen_denied',
  STORAGE_ERROR = 'storage_error',
  VALIDATION_ERROR = 'validation_error',
  UNKNOWN = 'unknown'
}
```

**Validation Rules**:
- `isFullscreen`:
  - Synced with browser Fullscreen API state
  - Boolean: true when in fullscreen, false otherwise
- `isScrolling`:
  - Boolean: true when text is actively animating
  - Cannot be true if activeText.value is empty
- `isPaused`:
  - Boolean: true when animation is paused
  - Only meaningful when isScrolling is true
- `showSettings`:
  - Boolean: controls Settings panel visibility
  - Typically false when isFullscreen is true
- `currentFPS`:
  - Range: 0-60
  - Monitored via `requestAnimationFrame` for performance tracking
  - Used to validate SC-002 (60 FPS requirement)
- `error`:
  - null when no error
  - Populated with AppError when error occurs
  - Cleared after user acknowledgment or timeout

**Default State**:
```typescript
const DEFAULT_SESSION_STATE: SessionState = {
  isFullscreen: false,
  isScrolling: false,
  isPaused: false,
  showSettings: false,
  activeText: DEFAULT_TEXT_CONTENT,
  activeSettings: DEFAULT_DISPLAY_SETTINGS,
  currentFPS: 0,
  error: null
};
```

**State Transitions**:
```typescript
// Valid state transitions
// Idle → Scrolling: User activates full-screen with valid text
// Scrolling → Paused: User pauses animation (future enhancement)
// Scrolling → Idle: User exits full-screen
// Any → Error: Validation fails or API error occurs
```

---

## Persistence Strategy

### Storage Mechanism

**Technology**: Capacitor Preferences API (FR-011)

**Rationale**:
- Unified API for web (localStorage) and Android (SharedPreferences)
- Automatic serialization/deserialization
- Asynchronous API (non-blocking)

**Stored Data**:
```typescript
interface StoredPreferences {
  displaySettings: DisplaySettings;  // User preferences (SC-007)
  lastText?: string;                 // Optional: remember last entered text
}
```

**Storage Keys**:
```typescript
const STORAGE_KEYS = {
  DISPLAY_SETTINGS: 'annonces.displaySettings',
  LAST_TEXT: 'annonces.lastText'  // Optional
} as const;
```

**Persistence Rules**:
- `DisplaySettings`: Saved on every change (debounced 500ms)
- `TextContent`: Optionally saved on every change (user preference)
- `SessionState`: NOT persisted (runtime only)

**Implementation**:
```typescript
import { Preferences } from '@capacitor/preferences';

// Save settings
async function saveSettings(settings: DisplaySettings): Promise<void> {
  await Preferences.set({
    key: STORAGE_KEYS.DISPLAY_SETTINGS,
    value: JSON.stringify(settings)
  });
}

// Load settings
async function loadSettings(): Promise<DisplaySettings> {
  const { value } = await Preferences.get({
    key: STORAGE_KEYS.DISPLAY_SETTINGS
  });

  if (value) {
    const stored = JSON.parse(value) as DisplaySettings;
    // Validate and migrate if needed
    return migrateSettings(stored);
  }

  return DEFAULT_DISPLAY_SETTINGS;
}
```

---

## Computed Properties

### Scroll Duration Calculation

**Formula**: Duration depends on text length and scroll speed

```typescript
function calculateScrollDuration(
  textLength: number,
  speed: ScrollSpeed
): number {
  // Base duration in milliseconds per character
  const baseMs = {
    [ScrollSpeed.SLOW]: 100,   // ~20s for 200 chars
    [ScrollSpeed.MEDIUM]: 50,  // ~10s for 200 chars
    [ScrollSpeed.FAST]: 25     // ~5s for 200 chars
  };

  const duration = textLength * baseMs[speed];

  // Minimum duration: 2 seconds (for very short text)
  // Maximum duration: 60 seconds (cap for UX, even with 5000 chars)
  return Math.min(Math.max(duration, 2000), 60000);
}
```

**Usage**: Applied as CSS animation duration
```css
animation-duration: ${calculateScrollDuration(text.length, speed)}ms;
```

---

## Data Relationships

```
┌─────────────────┐
│  SessionState   │ (Runtime container)
└────────┬────────┘
         │
         ├─── activeText: TextContent
         │    └── value, length, lastModified
         │
         └─── activeSettings: DisplaySettings
              └── scrollSpeed, direction, fontSize, colors
                   │
                   └─── Persisted via Capacitor Preferences
```

**Flow**:
1. User enters text → TextContent updated → SessionState.activeText
2. User changes settings → DisplaySettings updated → SessionState.activeSettings → Capacitor Preferences
3. User activates full-screen → SessionState.isFullscreen = true, isScrolling = true
4. App restarts → Load DisplaySettings from Preferences → SessionState.activeSettings

---

## Migration Strategy

### Schema Versioning

**Current Version**: 1

**Migration Function**:
```typescript
function migrateSettings(stored: any): DisplaySettings {
  const version = stored.version || 0;

  switch (version) {
    case 0: // Legacy pre-version schema
      return {
        ...DEFAULT_DISPLAY_SETTINGS,
        ...stored,
        version: 1
      };

    case 1: // Current version
      return stored as DisplaySettings;

    default:
      console.warn(`Unknown schema version: ${version}, using defaults`);
      return DEFAULT_DISPLAY_SETTINGS;
  }
}
```

**Future Migrations**:
- Version 2: Might add font family selection
- Version 3: Might add animation style options

---

## Validation Summary

| Entity | Required Validations | Success Criteria |
|--------|---------------------|------------------|
| TextContent | Length ≤ 5000 chars, Unicode support | SC-006 |
| DisplaySettings | Enum values, color format, contrast ratio, font range | FR-006 to FR-010 |
| SessionState | State consistency (e.g., !isScrolling if text empty) | N/A (internal) |
| Stored Preferences | Schema version, data integrity | SC-007 |

---

## Type Exports

**File**: `src/models/index.ts`

```typescript
// Core entities
export type { TextContent, DisplaySettings, SessionState };

// Enums
export { ScrollSpeed, ScrollDirection, ErrorCode };

// Support types
export type { AppError, StoredPreferences, ValidationResult };

// Constants
export {
  DEFAULT_TEXT_CONTENT,
  DEFAULT_DISPLAY_SETTINGS,
  DEFAULT_SESSION_STATE,
  STORAGE_KEYS
};

// Validation functions
export {
  validateTextContent,
  validateDisplaySettings,
  calculateScrollDuration,
  migrateSettings
};
```

---

## Testing Checklist

- [ ] Validate TextContent with 5000+ characters (should fail)
- [ ] Validate TextContent with emojis (should pass)
- [ ] Validate DisplaySettings with invalid color codes (should fail)
- [ ] Validate DisplaySettings with low contrast colors (should fail)
- [ ] Test scroll duration calculation for all three speeds
- [ ] Test schema migration from version 0 to 1
- [ ] Test Capacitor Preferences save/load cycle
- [ ] Verify persistence survives app restart (SC-007)

**Data Model Complete** ✅
