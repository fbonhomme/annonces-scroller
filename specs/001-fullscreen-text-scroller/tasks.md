# Tasks: Full-Screen Text Scroller

**Input**: Design documents from `/specs/001-fullscreen-text-scroller/`
**Prerequisites**: plan.md (tech stack), spec.md (user stories), data-model.md (entities), contracts/ (APIs)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1=P1, US2=P2, US3=P3)
- File paths use repository root

## Path Conventions
- Single React codebase with Capacitor
- Source: `src/`
- Tests: `tests/`
- Android: `android/`

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize React + TypeScript + Vite + Capacitor project

- [ ] T001 Create Vite React-TypeScript project structure at repository root
- [ ] T002 Install React 18+ and Capacitor 6.x dependencies per research.md
- [ ] T003 [P] Configure TypeScript with strict mode in tsconfig.json
- [ ] T004 [P] Configure Vite build tool in vite.config.ts
- [ ] T005 [P] Setup ESLint and Prettier configuration files
- [ ] T006 Initialize Capacitor with `npx cap init` (appId: com.annonces.scroller)
- [ ] T007 Add Android platform with `npx cap add android`
- [ ] T008 [P] Install Capacitor Preferences plugin (@capacitor/preferences)
- [ ] T009 [P] Install Capacitor StatusBar plugin (@capacitor/status-bar)
- [ ] T010 [P] Install Capacitor App plugin (@capacitor/app)
- [ ] T011 Configure capacitor.config.ts per quickstart.md
- [ ] T012 [P] Setup Vitest for unit/component testing in vite.config.ts
- [ ] T013 [P] Setup Playwright for E2E testing with playwright.config.ts
- [ ] T014 Create project folder structure per plan.md (src/components, src/services, src/hooks, src/models, src/utils)
- [ ] T015 [P] Create public/index.html entry point
- [ ] T016 [P] Create src/main.tsx entry point

**Checkpoint**: Project initialized, dependencies installed, ready for foundational code

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T017 [P] Create TypeScript types for TextContent in src/models/TextContent.ts
- [ ] T018 [P] Create TypeScript types for DisplaySettings with ScrollSpeed and ScrollDirection enums in src/models/DisplaySettings.ts
- [ ] T019 [P] Create TypeScript types for SessionState with AppError and ErrorCode in src/models/SessionState.ts
- [ ] T020 [P] Export all types and constants from src/models/index.ts
- [ ] T021 [P] Implement validateTextContent function in src/models/TextContent.ts
- [ ] T022 [P] Implement validateDisplaySettings function with WCAG contrast validation in src/models/DisplaySettings.ts
- [ ] T023 [P] Implement calculateScrollDuration utility function in src/models/DisplaySettings.ts
- [ ] T024 [P] Implement migrateSettings function for schema versioning in src/models/DisplaySettings.ts
- [ ] T025 Implement ScrollController service in src/services/ScrollController.ts (calculateDuration, startFPSMonitoring, getOptimalAnimationSettings)
- [ ] T026 Implement PreferenceManager service in src/services/PreferenceManager.ts (loadSettings, saveSettings, clearAll using Capacitor Preferences API)
- [ ] T027 Implement ValidationService in src/services/ValidationService.ts (validateText, validateSettings, calculateContrastRatio, isValidHexColor)
- [ ] T028 Implement FullscreenService in src/services/FullscreenService.ts (enter, exit, isFullscreen, onFullscreenChange with web and Android support)
- [ ] T029 [P] Create useScrollAnimation hook in src/hooks/useScrollAnimation.ts
- [ ] T030 [P] Create usePreferences hook with debouncing in src/hooks/usePreferences.ts
- [ ] T031 [P] Create useFullscreen hook in src/hooks/useFullscreen.ts
- [ ] T032 [P] Create useTextContent hook in src/hooks/useTextContent.ts
- [ ] T033 [P] Create useDebounce utility hook in src/hooks/useDebounce.ts
- [ ] T034 [P] Create useOrientation hook in src/hooks/useOrientation.ts
- [ ] T035 Create AppContext with SessionState in src/App.tsx
- [ ] T036 Implement App root component with context provider and conditional rendering logic in src/App.tsx

**Checkpoint**: Foundation ready - all shared models, services, and hooks complete. User story implementation can now begin in parallel.

---

## Phase 3: User Story 1 - Display Scrolling Text (Priority: P1) 🎯 MVP

**Goal**: User can enter text, activate full-screen mode, see text scroll continuously, and exit full-screen

**Independent Test**: Enter "Welcome" → Click "Start Scrolling" → Verify text scrolls continuously in full-screen → Press Escape or click Exit → Returns to input screen

**Maps to Requirements**: FR-001 (text input), FR-002 (full-screen), FR-003 (continuous scroll), FR-004 (default RTL), FR-005 (easy exit), FR-012/FR-013 (web + Android)

