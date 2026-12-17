import { useSyncExternalStore } from "react";

// "Hiệu ứng chuyển động" switch in Settings → Giao diện. Off adds html.ss-effects-off (see index.css).
// Own class on purpose: html.ss-reduce-motion belongs to the support profile ("Bớt hiệu ứng", src/lib/support/profile.ts).
const KEY = "smartstudy_effects";
const EVENT = "smartstudy-effects";

/** The switch decides: on unless the student saved "off". The OS reduced-motion setting is ignored on purpose:
 *  many Windows PCs turn "Animation effects" off for speed, which froze every effect (Task 25). "Bớt hiệu ứng" still turns all off. */
export function resolveMotion(stored: string | null): boolean {
  return stored !== "off";
}

export function getMotionOn(): boolean {
  let stored: string | null = null;
  try { stored = localStorage.getItem(KEY); } catch { /* private mode */ }
  return resolveMotion(stored);
}

/** Puts the class on <html> to match the current choice. Called once at startup (main.tsx). */
export function applyMotionPref(): void {
  document.documentElement.classList.toggle("ss-effects-off", !getMotionOn());
}

export function setMotionOn(v: boolean): void {
  try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* private mode */ }
  applyMotionPref();
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function useMotionOn(): boolean {
  return useSyncExternalStore(subscribe, getMotionOn, () => true);
}
