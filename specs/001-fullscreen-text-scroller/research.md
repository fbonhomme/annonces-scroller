# Research: Full-Screen Text Scroller (React + Capacitor)

**Feature**: 001-fullscreen-text-scroller
**Date**: 2025-10-19
**Context**: React application with Capacitor for Android deployment

## Overview

This document consolidates research findings for technical decisions needed to implement the full-screen text scroller application using React and Capacitor.

## Technology Stack Decisions

### 1. Build Tool & Development Environment

**Decision**: Vite

**Rationale**:
- Fast HMR (Hot Module Replacement) for development
- Excellent TypeScript support out-of-the-box
- Optimized production builds with code splitting
- Official Capacitor support and integration
- Smaller bundle sizes compared to Create React App
- Better performance for development server

**Alternatives Considered**:
- **Create React App (CRA)**: Rejected due to slower build times, bloated configuration, and the project is now in maintenance mode
- **webpack**: Rejected due to complex configuration requirements for a simple application
- **esbuild**: Rejected due to less mature React ecosystem support compared to Vite

**Trade-offs**:
- Vite requires Node 18+ (acceptable given modern development environments)
- Some legacy browser compatibility edge cases (not relevant for our target: modern browsers)

---

### 2. State Management

**Decision**: React Context API + hooks (useState, useReducer, useContext)

**Rationale**:
- Application state is simple: text content, display settings, UI state
- No complex async state management needed
- Avoids external dependency overhead
- Built into React - zero bundle size addition
- Sufficient for the 3 priority levels of features

**Alternatives Considered**:
- **Redux/Redux Toolkit**: Over-engineering for this use case. Too much boilerplate for simple settings management
- **Zustand**: Lightweight but unnecessary - Context API handles our needs
- **Jotai/Recoil**: Atomic state management is overkill for linear settings flow

**Trade-offs**:
- Context re-renders can be less optimized than external libraries, but negligible for this app size
- If app grows significantly, migration to Zustand would be straightforward

---

### 3. Animation Strategy

**Decision**: CSS animations with `transform` and `will-change` for 60 FPS performance

**Rationale**:
- Hardware-accelerated `transform: translateX()` ensures smooth 60 FPS
- CSS animations run on compositor thread (off main thread)
- Simpler than JavaScript animation libraries for continuous linear scrolling
- Excellent cross-browser support
- Minimal bundle size impact

**Implementation Approach**:
```css
@keyframes scroll {
  from { transform: translateX(100%); }
  to { transform: translateX(-100%); }
}

.scrolling-text {
  animation: scroll linear infinite;
  animation-duration: var(--scroll-speed);
  will-change: transform;
}
```

**Alternatives Considered**:
- **requestAnimationFrame (RAF)**: More control but unnecessary complexity. CSS handles linear scrolling perfectly
- **Framer Motion**: Excellent library but 50KB+ overhead for functionality we don't need (gestures, spring physics)
- **React Spring**: Physics-based animations not needed for constant-speed scrolling
- **GSAP**: Powerful but 43KB overhead for simple linear translation

**Trade-offs**:
- CSS animations are less flexible for complex animation sequences (not needed here)
- JavaScript libraries provide better programmatic control (not needed for this use case)

**Performance Techniques**:
- Use `will-change: transform` to hint browser for optimization
- Avoid animating properties that trigger layout/paint (width, height, color during animation)
- Use `transform: translateX()` instead of `left`/`right`
- Implement `animation-play-state: paused` for user-controlled pausing

---

### 4. Testing Framework

**Decision**:
- **Unit/Component Tests**: Vitest + React Testing Library
- **E2E Tests**: Playwright

**Rationale**:

**Vitest**:
- Native Vite integration (same config, faster execution)
- Excellent TypeScript support
- Jest-compatible API (easy migration if needed)
- Faster test execution than Jest
- Built-in coverage reporting

**Playwright**:
- Better cross-browser testing than Cypress (Chromium, Firefox, WebKit)
- Tests run in true browser contexts
- Native mobile viewport testing (critical for responsive design)
- Can test Capacitor Android builds
- More reliable auto-waiting mechanisms
- Better TypeScript support

**Alternatives Considered**:
- **Jest**: Slower than Vitest, requires additional Vite configuration
- **Cypress**: Great DX but limited to Chromium-based browsers for newer features, slower execution
- **Testing Library**: Will still be used with Vitest for component testing

**Trade-offs**:
- Playwright has steeper learning curve than Cypress
- Vitest ecosystem is younger than Jest (but maturing rapidly)

