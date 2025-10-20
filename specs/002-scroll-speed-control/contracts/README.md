# API Contracts: Scroll Speed Control

**Feature**: 002-scroll-speed-control
**Purpose**: Define TypeScript interfaces for services and components

## Overview

This directory contains TypeScript interface contracts that define the API surface for scroll speed control functionality. These contracts ensure type safety and establish clear boundaries between components.

## Contract Files

### Services

1. **IScrollSpeedService.ts**
   - Manages scroll speed preference persistence
   - Validates speed multiplier ranges
   - Converts multipliers to pixels per second
   - **Maps to**: FR-007, FR-008, FR-013

2. **ITextMeasurementService.ts**
   - Measures text width using Canvas API
   - Determines scroll necessity
   - Extracts font specifications from DOM
   - **Maps to**: FR-002, FR-003, FR-004, FR-005, SC-007

3. **IScrollAnimationController.ts**
   - Controls requestAnimationFrame-based scrolling
   - Handles continuous loop wraparound
   - Supports real-time speed changes without glitches
   - **Maps to**: FR-009, FR-011, FR-012, SC-001, SC-006, SC-008

### Components

4. **SpeedControlProps.ts**
   - React props for speed control slider overlay
   - Placement, opacity, accessibility options
   - **Maps to**: FR-001, FR-014, SC-005, SC-009

5. **ScrollDisplayProps.ts**
   - React props for main scrolling text display
   - Font, color, resize handling
   - **Maps to**: FR-004, FR-010, FR-015, SC-002, SC-003

## Usage in Implementation

### Implementing Services

```typescript
// src/services/ScrollSpeedService.ts
import { IScrollSpeedService } from '../../../specs/002-scroll-speed-control/contracts/IScrollSpeedService';
import { Preferences } from '@capacitor/preferences';

export class ScrollSpeedService implements IScrollSpeedService {
  async loadSpeedPreference(): Promise<number> {
    // Implementation
  }

  async saveSpeedPreference(multiplier: number): Promise<void> {
    // Implementation
  }

  // ... other methods
}
```

### Implementing Components

```typescript
// src/components/SpeedControl/SpeedControl.tsx
import React from 'react';
import { SpeedControlProps } from '../../../specs/002-scroll-speed-control/contracts/SpeedControlProps';

export const SpeedControl: React.FC<SpeedControlProps> = ({
  value,
  onChange,
  placement = 'bottom-right',
  // ... other props
}) => {
  // Implementation
};
```

### Using in Hooks

```typescript
// src/hooks/useScrollSpeed.ts
import { IScrollSpeedService } from '../../../specs/002-scroll-speed-control/contracts/IScrollSpeedService';

export function useScrollSpeed(service: IScrollSpeedService) {
  // Hook implementation using service contract
}
```

## Contract Validation

All implementations MUST:
- Implement all methods/properties defined in contracts
- Respect parameter types and return types
- Honor JSDoc constraints (e.g., ranges, performance requirements)
- Pass contract tests before integration

## Testing Contracts

```typescript
// tests/contracts/IScrollSpeedService.test.ts
import { IScrollSpeedService } from '../../specs/002-scroll-speed-control/contracts/IScrollSpeedService';
import { ScrollSpeedService } from '../../src/services/ScrollSpeedService';

describe('ScrollSpeedService Contract', () => {
  let service: IScrollSpeedService;

  beforeEach(() => {
    service = new ScrollSpeedService();
  });

  it('should implement all contract methods', () => {
    expect(service.loadSpeedPreference).toBeDefined();
    expect(service.saveSpeedPreference).toBeDefined();
    expect(service.isValidSpeedMultiplier).toBeDefined();
    expect(service.convertToPixelsPerSecond).toBeDefined();
    expect(service.isStorageAvailable).toBeDefined();
  });

  // ... more contract tests
});
```

## Versioning

Contracts follow semantic versioning:
- **Major**: Breaking changes to method signatures
- **Minor**: New optional methods/properties
- **Patch**: Documentation updates, constraint clarifications

**Current Version**: 1.0.0 (initial release)

## Related Documentation

- [data-model.md](../data-model.md) - Data structure definitions
- [research.md](../research.md) - Technology decisions
- [spec.md](../spec.md) - Original feature specification
