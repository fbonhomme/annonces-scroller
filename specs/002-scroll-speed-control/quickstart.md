# Quickstart Guide: Scroll Speed Control

**Feature**: 002-scroll-speed-control
**Audience**: Developers implementing this feature
**Time to Complete**: 15-20 minutes reading, 2-3 hours implementation

## Overview

This guide walks you through implementing adjustable scroll speed control for single-line horizontal text scrolling in the annonces-scroller application.

## Prerequisites

- Node.js 18+ installed
- Project repository cloned
- Basic understanding of React 18+, TypeScript, and Capacitor
- Familiarity with requestAnimationFrame and Canvas API (helpful but not required)

## Project Context

**Technology Stack** (from research.md):
- **Frontend**: React 18.3.1 + TypeScript 5.3.3
- **Build Tool**: Vite 5.2.0
- **Mobile**: Capacitor 7.4.3 (web + Android support)
- **Testing**: Vitest 1.5.0, Playwright 1.43.0
- **State**: React hooks (no external state library)
- **Storage**: Capacitor Preferences API (wraps localStorage on web)

**Current Structure**:
```
src/
├── components/          # React components
├── hooks/              # Custom React hooks
├── models/             # TypeScript interfaces
├── services/           # Business logic
└── utils/              # Helper functions
```

## Step-by-Step Implementation

### Step 1: Read the Specification (5 min)

1. Review [spec.md](./spec.md) for requirements (FR-001 through FR-015)
2. Check [data-model.md](./data-model.md) for TypeScript types
3. Review [contracts/](./contracts/) for service/component interfaces

**Key Requirements to Remember**:
- Speed range: 0.5x to 3.0x (50-300 px/s)
- Scroll only when text width > container width
- Always-visible speed control overlay
- Persistent preference in localStorage
- Single-line text only (no wrapping)

### Step 2: Create Data Models (15 min)

Create `src/models/ScrollSpeedControl.ts`:

```typescript
// Copy from specs/002-scroll-speed-control/data-model.md
export interface ScrollSpeedSetting {
  multiplier: number;
  readonly pixelsPerSecond: number;
  lastUpdated: string;
}

export interface TextDisplayMeasurement {
  textWidth: number;
  containerWidth: number;
  readonly requiresScrolling: boolean;
  font: string;
  text: string;
  measuredAt: string;
}

export interface ScrollAnimationState {
  isActive: boolean;
  currentPosition: number;
  currentSpeed: number;
  animationFrameId: number | null;
  lastUpdateTime: number;
  direction: 'left' | 'paused';
}

// Factory functions
export function createScrollSpeedSetting(multiplier: number = 1.0): ScrollSpeedSetting {
  const clampedMultiplier = Math.max(0.5, Math.min(3.0, multiplier));
  return {
    multiplier: Math.round(clampedMultiplier * 10) / 10,
    get pixelsPerSecond() { return this.multiplier * 100; },
    lastUpdated: new Date().toISOString(),
  };
}
```

Export from `src/models/index.ts`:
```typescript
export * from './ScrollSpeedControl';
```

### Step 3: Implement ScrollSpeedService (20 min)

Create `src/services/ScrollSpeedService.ts`:

```typescript
import { Preferences } from '@capacitor/preferences';
import type { IScrollSpeedService } from '../../../specs/002-scroll-speed-control/contracts/IScrollSpeedService';

const STORAGE_KEY = 'scrollSpeed';
const DEFAULT_MULTIPLIER = 1.0;
const MIN_MULTIPLIER = 0.5;
const MAX_MULTIPLIER = 3.0;

export class ScrollSpeedService implements IScrollSpeedService {
  async loadSpeedPreference(): Promise<number> {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (!value) return DEFAULT_MULTIPLIER;

      const multiplier = parseFloat(value);
      return this.isValidSpeedMultiplier(multiplier) ? multiplier : DEFAULT_MULTIPLIER;
    } catch (error) {
      console.warn('Failed to load speed preference, using default', error);
      return DEFAULT_MULTIPLIER;
    }
  }

  async saveSpeedPreference(multiplier: number): Promise<void> {
    if (!this.isValidSpeedMultiplier(multiplier)) {
      throw new Error(`Speed multiplier ${multiplier} out of range [${MIN_MULTIPLIER}, ${MAX_MULTIPLIER}]`);
    }

    await Preferences.set({
      key: STORAGE_KEY,
      value: multiplier.toString(),
    });
  }

  isValidSpeedMultiplier(multiplier: number): boolean {
    return multiplier >= MIN_MULTIPLIER && multiplier <= MAX_MULTIPLIER;
  }

  convertToPixelsPerSecond(multiplier: number): number {
    return multiplier * 100;
  }

  isStorageAvailable(): boolean {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }
}

export const scrollSpeedService = new ScrollSpeedService();
```