**Testing Priorities**:
1. Unit tests for scrolling logic, preference persistence
2. Component tests for UI interactions
3. E2E tests for critical user flows (P1 user story)
4. Visual regression tests for cross-browser scrolling (optional Phase 3)

---

### 5. Capacitor Configuration

**Decision**: Capacitor 6.x with Preferences and StatusBar plugins

**Rationale**:
- **Preferences API**: Unified storage across web (localStorage) and Android (SharedPreferences)
- **StatusBar plugin**: Control Android status bar for true full-screen mode
- **App plugin**: Handle lifecycle events (pause/resume for edge case handling)

**Required Capacitor Plugins**:
```json
{
  "@capacitor/core": "^6.0.0",
  "@capacitor/android": "^6.0.0",
  "@capacitor/preferences": "^6.0.0",
  "@capacitor/status-bar": "^6.0.0",
  "@capacitor/app": "^6.0.0"
}
```

**Alternatives Considered**:
- **Ionic Framework**: Too heavy for this simple app. Capacitor alone is sufficient
- **React Native**: Requires separate codebase. Capacitor allows single React codebase

**Trade-offs**:
- Capacitor adds ~200KB to bundle (acceptable for cross-platform functionality)
- Android build requires Android Studio setup
- Web fallbacks needed for Capacitor APIs (handled by Capacitor automatically)

---

### 6. TypeScript Configuration

**Decision**: Strict TypeScript mode enabled

**Rationale**:
- Catch errors at compile time (especially important for settings/preferences typing)
- Better IDE autocomplete for Capacitor APIs
- Easier refactoring and maintenance
- Minimal overhead for application of this size

**Configuration**:
```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-jsx",
    "moduleResolution": "bundler"
  }
}
```

**Trade-offs**:
- Stricter typing requires more explicit type annotations
- Learning curve for developers unfamiliar with TypeScript (acceptable)

---

### 7. Full-Screen API Strategy

**Decision**: Browser Fullscreen API for web, Capacitor StatusBar for Android

**Rationale**:

**Web**: Use standard Fullscreen API
```typescript
// Enter fullscreen
await document.documentElement.requestFullscreen();

// Exit fullscreen
await document.exitFullscreen();
```

**Android (Capacitor)**:
```typescript
import { StatusBar, Style } from '@capacitor/status-bar';

// Hide status bar for full-screen
await StatusBar.hide();

// Show status bar when exiting
await StatusBar.show();
```

**Alternatives Considered**:
- **CSS-only full-screen**: Not truly full-screen, just fills viewport
- **Ionic Full-Screen plugin**: Unnecessary dependency when Capacitor StatusBar handles it

**Trade-offs**:
- Platform-specific code needed (handled via Capacitor.getPlatform() check)
- iOS requires different approach if support added later (Safari has Fullscreen API restrictions)

---

### 8. Styling Approach

**Decision**: CSS Modules with vanilla CSS

**Rationale**:
- Scoped styling without runtime overhead
- No additional dependencies
- Excellent Vite support
- Simple for this use case (no complex theming needed)
- Fast performance (no CSS-in-JS runtime)

**Alternatives Considered**:
- **Tailwind CSS**: Overkill for simple app with custom scrolling animation
- **Styled-components/Emotion**: Runtime overhead not justified for simple styling needs
- **SASS/SCSS**: Additional build step not needed for this complexity level

**Trade-offs**:
- Less dynamic than CSS-in-JS (not needed here)
- More verbose than utility-first CSS (acceptable for maintainability)

---

### 9. Font Rendering & Emoji Support

**Decision**: System fonts with explicit emoji font fallback

**Rationale**:
- Zero network requests (offline-capable requirement)
- Excellent emoji support via native emoji fonts
- Fast rendering with no web font loading delay

**CSS Font Stack**:
```css
font-family:
  system-ui,
  -apple-system,
  "Segoe UI",
  Roboto,
  "Noto Color Emoji",  /* Emoji fallback */
  sans-serif;
```

**Alternatives Considered**:
- **Google Fonts**: Requires network, breaks offline requirement
- **Custom web fonts**: Unnecessary complexity and bundle size

**Trade-offs**:
- Less design control than custom fonts (acceptable for readability-focused use case)

---

### 10. Performance Optimization Strategy

**Decision**: Implement lazy loading, code splitting, and memoization

**Key Optimizations**:

1. **Code Splitting**: Lazy load Settings panel
```typescript
const SettingsPanel = lazy(() => import('./components/SettingsPanel'));
```

