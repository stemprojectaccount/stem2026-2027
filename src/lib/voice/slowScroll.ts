// Smooth rAF-based scrolling & continuous slow auto-scroll for motor-impaired learners.
// Automatically locates the largest visible scrollable container on screen (lesson reader,
// modal/drawer, AI chat, or main content area) and supports persisted speed (15-90 px/s).

export const SLOW_SCROLL_SPEED_KEY = "smartstudy_slow_scroll_speed_v1";
export const DEFAULT_AUTO_SCROLL_SPEED = 30;
export const MIN_AUTO_SCROLL_SPEED = 15;
export const MAX_AUTO_SCROLL_SPEED = 90;

export interface AutoScrollState {
  active: boolean;
  direction: 1 | -1;
  speed: number; // px/sec (always positive magnitude, 15..90)
  stopReason?: "manual" | "user-input" | "end-top" | "end-bottom";
}

type StateListener = (state: AutoScrollState) => void;

const listeners = new Set<StateListener>();

let smoothRafId = 0;
let autoRafId = 0;
let autoActive = false;
let autoDirection: 1 | -1 = 1;
let autoSpeed = readSavedSpeed();
let detachUserStopListeners: (() => void) | null = null;

function clampSpeed(pxPerSec: number): number {
  if (!Number.isFinite(pxPerSec)) return DEFAULT_AUTO_SCROLL_SPEED;
  return Math.max(MIN_AUTO_SCROLL_SPEED, Math.min(MAX_AUTO_SCROLL_SPEED, Math.round(pxPerSec)));
}

function readSavedSpeed(fallback = DEFAULT_AUTO_SCROLL_SPEED): number {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(SLOW_SCROLL_SPEED_KEY);
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clampSpeed(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function setScrollTopInstant(el: HTMLElement, top: number): void {
  try {
    if (typeof el.scrollTo === "function") {
      el.scrollTo({ top, behavior: "instant" as ScrollBehavior });
      return;
    }
  } catch {
    // Fallback for environments without ScrollBehavior "instant"
  }
  el.scrollTop = top;
}

function persistSpeed(pxPerSec: number): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SLOW_SCROLL_SPEED_KEY, String(pxPerSec));
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function notify(stopReason?: AutoScrollState["stopReason"]): void {
  const snapshot: AutoScrollState = {
    active: autoActive,
    direction: autoDirection,
    speed: autoSpeed,
    ...(stopReason ? { stopReason } : {}),
  };
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Keep other listeners running
    }
  });
}

export function subscribeAutoScroll(listener: StateListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAutoSpeed(): number {
  return autoSpeed;
}

export function isAutoScrolling(): boolean {
  return autoActive;
}

export function getAutoDirection(): 1 | -1 {
  return autoDirection;
}

function isElementVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  if (rect.bottom <= 0 || rect.top >= window.innerHeight) return false;
  if (rect.right <= 0 || rect.left >= window.innerWidth) return false;
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  return true;
}

function isScrollableOverflow(overflowY: string): boolean {
  return overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
}

function visibleViewportArea(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const w = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
  const h = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
  return w * h;
}

/**
 * Finds the largest currently visible scrollable container on screen (e.g. lesson reader,
 * modal/dialog, AI chat panel), falling back to #main_content_scroll or document.scrollingElement.
 */
export function findScroller(): HTMLElement {
  if (typeof document === "undefined") {
    return {} as HTMLElement;
  }

  let bestEl: HTMLElement | null = null;
  let bestArea = 0;
  let bestOverlayEl: HTMLElement | null = null;
  let bestOverlayArea = 0;

  const candidates = document.querySelectorAll<HTMLElement>("*");
  for (let i = 0; i < candidates.length; i += 1) {
    const el = candidates[i];
    if (el === document.documentElement || el === document.body) continue;
    if (el.closest("[data-voice-panel]")) continue;
    if (el.scrollHeight <= el.clientHeight + 4) continue;
    if (!isElementVisible(el)) continue;

    const style = getComputedStyle(el);
    if (!isScrollableOverflow(style.overflowY)) continue;

    const area = visibleViewportArea(el);
    if (area < 12_000) continue; // Ignore tiny chips/selects

    // Prefer modals/overlays (lesson modal, AI chat drawer, dialogs) sitting on top of the page
    const zIndex = Number.parseInt(style.zIndex || "0", 10);
    const inOverlay = Boolean(
      el.closest('[role="dialog"], [aria-modal="true"], #ai-mascot-chatbot-panel') ||
        (Number.isFinite(zIndex) && zIndex >= 40),
    );

    if (inOverlay && area >= 20_000 && area > bestOverlayArea) {
      bestOverlayArea = area;
      bestOverlayEl = el;
    }

    if (area > bestArea) {
      bestArea = area;
      bestEl = el;
    }
  }

  if (bestOverlayEl) return bestOverlayEl;
  if (bestEl) return bestEl;

  const mainScroll = document.getElementById("main_content_scroll");
  if (mainScroll && mainScroll.scrollHeight > mainScroll.clientHeight + 2) {
    return mainScroll;
  }

  const docScroller = document.scrollingElement as HTMLElement | null;
  if (docScroller) return docScroller;
  return mainScroll || document.documentElement;
}

