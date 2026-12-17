import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Three.js open-book flight (Task 21 r13), loaded lazily by Bookshelf. 1 world unit = 1 CSS px at z = 0, so the spine's
// screen rect maps straight into the scene. Returns false when WebGL is unavailable so the caller can use the CSS-3D fallback.

export interface FlyBook { title: string; grade: string; icon: string; bg: string; fg: string }

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** Same textbook cover as the CSS `.ss-cover`: cloth weave, hinge groove, dotted frame, framed title, icon, footer. */
function coverTexture(b: FlyBook, px: number): THREE.CanvasTexture {
  // drawn in 512-unit design space, rasterised at the cover's real device-pixel width so the title stays crisp
  const W = 512, H = 692, k = Math.min(2, Math.max(1, px / W)), c = document.createElement("canvas");
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext("2d")!;
  g.scale(k, k);
  g.fillStyle = b.bg; g.fillRect(0, 0, W, H);
  g.lineWidth = 2;
  for (let i = -H; i < W; i += 8) {
    g.strokeStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke();
    g.strokeStyle = "rgba(0,0,0,.06)"; g.beginPath(); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke();
  }
  const sh = g.createLinearGradient(0, 0, W, H); sh.addColorStop(0, "rgba(255,255,255,.28)"); sh.addColorStop(1, "rgba(0,0,0,.14)");
  g.fillStyle = sh; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(26, 0, 4, H);
  g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(30, 0, 2, H);
  g.strokeStyle = b.fg; g.globalAlpha = .45; g.lineWidth = 4; g.setLineDash([3, 9]);
  g.beginPath(); g.roundRect(48, 22, W - 70, H - 44, 16); g.stroke();
  g.setLineDash([]); g.globalAlpha = 1;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "84px 'Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.fillText(b.icon, W / 2 + 10, 200);
  // title label: wrap to at most 3 lines
  g.font = "800 38px 'Be Vietnam Pro','Segoe UI',sans-serif";
  const words = b.title.split(/\s+/), lines: string[] = [];
  let line = "";
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > W - 150 && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  const shown = lines.slice(0, 3); if (lines.length > 3) shown[2] += "…";
  const lh = 48, boxH = shown.length * lh + 40, top = 330;
  g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.roundRect(72, top, W - 120, boxH, 16); g.fill();
  g.strokeStyle = b.fg; g.lineWidth = 4; g.stroke();
  g.lineWidth = 2; g.beginPath(); g.roundRect(62, top - 10, W - 100, boxH + 20, 22); g.stroke();
  g.fillStyle = b.fg; shown.forEach((l, i) => g.fillText(l, W / 2 + 10, top + 20 + lh / 2 + i * lh));
  g.font = "800 24px 'Be Vietnam Pro','Segoe UI',sans-serif"; g.fillText(`SmartStudy · ${b.grade}`, W / 2 + 10, H - 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Printed right-hand page seen once the cover opens: teal heading bar, text lines, a figure box (a hint of a lesson, no real text). */
function printedPage(px: number): THREE.CanvasTexture {
  const W = 256, H = 346, k = Math.min(2, Math.max(1, px / W)), c = document.createElement("canvas");
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext("2d")!;
  g.scale(k, k);
  const grad = g.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, "#efe6d2"); grad.addColorStop(0.08, "#fffaf0"); grad.addColorStop(1, "#fffdf7");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = "#99e6d8"; g.beginPath(); g.roundRect(30, 34, 130, 14, 7); g.fill();
  g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(214, 41, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#d5ebe6";
  [70, 86, 102, 118, 200, 216, 232, 248, 264, 280].forEach((y, i) => { g.beginPath(); g.roundRect(30, y, i % 4 === 3 ? 120 : 196, 6, 3); g.fill(); });
  g.fillStyle = "#e6f7f3"; g.strokeStyle = "#b2ebe2"; g.lineWidth = 2; g.beginPath(); g.roundRect(30, 138, 196, 48, 8); g.fill(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function pageLines(vertical: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#e6dcc4";
  for (let i = 0; i < 128; i += 4) vertical ? g.fillRect(i, 0, 1, 128) : g.fillRect(0, i, 128, 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fly a 3D book from `from` (the spine's screen rect) to the centre, open it, flash, call done(); ~1.05s total. */
export function playOpen3d(from: DOMRect, book: FlyBook, done: () => void): boolean {
  const vw = innerWidth, vh = innerHeight;
  const canvas = document.createElement("canvas");
  canvas.className = "ss-fly3d";
  canvas.setAttribute("aria-hidden", "true");
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch { return false; }
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(vw, vh, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral keeps the pastel subject colours while rolling off highlights, so the open pages never clip to flat white
  renderer.toneMapping = THREE.NeutralToneMapping;

  const fov = 35, dist = vh / 2 / Math.tan((fov * Math.PI) / 360);
  const camera = new THREE.PerspectiveCamera(fov, vw / vh, 10, dist * 3);
  camera.position.set(0, 0, dist);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xccfbf1, 1.25));
  const sun = new THREE.DirectionalLight(0xfff4dc, 1.7);
  // near-frontal key light: the contact shadow stays close under the book instead of drifting far down-right
  sun.position.set(-160, 300, 900); sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512); // coarse map + PCF soft filtering = a soft-edged shadow
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -500, right: 500, top: 500, bottom: -500, near: 10, far: 2500 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xccfbf1, 0.5); // cool mint rim from the right so the spine edge reads
  rim.position.set(600, 100, 200); scene.add(rim);
  const glow = new THREE.PointLight(0xffe2a0, 0, 900, 1.5);
  glow.position.set(40, 20, 260); scene.add(glow);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(vw * 2, vh * 2), new THREE.ShadowMaterial({ color: 0x134e4a, opacity: 0.18 }));
  floor.position.z = -70; floor.receiveShadow = true; scene.add(floor);

  const W = Math.min(vw * 0.62, 300), H = W * 1.35, T = 34;
  const cloth = new THREE.MeshStandardMaterial({ color: book.bg, roughness: 0.85 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.95 });
  const linesV = new THREE.MeshStandardMaterial({ map: pageLines(true), roughness: 0.95 });
  const linesH = new THREE.MeshStandardMaterial({ map: pageLines(false), roughness: 0.95 });
  const coverTex = coverTexture(book, W * dpr), pageTex = printedPage(W * dpr);
  coverTex.anisotropy = pageTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const coverFront = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.8 });
  const printed = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.95 });
  const endpaper = new THREE.MeshStandardMaterial({ color: 0xe6f7f3, roughness: 0.95 }); // inside of the cover: mint endpaper
  const shadowed = (m: THREE.Mesh) => { m.castShadow = m.receiveShadow = true; return m; };

  const root = new THREE.Group(); scene.add(root);
  const bookG = new THREE.Group(); root.add(bookG);
  const back = shadowed(new THREE.Mesh(new RoundedBoxGeometry(W, H, 4, 3, 2), cloth));
  back.position.z = -T / 2 + 2; bookG.add(back);
  const spine = shadowed(new THREE.Mesh(new RoundedBoxGeometry(8, H, T, 3, 3), cloth));
  spine.position.x = -W / 2; bookG.add(spine);
  const pages = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W - 10, H - 10, T - 9), [linesV, cream, linesH, linesH, printed, cream]));
  pages.position.set(1, 0, 0); bookG.add(pages);
  // loose pages that fan out a little behind the cover
  const leafMat = new THREE.MeshStandardMaterial({ map: pageTex, side: THREE.DoubleSide, roughness: 1 });
  const fan = [0.34, 0.22, 0.11].map((k) => {
    const hinge = new THREE.Group(); hinge.position.set(-W / 2 + 4, 0, T / 2 - 4.5);
    const leaf = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(W - 12, H - 12), leafMat));
    leaf.position.x = (W - 12) / 2; hinge.add(leaf); bookG.add(hinge);
    return { hinge, k };
  });
  const coverHinge = new THREE.Group(); coverHinge.position.set(-W / 2, 0, T / 2 - 1.5); bookG.add(coverHinge);
  const cover = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, H, 3), [cloth, cloth, cloth, cloth, coverFront, endpaper]));
  cover.position.x = W / 2; coverHinge.add(cover);

  // start: spine facing the viewer at the clicked spine's place and size
  const sx = from.left + from.width / 2 - vw / 2, sy = vh / 2 - (from.top + from.height / 2);
  const s0 = from.height / H;

  const flash = document.createElement("div");
  flash.className = "ss-fly-flash"; flash.style.position = "fixed";
  const layer = document.createElement("div");
  layer.className = "ss-fly"; layer.setAttribute("aria-hidden", "true");
  layer.append(canvas, flash);
  document.body.appendChild(layer);

  let t0 = -1, handed = false, stopped = false;
  const finish = () => {
    if (stopped) return; stopped = true;
    renderer.dispose(); coverTex.dispose(); pageTex.dispose();
    layer.remove();
    if (!handed) { handed = true; done(); }
  };
  canvas.addEventListener("webglcontextlost", finish);
  const frame = (now: number) => {
    if (stopped) return;
    try {
      if (t0 < 0) t0 = now;
      const t = now - t0;
      const f = span(t, 0, 480);
      const arc = Math.sin(Math.min(1, t / 480) * Math.PI);
      root.position.set(sx * (1 - f), sy * (1 - f) + arc * 30, arc * 120);
      root.scale.setScalar(s0 + (1 - s0) * f);
      root.rotation.set(0.1 * f - 0.25 * arc, Math.PI / 2 * (1 - f) - 0.18 * f, 0.04 * arc);
      const o = span(t, 420, 820);
      coverHinge.rotation.y = -2.55 * o;
      fan.forEach(({ hinge, k }) => (hinge.rotation.y = -k * span(t, 480, 860)));
      const fl = Math.max(0, 1 - Math.abs(t - 760) / 170);
      glow.intensity = fl * 1.2e4; // ≈ 3× the key light at the book's distance: a warm pulse, not a blow-out
      flash.style.opacity = String(fl);
      layer.style.opacity = String(1 - span(t, 880, 1050));
      renderer.render(scene, camera);
      if (t >= 860 && !handed) { handed = true; done(); }
      if (t >= 1050) return finish();
      requestAnimationFrame(frame);
    } catch { finish(); }
  };
  requestAnimationFrame(frame);
  return true;
}
