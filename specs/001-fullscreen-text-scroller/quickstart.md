# Developer Quickstart Guide

**Feature**: Full-Screen Text Scroller
**Stack**: React + TypeScript + Capacitor + Vite
**Last Updated**: 2025-10-19

## Overview

This guide walks you through setting up the development environment and running the full-screen text scroller application locally and on Android.

---

## Prerequisites

### Required Software

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18.x or higher | JavaScript runtime |
| npm | 9.x or higher | Package manager |
| Git | Any recent version | Version control |
| Android Studio | Latest | Android development (Android only) |
| JDK | 17 | Required by Capacitor (Android only) |

### Check Installed Versions

```bash
node --version   # Should be v18.x or higher
npm --version    # Should be 9.x or higher
git --version
```

### Install Android Studio (Android Development Only)

1. Download from https://developer.android.com/studio
2. Install with default settings
3. Open Android Studio → SDK Manager
4. Install:
   - Android SDK Platform 33 (Android 13)
   - Android SDK Build-Tools
   - Android Emulator (if testing on emulator)

5. Set `ANDROID_HOME` environment variable:
   - **Windows**: `C:\Users\<YourName>\AppData\Local\Android\Sdk`
   - **macOS/Linux**: `~/Library/Android/sdk`

---

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd annonces
git checkout 001-fullscreen-text-scroller
```

### 2. Install Dependencies

```bash
npm install
```

**Expected dependencies** (from research.md):
- React 18.3+
- Capacitor 6.0+
- Vite 5.0+
- TypeScript 5.3+
- Vitest (testing)
- Playwright (E2E testing)

### 3. Environment Configuration

Create `.env` file in project root (if needed):

```env
# Currently no environment variables required
# Add as needed in future (API keys, feature flags, etc.)
```

### 4. Verify Installation

```bash
npm run dev
```

Expected output:
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

Open http://localhost:5173/ in browser. You should see the text input interface.

---

## Development Workflows

### Web Development (Primary)

**Start dev server**:
```bash
npm run dev
```

**Key Features**:
- Hot Module Replacement (HMR) - instant updates
- TypeScript type checking
- Fast refresh for React components

**Development URLs**:
- Local: http://localhost:5173/
- Network (mobile testing): http://192.168.x.x:5173/

**Browser DevTools Tips**:
- Use React DevTools extension
- Monitor FPS: Chrome DevTools → Performance → Enable FPS meter
- Test full-screen: Click text input → "Start Scrolling"
- Exit full-screen: Press `Escape` key

### Android Development

#### First-Time Setup

```bash
# Build web assets
npm run build

# Initialize Capacitor (if not already done)
npx cap init

# Add Android platform
npx cap add android

# Sync web build to Android
npx cap sync android
```

#### Configuration

Edit `capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.annonces.scroller',
  appName: 'Text Scroller',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    StatusBar: {
      style: 'DARK'
    }
  }
};

export default config;
```

#### Build and Run

```bash
# Rebuild web assets
npm run build

# Sync to Android
npx cap sync android

# Open in Android Studio
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync to complete
2. Select device/emulator from dropdown
3. Click Run ▶️ button
4. App launches on device/emulator

#### Live Reload on Android

For faster development:

```bash
# Start dev server
npm run dev

# Note the local IP (e.g., http://192.168.1.100:5173)
```

Edit `capacitor.config.ts` temporarily:

```typescript
const config: CapacitorConfig = {
  // ... other settings
  server: {
    url: 'http://192.168.1.100:5173', // Your dev server IP
    cleartext: true
  }
};
```

```bash
npx cap sync android
npx cap run android
```

Now changes in your code will live-reload on the Android device!

**⚠️ Remember**: Remove `server` config before building production APK.

---

## Project Structure