2. **Memoization**: Memoize expensive scroll calculations
```typescript
const scrollAnimation = useMemo(() =>
  calculateScrollDuration(text.length, speed),
  [text.length, speed]
);
```

3. **Debouncing**: Debounce text input and settings changes

4. **Virtual Scrolling**: Not needed (single line of text)

5. **Bundle Optimization**: Tree-shaking, minification (Vite defaults)

**Performance Budget**:
- Initial bundle: <300KB (gzipped)
- Time to interactive: <2s on 3G
- 60 FPS maintained for 5000-character strings

**Monitoring**: Consider Lighthouse CI for performance regression testing

---

## Architecture Decisions

### Component Structure

**Decision**: Container/Presentation pattern with custom hooks

**Structure**:
```
App (container)
├── TextInputContainer (hook: useTextContent)
├── ScrollDisplayContainer (hook: useScrollAnimation + useFullscreen)
└── SettingsContainer (hook: usePreferences)
```

**Rationale**:
- Separates business logic (hooks) from UI (components)
- Reusable logic across components
- Easier testing (test hooks independently)
- Clear data flow

---

### Data Flow

**Decision**: Unidirectional data flow via Context

```
User Input → Context State Update → Components Re-render → Capacitor Preferences Save
                    ↑                                              ↓
                    └──────────── Load on Mount ──────────────────┘
```

---

### Error Handling

**Decision**: Error Boundaries + Try-Catch for Capacitor APIs

**Rationale**:
- React Error Boundaries catch component errors
- Try-catch for Capacitor API calls (preferences, fullscreen)
- Toast/notification for user-facing errors
- Console logging for debugging

---

## Development Workflow

### Recommended Development Flow

1. **Setup**:
   ```bash
   npm create vite@latest annonces-scroller -- --template react-ts
   npm install @capacitor/core @capacitor/cli @capacitor/preferences @capacitor/status-bar
   npx cap init
   npx cap add android
   ```

2. **Development**:
   ```bash
   npm run dev              # Web development
   npx cap sync             # Sync to Android
   npx cap open android     # Open Android Studio
   ```

3. **Testing**:
   ```bash
   npm run test             # Vitest unit tests
   npm run test:e2e         # Playwright E2E tests
   ```

4. **Build**:
   ```bash
   npm run build            # Production build
   npx cap sync             # Update Android
   ```

---

## Resolved Clarifications

| Original Question | Decision |
|------------------|----------|
| State management library? | React Context API + hooks |
| Animation library? | CSS animations (hardware-accelerated) |
| Testing frameworks? | Vitest + Playwright |
| Build tool? | Vite |
| TypeScript strictness? | Strict mode enabled |
| Styling approach? | CSS Modules |
| Full-screen strategy? | Fullscreen API (web) + StatusBar (Android) |

---

## Dependencies Summary

### Core Dependencies
```json
{
  "react": "^18.3.0",
  "react-dom": "^18.3.0",
  "@capacitor/core": "^6.0.0",
  "@capacitor/android": "^6.0.0",
  "@capacitor/preferences": "^6.0.0",
  "@capacitor/status-bar": "^6.0.0",
  "@capacitor/app": "^6.0.0"
}
```

### Dev Dependencies
```json
{
  "vite": "^5.0.0",
  "typescript": "^5.3.0",
  "@vitejs/plugin-react": "^4.2.0",
  "vitest": "^1.0.0",
  "@testing-library/react": "^14.0.0",
  "@testing-library/user-event": "^14.5.0",
  "@playwright/test": "^1.40.0",
  "@capacitor/cli": "^6.0.0"
}
```

**Total Bundle Size Estimate**: ~250KB (gzipped) including React + Capacitor

---

## Risk Assessment

### Low Risk
- ✅ Technology choices are mature and well-documented
- ✅ Single codebase reduces maintenance complexity
- ✅ CSS animations are reliable for target browsers

### Medium Risk
- ⚠️ Capacitor Android build requires Android Studio setup (one-time complexity)
- ⚠️ Full-screen API behavior varies slightly across browsers (handle with feature detection)

### Mitigation Strategies
- Document Android Studio setup in quickstart.md
- Feature-detect Fullscreen API and provide graceful fallback
- Test on multiple browsers and Android devices

---

## Next Steps (Phase 1)

1. Generate data model (data-model.md)
2. Define component contracts (contracts/)
3. Create developer quickstart guide (quickstart.md)
4. Update agent context with technology stack

**Research Complete** ✅
