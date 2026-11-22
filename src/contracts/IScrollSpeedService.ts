/**
 * Scroll Speed Service Contract
 *
 * Manages scroll speed preference persistence and retrieval
 * Maps to FR-007 (persist preference), FR-008 (speed range), FR-013 (error handling)
 */

export interface IScrollSpeedService {
  /**
   * Load scroll speed preference from storage
   * @returns Speed multiplier (0.5 - 3.0), defaults to 1.0 if not found
   * @throws Never - gracefully handles storage errors with default value
   */
  loadSpeedPreference(): Promise<number>;

  /**
   * Save scroll speed preference to storage
   * @param multiplier - Speed multiplier to save (0.5 - 3.0)
   * @throws {Error} if multiplier is out of valid range
   */
  saveSpeedPreference(multiplier: number): Promise<void>;

  /**
   * Validate speed multiplier is within acceptable range
   * @param multiplier - Value to validate
   * @returns true if valid (0.5 <= multiplier <= 3.0)
   */
  isValidSpeedMultiplier(multiplier: number): boolean;

  /**
   * Convert speed multiplier to pixels per second
   * @param multiplier - Speed multiplier (0.5 - 3.0)
   * @returns Absolute speed in pixels per second (50 - 300)
   */
  convertToPixelsPerSecond(multiplier: number): number;

  /**
   * Check if storage is available (localStorage/Preferences API)
   * @returns true if storage can be used
   */
  isStorageAvailable(): boolean;
}