### Step 4: Implement TextMeasurementService (20 min)

Create `src/services/TextMeasurementService.ts`:

```typescript
import type { ITextMeasurementService, TextDimensions } from '../../../specs/002-scroll-speed-control/contracts/ITextMeasurementService';

export class TextMeasurementService implements ITextMeasurementService {
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;

  private getContext(): CanvasRenderingContext2D {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.context = this.canvas.getContext('2d');
    }
    return this.context!;
  }

  measureTextWidth(text: string, font: string): number {
    const context = this.getContext();
    context.font = font;
    const metrics = context.measureText(text);
    return metrics.width;
  }

  getContainerWidth(container: HTMLElement): number {
    return container.clientWidth;
  }

  measureAndDecide(text: string, font: string, containerWidth: number): TextDimensions {
    const textWidth = this.measureTextWidth(text, font);
    return {
      textWidth,
      containerWidth,
      requiresScrolling: textWidth > containerWidth,
    };
  }

  getFontFromElement(element: HTMLElement): string {
    const computed = window.getComputedStyle(element);
    const fontStyle = computed.fontStyle;
    const fontWeight = computed.fontWeight;
    const fontSize = computed.fontSize;
    const fontFamily = computed.fontFamily;

    return `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`.trim();
  }
}

export const textMeasurementService = new TextMeasurementService();
```

### Step 5: Create useScrollSpeed Hook (15 min)

Create `src/hooks/useScrollSpeed.ts`:

```typescript
import { useState, useEffect } from 'react';
import { scrollSpeedService } from '../services/ScrollSpeedService';
import { createScrollSpeedSetting, ScrollSpeedSetting } from '../models/ScrollSpeedControl';

export function useScrollSpeed() {
  const [speedSetting, setSpeedSetting] = useState<ScrollSpeedSetting>(
    createScrollSpeedSetting(1.0)
  );
  const [isLoading, setIsLoading] = useState(true);

  // Load preference on mount
  useEffect(() => {
    scrollSpeedService.loadSpeedPreference()
      .then(multiplier => {
        setSpeedSetting(createScrollSpeedSetting(multiplier));
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Update speed and persist
  const updateSpeed = async (multiplier: number) => {
    const newSetting = createScrollSpeedSetting(multiplier);
    setSpeedSetting(newSetting);

    try {
      await scrollSpeedService.saveSpeedPreference(multiplier);
    } catch (error) {
      console.error('Failed to save speed preference', error);
    }
  };

  return {
    speedSetting,
    updateSpeed,
    isLoading,
  };
}
```

### Step 6: Create SpeedControl Component (30 min)

Create `src/components/SpeedControl/SpeedControl.tsx`:

```typescript
import React, { useState } from 'react';
import type { SpeedControlProps } from '../../../specs/002-scroll-speed-control/contracts/SpeedControlProps';
import './SpeedControl.css';

export const SpeedControl: React.FC<SpeedControlProps> = ({
  value,
  onChange,
  placement = 'bottom-right',
  opacity = 0.8,
  showLabel = true,
  ariaLabel = 'Scroll speed control',
  className = '',
  disabled = false,
  step = 0.1,
  onInteractionStart,
  onInteractionEnd,
}) => {
  const [isInteracting, setIsInteracting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onChange(newValue);
  };

  const handleMouseDown = () => {
    setIsInteracting(true);
    onInteractionStart?.();
  };

  const handleMouseUp = () => {
    setIsInteracting(false);
    onInteractionEnd?.();
  };

  return (
    <div
      className={`speed-control speed-control--${placement} ${className}`}
      style={{ opacity }}
      data-interacting={isInteracting}
    >
      <label htmlFor="speed-slider" className="speed-control__label">
        {ariaLabel}
      </label>

      <input
        id="speed-slider"
        type="range"
        min="0.5"
        max="3.0"
        step={step}
        value={value}
        onChange={handleChange}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        disabled={disabled}
        aria-label={ariaLabel}
        className="speed-control__slider"
      />

      {showLabel && (
        <div className="speed-control__value" aria-live="polite">
          {value.toFixed(1)}x
        </div>
      )}
    </div>
  );
};
```