export function getScrollerViewportHeight(el: HTMLElement = findScroller()): number {
  if (!el) return typeof window !== "undefined" ? window.innerHeight : 700;
  if (el === document.scrollingElement || el === document.documentElement || el === document.body) {
    return typeof window !== "undefined" ? window.innerHeight : el.clientHeight || 700;
  }
  return el.clientHeight || (typeof window !== "undefined" ? window.innerHeight : 700);
}

let detachSmoothStopListeners: (() => void) | null = null;

function cleanupSmoothStopListeners(): void {
  if (detachSmoothStopListeners) {
    detachSmoothStopListeners();
    detachSmoothStopListeners = null;
  }
}

export function cancelSmoothScroll(): void {
  if (smoothRafId) {
    cancelAnimationFrame(smoothRafId);
    smoothRafId = 0;
  }
  cleanupSmoothStopListeners();
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Smoothly scrolls the active scroller to an absolute scrollTop using rAF easing. */
export function smoothScrollTo(targetTop: number, ms = 1000, scroller?: HTMLElement): void {
  if (typeof window === "undefined") return;
  const el = scroller || findScroller();
  if (!el) return;

  cancelSmoothScroll();

  const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
  const clampedTarget = Math.max(0, Math.min(maxTop, targetTop));
  const startTop = el.scrollTop;
  const distance = clampedTarget - startTop;

  if (Math.abs(distance) < 1) return;

  const onInterrupt = (ev?: Event) => {
    const target = ev?.target;
    if (target instanceof Node) {
      const nodeEl = target instanceof HTMLElement ? target : target.parentElement;
      if (nodeEl?.closest("[data-voice-panel]")) return;
    }
    cancelSmoothScroll();
  };
  window.addEventListener("wheel", onInterrupt, { passive: true });
  window.addEventListener("touchstart", onInterrupt, { passive: true });
  window.addEventListener("keydown", onInterrupt);
  detachSmoothStopListeners = () => {
    window.removeEventListener("wheel", onInterrupt);
    window.removeEventListener("touchstart", onInterrupt);
    window.removeEventListener("keydown", onInterrupt);
  };

  const duration = Math.max(120, ms);
  const startTs = performance.now();

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTs) / duration);
    const eased = easeInOutCubic(progress);
    setScrollTopInstant(el, startTop + distance * eased);
    if (progress < 1) {
      smoothRafId = requestAnimationFrame(step);
    } else {
      smoothRafId = 0;
      cleanupSmoothStopListeners();
    }
  };

  smoothRafId = requestAnimationFrame(step);
}

/** Smoothly scrolls the active scroller by a relative pixel offset using rAF easing. */
export function smoothScrollBy(px: number, ms = 900): void {
  if (typeof window === "undefined") return;
  if (autoActive) stopAutoScroll("manual");
  const el = findScroller();
  if (!el) return;
  smoothScrollTo(el.scrollTop + px, ms, el);
}

/** Smoothly scrolls to the top or bottom of the active scroller. */
export function smoothScrollToEdge(edge: "top" | "bottom", ms = 1100): void {
  if (typeof window === "undefined") return;
  if (autoActive) stopAutoScroll("manual");
  const el = findScroller();
  if (!el) return;
  const target = edge === "top" ? 0 : Math.max(0, el.scrollHeight - el.clientHeight);
  smoothScrollTo(target, ms, el);
}