**Maps to Success Criteria**: SC-001 (<10s to fullscreen), SC-002 (60 FPS), SC-009 (< 3s Android launch)

### Implementation for User Story 1

- [ ] T037 [P] [US1] Create TextInput component in src/components/TextInput/TextInput.tsx
- [ ] T038 [P] [US1] Create TextInput styles with CSS modules in src/components/TextInput/TextInput.module.css
- [ ] T039 [P] [US1] Create CharacterCount component in src/components/TextInput/CharacterCount.tsx
- [ ] T040 [P] [US1] Create ActivateButton component in src/components/TextInput/ActivateButton.tsx
- [ ] T041 [US1] Create TextInputContainer component integrating TextInput, CharacterCount, and ActivateButton in src/components/TextInputContainer/TextInputContainer.tsx
- [ ] T042 [US1] Add text validation and disable logic to TextInputContainer in src/components/TextInputContainer/TextInputContainer.tsx
- [ ] T043 [P] [US1] Create ScrollDisplay component with full-screen rendering in src/components/ScrollDisplay/ScrollDisplay.tsx
- [ ] T044 [P] [US1] Create CSS animation for continuous scrolling with hardware acceleration in src/components/ScrollDisplay/ScrollDisplay.module.css
- [ ] T045 [US1] Implement scroll animation integration using useScrollAnimation hook in ScrollDisplay component
- [ ] T046 [US1] Implement default scrolling behavior (RTL, medium speed) in ScrollDisplay component
- [ ] T047 [US1] Add exit controls (Escape key, Exit button) to ScrollDisplay component
- [ ] T048 [US1] Integrate useFullscreen hook for fullscreen state management in App component
- [ ] T049 [US1] Connect TextInputContainer and ScrollDisplay to AppContext in App.tsx
- [ ] T050 [US1] Test fullscreen API on web browser (Chrome, Firefox)
- [ ] T051 [US1] Build and test Android APK with Capacitor (npx cap sync android)
- [ ] T052 [US1] Verify StatusBar hides in full-screen mode on Android

**Checkpoint**: User Story 1 complete - MVP functional. User can enter text, see it scroll in full-screen on web and Android, and exit.

---

## Phase 4: User Story 2 - Customize Scrolling Behavior (Priority: P2)

**Goal**: User can control scroll speed (slow/medium/fast) and direction (LTR/RTL) with immediate effect

**Independent Test**: Enter text → Start scrolling → Change speed to "Fast" → Verify scrolling speeds up within 1s → Change direction to LTR → Verify scroll reverses direction

**Maps to Requirements**: FR-006 (speed control), FR-007 (direction change), FR-011 (persistence)

**Maps to Success Criteria**: SC-003 (<1s setting response), SC-007 (100% persistence)

### Implementation for User Story 2

- [ ] T053 [P] [US2] Create SpeedControl component with radio buttons in src/components/SettingsPanel/SpeedControl.tsx
- [ ] T054 [P] [US2] Create DirectionControl component with radio buttons in src/components/SettingsPanel/DirectionControl.tsx
- [ ] T055 [P] [US2] Create SettingsButton component for toggle in src/components/TextInputContainer/SettingsButton.tsx
- [ ] T056 [US2] Create SettingsPanel component integrating SpeedControl and DirectionControl in src/components/SettingsPanel/SettingsPanel.tsx
- [ ] T057 [US2] Connect SettingsPanel to AppContext (updateSettings) in SettingsPanel.tsx
- [ ] T058 [US2] Implement settings toggle logic in App component (showSettings state)
- [ ] T059 [US2] Update ScrollDisplay to react to speed changes with new animation duration
- [ ] T060 [US2] Update ScrollDisplay to react to direction changes with CSS animation-direction
- [ ] T061 [US2] Implement debounced persistence (500ms) in usePreferences hook
- [ ] T062 [US2] Test settings persist after app restart on web (localStorage)
- [ ] T063 [US2] Test settings persist after app restart on Android (SharedPreferences)
- [ ] T064 [US2] Verify speed changes take effect within 1 second (SC-003)

**Checkpoint**: User Story 2 complete - Users can customize scrolling behavior with persisted preferences

---

## Phase 5: User Story 3 - Customize Visual Appearance (Priority: P3)

**Goal**: User can customize font size, text color, and background color with persistence

**Independent Test**: Open settings → Change font size to large → Pick red text color → Pick blue background → Start scrolling → Verify red text on blue background with large font → Restart app → Verify colors persisted

**Maps to Requirements**: FR-008 (font size), FR-009 (text color), FR-010 (background color), FR-011 (persistence), FR-015 (emoji support)

**Maps to Success Criteria**: SC-004 (5"-65" screens), SC-005 (90% intuitive usage), SC-007 (100% persistence)