```
annonces/
├── src/                          # Source code
│   ├── components/               # React components
│   │   ├── TextInput/
│   │   ├── ScrollDisplay/
│   │   └── SettingsPanel/
│   ├── services/                 # Business logic
│   │   ├── ScrollController.ts
│   │   ├── PreferenceManager.ts
│   │   ├── ValidationService.ts
│   │   └── FullscreenService.ts
│   ├── hooks/                    # Custom React hooks
│   │   ├── useScrollAnimation.ts
│   │   ├── usePreferences.ts
│   │   ├── useFullscreen.ts
│   │   └── useTextContent.ts
│   ├── models/                   # TypeScript types
│   │   ├── DisplaySettings.ts
│   │   └── TextContent.ts
│   ├── utils/                    # Utilities
│   ├── App.tsx                   # Root component
│   └── main.tsx                  # Entry point
├── public/                       # Static assets
├── android/                      # Capacitor Android build
├── tests/                        # Test files
│   ├── unit/
│   └── e2e/
├── specs/                        # Feature specifications
│   └── 001-fullscreen-text-scroller/
│       ├── spec.md               # Feature spec
│       ├── plan.md               # Implementation plan
│       ├── research.md           # Technology research
│       ├── data-model.md         # Data structures
│       ├── contracts/            # API contracts
│       └── quickstart.md         # This file
├── package.json
├── vite.config.ts
├── tsconfig.json
└── capacitor.config.ts
```

---

## Common Development Tasks

### Run Tests

**Unit tests** (Vitest):
```bash
npm run test              # Run once
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage report
```

**E2E tests** (Playwright):
```bash
npm run test:e2e          # Run E2E tests
npm run test:e2e:ui       # Interactive UI mode
```

### Build for Production

**Web**:
```bash
npm run build             # Output: dist/
npm run preview           # Preview production build locally
```

**Android**:
```bash
npm run build
npx cap sync android
npx cap open android
# In Android Studio: Build → Generate Signed Bundle/APK
```

### Lint and Format

```bash
npm run lint              # ESLint
npm run format            # Prettier
npm run type-check        # TypeScript check without build
```

### Debug Performance Issues

**Check FPS during scrolling**:

1. Open browser DevTools
2. Navigate to Performance tab
3. Start recording
4. Activate scrolling
5. Stop after 5-10 seconds
6. Check FPS meter - should be consistent 60 FPS

**Profile Android performance**:

1. In Android Studio: Run → Profile 'app'
2. CPU Profiler → Start recording
3. Interact with app
4. Stop recording
5. Analyze frame rendering times

### Clear Stored Preferences

**Web** (browser):
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

**Android**:
```bash
adb shell pm clear com.annonces.scroller
```

Or via Android Studio: App Info → Storage → Clear Data

---

## Troubleshooting

### Issue: `npm install` fails

**Solution**:
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Issue: TypeScript errors after checkout

**Solution**:
```bash
npm run type-check
# Fix any reported issues or run:
npm install  # Re-sync dependencies
```

### Issue: Capacitor sync fails

**Error**: `Android SDK not found`

**Solution**:
1. Verify ANDROID_HOME is set:
   ```bash
   echo $ANDROID_HOME   # Should print SDK path
   ```
2. Set it if missing (add to `.bashrc` or `.zshrc`):
   ```bash
   export ANDROID_HOME=~/Library/Android/sdk  # macOS
   # or
   export ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk  # Windows
   ```
3. Restart terminal and retry

### Issue: Android build fails in Android Studio

**Error**: `Gradle sync failed`

**Solution**:
1. File → Invalidate Caches → Invalidate and Restart
2. Build → Clean Project
3. Build → Rebuild Project

### Issue: Full-screen not working

**Web**: Some browsers require user gesture to trigger fullscreen. Ensure "Start Scrolling" button is clicked (not programmatically triggered).

**Android**: Ensure StatusBar plugin is installed:
```bash
npm install @capacitor/status-bar
npx cap sync android
```

### Issue: Settings not persisting

