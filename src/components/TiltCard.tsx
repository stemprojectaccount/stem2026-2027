import React, { useRef } from "react";
import { useMotionOn } from "../lib/motionPref";

interface TiltCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  id?: string;
  disabled?: boolean;
}

export default function TiltCard({ children, onClick, className = "", id, disabled = false }: TiltCardProps) {
  const motionOn = useMotionOn();
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  // no tilt with effects off (our switch or the support profile's "Bớt hiệu ứng"), on touch, or over a card holding form fields (typing on a moving card is awful)
  const canTilt = (e: React.PointerEvent<HTMLDivElement>) =>
    !disabled && motionOn && !document.documentElement.classList.contains("ss-reduce-motion-chon") && e.pointerType !== "touch" && !!cardRef.current && !cardRef.current.querySelector("input, textarea, select");

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt(e)) return;
    rectRef.current = cardRef.current!.getBoundingClientRect();
    cardRef.current!.style.setProperty("--tilt-active", "1");
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt(e)) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = cardRef.current;
      if (!el) return;
      const rect = rectRef.current || el.getBoundingClientRect();
      rectRef.current = rect;

      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const xc = rect.width / 2 || 1;
      const yc = rect.height / 2 || 1;
      // wide cards look warped at the same angle, so they tilt half as much
      const max = rect.width > 500 ? 2 : 4;

      const rotateX = (-((y - yc) / yc) * max).toFixed(2);
      const rotateY = (((x - xc) / xc) * max).toFixed(2);
      const glareX = ((x / (rect.width || 1)) * 100).toFixed(1);
      const glareY = ((y / (rect.height || 1)) * 100).toFixed(1);

      el.style.setProperty("--tilt-rx", `${rotateX}deg`);
      el.style.setProperty("--tilt-ry", `${rotateY}deg`);
      el.style.setProperty("--glare-x", `${glareX}%`);
      el.style.setProperty("--glare-y", `${glareY}%`);
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    rectRef.current = null;
    if (!cardRef.current) return;
    const el = cardRef.current;
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-ry", "0deg");
    el.style.setProperty("--tilt-active", "0");
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={disabled ? undefined : onClick}
      className={`lesson-tilt-stage relative select-none overflow-hidden ${className}`}
    >
      <div className="lesson-tilt-wrapper h-full w-full flex flex-col justify-between">
        <div className="lesson-tilt-glare pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 h-full flex flex-col justify-between w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
