// Shared 5-failure -> 15-minute lockout state machine for face login/unlock.

export const FACE_MAX_FAILURES = 5;
export const FACE_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export interface FaceLockoutState {
  failures: number;
  lockedUntil: number;
}

export const INITIAL_LOCKOUT_STATE: FaceLockoutState = {
  failures: 0,
  lockedUntil: 0,
};

/** Normalizes an existing lockout record against `now` (clears expired locks). */
export function normalizeLockoutState(state: Partial<FaceLockoutState> | null | undefined, now = Date.now()): FaceLockoutState {
  const lockedUntil = typeof state?.lockedUntil === "number" && Number.isFinite(state.lockedUntil) ? state.lockedUntil : 0;
  const failures = typeof state?.failures === "number" && Number.isFinite(state.failures) && state.failures > 0 ? Math.floor(state.failures) : 0;
  if (lockedUntil > 0 && now >= lockedUntil) {
    return { failures: 0, lockedUntil: 0 };
  }
  return { failures, lockedUntil };
}

export function isFaceLockedOut(state: Partial<FaceLockoutState> | null | undefined, now = Date.now()): boolean {
  const norm = normalizeLockoutState(state, now);
  return norm.lockedUntil > now;
}

export function remainingLockoutMs(state: Partial<FaceLockoutState> | null | undefined, now = Date.now()): number {
  const norm = normalizeLockoutState(state, now);
  return Math.max(0, norm.lockedUntil - now);
}

export function recordFaceFailure(
  state: Partial<FaceLockoutState> | null | undefined,
  now = Date.now(),
): { next: FaceLockoutState; locked: boolean; attemptsRemaining: number; retryAfterSec: number } {
  const norm = normalizeLockoutState(state, now);
  if (norm.lockedUntil > now) {
    return {
      next: norm,
      locked: true,
      attemptsRemaining: 0,
      retryAfterSec: Math.ceil((norm.lockedUntil - now) / 1000),
    };
  }
  const failures = norm.failures + 1;
  if (failures >= FACE_MAX_FAILURES) {
    const lockedUntil = now + FACE_LOCKOUT_MS;
    return {
      next: { failures, lockedUntil },
      locked: true,
      attemptsRemaining: 0,
      retryAfterSec: Math.ceil(FACE_LOCKOUT_MS / 1000),
    };
  }
  return {
    next: { failures, lockedUntil: 0 },
    locked: false,
    attemptsRemaining: FACE_MAX_FAILURES - failures,
    retryAfterSec: 0,
  };
}

export function resetFaceLockout(): FaceLockoutState {
  return { failures: 0, lockedUntil: 0 };
}

export function formatLockoutRemaining(ms: number): string {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins <= 0) return `${secs} giây`;
  return secs > 0 ? `${mins} phút ${secs} giây` : `${mins} phút`;
}