**Check Capacitor Preferences plugin**:
```bash
npm list @capacitor/preferences
# Should show version 6.x
```

If missing:
```bash
npm install @capacitor/preferences
npx cap sync
```

### Issue: Emoji not displaying

**Web**: Use modern browser (Chrome 90+, Firefox 88+, Safari 14+)

**Android**: Test on Android 7.0+ for full emoji support

---

## Testing Checklist

Before committing code, verify:

- [ ] `npm run type-check` passes (no TypeScript errors)
- [ ] `npm run lint` passes (no ESLint errors)
- [ ] `npm run test` passes (all unit tests green)
- [ ] `npm run build` succeeds (no build errors)
- [ ] Web app works in at least 2 browsers (Chrome + Firefox/Safari)
- [ ] Android app builds and runs (if Android changes made)
- [ ] Manual test: Enter text → Full-screen → Verify scrolling → Exit
- [ ] Manual test: Change settings → Restart app → Settings persisted

---

## Architecture Quick Reference

### Data Flow

```
User Input
    ↓
Components (UI)
    ↓
Custom Hooks (useTextContent, usePreferences, etc.)
    ↓
Services (ScrollController, PreferenceManager, etc.)
    ↓
Capacitor APIs (Preferences, StatusBar)
    ↓
Platform (Browser LocalStorage / Android SharedPreferences)
```

### State Management

- **Global State**: React Context (`AppContext`)
- **Local State**: Component `useState`
- **Derived State**: `useMemo` for calculations
- **Persistence**: Capacitor Preferences API

### Key Files to Know

| File | Purpose |
|------|---------|
| `src/App.tsx` | Root component, AppContext provider |
| `src/services/PreferenceManager.ts` | Settings persistence logic |
| `src/services/ScrollController.ts` | Animation calculations |
| `src/hooks/useScrollAnimation.ts` | Animation state management |
| `src/models/DisplaySettings.ts` | Type definitions |
| `capacitor.config.ts` | Capacitor configuration |
| `vite.config.ts` | Build configuration |

---

## Performance Targets

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Initial load | <2s | Lighthouse Performance score |
| Time to interactive | <3s | Lighthouse TTI metric |
| Scrolling FPS | 60 FPS | Browser DevTools FPS meter |
| Android app launch | <3s | Manual stopwatch |
| Bundle size (gzipped) | <300 KB | `npm run build` output |

---

## Useful Commands Reference

```bash
# Development
npm run dev                    # Start dev server
npm run dev -- --host          # Expose on network (for mobile testing)

# Building
npm run build                  # Production build
npm run preview                # Preview production build

# Testing
npm run test                   # Unit tests
npm run test:watch             # Unit tests in watch mode
npm run test:e2e               # E2E tests
npm run test:coverage          # Coverage report

# Code Quality
npm run lint                   # ESLint
npm run lint:fix               # Auto-fix ESLint issues
npm run format                 # Prettier
npm run type-check             # TypeScript validation

# Capacitor (Android)
npx cap sync                   # Sync web build to native
npx cap open android           # Open Android Studio
npx cap run android            # Build and run on device
npx cap run android -l external # Live reload mode
```

---

## Next Steps

1. **Read the specification**: `specs/001-fullscreen-text-scroller/spec.md`
2. **Review contracts**: `specs/001-fullscreen-text-scroller/contracts/`
3. **Start with P1 user story**: Text input + scrolling display (MVP)
4. **Write tests first**: See `/speckit.tasks` for task breakdown
5. **Implement incrementally**: Small commits, frequent testing

---

## Getting Help

- **Specification questions**: Review `spec.md` and `plan.md`
- **API questions**: Check `contracts/` directory
- **Technology questions**: See `research.md` for decisions and rationale
- **Capacitor docs**: https://capacitorjs.com/docs
- **React docs**: https://react.dev
- **Vite docs**: https://vitejs.dev

**Quickstart Complete** ✅