Create `src/components/SpeedControl/SpeedControl.css`:

```css
.speed-control {
  position: fixed;
  z-index: 1000;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 150px;
  transition: opacity 0.2s ease;
}

.speed-control--top-left {
  top: 16px;
  left: 16px;
}

.speed-control--top-right {
  top: 16px;
  right: 16px;
}

.speed-control--bottom-left {
  bottom: 16px;
  left: 16px;
}

.speed-control--bottom-right {
  bottom: 16px;
  right: 16px;
}

.speed-control__label {
  font-size: 12px;
  color: #fff;
  font-weight: 500;
  margin-bottom: 4px;
}

.speed-control__slider {
  width: 100%;
  cursor: pointer;
}

.speed-control__value {
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}

.speed-control[data-interacting="true"] {
  opacity: 1 !important;
}
```

### Step 7: Integrate with App (20 min)

Update `src/App.tsx` or relevant component:

```typescript
import { useScrollSpeed } from './hooks/useScrollSpeed';
import { SpeedControl } from './components/SpeedControl/SpeedControl';

function App() {
  const { speedSetting, updateSpeed, isLoading } = useScrollSpeed();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="app">
      {/* Existing scroll display component */}
      <ScrollDisplay
        text="Your scrolling text here"
        speed={speedSetting.pixelsPerSecond}
        font="48px Arial"
      />

      {/* New speed control overlay */}
      <SpeedControl
        value={speedSetting.multiplier}
        onChange={updateSpeed}
        placement="bottom-right"
      />
    </div>
  );
}
```

### Step 8: Write Tests (30 min)

Create `src/services/__tests__/ScrollSpeedService.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { ScrollSpeedService } from '../ScrollSpeedService';

describe('ScrollSpeedService', () => {
  let service: ScrollSpeedService;

  beforeEach(() => {
    service = new ScrollSpeedService();
    localStorage.clear();
  });

  it('should load default speed when no preference exists', async () => {
    const speed = await service.loadSpeedPreference();
    expect(speed).toBe(1.0);
  });

  it('should save and load speed preference', async () => {
    await service.saveSpeedPreference(1.5);
    const loaded = await service.loadSpeedPreference();
    expect(loaded).toBe(1.5);
  });

  it('should reject invalid speed multipliers', async () => {
    await expect(service.saveSpeedPreference(0.3)).rejects.toThrow();
    await expect(service.saveSpeedPreference(4.0)).rejects.toThrow();
  });

  it('should convert multiplier to pixels per second', () => {
    expect(service.convertToPixelsPerSecond(1.0)).toBe(100);
    expect(service.convertToPixelsPerSecond(0.5)).toBe(50);
    expect(service.convertToPixelsPerSecond(3.0)).toBe(300);
  });
});
```

Run tests:
```bash
npm test
```

### Step 9: Manual Testing (15 min)

1. Start dev server:
   ```bash
   npm run dev
   ```

2. Open http://localhost:5173

3. Test checklist:
   - [ ] Speed control overlay is visible
   - [ ] Slider adjusts from 0.5x to 3.0x
   - [ ] Current speed displays correctly
   - [ ] Text scrolls faster when speed increases
   - [ ] Text scrolls slower when speed decreases
   - [ ] Speed persists after page reload
   - [ ] Scrolling only activates when text exceeds width

## Common Issues & Solutions

### Issue: Text not scrolling

**Cause**: Text width <= container width
**Solution**: Ensure text is long enough or container is narrow enough to trigger scrolling

### Issue: Speed changes don't persist

**Cause**: localStorage disabled or Capacitor Preferences not available
**Solution**: Check browser console for errors, verify Capacitor is initialized

### Issue: Overlay obscures text

**Cause**: Placement or size issues
**Solution**: Adjust `placement` prop or reduce opacity

## Next Steps

1. Review `/speckit.tasks` output for detailed implementation tasks
2. Implement ScrollAnimationController (see contracts/IScrollAnimationController.ts)
3. Add E2E tests with Playwright
4. Deploy to Android and test with Capacitor

## Resources

- [Specification](./spec.md) - Full feature requirements
- [Data Model](./data-model.md) - TypeScript type definitions
- [Contracts](./contracts/) - Service/component interfaces
- [Research](./research.md) - Technology decisions & rationale

## Support

For questions or issues:
1. Review specification documents in `specs/002-scroll-speed-control/`
2. Check existing implementation patterns in `src/`
3. Run type checker: `npm run type-check`
4. Run tests: `npm test`
