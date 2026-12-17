import { useEffect, useRef, useState } from "react";
import { useMotionOn } from "../../lib/motionPref";
import type { WhalePose, WhaleSpec, WhaleSceneHandle } from "./whaleScene";

export type { WhalePose, WhaleSpec };

// 3D whale mascot (Three.js scene in ./whaleScene, lazy chunk). Falls back to the still hello.webp when effects are off,
// on low-end devices (same rule as Bookshelf) or without WebGL. The canvas is aria-hidden; `label` is the text alternative.
const lowEnd = () => (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
// shortcut: the support-profile class is read on render only, a later toggle shows after the next re-render
const supportOff = () => document.documentElement.classList.contains("ss-reduce-motion-chon");

interface Props {
  /** 1 whale, or 2 facing each other (index 0 = left). */
  whales: WhaleSpec[];
  /** Bump to replay the same pose (e.g. next round). */
  poseKey?: number;
  /** Drag to turn the whale (limited angles). */
  orbit?: boolean;
  /** Makes the stage a button (tap that is not a drag). */
  onTap?: () => void;
  label: string;
  className?: string;
}

function Fallback({ whales }: { whales: WhaleSpec[] }) {
  return (
    <div className="w-full h-full flex items-end justify-around">
      {whales.map((w, i) => (
        <img key={i} src="/mascots/whale/hello.webp" alt="" draggable={false} decoding="async"
          className="h-full max-h-full w-auto object-contain select-none"
          style={{ transform: w.mirror ? "scaleX(-1)" : undefined, filter: w.tint ? "hue-rotate(160deg) saturate(1.3)" : undefined }} />
      ))}
    </div>
  );
}

export default function Whale3D({ whales, poseKey = 0, orbit, onTap, label, className = "" }: Props) {
  const motionOn = useMotionOn();
  const use3d = motionOn && !supportOff() && !lowEnd();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<WhaleSceneHandle | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ whales, poseKey });
  latest.current = { whales, poseKey };
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (!use3d || failed) return;
    let dead = false;
    import("./whaleScene").then((m) => {
      if (dead || !canvasRef.current) return;
      const h = m.mountWhales(canvasRef.current, { orbit });
      if (!h) { setFailed(true); return; }
      sceneRef.current = h;
      h.set(latest.current.whales, latest.current.poseKey);
    }).catch(() => setFailed(true));
    return () => { dead = true; sceneRef.current?.dispose(); sceneRef.current = null; };
  }, [use3d, failed, orbit]);

  const sig = whales.map((w) => `${w.pose}/${w.tint}/${w.mirror}/${w.yaw}`).join();
  useEffect(() => { sceneRef.current?.set(whales, poseKey); }, [sig, poseKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const stage = use3d && !failed
    ? <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full touch-pan-y" />
    : <Fallback whales={whales} />;

  if (!onTap) return <div role="img" aria-label={label} className={className}>{stage}</div>;
  return (
    <button type="button" aria-label={label} className={`${className} rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fbbf24]`}
      onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY, moved: false })}
      onPointerMove={(e) => { const d = drag.current; if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true; }}
      onClick={() => { if (!drag.current?.moved) onTap(); drag.current = null; }}>
      {stage}
    </button>
  );
}