function cleanupUserStopListeners(): void {
  if (detachUserStopListeners) {
    detachUserStopListeners();
    detachUserStopListeners = null;
  }
}

/** Stops continuous auto-scroll cleanly. */
export function stopAutoScroll(reason: AutoScrollState["stopReason"] = "manual"): void {
  const wasActive = autoActive;
  autoActive = false;
  if (autoRafId) {
    cancelAnimationFrame(autoRafId);
    autoRafId = 0;
  }
  cleanupUserStopListeners();
  if (wasActive) {
    notify(reason);
  }
}

/** Updates auto-scroll speed (clamped to 15-90 px/s) and persists to localStorage. */
export function setAutoSpeed(pxPerSec: number): number {
  autoSpeed = clampSpeed(pxPerSec);
  persistSpeed(autoSpeed);
  notify();
  return autoSpeed;
}

/** Scales current auto-scroll speed by a factor (e.g. 1.5 for faster, 1/1.5 for slower). */
export function scaleAutoSpeed(factor: number): number {
  const current = autoSpeed;
  const rawNext = current * factor;
  let next = clampSpeed(rawNext);
  if (factor > 1 && next === current && current < MAX_AUTO_SCROLL_SPEED) {
    next = Math.min(MAX_AUTO_SCROLL_SPEED, current + 5);
  } else if (factor < 1 && next === current && current > MIN_AUTO_SCROLL_SPEED) {
    next = Math.max(MIN_AUTO_SCROLL_SPEED, current - 5);
  }
  return setAutoSpeed(next);
}

/**
 * Starts continuous slow auto-scroll (default 30 px/s, persisted in localStorage).
 * Automatically stops at top/bottom edge or when the user uses wheel, touch, or keyboard.
 */
export function startAutoScroll(direction: 1 | -1 = 1): AutoScrollState {
  if (typeof window === "undefined") {
    return { active: false, direction, speed: autoSpeed };
  }

  cancelSmoothScroll();
  if (autoRafId) {
    cancelAnimationFrame(autoRafId);
    autoRafId = 0;
  }
  cleanupUserStopListeners();

  autoActive = true;
  autoDirection = direction;
  autoSpeed = readSavedSpeed(autoSpeed);

  const onUserInterrupt = (ev?: Event) => {
    // Allow clicking buttons inside the voice assistant panel itself without cancelling via key/touch
    const target = ev?.target;
    if (target instanceof Node) {
      const el = target instanceof HTMLElement ? target : target.parentElement;
      if (el?.closest("[data-voice-panel]")) return;
    }
    stopAutoScroll("user-input");
  };

  window.addEventListener("wheel", onUserInterrupt, { passive: true });
  window.addEventListener("touchstart", onUserInterrupt, { passive: true });
  window.addEventListener("touchmove", onUserInterrupt, { passive: true });
  window.addEventListener("keydown", onUserInterrupt);
  detachUserStopListeners = () => {
    window.removeEventListener("wheel", onUserInterrupt);
    window.removeEventListener("touchstart", onUserInterrupt);
    window.removeEventListener("touchmove", onUserInterrupt);
    window.removeEventListener("keydown", onUserInterrupt);
  };

  let lastTs = performance.now();
  let remainder = 0;

  const tick = (now: number) => {
    if (!autoActive) return;
    const dt = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    remainder += autoDirection * autoSpeed * dt;
    const wholePx = remainder > 0 ? Math.floor(remainder) : Math.ceil(remainder);

    if (wholePx !== 0) {
      remainder -= wholePx;
      const el = findScroller();
      if (el) {
        const prev = el.scrollTop;
        const maxTop = Math.max(0, el.scrollHeight - el.clientHeight);
        setScrollTopInstant(el, Math.max(0, Math.min(maxTop, prev + wholePx)));

        const atBottom = autoDirection > 0 && (el.scrollTop >= maxTop - 1 || (el.scrollTop === prev && maxTop <= prev + 1));
        const atTop = autoDirection < 0 && el.scrollTop <= 0;

        if (atBottom) {
          stopAutoScroll("end-bottom");
          return;
        }
        if (atTop) {
          stopAutoScroll("end-top");
          return;
        }
      }
    }

    autoRafId = requestAnimationFrame(tick);
  };

  autoRafId = requestAnimationFrame(tick);
  notify();

  return {
    active: autoActive,
    direction: autoDirection,
    speed: autoSpeed,
  };
}
