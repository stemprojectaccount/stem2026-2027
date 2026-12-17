import {
  safeParseJson,
  sanitizeProgress,
  sanitizeLessons,
  getLocalDateKey,
  diffLocalCalendarDays,
  computeNextStreak,
  mergeGuestAndCloudProgress,
  mergeGuestAndCloudLessons,
  purgeAccountScopedStorage,
} from "./progressSafe";

export const STORAGE_SCHEMA_VERSION = 2;

export interface SafeStorageOptions<T> {
  validate?: (val: unknown) => val is T;
  migrate?: (raw: unknown) => T;
}

/**
 * Safely read and parse a JSON value from localStorage with corruption auto-healing.
 * Never throws in private browsing, quota-exceeded, or malformed-JSON scenarios.
 */
export function safeReadLocal<T>(key: string, fallback: T, options?: SafeStorageOptions<T>): T {
  try {
    if (typeof window === "undefined" || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = safeParseJson<unknown>(raw, null);
    if (parsed === null) {
      // Auto-heal corrupted JSON by resetting to fallback
      safeWriteLocal(key, fallback);
      return fallback;
    }
    if (options?.migrate) {
      return options.migrate(parsed);
    }
    if (options?.validate && !options.validate(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely serialize and flush a value to localStorage immediately.
 */
export function safeWriteLocal<T>(key: string, value: T): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely read a string value from sessionStorage.
 */
export function safeReadSession(key: string, fallback = ""): string {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return fallback;
    const v = window.sessionStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

/**
 * Safely write or remove a string value in sessionStorage.
 */
export function safeWriteSession(key: string, value: string | null): boolean {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return false;
    if (value === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
    return true;
  } catch {
    return false;
  }
}

export {
  safeParseJson,
  sanitizeProgress,
  sanitizeLessons,
  getLocalDateKey,
  diffLocalCalendarDays,
  computeNextStreak,
  mergeGuestAndCloudProgress,
  mergeGuestAndCloudLessons,
  purgeAccountScopedStorage,
};
