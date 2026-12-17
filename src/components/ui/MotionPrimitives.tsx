import React, { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const cl = document.documentElement.classList;
  return cl.contains("ss-effects-off") || cl.contains("ss-reduce-motion-chon");
}

/**
 * Motion #9: Rolling numeric counter using requestAnimationFrame (400ms ease-out-expo).
 * Falls back to instant snap under prefers-reduced-motion.
 */
export function RollingNumber({
  value,
  duration = 400,
  locale = "vi-VN",
  className,
}: {
  value: number;
  duration?: number;
  locale?: string;
  className?: string;
}) {
  const safeTarget = Number.isFinite(value) ? Math.round(value) : 0;
  const [display, setDisplay] = useState(safeTarget);
  const prevRef = useRef(safeTarget);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = safeTarget;

    if (startVal === safeTarget || prefersReducedMotion()) {
      setDisplay(safeTarget);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const diff = safeTarget - startVal;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // ease-out-expo approximation
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(startVal + diff * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [safeTarget, duration]);

  return <span className={className}>{display.toLocaleString(locale)}</span>;
}

/**
 * Motion #13: Calm 4-bar GPU scaleY voice waveform equalizer.
 * Rendered strictly when STT is actively listening or TTS is actively speaking.
 */
export function VoiceEqualizer({
  bars = 4,
  className = "text-[#0f766e]",
  label = "Đang hoạt động âm thanh",
}: {
  bars?: 3 | 4 | 5;
  className?: string;
  label?: string;
}) {
  return (
    <span className={`ss-voice-eq ${className}`} role="img" aria-label={label}>
      {Array.from({ length: bars }).map((_, idx) => (
        <span key={idx} className="ss-voice-eq-bar" aria-hidden="true" />
      ))}
    </span>
  );
}

/**
 * Motion #15: Neutral skeleton shimmer matching standard page card dimensions
 * to prevent layout shift (CLS) while lazy-loaded routes resolve.
 */
export function PageSkeleton() {
  return (
    <div className="ss-page space-y-5 py-2" aria-busy="true" aria-label="Đang tải nội dung">
      <div className="ss-skeleton h-9 w-56" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="ss-skeleton h-48 lg:col-span-2 rounded-2xl" />
        <div className="ss-skeleton h-48 rounded-2xl" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        <div className="ss-skeleton h-32 rounded-2xl" />
        <div className="ss-skeleton h-32 rounded-2xl" />
        <div className="ss-skeleton h-32 rounded-2xl hidden sm:block" />
      </div>
    </div>
  );
}
