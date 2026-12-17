// Guest mode session helpers: lets learners use SmartStudy locally without Google sign-in.

export const GUEST_SESSION_KEY = "smartstudy_guest_mode";
const DEFAULT_DISPLAY_NAME = "Học sinh SmartStudy";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultLocal(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function defaultSession(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Reads whether Guest Mode is active across localStorage (persistent) or sessionStorage (legacy/shared links). */
export function readGuestSession(
  local: StorageLike | null = defaultLocal(),
  session: StorageLike | null = defaultSession()
): boolean {
  try {
    if (local?.getItem(GUEST_SESSION_KEY) === "true") return true;
  } catch {
    // ignore storage access restrictions
  }
  try {
    if (session?.getItem(GUEST_SESSION_KEY) === "true") return true;
  } catch {
    // ignore storage access restrictions
  }
  return false;
}

/** Saves or clears Guest Mode state so reloads keep the learner inside the app until they log in or exit. */
export function persistGuestSession(
  enabled: boolean,
  local: StorageLike | null = defaultLocal(),
  session: StorageLike | null = defaultSession()
): void {
  const write = (store: StorageLike | null) => {
    if (!store) return;
    try {
      if (enabled) {
        store.setItem(GUEST_SESSION_KEY, "true");
      } else {
        store.removeItem(GUEST_SESSION_KEY);
      }
    } catch {
      // storage blocked: in-memory state still works for the current visit
    }
  };
  write(local);
  write(session);
}

export interface PortalVisibilityInput {
  hasUser: boolean;
  authLoading: boolean;
  isAuthModalOpen: boolean;
  isGuestSession: boolean;
  activeTab: string;
}

/** Pure rule deciding whether the full-screen authentication portal should be visible. */
export function shouldShowPortal({
  hasUser,
  authLoading,
  isAuthModalOpen,
  isGuestSession,
  activeTab,
}: PortalVisibilityInput): boolean {
  if (hasUser || authLoading) return false;
  if (isAuthModalOpen) return true;
  return !isGuestSession && activeTab !== "parent-teacher" && activeTab !== "download-app";
}

/** Friendly display label for the header account trigger when browsing as a guest vs signed-in user. */
export function getHeaderAccountName(
  displayName: string | undefined,
  hasUser: boolean,
  isGuestSession: boolean
): string {
  const trimmed = (displayName || "").trim();
  if (!hasUser && isGuestSession) {
    if (!trimmed || trimmed === DEFAULT_DISPLAY_NAME) {
      return "Chế độ khách";
    }
    return trimmed;
  }
  return trimmed || "Tài khoản";
}
