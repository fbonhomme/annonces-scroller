# Component Contracts

**Feature**: 001-fullscreen-text-scroller
**Date**: 2025-10-19
**Type**: React Component API Specifications

## Overview

This document defines the public API (props, events, behavior) for all React components in the application.

---

## 1. App Component

**Purpose**: Root container managing global state and routing between views

**Props**: None (root component)

**Context Provided**:
```typescript
interface AppContext {
  sessionState: SessionState;
  updateText: (text: string) => void;
  updateSettings: (settings: Partial<DisplaySettings>) => void;
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
  toggleSettings: () => void;
  clearError: () => void;
}
```

**Behavior**:
- Initializes app by loading preferences from Capacitor on mount
- Provides AppContext to all child components
- Handles fullscreen API state synchronization
- Manages error boundaries

**Rendered Structure**:
```tsx
<AppContext.Provider>
  {!isFullscreen && <TextInputContainer />}
  {!isFullscreen && showSettings && <SettingsPanel />}
  {isFullscreen && <ScrollDisplay />}
  {error && <ErrorToast error={error} onDismiss={clearError} />}
</AppContext.Provider>
```

---

## 2. TextInputContainer

**Purpose**: Text entry interface with activation button

**Props**:
```typescript
interface TextInputContainerProps {
  // No props - uses AppContext
}
```

**Context Used**:
- `sessionState.activeText`
- `updateText()`
- `enterFullscreen()`

**Behavior**:
- Renders TextInput component and ActivateButton
- Validates text before allowing fullscreen activation
- Displays character count (current/5000)
- Shows validation errors

**User Actions** (FR-001, FR-002):
1. User types in text input → `updateText()` called
2. User clicks "Start Scrolling" → `enterFullscreen()` called (if valid)

**Validation**:
- Disable "Start Scrolling" button if text is empty
- Show error if text exceeds 5000 characters

**Rendered Structure**:
```tsx
<div className="text-input-container">
  <TextInput
    value={activeText.value}
    onChange={updateText}
    maxLength={5000}
  />
  <CharacterCount current={activeText.length} max={5000} />
  <ActivateButton
    disabled={activeText.value === ''}
    onClick={enterFullscreen}
  />
  <SettingsButton onClick={toggleSettings} />
</div>
```

---

## 3. TextInput

**Purpose**: Text input field with emoji/Unicode support

**Props**:
```typescript
interface TextInputProps {
  value: string;
  onChange: (newValue: string) => void;
  maxLength: number;
  disabled?: boolean;
}
```

**Behavior**:
- Renders textarea with auto-resize
- Supports emoji input via native keyboard
- Validates length on every keystroke
- Prevents input beyond maxLength

**Accessibility**:
- `aria-label="Enter text to scroll"`
- `aria-describedby="char-count"`
- Focus on mount

**Rendered Structure**:
```tsx
<textarea
  value={value}
  onChange={(e) => onChange(e.target.value)}
  maxLength={maxLength}
  aria-label="Enter text to scroll"
  placeholder="Enter your text here..."
  disabled={disabled}
/>
```

---

## 4. SettingsPanel

**Purpose**: Customization controls for display preferences

**Props**:
```typescript
interface SettingsPanelProps {
  // No props - uses AppContext
}
```

**Context Used**:
- `sessionState.activeSettings`
- `updateSettings()`

**Behavior** (FR-006 to FR-010):
- Renders controls for all DisplaySettings properties
- Live preview of color changes
- Debounces settings updates (500ms) before persisting
- Shows reset to defaults button

**User Actions**:
1. Adjust scroll speed → `updateSettings({ scrollSpeed })`
2. Change direction → `updateSettings({ scrollDirection })`
3. Adjust font size → `updateSettings({ fontSize })`
4. Pick colors → `updateSettings({ textColor, backgroundColor })`

**Validation**:
- Show contrast warning if textColor/backgroundColor fail WCAG AA
- Clamp fontSize to 5-50vw range

