# annonces — Text Scroller

Android-only app: React + TypeScript bundled by Vite into `dist/`, wrapped by Capacitor 7 (`android/`). There is no web target; write code for the Android WebView and Capacitor plugins (`@capacitor/status-bar`, `@capacitor/preferences`, `@capacitor/app`).

## Skills

Use only `mattpocock-skills:*` skills in this project (other plugins are disabled in `.claude/settings.json`).

## Deploy to the test tablet

Target device: Samsung Galaxy Tab A7 `SM-T505` over adb.

```
npm run android        # build + cap sync + gradlew installDebug + launch
```

Logs: `adb logcat | grep -i -E "capacitor|chromium"`.

## Gotchas

- Scrolling uses a requestAnimationFrame animation (`src/services/ScrollAnimationService.ts`): CSS keyframe animations stuttered in the Android WebView.
- System bars are hidden natively by immersive mode in `MainActivity.java`.
- The Android back button exits the scroll display (`@capacitor/app` listener).