### Implementation for User Story 3

- [ ] T065 [P] [US3] Create FontSizeControl component with range slider in src/components/SettingsPanel/FontSizeControl.tsx
- [ ] T066 [P] [US3] Create ColorPicker component with native color input in src/components/SettingsPanel/ColorPicker.tsx
- [ ] T067 [P] [US3] Create ContrastIndicator component showing WCAG ratio in src/components/SettingsPanel/ContrastIndicator.tsx
- [ ] T068 [P] [US3] Create ResetButton component in src/components/SettingsPanel/ResetButton.tsx
- [ ] T069 [US3] Integrate FontSizeControl, ColorPicker (x2), ContrastIndicator, and ResetButton into SettingsPanel
- [ ] T070 [US3] Update ScrollDisplay to apply fontSize from settings as vw units
- [ ] T071 [US3] Update ScrollDisplay to apply textColor and backgroundColor from settings
- [ ] T072 [US3] Implement contrast validation with warning UI in SettingsPanel
- [ ] T073 [US3] Implement "Reset to Defaults" functionality using PreferenceManager.clearAll()
- [ ] T074 [US3] Test emoji rendering in ScrollDisplay (FR-015)
- [ ] T075 [US3] Test visual customizations persist across sessions
- [ ] T076 [US3] Test responsive font sizing on different screen sizes (5" to 65")

**Checkpoint**: All user stories complete - Full feature set with customization and persistence

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Quality, performance, and documentation improvements

- [ ] T077 [P] Create ErrorToast component for error display in src/components/shared/ErrorToast.tsx
- [ ] T078 [P] Implement error boundary in App component
- [ ] T079 [P] Add ARIA labels and keyboard navigation for accessibility (WCAG AA)
- [ ] T080 [P] Add loading state during preference loading in App component
- [ ] T081 [P] Handle screen orientation changes in useOrientation hook integration
- [ ] T082 [P] Add edge case handling for empty text (prevent fullscreen activation)
- [ ] T083 [P] Add edge case handling for very long text (5000+ chars validation)
- [ ] T084 [P] Add edge case handling for device sleep/lock (pause/resume)
- [ ] T085 [P] Optimize bundle size with code splitting (lazy load SettingsPanel)
- [ ] T086 [P] Verify 60 FPS performance with FPS monitoring (SC-002)
- [ ] T087 [P] Run Lighthouse audit for performance metrics
- [ ] T088 [P] Test on multiple browsers (Chrome, Firefox, Safari, Edge) - SC-008
- [ ] T089 [P] Test on multiple Android devices (different screen sizes)
- [ ] T090 [P] Validate against SC-001 through SC-009 success criteria
- [ ] T091 [P] Add inline code documentation (JSDoc comments)
- [ ] T092 [P] Update README.md with project overview and setup instructions
- [ ] T093 Run quickstart.md validation checklist
- [ ] T094 Final build and APK generation for deployment

**Checkpoint**: Feature complete, polished, and ready for production

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (Phase 4)**: Depends on Foundational (Phase 2) - Builds on US1 but independently testable
- **User Story 3 (Phase 5)**: Depends on Foundational (Phase 2) - Builds on US1+US2 but independently testable
- **Polish (Phase 6)**: Depends on desired user stories being complete

### User Story Dependencies

```
Foundation (Phase 2)
         ↓
    ┌────┴────┬────────┐
    ↓         ↓        ↓
   US1       US2      US3  ← Can run in parallel after Foundation
  (MVP)   (Behavior) (Visual)
```

- **User Story 1**: Independent - can start after Foundational phase
- **User Story 2**: Independent - can start after Foundational phase (adds settings to US1)
- **User Story 3**: Independent - can start after Foundational phase (adds visual customization)

**Note**: While US2 and US3 build upon US1 (they customize the scrolling behavior from US1), they can be developed in parallel because they modify different aspects (behavior vs visual) and don't conflict.

### Within Each User Story

1. Components are built in parallel (marked [P])
2. Integration tasks combine components sequentially
3. Testing tasks verify the complete story

### Parallel Opportunities

**Setup Phase (T001-T016)**:
- T003 (TypeScript), T004 (Vite), T005 (ESLint) can run in parallel
- T008, T009, T010 (Capacitor plugins) can run in parallel
- T012 (Vitest), T013 (Playwright) can run in parallel
- T015 (public/index.html), T016 (src/main.tsx) can run in parallel

**Foundational Phase (T017-T036)**:
- T017, T018, T019, T020 (all model files) can run in parallel
- T021, T022, T023, T024 (validation functions) can run in parallel
- T029-T034 (all hook files) can run in parallel

**User Story 1 (T037-T052)**:
- T037, T038, T039, T040 (TextInput components) can run in parallel
- T043, T044 (ScrollDisplay component + styles) can run in parallel