**Rendered Structure**:
```tsx
<div className="settings-panel">
  <SpeedControl value={scrollSpeed} onChange={...} />
  <DirectionControl value={scrollDirection} onChange={...} />
  <FontSizeControl value={fontSize} onChange={...} />
  <ColorPicker label="Text Color" value={textColor} onChange={...} />
  <ColorPicker label="Background" value={backgroundColor} onChange={...} />
  <ContrastIndicator ratio={contrastRatio} />
  <ResetButton onClick={resetToDefaults} />
</div>
```

---

## 5. ScrollDisplay

**Purpose**: Full-screen scrolling text display

**Props**:
```typescript
interface ScrollDisplayProps {
  // No props - uses AppContext
}
```

**Context Used**:
- `sessionState.activeText`
- `sessionState.activeSettings`
- `sessionState.isFullscreen`
- `exitFullscreen()`

**Behavior** (FR-002, FR-003, FR-004):
- Renders text in full-screen mode
- Applies CSS animation based on settings
- Monitors FPS via `requestAnimationFrame`
- Listens for fullscreen exit events
- Handles screen orientation changes

**User Actions**:
1. Click/tap anywhere → Show exit controls (3s timeout)
2. Press Escape / click Exit → `exitFullscreen()`
3. Device orientation changes → Recalculate animation duration

**Performance** (SC-002):
- CSS transform-based animation (GPU-accelerated)
- Monitor FPS and log warnings if < 60 FPS

**Rendered Structure**:
```tsx
<div
  className="scroll-display"
  style={{
    backgroundColor: activeSettings.backgroundColor,
    color: activeSettings.textColor,
    fontSize: `${activeSettings.fontSize}vw`
  }}
>
  <div
    className={`scrolling-text ${activeSettings.scrollDirection}`}
    style={{
      animationDuration: `${scrollDuration}ms`,
      animationDirection: activeSettings.scrollDirection === 'rtl' ? 'normal' : 'reverse'
    }}
  >
    {activeText.value}
  </div>
  {showControls && <ExitButton onClick={exitFullscreen} />}
</div>
```

**CSS Animation**:
```css
@keyframes scroll-rtl {
  from { transform: translateX(100%); }
  to { transform: translateX(-100%); }
}

.scrolling-text {
  animation: scroll-rtl linear infinite;
  will-change: transform;
}

.scrolling-text.ltr {
  animation-direction: reverse;
}
```

---

## 6. SpeedControl

**Purpose**: Scroll speed selector

**Props**:
```typescript
interface SpeedControlProps {
  value: ScrollSpeed;
  onChange: (speed: ScrollSpeed) => void;
  disabled?: boolean;
}
```

**Behavior** (FR-006):
- Renders 3 radio buttons: Slow, Medium, Fast
- Updates immediately on change (SC-003: <1s response)

**Rendered Structure**:
```tsx
<fieldset>
  <legend>Scroll Speed</legend>
  <label>
    <input
      type="radio"
      value={ScrollSpeed.SLOW}
      checked={value === ScrollSpeed.SLOW}
      onChange={(e) => onChange(e.target.value as ScrollSpeed)}
    />
    Slow
  </label>
  {/* Medium, Fast */}
</fieldset>
```

---

## 7. DirectionControl

**Purpose**: Scroll direction selector

**Props**:
```typescript
interface DirectionControlProps {
  value: ScrollDirection;
  onChange: (direction: ScrollDirection) => void;
  disabled?: boolean;
}
```

**Behavior** (FR-007):
- Renders 2 radio buttons: Left-to-Right ←, Right-to-Left →
- Updates immediately on change

**Rendered Structure**:
```tsx
<fieldset>
  <legend>Scroll Direction</legend>
  <label>
    <input
      type="radio"
      value={ScrollDirection.RIGHT_TO_LEFT}
      checked={value === ScrollDirection.RIGHT_TO_LEFT}
    />
    Right to Left →
  </label>
  {/* Left to Right */}
</fieldset>
```

---

## 8. FontSizeControl

**Purpose**: Font size slider

