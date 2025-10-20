# Implementation Plan: Scroll Speed Control

**Branch**: `002-scroll-speed-control` | **Date**: 2025-10-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-scroll-speed-control/spec.md`

## Summary

Add adjustable scroll speed control (0.5x - 3.0x multiplier) for single-line horizontal text scrolling. Users can control scroll speed via an always-visible overlay slider. Scrolling activates only when text width exceeds container width. Speed preference persists in localStorage/Capacitor Preferences between sessions.

**Technical Approach**: Implement using native CSS transforms + requestAnimationFrame for smooth 60fps animation, Canvas API for text measurement, Capacitor Preferences for cross-platform storage, and React hooks for state management. Zero new dependencies required.

## Technical Context

**Language/Version**: TypeScript 5.3.3 with React 18.3.1
**Primary Dependencies**: React 18.3.1, @capacitor/preferences 7.0.2, Vite 5.2.0
**Storage**: Capacitor Preferences API (wraps localStorage on web, native storage on Android)
**Testing**: Vitest 1.5.0 (unit/integration), Playwright 1.43.0 (E2E)
**Target Platform**: Web (Chrome/Firefox/Safari 90+) + Android via Capacitor 7.4.3
**Project Type**: Web application (deployable to mobile via Capacitor)
**Performance Goals**: 60fps scroll animation, <100ms measurement latency, ±5% speed accuracy
**Constraints**: <1 second speed change feedback, <10% screen obstruction by overlay, seamless loop transitions
**Scale/Scope**: Single feature addition to existing fullscreen text scroller app

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Note**: No constitution file exists yet (template placeholders only). Assuming standard web development best practices apply:

✅ **Code Quality**: TypeScript strict mode enabled, ESLint configured
✅ **Testing**: Unit tests (Vitest), integration tests (Testing Library), E2E tests (Playwright)
✅ **Documentation**: Complete spec, data model, contracts, and quickstart guide provided
✅ **Accessibility**: WCAG 2.1 AA compliance (keyboard navigation, ARIA labels, screen reader support)
✅ **Performance**: Concrete metrics defined (60fps, 100ms, ±5% accuracy)
✅ **Browser Support**: ES2020+ (Chrome/Firefox/Safari 90+, matches existing tsconfig.json)

**No violations detected**. Feature follows existing project patterns and standards.

**Re-check after Phase 1**: ✅ No new violations introduced

## Project Structure

### Documentation (this feature)

```
specs/002-scroll-speed-control/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output - Technology decisions ✅
├── data-model.md        # Phase 1 output - TypeScript interfaces ✅
├── quickstart.md        # Phase 1 output - Developer onboarding ✅
├── contracts/           # Phase 1 output - API contracts ✅
│   ├── IScrollSpeedService.ts
│   ├── ITextMeasurementService.ts
│   ├── IScrollAnimationController.ts
│   ├── SpeedControlProps.ts
│   ├── ScrollDisplayProps.ts
│   └── README.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT yet created)
```

### Source Code (repository root)

**Selected Structure**: Single web application (Option 1)

```
src/
├── models/
│   ├── ScrollSpeedControl.ts       # NEW: Speed, measurement, animation state types
│   └── index.ts                    # MODIFIED: Export new models
│
├── services/
│   ├── ScrollSpeedService.ts       # NEW: Preference persistence
│   ├── TextMeasurementService.ts   # NEW: Canvas-based text width measurement
│   ├── ScrollAnimationController.ts # NEW: requestAnimationFrame control
│   └── (existing services...)
│
├── hooks/
│   ├── useScrollSpeed.ts           # NEW: Speed preference hook
│   ├── useTextMeasurement.ts       # NEW: Measurement + resize handling
│   ├── useScrollAnimation.ts       # MODIFIED: Add speed control support
│   └── (existing hooks...)
│
├── components/
│   ├── SpeedControl/               # NEW: Speed slider overlay component
│   │   ├── SpeedControl.tsx
│   │   ├── SpeedControl.css
│   │   └── index.ts
│   │
│   ├── ScrollDisplay/              # MODIFIED: Integrate speed control
│   │   └── ScrollDisplay.tsx
│   │
│   └── (existing components...)
│
└── utils/
    └── (existing utilities...)

tests/
├── unit/
│   ├── services/
│   │   ├── ScrollSpeedService.test.ts          # NEW
│   │   ├── TextMeasurementService.test.ts      # NEW
│   │   └── ScrollAnimationController.test.ts   # NEW
│   └── hooks/
│       ├── useScrollSpeed.test.ts              # NEW
│       └── useTextMeasurement.test.ts          # NEW
│
├── integration/
│   └── SpeedControl.integration.test.tsx       # NEW: Full flow test
│
└── e2e/
    └── scroll-speed-control.spec.ts            # NEW: Playwright E2E
