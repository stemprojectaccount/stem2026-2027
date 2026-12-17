import { safeReadSession, safeWriteSession } from "../safeStorage";

export const MIC_PROMPT_DISMISSED_KEY = "smartstudy_mic_prompt_dismissed";

export type MicPermissionState = "unknown" | "prompt" | "granted" | "denied" | "unsupported";

export interface MicPermissionFsmState {
  permissionState: MicPermissionState;
  /** ALWAYS defaults to false on initial page load — never ambushes the user. */
  promptVisible: boolean;
  /** Persisted in sessionStorage so dismissing with X / Esc suppresses background re-prompts all session. */
  dismissedThisSession: boolean;
  requesting: boolean;
}

export type MicPermissionAction =
  | { type: "INIT_PERMISSION"; permissionState: MicPermissionState }
  | { type: "AUTO_PERMISSION_ERROR" }
  | { type: "DISMISS_PROMPT" }
  | { type: "EXPLICIT_VOICE_TRIGGER" }
  | { type: "REQUEST_START" }
  | { type: "REQUEST_GRANTED" }
  | { type: "REQUEST_DENIED" }
  | { type: "REQUEST_UNSUPPORTED" };

export function readDismissedThisSession(): boolean {
  return safeReadSession(MIC_PROMPT_DISMISSED_KEY, "") === "1";
}

export function writeDismissedThisSession(dismissed: boolean): void {
  safeWriteSession(MIC_PROMPT_DISMISSED_KEY, dismissed ? "1" : null);
}

export function createInitialMicFsmState(
  initialPermission: MicPermissionState = "unknown",
  dismissed = readDismissedThisSession(),
): MicPermissionFsmState {
  return {
    permissionState: initialPermission,
    promptVisible: false,
    dismissedThisSession: dismissed,
    requesting: false,
  };
}

/**
 * Pure Finite State Machine reducer for microphone permission UX.
 * Guarantees:
 * 1. Never opens popup automatically on page load or background recognition errors.
 * 2. Clicking X or pressing Escape permanently closes the popup for the session.
 * 3. Only explicit user clicks on voice triggers can re-open the prompt.
 */
export function micPermissionReducer(
  state: MicPermissionFsmState,
  action: MicPermissionAction,
): MicPermissionFsmState {
  switch (action.type) {
    case "INIT_PERMISSION":
      return {
        ...state,
        permissionState: action.permissionState,
        // Never auto-open popup on passive permission checks
        promptVisible: action.permissionState === "granted" ? false : state.promptVisible,
      };

    case "AUTO_PERMISSION_ERROR":
      // Background errors MUST NEVER spam or re-open the permission popup
      return {
        ...state,
        permissionState: "denied",
        promptVisible: false,
        requesting: false,
      };

    case "DISMISS_PROMPT":
      return {
        ...state,
        promptVisible: false,
        dismissedThisSession: true,
        requesting: false,
      };

    case "EXPLICIT_VOICE_TRIGGER":
      if (state.permissionState === "granted") {
        return {
          ...state,
          promptVisible: false,
        };
      }
      return {
        ...state,
        promptVisible: true,
      };

    case "REQUEST_START":
      return {
        ...state,
        requesting: true,
      };

    case "REQUEST_GRANTED":
      return {
        permissionState: "granted",
        promptVisible: false,
        dismissedThisSession: false,
        requesting: false,
      };

    case "REQUEST_DENIED":
      return {
        ...state,
        permissionState: "denied",
        promptVisible: true,
        requesting: false,
      };

    case "REQUEST_UNSUPPORTED":
      return {
        ...state,
        permissionState: "unsupported",
        promptVisible: true,
        requesting: false,
      };

    default:
      return state;
  }
}

/**
 * Helper to determine if passive background hands-free wake recognition is allowed to start.
 * Only starts automatically when permission is already granted and user hasn't dismissed it.
 */
export function canAutoStartHandsFree(state: MicPermissionFsmState): boolean {
  return state.permissionState === "granted" && !state.dismissedThisSession;
}
