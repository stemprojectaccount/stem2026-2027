import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult,
  signOut,
  setPersistence,
  browserLocalPersistence,
  signInWithCredential
} from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDocFromServer,
} from "firebase/firestore";
import config from "../firebase-applet-config.json";
import { checkIsQuotaExhausted, isFirestoreQuotaError, markQuotaExhausted } from "./lib/firestoreError";

const app = initializeApp(config);
export const auth = getAuth(app);
export const db = (() => {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      config.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, config.firestoreDatabaseId);
  }
})();
export const googleProvider = new GoogleAuthProvider();

// Quota errors: mark them so the progress sync (useFirestoreSync) pauses its many writes, but never turn the
// whole Firestore client off: that made every small call (parent link, roles) fail as "offline" for 24 h.
if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    if (isFirestoreQuotaError(event.reason)) {
      event.preventDefault();
      markQuotaExhausted();
      console.warn("[Firestore] Hết hạn mức đám mây: tạm dừng đồng bộ tiến độ, dữ liệu vẫn lưu trên máy.");
    }
  });
}

// Configure Google Auth Provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Configure session persistence across tabs and browser restarts
try {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn("browserLocalPersistence not available, falling back:", err);
  });
} catch (err) {
  console.warn("Lỗi thiết lập persistence:", err);
}

// Redirect sign-in flow for mobile devices or browsers blocking popups
export const signInWithGoogleRedirect = async () => {
  try {
    sessionStorage.setItem("smartstudy_redirect_login", "true");
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    console.error("Lỗi signInWithRedirect:", error);
    sessionStorage.removeItem("smartstudy_redirect_login");
    throw error;
  }
};

// Standard popup sign-in
export const signInWithGooglePopup = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Lỗi đăng nhập Google Popup:", error);
    throw error;
  }
};

// ---------------------------------------------------------------------------
// Google sign-in inside the packaged apps.
// Google refuses sign-in inside embedded web views (the Android app and the desktop
// window), so those apps get a Google ID token another way and hand it to Firebase.
// ---------------------------------------------------------------------------

/** Running inside the Android app (Capacitor). */
export const isNativeMobileApp = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

/** Running inside the Windows desktop app (Electron). */
export const isDesktopApp = (): boolean =>
  typeof navigator !== "undefined" && /\bElectron\//.test(navigator.userAgent);

const authError = (code: string, message: string) => Object.assign(new Error(message), { code });

/** Browsers built into chat/social apps (Zalo, Facebook, Messenger, Instagram, TikTok...): Google refuses sign-in there. */
export const isInAppBrowser = (): boolean =>
  typeof navigator !== "undefined" &&
  /Zalo|FBAN|FBAV|FB_IAB|FBIOS|FBSS|Messenger|Instagram|GSA\/|Line\/|TikTok|musical_ly|BytedanceWebview/i.test(navigator.userAgent);

/**
 * Redirect sign-in only works when the page runs on the auth domain itself. Chrome, Safari and Firefox
 * partition third-party storage, so when the app (e.g. *.ai.studio) and authDomain (*.firebaseapp.com)
 * differ, the redirect result is lost and the student lands back signed out. Popup works everywhere.
 */
export const canUseRedirectSignIn = (): boolean =>
  typeof window !== "undefined" &&
  !isInAppBrowser() &&
  window.location.hostname === (config as { authDomain?: string }).authDomain;

let nativeGoogleReady: Promise<void> | null = null;

// Android: the system Google account picker (Credential Manager) returns an ID token
async function signInWithGoogleNative() {
  const webClientId = import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID || "";
  if (!webClientId) {
    throw authError("smartstudy/google-not-configured", "Google sign-in is not configured for the app.");
  }
  const { SocialLogin } = await import("@capgo/capacitor-social-login");
  if (!nativeGoogleReady) {
    nativeGoogleReady = SocialLogin.initialize({ google: { webClientId, mode: "online" } });
  }
  await nativeGoogleReady;
  const { result } = await SocialLogin.login({ provider: "google", options: {} });
  if (result.responseType !== "online" || !result.idToken) {
    throw authError("smartstudy/google-no-token", "Google did not return an ID token.");
  }
  const credential = GoogleAuthProvider.credential(result.idToken, result.accessToken?.token);
  return (await signInWithCredential(auth, credential)).user;
}