**Props**:
```typescript
interface FontSizeControlProps {
  value: number; // 5-50 vw
  onChange: (size: number) => void;
  disabled?: boolean;
}
```

**Behavior** (FR-008):
- Renders range slider (5-50)
- Shows current value in vw
- Live preview in settings panel

**Rendered Structure**:
```tsx
<div>
  <label htmlFor="font-size">Font Size: {value}vw</label>
  <input
    id="font-size"
    type="range"
    min={5}
    max={50}
    step={1}
    value={value}
    onChange={(e) => onChange(Number(e.target.value))}
  />
</div>
```

---

## 9. ColorPicker

**Purpose**: Color selection input

**Props**:
```typescript
interface ColorPickerProps {
  label: string;
  value: string; // Hex color
  onChange: (color: string) => void;
  disabled?: boolean;
}
```

**Behavior** (FR-009, FR-010):
- Renders native color input
- Validates hex format
- Shows color preview

**Rendered Structure**:
```tsx
<div>
  <label htmlFor={`color-${label}`}>{label}</label>
  <input
    id={`color-${label}`}
    type="color"
    value={value}
    onChange={(e) => onChange(e.target.value)}
  />
  <span className="color-preview" style={{ backgroundColor: value }} />
</div>
```

---

## 10. ErrorToast

**Purpose**: Display error messages

**Props**:
```typescript
interface ErrorToastProps {
  error: AppError;
  onDismiss: () => void;
}
```

**Behavior**:
- Renders error message at top of screen
- Auto-dismisses after 5 seconds (if recoverable)
- Manual dismiss button
- Different styling for error severity

**Rendered Structure**:
```tsx
<div className={`error-toast ${error.recoverable ? 'warning' : 'critical'}`}>
  <p>{error.message}</p>
  <button onClick={onDismiss}>Dismiss</button>
</div>
```

---

## Component Hierarchy

```
App (AppContext.Provider)
├── TextInputContainer
│   ├── TextInput
│   ├── CharacterCount
│   ├── ActivateButton
│   └── SettingsButton
├── SettingsPanel (conditional: showSettings)
│   ├── SpeedControl
│   ├── DirectionControl
│   ├── FontSizeControl
│   ├── ColorPicker (x2: text, background)
│   ├── ContrastIndicator
│   └── ResetButton
├── ScrollDisplay (conditional: isFullscreen)
│   └── ExitButton (conditional: showControls)
└── ErrorToast (conditional: error)
```

---

## Testing Requirements

### Unit Tests (Vitest + React Testing Library)

**Per Component**:
- [ ] Renders with default props
- [ ] Handles user interactions (click, type, change)
- [ ] Calls correct context methods
- [ ] Validates input constraints
- [ ] Shows/hides conditional elements

**Critical Paths**:
- [ ] TextInput: Updates text on change, enforces maxLength
- [ ] SettingsPanel: Debounces updates, validates settings
- [ ] ScrollDisplay: Applies correct animation based on settings
- [ ] SpeedControl: Changes take effect within 1s (SC-003)

### E2E Tests (Playwright)

**User Stories**:
- [ ] P1: Enter text → Activate → Text scrolls → Exit
- [ ] P2: Change speed → Verify scroll speed changes
- [ ] P2: Change direction → Verify scroll direction changes
- [ ] P3: Change colors → Verify applied in full-screen
- [ ] P3: Restart app → Verify settings persisted

---

## Accessibility Requirements

**WCAG 2.1 Level AA Compliance**:
- All interactive elements have `aria-label` or visible labels
- Color contrast ≥ 4.5:1 (validated in ColorPicker)
- Keyboard navigation support (Tab, Enter, Escape)
- Focus indicators visible
- Screen reader announcements for state changes

**Specific Requirements**:
- TextInput: `aria-label`, `aria-describedby` for char count
- Buttons: `aria-label` if icon-only
- SettingsPanel: Fieldsets with legends for grouped controls
- ErrorToast: `role="alert"` for screen reader announcement

**Component Contracts Complete** ✅