**User Story 2 (T053-T064)**:
- T053, T054, T055 (control components) can run in parallel

**User Story 3 (T065-T076)**:
- T065, T066, T067, T068 (all control components) can run in parallel

**Polish Phase (T077-T094)**:
- All tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1 Components

```bash
# Launch all US1 component tasks in parallel:
Agent 1: "Create TextInput component in src/components/TextInput/TextInput.tsx"
Agent 2: "Create TextInput styles in src/components/TextInput/TextInput.module.css"
Agent 3: "Create CharacterCount component in src/components/TextInput/CharacterCount.tsx"
Agent 4: "Create ActivateButton component in src/components/TextInput/ActivateButton.tsx"

# Then sequential integration:
"Create TextInputContainer component integrating all parts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only - Fastest Path to Value)

1. Complete **Phase 1: Setup** (T001-T016) → Project initialized
2. Complete **Phase 2: Foundational** (T017-T036) → Foundation ready
3. Complete **Phase 3: User Story 1** (T037-T052) → MVP functional
4. **STOP and VALIDATE**: Test US1 independently (enter text → scroll → exit)
5. Deploy/demo MVP to users for feedback

**Estimated Effort**: ~40-50 tasks to working MVP

### Incremental Delivery

1. **Phase 1 + 2**: Setup + Foundation → Shared infrastructure ready
2. **Phase 3**: Add User Story 1 → Test independently → **Deploy MVP** 🎯
3. **Phase 4**: Add User Story 2 → Test independently → Deploy enhanced version
4. **Phase 5**: Add User Story 3 → Test independently → Deploy full feature set
5. **Phase 6**: Polish → Final production-ready build

Each increment adds value without breaking previous functionality.

### Parallel Team Strategy

With multiple developers:

1. **Team completes Setup + Foundational together** (T001-T036)
2. **Once Foundational is done**:
   - **Developer A**: User Story 1 (T037-T052) - MVP
   - **Developer B**: User Story 2 (T053-T064) - Behavior customization
   - **Developer C**: User Story 3 (T065-T076) - Visual customization
3. **Each developer tests their story independently**
4. **Integration**: Stories combine without conflicts
5. **Team completes Polish together** (T077-T094)

**Estimated Timeline**:
- Sequential (1 developer): 3-4 weeks
- Parallel (3 developers): 1.5-2 weeks

---

## Task Summary

| Phase | Task Count | Can Parallelize | Estimated Effort |
|-------|------------|-----------------|------------------|
| Phase 1: Setup | 16 tasks | 10 tasks | 4-6 hours |
| Phase 2: Foundational | 20 tasks | 15 tasks | 1-2 days |
| Phase 3: US1 (MVP) | 16 tasks | 5 tasks | 2-3 days |
| Phase 4: US2 | 12 tasks | 3 tasks | 1-2 days |
| Phase 5: US3 | 12 tasks | 4 tasks | 1-2 days |
| Phase 6: Polish | 18 tasks | 15 tasks | 2-3 days |
| **TOTAL** | **94 tasks** | **52 parallelizable** | **2-3 weeks (sequential)** |

### MVP Scope (Fastest Path)
- Phase 1 + Phase 2 + Phase 3 = **52 tasks** → Working MVP

### Feature Complete Scope
- All 94 tasks → Full feature set with all customization options

---

## Notes

- **[P] marker**: Different files, no dependencies, can execute in parallel
- **[Story] label**: Maps task to specific user story for traceability (US1=P1, US2=P2, US3=P3)
- **Independent testing**: Each user story can be fully tested in isolation
- **Commit frequency**: Commit after each task or logical group of parallel tasks
- **Validation checkpoints**: Stop at phase checkpoints to validate story completeness
- **File paths**: All paths relative to repository root
- **Capacitor sync**: Run `npx cap sync android` after any native plugin changes
- **Performance**: Monitor FPS during development (target: 60 FPS per SC-002)
- **Testing**: No automated test tasks included (tests not requested in spec)
- **Edge cases**: Handled in Phase 6 (T082-T084)

---

## Success Criteria Validation Checklist

After implementation, verify all success criteria:

- [ ] **SC-001**: Time from launch to fullscreen < 10 seconds
- [ ] **SC-002**: Scrolling at 60 FPS (use FPS monitoring)
- [ ] **SC-003**: Settings changes respond < 1 second
- [ ] **SC-004**: Works on 5" to 65" screens
- [ ] **SC-005**: 90% users customize without instructions (UX testing)
- [ ] **SC-006**: Handles 5000+ character strings
- [ ] **SC-007**: Preferences persist 100% of the time
- [ ] **SC-008**: Works on 95% of modern browsers
- [ ] **SC-009**: Android launch time < 3 seconds

**Tasks Complete** ✅
