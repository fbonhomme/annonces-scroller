# Tasks: Scroll Speed Control

**Input**: Design documents from `/specs/002-scroll-speed-control/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL in this specification - only included where critical for validation

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root (annonces-scroller)
- TypeScript 5.3.3 with React 18.3.1
- Vite 5.2.0 build tool

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize TypeScript models and data structures

- [ ] T001 [P] Create ScrollSpeedControl.ts model file with all interfaces from data-model.md in src/models/ScrollSpeedControl.ts
- [ ] T002 [P] Add factory function createScrollSpeedSetting() to src/models/ScrollSpeedControl.ts
- [ ] T003 [P] Add factory function createScrollAnimationState() to src/models/ScrollSpeedControl.ts
- [ ] T004 [P] Add validation utilities (validateSpeedMultiplier, validateTextMeasurement) to src/models/ScrollSpeedControl.ts
- [ ] T005 Update src/models/index.ts to export all ScrollSpeedControl interfaces and utilities

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core services that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Implement ScrollSpeedService class per IScrollSpeedService contract in src/services/ScrollSpeedService.ts
- [ ] T007 Add loadSpeedPreference() method using Capacitor Preferences API in src/services/ScrollSpeedService.ts
- [ ] T008 Add saveSpeedPreference() method with validation in src/services/ScrollSpeedService.ts
- [ ] T009 Add isValidSpeedMultiplier() and convertToPixelsPerSecond() helper methods in src/services/ScrollSpeedService.ts
- [ ] T010 Add isStorageAvailable() method with localStorage fallback in src/services/ScrollSpeedService.ts
- [ ] T011 Create singleton instance scrollSpeedService and export in src/services/ScrollSpeedService.ts
- [ ] T012 [P] Implement TextMeasurementService class per ITextMeasurementService contract in src/services/TextMeasurementService.ts
- [ ] T013 [P] Add measureTextWidth() method using Canvas API in src/services/TextMeasurementService.ts
- [ ] T014 [P] Add getContainerWidth() method for DOM element measurement in src/services/TextMeasurementService.ts
- [ ] T015 [P] Add measureAndDecide() method combining width check with scroll decision in src/services/TextMeasurementService.ts
- [ ] T016 [P] Add getFontFromElement() method for computed style parsing in src/services/TextMeasurementService.ts
- [ ] T017 [P] Create singleton instance textMeasurementService and export in src/services/TextMeasurementService.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Adjust Scroll Speed (Priority: P1) 🎯 MVP

**Goal**: Enable users to adjust scroll speed (0.5x-3.0x) via overlay control with persistent preference storage

**Independent Test**: Adjust speed slider → observe text scrolling faster/slower → reload page → verify speed persists

### Implementation for User Story 1

- [ ] T018 [P] [US1] Create useScrollSpeed hook in src/hooks/useScrollSpeed.ts
- [ ] T019 [US1] Add state management for speedSetting (ScrollSpeedSetting type) in src/hooks/useScrollSpeed.ts
- [ ] T020 [US1] Add useEffect to load preference on mount in src/hooks/useScrollSpeed.ts
- [ ] T021 [US1] Add updateSpeed() function to persist changes via scrollSpeedService in src/hooks/useScrollSpeed.ts
- [ ] T022 [US1] Return speedSetting, updateSpeed, and isLoading from hook in src/hooks/useScrollSpeed.ts
- [ ] T023 [P] [US1] Create SpeedControl component directory src/components/SpeedControl/
- [ ] T024 [P] [US1] Implement SpeedControl.tsx per SpeedControlProps contract in src/components/SpeedControl/SpeedControl.tsx
- [ ] T025 [US1] Add HTML range input (0.5-3.0, step 0.1) with value/onChange props in src/components/SpeedControl/SpeedControl.tsx
- [ ] T026 [US1] Add interaction state tracking (isInteracting) for mouse/touch events in src/components/SpeedControl/SpeedControl.tsx
- [ ] T027 [US1] Add ARIA labels and accessibility attributes in src/components/SpeedControl/SpeedControl.tsx
- [ ] T028 [US1] Add speed value display (e.g., "1.5x") with aria-live region in src/components/SpeedControl/SpeedControl.tsx
- [ ] T029 [P] [US1] Create SpeedControl.css with fixed positioning styles in src/components/SpeedControl/SpeedControl.css
- [ ] T030 [P] [US1] Add placement variants (top-left, top-right, bottom-left, bottom-right) in src/components/SpeedControl/SpeedControl.css
- [ ] T031 [P] [US1] Add opacity and backdrop-filter styles (semi-transparent overlay) in src/components/SpeedControl/SpeedControl.css
- [ ] T032 [P] [US1] Add interaction highlight styles for active state in src/components/SpeedControl/SpeedControl.css
- [ ] T033 [P] [US1] Create index.ts export file in src/components/SpeedControl/index.ts
- [ ] T034 [US1] Integrate SpeedControl component into App.tsx with useScrollSpeed hook
- [ ] T035 [US1] Wire onChange prop to updateSpeed function from useScrollSpeed in App.tsx
- [ ] T036 [US1] Verify localStorage persistence: set speed to 2.0x, reload, confirm restored to 2.0x

**Checkpoint**: User Story 1 complete - speed control UI functional with persistent storage

---

## Phase 4: User Story 2 - Conditional Scrolling Based on Text Width (Priority: P1)

**Goal**: Activate scrolling only when text exceeds container width, with continuous horizontal loop animation

**Independent Test**: Display short text (no scroll) → display long text (scrolls) → resize window (scroll activates/deactivates)

### Implementation for User Story 2

- [ ] T037 [P] [US2] Implement ScrollAnimationController class per IScrollAnimationController contract in src/services/ScrollAnimationController.ts
- [ ] T038 [US2] Add start() method using requestAnimationFrame in src/services/ScrollAnimationController.ts
- [ ] T039 [US2] Add stop() method to cancel animation frame in src/services/ScrollAnimationController.ts
- [ ] T040 [US2] Add calculateNextPosition() with seamless loop wraparound logic in src/services/ScrollAnimationController.ts
- [ ] T041 [US2] Add updateSpeed() method for real-time speed changes without glitches in src/services/ScrollAnimationController.ts
- [ ] T042 [US2] Add isRunning() method to check animation state in src/services/ScrollAnimationController.ts
- [ ] T043 [US2] Store active animations in Map<number, AnimationState> for multi-instance support in src/services/ScrollAnimationController.ts
- [ ] T044 [P] [US2] Create useTextMeasurement hook in src/hooks/useTextMeasurement.ts
- [ ] T045 [US2] Add useState for TextDisplayMeasurement (textWidth, containerWidth, requiresScrolling) in src/hooks/useTextMeasurement.ts
- [ ] T046 [US2] Add useEffect with ResizeObserver to detect container size changes in src/hooks/useTextMeasurement.ts
- [ ] T047 [US2] Add debouncing (150ms) for resize events using useDebounce hook in src/hooks/useTextMeasurement.ts
- [ ] T048 [US2] Call textMeasurementService.measureAndDecide() on text/container changes in src/hooks/useTextMeasurement.ts
- [ ] T049 [US2] Return measurement result and remeasure function from hook in src/hooks/useTextMeasurement.ts
- [ ] T050 [US2] Update existing useScrollAnimation hook to accept speed parameter in src/hooks/useScrollAnimation.ts
- [ ] T051 [US2] Add conditional activation based on requiresScrolling flag in src/hooks/useScrollAnimation.ts
- [ ] T052 [US2] Integrate ScrollAnimationController.start() when scrolling needed in src/hooks/useScrollAnimation.ts
- [ ] T053 [US2] Call ScrollAnimationController.stop() when text fits or component unmounts in src/hooks/useScrollAnimation.ts
- [ ] T054 [US2] Update ScrollDisplay component to use useTextMeasurement hook in src/components/ScrollDisplay/ScrollDisplay.tsx
- [ ] T055 [US2] Pass requiresScrolling flag to useScrollAnimation hook in src/components/ScrollDisplay/ScrollDisplay.tsx
- [ ] T056 [US2] Add single-line text enforcement (overflow: hidden, white-space: nowrap) in ScrollDisplay CSS
- [ ] T057 [US2] Apply transform: translateX() CSS based on animation position in src/components/ScrollDisplay/ScrollDisplay.tsx
- [ ] T058 [US2] Verify conditional scrolling: short text (no animation), long text (continuous loop scrolling)

**Checkpoint**: User Story 2 complete - scroll logic activates only for oversized text with seamless loop

---

## Phase 5: User Story 3 - Visual Feedback for Scroll Speed Control (Priority: P2)

**Goal**: Enhance speed control overlay with clear visual feedback and intuitive placement

**Independent Test**: View overlay → verify current speed visible → adjust slider → see instant feedback → confirm <10% screen obstruction

### Implementation for User Story 3

- [ ] T059 [P] [US3] Add hover effects to speed control slider in src/components/SpeedControl/SpeedControl.css
- [ ] T060 [P] [US3] Add focus visible styles for keyboard navigation in src/components/SpeedControl/SpeedControl.css
- [ ] T061 [P] [US3] Add transition animations for opacity changes in src/components/SpeedControl/SpeedControl.css
- [ ] T062 [P] [US3] Ensure contrast ratio ≥4.5:1 for text on semi-transparent background in src/components/SpeedControl/SpeedControl.css
- [ ] T063 [US3] Add label visibility toggle (showLabel prop implementation) in src/components/SpeedControl/SpeedControl.tsx
- [ ] T064 [US3] Add placement prop handling with responsive positioning in src/components/SpeedControl/SpeedControl.tsx
- [ ] T065 [US3] Add onInteractionStart/End callback support in src/components/SpeedControl/SpeedControl.tsx
- [ ] T066 [US3] Verify accessibility: test with keyboard only (Tab, Arrow keys), screen reader announces "Scroll speed control, 1.5 times"
- [ ] T067 [US3] Measure overlay size and confirm <10% of viewport area obstruction
- [ ] T068 [US3] Test intuitive usage: 5 users adjust speed on first attempt without instructions (target 80% success per SC-005)

**Checkpoint**: User Story 3 complete - overlay provides excellent visual feedback and accessibility

---

## Phase 6: Integration & Validation

**Purpose**: Combine all user stories and verify end-to-end functionality

- [ ] T069 Wire SpeedControl component speed changes to ScrollDisplay animation in App.tsx
- [ ] T070 Verify speed changes apply immediately during active scrolling (FR-011, SC-006)
- [ ] T071 Test orientation change handling (portrait/landscape) with ResizeObserver
- [ ] T072 Verify localStorage gracefully handles disabled state (FR-013) - defaults to 1.0x
- [ ] T073 Test edge case: text exactly equal to screen width (should NOT scroll per FR-005)
- [ ] T074 Test edge case: extremely long text (10000px width) scrolls smoothly
- [ ] T075 Verify speed accuracy: at 1x, measure actual scroll speed = 100 px/s ±5% (SC-010)
- [ ] T076 Verify measurement latency <100ms using performance.now() timing (SC-007)
- [ ] T077 Test complete user journey: open app → adjust speed → close → reopen → speed persists

---

## Phase 7: Testing & Quality Assurance

**Purpose**: Comprehensive testing across unit, integration, and E2E levels

### Unit Tests (Vitest)

- [ ] T078 [P] Create ScrollSpeedService.test.ts in src/services/__tests__/ScrollSpeedService.test.ts
- [ ] T079 [P] Add test: load default speed when no preference exists in ScrollSpeedService.test.ts
- [ ] T080 [P] Add test: save and load speed preference round-trip in ScrollSpeedService.test.ts
- [ ] T081 [P] Add test: reject invalid multipliers (0.3, 4.0) with error in ScrollSpeedService.test.ts
- [ ] T082 [P] Add test: convert multiplier to pixels/second (1.0→100, 0.5→50, 3.0→300) in ScrollSpeedService.test.ts
- [ ] T083 [P] Add test: handle localStorage unavailable gracefully in ScrollSpeedService.test.ts
- [ ] T084 [P] Create TextMeasurementService.test.ts in src/services/__tests__/TextMeasurementService.test.ts
- [ ] T085 [P] Add test: measure text width accurately using Canvas API in TextMeasurementService.test.ts
- [ ] T086 [P] Add test: handle empty string text width = 0 in TextMeasurementService.test.ts
- [ ] T087 [P] Add test: measureAndDecide returns requiresScrolling=true when text > container in TextMeasurementService.test.ts
- [ ] T088 [P] Add test: measureAndDecide returns requiresScrolling=false when text <= container in TextMeasurementService.test.ts
- [ ] T089 [P] Create ScrollAnimationController.test.ts in src/services/__tests__/ScrollAnimationController.test.ts
- [ ] T090 [P] Add test: start() returns animation ID and begins requestAnimationFrame in ScrollAnimationController.test.ts
- [ ] T091 [P] Add test: stop() cancels animation frame correctly in ScrollAnimationController.test.ts
- [ ] T092 [P] Add test: calculateNextPosition wraps around at text width boundary in ScrollAnimationController.test.ts
- [ ] T093 [P] Add test: updateSpeed changes speed without visual glitch in ScrollAnimationController.test.ts

### Integration Tests (Testing Library)

- [ ] T094 [P] Create SpeedControl.integration.test.tsx in src/components/SpeedControl/__tests__/SpeedControl.integration.test.tsx
- [ ] T095 [P] Add test: render with initial value 1.0 and display "1.0x" in SpeedControl.integration.test.tsx
- [ ] T096 [P] Add test: slider change triggers onChange callback with new value in SpeedControl.integration.test.tsx
- [ ] T097 [P] Add test: keyboard arrow keys adjust speed (ArrowRight increases) in SpeedControl.integration.test.tsx
- [ ] T098 [P] Add test: ARIA live region announces speed changes in SpeedControl.integration.test.tsx
- [ ] T099 [P] Create ScrollAnimation.integration.test.tsx in src/hooks/__tests__/ScrollAnimation.integration.test.tsx
- [ ] T100 [P] Add test: scroll activates when textWidth > containerWidth in ScrollAnimation.integration.test.tsx
- [ ] T101 [P] Add test: scroll deactivates when textWidth <= containerWidth in ScrollAnimation.integration.test.tsx
- [ ] T102 [P] Add test: speed change applies immediately during active scroll in ScrollAnimation.integration.test.tsx
- [ ] T103 [P] Add test: ResizeObserver triggers remeasurement on window resize in ScrollAnimation.integration.test.tsx

### E2E Tests (Playwright)

- [ ] T104 Create scroll-speed-control.spec.ts in tests/e2e/scroll-speed-control.spec.ts
- [ ] T105 Add E2E test: adjust speed slider from 1.0x to 2.0x and verify faster scrolling
- [ ] T106 Add E2E test: reload page and verify speed persists at 2.0x
- [ ] T107 Add E2E test: display short text (no scroll), long text (scroll active)
- [ ] T108 Add E2E test: resize viewport width and verify scroll activates/deactivates
- [ ] T109 Add E2E test: mobile viewport (portrait → landscape) scroll behavior
- [ ] T110 Add E2E test: keyboard-only navigation (Tab to control, Arrow keys adjust)
- [ ] T111 Add E2E test: measure 60fps animation performance using Chrome DevTools

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final refinements affecting multiple user stories

- [ ] T112 [P] Add JSDoc comments to all public interfaces in src/models/ScrollSpeedControl.ts
- [ ] T113 [P] Add JSDoc comments to service methods in src/services/ScrollSpeedService.ts
- [ ] T114 [P] Add JSDoc comments to hook functions in src/hooks/useScrollSpeed.ts
- [ ] T115 Run ESLint and fix any violations across all new files
- [ ] T116 Run Prettier to format all TypeScript/CSS files
- [ ] T117 Run TypeScript type checker (npm run type-check) and resolve errors
- [ ] T118 Review quickstart.md and update with any implementation changes
- [ ] T119 Add performance monitoring (console.time) for measurement latency validation
- [ ] T120 Test cross-browser compatibility (Chrome, Firefox, Safari) via Playwright
- [ ] T121 Verify WCAG 2.1 AA compliance using axe-core library
- [ ] T122 Add prefers-reduced-motion media query support for accessibility
- [ ] T123 Final integration test: complete user journey from quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion (T001-T005) - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion (T006-T017)
  - User Story 1 (Phase 3): Can start after T017 - No dependencies on other stories
  - User Story 2 (Phase 4): Can start after T017 - Independent of US1 but may integrate
  - User Story 3 (Phase 5): Can start after T017 - Enhances US1 overlay
- **Integration (Phase 6)**: Depends on at least US1+US2 completion
- **Testing (Phase 7)**: Can start in parallel with implementation (TDD approach)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent - speed control + persistence
- **User Story 2 (P1)**: Independent - conditional scrolling logic
- **User Story 3 (P2)**: Enhances US1 - visual feedback improvements

**All three user stories are independently testable and deployable**

### Within Each User Story

- Phase 3 (US1): T018 (hook) → T019-T022 (hook impl) → T023-T033 (component) → T034-T036 (integration)
- Phase 4 (US2): T037-T043 (controller) → T044-T049 (measurement) → T050-T053 (animation) → T054-T058 (display)
- Phase 5 (US3): T059-T062 (CSS) → T063-T065 (component) → T066-T068 (validation)

### Parallel Opportunities

**Setup Phase (Phase 1)**: All tasks T001-T004 can run in parallel (different parts of same file)

**Foundational Phase (Phase 2)**:
- T006-T011 (ScrollSpeedService) can run in parallel with T012-T017 (TextMeasurementService)

**User Story Phase (Phase 3-5)**:
- After T017, all three user stories can start in parallel if team capacity allows:
  - Developer A: US1 (T018-T036)
  - Developer B: US2 (T037-T058)
  - Developer C: US3 (T059-T068)

**Testing Phase (Phase 7)**: All test file creation tasks (T078, T084, T089, T094, T099) can run in parallel

---

## Parallel Example: User Story 1

```bash
# After Foundational phase complete, these can run in parallel:

# Developer A works on hook:
Task T018: "Create useScrollSpeed hook in src/hooks/useScrollSpeed.ts"
Task T019-T022: "Implement hook logic"

# Developer B works on component (simultaneously):
Task T023-T028: "Create SpeedControl component in src/components/SpeedControl/SpeedControl.tsx"

# Developer C works on styles (simultaneously):
Task T029-T032: "Create SpeedControl.css in src/components/SpeedControl/SpeedControl.css"

# Then integrate together:
Task T034-T036: "Wire up in App.tsx and verify"
```

---

## Parallel Example: All User Stories

```bash
# After Foundational phase (T017 complete):

# Team Member 1: User Story 1
Tasks T018-T036: "Complete speed control with persistence"

# Team Member 2: User Story 2 (parallel)
Tasks T037-T058: "Complete conditional scrolling logic"

# Team Member 3: User Story 3 (parallel)
Tasks T059-T068: "Complete visual feedback enhancements"

# Integration happens after all complete:
Tasks T069-T077: "Integrate all stories together"
```

---

## Implementation Strategy

### MVP First (User Story 1 + 2 Only)

1. Complete Phase 1: Setup (T001-T005) ✅ Models ready
2. Complete Phase 2: Foundational (T006-T017) ✅ Services ready
3. Complete Phase 3: User Story 1 (T018-T036) ✅ Speed control works
4. Complete Phase 4: User Story 2 (T037-T058) ✅ Conditional scrolling works
5. **STOP and VALIDATE**: Test US1+US2 independently
6. Deploy/demo MVP (core functionality complete)
7. Add Phase 5: User Story 3 (T059-T068) for polish

### Incremental Delivery

1. **Foundation** (T001-T017) → Core services ready
2. **MVP Release 1** (+ T018-T036) → Speed control available
3. **MVP Release 2** (+ T037-T058) → Smart scrolling added
4. **Polish Release** (+ T059-T068) → Enhanced UX
5. Each increment adds value without breaking previous features

### Parallel Team Strategy

With 3 developers after Foundational phase:

1. **Team Setup**: Complete T001-T017 together (foundation)
2. **Parallel Sprint**:
   - Dev A: User Story 1 (T018-T036) - Speed control
   - Dev B: User Story 2 (T037-T058) - Conditional scrolling
   - Dev C: Tests (T078-T111) - TDD support
3. **Integration**: T069-T077 together
4. **Polish**: T112-T123 together

---

## Task Summary

**Total Tasks**: 123

**By Phase**:
- Phase 1 (Setup): 5 tasks
- Phase 2 (Foundational): 12 tasks
- Phase 3 (US1 - Adjust Speed): 19 tasks
- Phase 4 (US2 - Conditional Scroll): 22 tasks
- Phase 5 (US3 - Visual Feedback): 10 tasks
- Phase 6 (Integration): 9 tasks
- Phase 7 (Testing): 35 tasks
- Phase 8 (Polish): 12 tasks

**By User Story**:
- US1 (P1 - Adjust Speed): 19 tasks
- US2 (P1 - Conditional Scroll): 22 tasks
- US3 (P2 - Visual Feedback): 10 tasks
- Shared/Infrastructure: 72 tasks

**Parallel Opportunities**: 47 tasks marked [P] can run in parallel

**Independent Test Criteria**:
- ✅ US1: Adjust speed slider → speed changes → persists after reload
- ✅ US2: Short text (no scroll) → long text (scrolls) → resize (toggles)
- ✅ US3: Overlay visible → accessible → <10% obstruction

**Suggested MVP Scope**: Phase 1 + 2 + 3 + 4 (US1 + US2) = Core functionality with smart scrolling

---

## Notes

- All tasks follow checklist format: `- [ ] [ID] [P?] [Story?] Description with file path`
- [P] tasks = different files, no cross-dependencies, can run in parallel
- [US#] labels map tasks to user stories for traceability
- Each user story is independently completable and testable
- Tests included comprehensively (unit + integration + E2E)
- Verify tests pass incrementally after each phase
- Commit after completing each task or logical group
- Stop at any checkpoint to validate story independently
- Performance targets: 60fps, <100ms measurement, ±5% speed accuracy