```

**Structure Decision**: Web application structure matches existing project layout. All new code follows established patterns:
- Models in `src/models/` (TypeScript interfaces)
- Services in `src/services/` (business logic, singletons)
- Hooks in `src/hooks/` (React state management)
- Components in `src/components/` (React UI, co-located CSS)
- Tests mirror source structure with `.test.ts` suffix

## Phase 0: Research & Technology Decisions

**Status**: ✅ Complete

**Output**: [research.md](./research.md)

**Key Decisions**:

1. **Animation**: CSS transforms + requestAnimationFrame (no library)
   - Rationale: Hardware-accelerated, precise speed control, zero bundle size

2. **Storage**: Capacitor Preferences API
   - Rationale: Cross-platform (web localStorage, Android native), already installed

3. **Text Measurement**: Canvas API `measureText()`
   - Rationale: Pixel-accurate, faster than DOM, handles variable-width fonts

4. **UI Control**: Native HTML `<input type="range">`
   - Rationale: Accessible, keyboard-navigable, familiar UX

5. **Resize Handling**: ResizeObserver API
   - Rationale: Reliable container size tracking, better than window resize events

**Dependencies Added**: 0 (all required APIs already available)

## Phase 1: Design & Contracts

**Status**: ✅ Complete

**Outputs**:
- ✅ [data-model.md](./data-model.md) - 4 core entities with validation rules
- ✅ [contracts/](./contracts/) - 5 TypeScript interface contracts
- ✅ [quickstart.md](./quickstart.md) - Developer onboarding guide

**Data Model Summary**:

1. **ScrollSpeedSetting**: User preference (multiplier 0.5-3.0, pixels/sec 50-300)
2. **TextDisplayMeasurement**: Width comparison (text vs container, scroll decision)
3. **ScrollAnimationState**: Animation control (position, speed, frame ID, direction)
4. **SpeedControlOverlay**: UI state (placement, opacity, slider value, visibility)

**Contracts Summary**:

- **IScrollSpeedService**: Preference persistence with localStorage fallback
- **ITextMeasurementService**: Canvas-based text width + scroll decision logic
- **IScrollAnimationController**: requestAnimationFrame loop with seamless wraparound
- **SpeedControlProps**: React slider overlay component interface
- **ScrollDisplayProps**: Main scrolling text display component interface

**Agent Context Update**: ✅ Complete (CLAUDE.md updated with new technologies)

## Phase 2: Task Generation

**Status**: ⏸️ Pending - Run `/speckit.tasks` to generate task breakdown

**Expected Output**: `tasks.md` with:
- Dependency-ordered implementation tasks
- Test-first workflow (TDD)
- Acceptance criteria per task
- Estimated complexity
- File paths and function signatures

## Implementation Roadmap

### Priority 1: Core Infrastructure (US1, US2)

1. **Models & Types** (1 hour)
   - Create `ScrollSpeedControl.ts` with all interfaces from data-model.md
   - Add factory functions and validation utilities
   - Update `models/index.ts` exports

2. **ScrollSpeedService** (2 hours)
   - Implement `IScrollSpeedService` contract
   - Capacitor Preferences integration
   - localStorage fallback + error handling
   - Unit tests (6 test cases from data-model.md)

3. **TextMeasurementService** (2 hours)
   - Implement `ITextMeasurementService` contract
   - Canvas measureText() integration
   - Font parsing from computed styles
   - Performance optimization (canvas caching)
   - Unit tests (measurement accuracy, edge cases)

4. **useScrollSpeed Hook** (1 hour)
   - Load preference on mount
   - Update + persist speed changes
   - Loading state management
   - Integration test with mock service

### Priority 2: UI & Animation (US3)

5. **SpeedControl Component** (3 hours)
   - Implement `SpeedControlProps` contract
   - HTML range input + styling
   - Fixed positioning (configurable placement)
   - Opacity + interaction states
   - ARIA labels + keyboard navigation
   - Component tests (user interactions)

6. **ScrollAnimationController** (4 hours)
   - Implement `IScrollAnimationController` contract
   - requestAnimationFrame loop
   - Delta-time based position updates
   - Seamless loop wraparound logic
   - Real-time speed changes (no glitches)
   - Unit tests (position calculations, wraparound)

7. **useScrollAnimation Hook Update** (2 hours)
   - Integrate ScrollAnimationController
   - Connect to speed preference
   - Conditional activation based on text width
   - ResizeObserver integration
   - Integration test (full scroll flow)

### Priority 3: Integration & Testing

8. **ScrollDisplay Component Update** (2 hours)
   - Add speed prop
   - Integrate useScrollAnimation changes
   - Single-line text enforcement (FR-015)
   - Update existing tests

9. **App Integration** (1 hour)
   - Wire up SpeedControl + ScrollDisplay
   - Apply speed to active scrolling
   - Test localStorage persistence

10. **E2E Tests** (3 hours)
    - Speed adjustment flows (Playwright)
    - Persistence across reload
    - Orientation changes (mobile)
    - Cross-browser testing (Chrome, Firefox, Safari)

11. **Accessibility Audit** (2 hours)
    - WCAG 2.1 AA validation
    - Screen reader testing
    - Keyboard navigation verification
    - Reduced motion support

**Total Estimated Time**: 23 hours (approximately 3 days)

## Testing Strategy

### Unit Tests (Vitest)

**Coverage Target**: 90%+ for new services/hooks

```typescript
// ScrollSpeedService.test.ts
- Load default when no preference
- Save and retrieve preference
- Validate multiplier range
- Handle localStorage errors
- Convert multiplier to px/s

