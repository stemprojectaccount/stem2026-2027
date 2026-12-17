import { useEffect, useRef, useState } from "react";
import { useMotionOn } from "../../lib/motionPref";
import { applyFuzz } from "./fuzz";

// A Blender-built mascot (GLB in public/models, made by scripts/blender/*.py) on a small Three.js stage.
// Drag to turn it; it bobs gently while effects are on. Without WebGL, on weak devices, with effects off or if
// the model fails to load, the still image `fallbackSrc` shows instead. The canvas is aria-hidden; `label` is
// the text alternative. With `onTap`, a tap (not a drag) makes the model hop and spin once, and the stage is
// a button for keyboards too.
const lowEnd = () => (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;

interface Props {
  model: string;
  fallbackSrc: string;
  label: string;
  className?: string;
  /** Tap (not a drag) or Enter/Space: the model hops and spins once, then this runs. */
  onTap?: () => void;
}

export default function Mascot3D({ model, fallbackSrc, label, className = "", onTap }: Props) {
  const tapRef = useRef(onTap);
  tapRef.current = onTap;
  const hopRef = useRef<(() => void) | null>(null);
  const motionOn = useMotionOn();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const use3d = !failed && !lowEnd();
  const motionRef = useRef(motionOn);
  motionRef.current = motionOn;

  useEffect(() => {
    if (!use3d) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let dead = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
        if (dead) return;
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
        // Neutral keeps the mascots' colours close to the 2D art (ACES washed the bright blue out)
        renderer.toneMapping = THREE.NeutralToneMapping;
        renderer.toneMappingExposure = 1.0;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = env;
        // soft studio light like the 2D renders: warm key from the front left, cool rim from behind (the models'
        // velvet sheen needs a light from behind to glow on the edges), weak fill; low environment so it stays matte
        scene.environmentIntensity = 0.45;
        scene.add(new THREE.HemisphereLight(0xffffff, 0xd5efe8, 0.5));
        const key = new THREE.DirectionalLight(0xfff2e0, 1.55);
        key.position.set(-3.5, 5, 6);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xdff4ff, 1.25);
        rim.position.set(2.5, 3.5, -6);
        scene.add(rim);
        const fill = new THREE.DirectionalLight(0xe8fff8, 0.4);
        fill.position.set(5, 0.5, 3);
        scene.add(fill);
        const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

        const gltf = await new GLTFLoader().loadAsync(model);
        if (dead) { renderer.dispose(); return; }
        // felt texture density relative to the model size (about 90 grains across its height)
        applyFuzz(THREE, gltf.scene, 90);
        const pivot = new THREE.Group();
        const obj = gltf.scene;
        // centre and frame the model whatever its size
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const centre = box.getCenter(new THREE.Vector3());
        obj.position.sub(centre);
        pivot.add(obj);
        scene.add(pivot);
        // models with a right flipper/arm (whale: fin_r) wave it during the hop: hinge it at the end nearest the body
        let waver: import("three").Object3D | null = null;
        const limb = obj.getObjectByName("fin_r") || obj.getObjectByName("arm_1");
        if (limb) {
          obj.updateMatrixWorld(true);
          const lb = new THREE.Box3().setFromObject(limb);
          const hinge = new THREE.Group();
          hinge.position.set(lb.min.x, (lb.min.y + lb.max.y) / 2, (lb.min.z + lb.max.z) / 2);
          pivot.add(hinge);
          pivot.updateMatrixWorld(true);
          hinge.attach(limb);
          waver = hinge;
        }
        const radius = Math.max(size.x, size.y, size.z) * 0.5;
        // soft contact shadow: a radial gradient disc under the model (no shadow maps needed)
        const sc = document.createElement("canvas");
        sc.width = sc.height = 128;
        const sg = sc.getContext("2d")!;
        const grad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, "rgba(19,78,74,0.42)");
        grad.addColorStop(0.55, "rgba(19,78,74,0.16)");
        grad.addColorStop(1, "rgba(19,78,74,0)");
        sg.fillStyle = grad;
        sg.fillRect(0, 0, 128, 128);
        const shadowTex = new THREE.CanvasTexture(sc);
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(size.x * 1.1, Math.max(size.z, size.x * 0.6) * 1.1),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = -size.y / 2 - radius * 0.01;
        scene.add(shadow);
        // fit the whole model in both directions (a narrow stage needs the camera further back)
        const fit = () => {
          const t = Math.tan((cam.fov * Math.PI) / 360);
          const dist = Math.max(radius / t, radius / (t * cam.aspect)) * 1.12;
          cam.position.set(0, radius * 0.12, dist);
          cam.lookAt(0, -radius * 0.04, 0);
        };

        let yaw = -0.25, target = -0.25, dragging = false, lastX = 0, downX = 0, raf = 0, hopAt = -1;
        const HOP = 0.9; // seconds
        const t0 = performance.now();
        const resize = () => {
          const w = wrap.clientWidth, h = wrap.clientHeight;
          if (!w || !h) return;
          renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
          fit();
        };
        const frame = () => {
          raf = 0;
          const t = (performance.now() - t0) / 1000;
          const anim = motionRef.current;
          yaw += (target - yaw) * 0.15;
          // hop: up and down once with a full turn, eased
          const hp = hopAt < 0 ? -1 : (performance.now() - hopAt) / 1000 / HOP;
          const hopping = hp >= 0 && hp < 1;
          if (hp >= 1) hopAt = -1;
          const ease = hopping ? 1 - Math.pow(1 - hp, 3) : 0;
          pivot.rotation.y = yaw + (anim && !dragging ? Math.sin(t * 0.6) * 0.18 : 0) + ease * Math.PI * 2;
          pivot.position.y = (anim ? Math.sin(t * 1.4) * radius * 0.03 : 0) + (hopping ? Math.sin(hp * Math.PI) * radius * 0.35 : 0);
          if (waver) waver.rotation.z = hopping ? Math.sin(hp * Math.PI * 4) * 0.55 * Math.sin(hp * Math.PI) : 0;
          // the shadow tightens a little as the model bobs up
          shadow.scale.setScalar(1 - (pivot.position.y / radius) * 0.8);
          renderer.render(scene, cam);
          if (anim || dragging || hopping || Math.abs(target - yaw) > 0.001) raf = requestAnimationFrame(frame);
        };
        const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
        const hop = () => { if (motionRef.current) { hopAt = performance.now(); kick(); } tapRef.current?.(); };
        hopRef.current = hop;
        const down = (e: PointerEvent) => { dragging = true; lastX = downX = e.clientX; canvas.setPointerCapture(e.pointerId); kick(); };
        const move = (e: PointerEvent) => { if (!dragging) return; target += (e.clientX - lastX) * 0.012; lastX = e.clientX; kick(); };
        const up = (e?: PointerEvent) => {
          const wasTap = dragging && e && e.type === "pointerup" && Math.abs(e.clientX - downX) < 6;
          dragging = false;
          if (wasTap && tapRef.current) hop();
          kick();
        };
        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("pointermove", move);
        canvas.addEventListener("pointerup", up);
        canvas.addEventListener("pointercancel", up);
        const ro = new ResizeObserver(() => { resize(); kick(); });
        ro.observe(wrap);
        resize();
        frame();
        setReady(true);
        cleanup = () => {
          cancelAnimationFrame(raf);
          hopRef.current = null;
          ro.disconnect();
          canvas.removeEventListener("pointerdown", down);
          canvas.removeEventListener("pointermove", move);
          canvas.removeEventListener("pointerup", up);
          canvas.removeEventListener("pointercancel", up);
          scene.traverse((o) => {
            const m = o as import("three").Mesh;
            if (!m.isMesh) return;
            m.geometry.dispose();
            (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
          });
          shadowTex.dispose();
          env.dispose();
          pmrem.dispose();
          renderer.dispose();
        };
      } catch (e) {
        console.warn("Mascot3D: dùng ảnh tĩnh thay cho mô hình 3D", e);
        if (!dead) setFailed(true);
      }
    })();
    return () => { dead = true; cleanup(); };
  }, [use3d, model]);

  // restart the bob loop when effects are switched back on
  useEffect(() => {
    if (motionOn && canvasRef.current) canvasRef.current.dispatchEvent(new PointerEvent("pointerup"));
  }, [motionOn]);

  return (
    <div
      ref={wrapRef}
      role={onTap ? "button" : "img"}
      tabIndex={onTap ? 0 : undefined}
      aria-label={label}
      onKeyDown={onTap ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hopRef.current ? hopRef.current() : onTap(); } } : undefined}
      onClick={onTap && !use3d ? onTap : undefined}
      className={`relative ${onTap ? "cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]" : ""} ${className}`}
    >
      {(!use3d || !ready) && (
        <img src={fallbackSrc} alt="" draggable={false} decoding="async" className="absolute inset-0 w-full h-full object-contain select-none" />
      )}
      {use3d && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full touch-pan-y cursor-grab active:cursor-grabbing transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