// Desktop: sign in in the computer's normal browser (served by the app's own local server),
// which posts the Google credential back to that server; the app window picks it up here.
async function signInWithGoogleDesktop() {
  const session =
    (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  window.open(`${window.location.origin}/?desktopLogin=${encodeURIComponent(session)}`, "_blank");

  const deadline = Date.now() + 5 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const res = await fetch(`/api/desktop-auth/${encodeURIComponent(session)}`, { cache: "no-store" });
      if (res.status === 200) {
        const { idToken, accessToken } = await res.json();
        const credential = GoogleAuthProvider.credential(idToken || null, accessToken || null);
        return (await signInWithCredential(auth, credential)).user;
      }
      if (res.status === 410) {
        throw authError("auth/popup-closed-by-user", "Sign-in was cancelled in the browser.");
      }
    } catch (err: any) {
      if (err?.code) throw err;
      // Network hiccup while polling: keep waiting
    }
  }
  throw authError("smartstudy/desktop-login-timeout", "Timed out waiting for browser sign-in.");
}

/** Used by the desktop sign-in page opened in the normal browser (?desktopLogin=...). */
export async function completeDesktopLoginInBrowser(session: string) {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.idToken && !credential?.accessToken) {
    throw authError("smartstudy/google-no-token", "Google did not return a credential.");
  }
  const res = await fetch(`/api/desktop-auth/${encodeURIComponent(session)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: credential.idToken || null, accessToken: credential.accessToken || null }),
  });
  if (!res.ok) throw authError("smartstudy/desktop-handoff-failed", "Could not hand the sign-in back to the app.");
  // The browser session is only a bridge; the app keeps its own sign-in
  await signOut(auth).catch(() => {});
}

// Smart sign-in: native/desktop apps use their own flow; browsers try popup with redirect fallback
export const signInWithGoogleSmart = async (options?: { forceRedirect?: boolean }) => {
  if (isNativeMobileApp()) return await signInWithGoogleNative();
  if (isDesktopApp()) return await signInWithGoogleDesktop();

  if (isInAppBrowser()) {
    throw authError("smartstudy/in-app-browser", "Google blocks sign-in inside chat/social app browsers.");
  }

  const redirectOk = canUseRedirectSignIn();
  if (options?.forceRedirect && redirectOk) {
    return await signInWithGoogleRedirect();
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.warn("Google popup login failed, evaluating fallback:", error?.code);
    // Only a popup the browser could not open falls back to redirect. A popup the student closed
    // (popup-closed-by-user) or a second tap that cancelled the first (cancelled-popup-request) is their
    // choice: the screen shows the message plus a "Chuyển trang" button instead of moving them away.
    const popupBlockedCodes = [
      "auth/popup-blocked",
      "auth/operation-not-supported-in-this-environment",
      "auth/internal-error"
    ];

    // Redirect only where it can come back signed in (see canUseRedirectSignIn); otherwise show the
    // error so the student allows the popup and taps again
    if (redirectOk && popupBlockedCodes.includes(error?.code)) {
      console.info("Tự động chuyển hướng đăng nhập (Redirect fallback)...");
      return await signInWithGoogleRedirect();
    }
    throw error;
  }
};

// Check for redirect result on app load
export const handleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      sessionStorage.removeItem("smartstudy_redirect_login");
      return result.user;
    }
  } catch (error) {
    console.error("Lỗi getRedirectResult:", error);
    sessionStorage.removeItem("smartstudy_redirect_login");
    throw error;
  }
  return null;
};

export const logOutUser = async () => {
  try {
    if (isNativeMobileApp()) {
      // Also clear the device-level Google session so the next sign-in can pick another account
      try {
        const { SocialLogin } = await import("@capgo/capacitor-social-login");
        await SocialLogin.logout({ provider: "google" });
      } catch {
        // Not signed in natively: nothing to clear
      }
    }
    await signOut(auth);
  } catch (error) {
    console.error("Lỗi đăng xuất:", error);
    throw error;
  }
};

// Validate connection to Firestore on initial boot per skill guidelines
async function testConnection() {
  if (checkIsQuotaExhausted()) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      markQuotaExhausted();
    } else if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firestore client is offline or quota reached, continuing locally.");
    }
  }
}

testConnection();
