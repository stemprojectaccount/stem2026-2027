import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import confetti from "canvas-confetti";
import { getMotionOn, useMotionOn } from "./motionPref";

// Shared effects layer (UI refresh round 2, motion pass Task 19). CSS side: .ss-bubbles/.rv/.ss-ind/... in src/index.css.
const OFF_CLASSES = ["ss-effects-off", "ss-reduce-motion-chon"];
const BRAND = ["#0f766e", "#15803D", "#FBBF24", "#13808a"];

/** Pure rule: effects run only when motion is on and <html> carries neither off class. */
export function resolveEffects(classes: string[], motionOn: boolean): boolean {
  return motionOn && !classes.some((c) => OFF_CLASSES.includes(c));
}

export function effectsAllowed(): boolean {
  const cl = document.documentElement.classList;
  return resolveEffects(OFF_CLASSES.filter((c) => cl.contains(c)), getMotionOn());
}

export function burstConfetti(opts: { origin?: { x: number; y: number }; count?: number } = {}): void {
  if (!effectsAllowed()) return;
  void confetti({ particleCount: opts.count ?? 80, spread: 70, startVelocity: 38, ticks: 140, origin: opts.origin ?? { x: 0.5, y: 0.6 }, colors: BRAND, disableForReducedMotion: true });
}

/** Number that runs from its current value to target (ease-out); jumps straight to target when effects are off. */
export function useCountUp(target: number, ms = 800): number {
  const [n, setN] = useState(0);
  const cur = useRef(0);
  const on = useMotionOn() && effectsAllowed(); // useMotionOn re-renders on the switch; the class check covers "Bớt hiệu ứng"
  useEffect(() => {
    if (!on) { cur.current = target; return; }
    let raf = 0;
    const from = cur.current;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      cur.current = Math.round(from + (target - from) * (1 - (1 - p) ** 3));
      setN(cur.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, on]);
  return on ? n : target;
}

/** Callback ref: element drifts toward the mouse, at most 6px (CSS `translate`, so Tailwind transforms/transitions stay). Nothing on touch or with effects off. */
export function useMagnet<T extends HTMLElement>(strength = 0.25): (el: T | null) => void {
  const [el, setEl] = useState<T | null>(null);
  useEffect(() => {
    if (!el) return;
    const clamp = (v: number) => Math.max(-6, Math.min(6, v));
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !effectsAllowed()) return;
      const r = el.getBoundingClientRect();
      el.style.translate = `${clamp((e.clientX - r.left - r.width / 2) * strength)}px ${clamp((e.clientY - r.top - r.height / 2) * strength)}px`;
    };
    const leave = () => { el.style.translate = ""; };
    const savedTransition = el.style.transition;
    el.style.transition = `${getComputedStyle(el).transition}, translate 0.25s ease-out`;
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      leave();
      el.style.transition = savedTransition;
    };
  }, [el, strength]);
  return setEl;
}

/** Scroll reveal: every .rv and every child of [data-rv] fades up once when it enters the view, 80ms apart.
 *  Mount once (App). Elements are only marked while effects are on, and CSS only hides .rv:not(.in) while effects are on, so content never stays hidden. */
export function useReveal(): void {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          el.style.setProperty("--rv-d", `${Math.min(i, 6) * 80}ms`);
          el.classList.add("in");
          io.unobserve(el);
        });
    }, { rootMargin: "0px 0px -6% 0px" });
    let raf = 0;
    const scan = () => {
      raf = 0;
      if (!effectsAllowed()) return;
      document.querySelectorAll(".rv:not(.in), [data-rv] > *").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.classList.add("rv");
        io.observe(el);
      });
    };
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(scan); });
    scan();
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(raf); mo.disconnect(); io.disconnect(); };
  }, []);
}

/** Soft "ghost" pill that glides under the hovered or keyboard-focused item of `box` (desktop tab strip, Task 25).
 *  Separate from the solid active pill: hidden over the active item, on touch, and with effects off. */
export function useHoverPill(box: RefObject<HTMLElement | null>, selector: string): void {
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const pill = document.createElement("span");
    pill.className = "ss-hpill";
    pill.setAttribute("aria-hidden", "true");
    root.prepend(pill);
    root.classList.add("ss-hp");
    let shown = false;
    const hide = () => { pill.classList.remove("on"); shown = false; };
    const show = (el: HTMLElement | null) => {
      if (!el || !root.contains(el) || !effectsAllowed() || el.matches('[aria-current="page"], [data-active="true"]')) return hide();
      const b = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (!shown) pill.style.transition = "none"; // first show appears in place; later moves glide
      Object.assign(pill.style, {
        width: `${r.width}px`, height: `${r.height}px`,
        transform: `translate(${r.left - b.left - root.clientLeft + root.scrollLeft}px, ${r.top - b.top - root.clientTop + root.scrollTop}px)`,
      });
      if (!shown) { void pill.offsetWidth; pill.style.transition = ""; }
      pill.classList.add("on");
      shown = true;
    };
    const over = (e: PointerEvent) => { if (e.pointerType !== "touch") show((e.target as Element).closest<HTMLElement>(selector)); };
    const focus = (e: FocusEvent) => { const t = e.target as HTMLElement; if (t.matches(selector) && t.matches(":focus-visible")) show(t); };
    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", hide);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", hide);
    root.addEventListener("click", hide);
    return () => {
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", hide);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", hide);
      root.removeEventListener("click", hide);
      pill.remove();
      root.classList.remove("ss-hp");
    };
  }, [box, selector]);
}