// TextMeasurementService.test.ts
- Measure text width accurately
- Handle empty text
- Font parsing from elements
- Scroll decision logic

// ScrollAnimationController.test.ts
- Start/stop animation
- Calculate next position
- Wraparound logic
- Speed updates during animation
```

### Integration Tests (Testing Library)

```typescript
// SpeedControl.integration.test.tsx
- Render with initial value
- Update on slider change
- Persist to storage
- Keyboard navigation
- ARIA announcements

// ScrollAnimation.integration.test.tsx
- Activate scroll when text exceeds width
- Deactivate when text fits
- Apply speed changes in real-time
- Handle resize events
```

### E2E Tests (Playwright)

```typescript
// scroll-speed-control.spec.ts
- Complete user journey (adjust speed, see change)
- Persistence across page reload
- Mobile viewport testing
- Cross-browser compatibility
- Performance profiling (60fps validation)
```

## Acceptance Criteria

**From Specification (SC-001 through SC-011)**:

✅ **SC-001**: Speed adjustment visible within 1 second
✅ **SC-002**: No scrolling when text fits
✅ **SC-003**: Always scroll when text exceeds width
✅ **SC-004**: 100% persistence reliability (when localStorage available)
✅ **SC-005**: 80% first-attempt usability
✅ **SC-006**: Instant speed changes during scroll
✅ **SC-007**: <100ms measurement latency
✅ **SC-008**: Seamless loop transitions
✅ **SC-009**: <10% screen obstruction
✅ **SC-010**: ±5% speed accuracy at 1x (100 px/s)
✅ **SC-011**: 100% single-line text (no wrapping)

**Validation**: All criteria will be tested via E2E tests + manual QA

## Performance Benchmarks

| Metric | Target | Validation |
|--------|--------|------------|
| Animation FPS | 60fps | Chrome DevTools Performance profiler |
| Measurement Time | <100ms | Vitest benchmark tests |
| Speed Accuracy (1x) | 95-105 px/s | Integration test with timing analysis |
| Speed Update Latency | <1 second | E2E test with stopwatch verification |
| Bundle Size Impact | 0 KB | Webpack bundle analyzer |
| Memory Overhead | <5 MB | Chrome DevTools Memory profiler |

## Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Canvas measureText() inaccurate for custom fonts | Medium | High | Add font loading check, fallback to DOM measurement |
| requestAnimationFrame jank on low-end devices | Medium | Medium | Throttle to 30fps on slow devices, use CSS fallback |
| localStorage disabled in privacy mode | High | Low | Already handled by FR-013 (default speed fallback) |
| Overlay obstructs text in landscape mode | Medium | Medium | Make placement configurable, add auto-hide option |
| Speed changes cause visual glitches | Low | High | Smooth interpolation between speeds, extensive testing |

## Deployment Checklist

**Web Deployment**:
- [ ] Type check passes (`npm run type-check`)
- [ ] All tests pass (`npm test`)
- [ ] E2E tests pass (`npm run test:e2e`)
- [ ] Build succeeds (`npm run build`)
- [ ] Bundle size acceptable (<500KB total)
- [ ] Accessibility audit passed
- [ ] Cross-browser manual testing (Chrome, Firefox, Safari)

**Android Deployment** (via Capacitor):
- [ ] Capacitor sync successful (`npx cap sync android`)
- [ ] Android build succeeds (`./gradlew assembleDebug`)
- [ ] Preferences API works on Android
- [ ] Portrait/landscape transitions smooth
- [ ] Touch gestures work correctly
- [ ] Performance acceptable on mid-range devices

## Rollback Plan

If critical issues arise post-deployment:

1. **Immediate**: Remove `<SpeedControl>` component from App.tsx (restores pre-feature state)
2. **Short-term**: Feature flag in localStorage to disable speed control UI
3. **Long-term**: Git revert to previous commit, redeploy

**Impact**: Minimal - feature is additive only, no changes to existing scroll logic until integration step

## Next Steps

1. **Run `/speckit.tasks`** to generate detailed task breakdown with dependencies
2. **Implement Phase 1 tasks** (models, services, hooks) following TDD workflow
3. **Implement Phase 2 tasks** (UI components, integration)
4. **Run full test suite** and address failures
5. **Perform accessibility audit** using axe-core + manual screen reader testing
6. **Deploy to staging** for QA validation
7. **Deploy to production** after QA sign-off

## Related Documentation

- **Specification**: [spec.md](./spec.md) - Complete feature requirements
- **Research**: [research.md](./research.md) - Technology decisions and rationale
- **Data Model**: [data-model.md](./data-model.md) - TypeScript type definitions
- **Contracts**: [contracts/](./contracts/) - Service and component interfaces
- **Quickstart**: [quickstart.md](./quickstart.md) - Developer onboarding guide
- **Tasks**: [tasks.md](./tasks.md) - Detailed implementation tasks (pending `/speckit.tasks`)

---

**Plan Status**: ✅ Complete - Ready for `/speckit.tasks` command to generate implementation tasks