/** Active-tab pill that slides from the old item to the new one (spring, 0.5s) inside `box` (give it class .ss-ind-box).
 *  At rest each item keeps its own active style; only during the slide a copy of the new item's fill moves under the labels. */
export function useSlidingIndicator(box: RefObject<HTMLElement | null>, activeKey: unknown, selector: string): void {
  const prev = useRef<HTMLElement | null>(null);
  // last place the active item was seen (relative to the box): the slide starts there when the old item is hidden or gone
  const last = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const stopRun = useRef<(() => void) | null>(null);
  useLayoutEffect(() => () => stopRun.current?.(), []);
  // no effect cleanup on purpose: a re-render that keeps the same active item must not cut a running slide short
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const cur = root.querySelector<HTMLElement>(selector);
    const old = prev.current;
    prev.current = cur;
    const rel = (el: HTMLElement) => {
      const b = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      return r.width ? { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height } : null;
    };
    if (!cur || old === cur) {
      if (cur) last.current = rel(cur) ?? last.current;
      return;
    }
    stopRun.current?.();
    const from = (old?.isConnected && rel(old)) || last.current;
    const plainOf = () => {
      if (!old?.isConnected) return null;
      const otr = old.style.transition;
      old.style.transition = "none";
      const c = getComputedStyle(old).color;
      old.style.transition = otr;
      return c;
    };
    // the old item is plain now: its text colour is what the new label keeps until the pill is under it (read before any wait)
    const plain = plainOf();
    const run = () => {
      const n = rel(cur);
      if (!n || !cur.isConnected) return;
      last.current = n;
      if (!from || !effectsAllowed() || typeof root.animate !== "function") return;
      // read the item's final fill, not the first frame of its own colour transition
      const tr = cur.style.transition;
      cur.style.transition = "none";
      const cs = getComputedStyle(cur);
      const fill = { backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, borderRadius: cs.borderRadius };
      const ink = cs.color;
      cur.style.transition = tr;
      const ind = document.createElement("span");
      ind.className = "ss-ind";
      ind.setAttribute("aria-hidden", "true");
      Object.assign(ind.style, {
        left: `${n.x - root.clientLeft + root.scrollLeft}px`, top: `${n.y - root.clientTop + root.scrollTop}px`,
        width: `${n.w}px`, height: `${n.h}px`,
        transformOrigin: "top left",
        willChange: "transform",
        ...fill,
      });
      root.prepend(ind);
      cur.classList.add("ss-ind-hold");
      const sx = n.w > 0 ? from.w / n.w : 1;
      const sy = n.h > 0 ? from.h / n.h : 1;
      const anim = ind.animate(
        [
          { transform: `translate3d(${from.x - n.x}px, ${from.y - n.y}px, 0) scale(${sx}, ${sy})` },
          { transform: "translate3d(0, 0, 0) scale(1, 1)" },
        ],
        { duration: 420, easing: "cubic-bezier(.34,1.45,.64,1)" },
      );
      // no white-on-white: the new label turns light only as the pill arrives
      const inkAnim = plain ? cur.animate([{ color: plain }, { color: plain, offset: 0.25 }, { color: ink }], { duration: 420, easing: "ease-out" }) : null;
      const done = () => { ind.remove(); cur.classList.remove("ss-ind-hold"); if (stopRun.current === stop) stopRun.current = null; };
      const stop = () => { anim.cancel(); inkAnim?.cancel(); done(); };
      anim.onfinish = done;
      stopRun.current = stop;
    };
    if (rel(cur)) return run();
    // the bar is hidden right now (a lazy screen still loading behind a Suspense fallback): slide once it shows again
    let raf = 0, tries = 0;
    const wait = () => { if (rel(cur)) run(); else if (++tries < 180) raf = requestAnimationFrame(wait); };
    raf = requestAnimationFrame(wait);
    stopRun.current = () => { cancelAnimationFrame(raf); stopRun.current = null; };
  }, [box, activeKey, selector]);
}
