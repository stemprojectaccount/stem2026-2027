import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Soft-clay 3D whale built from primitives, modelled on ke-hoach/linh-vat-3d/ca-voi-turnaround.webp
// (front / 3/4 / side / back). Lazy chunk, loaded by Whale3D.tsx.

export type WhalePose = "idle" | "cheer" | "attack" | "hit" | "think";
/** `yaw` turns the whale (radians, negative = face to the viewer's left). */
export interface WhaleSpec { pose: WhalePose; mirror?: boolean; tint?: string; yaw?: number }
export interface WhaleSceneHandle { set(whales: WhaleSpec[], key: number): void; dispose(): void }

const BLUE = "#3f86d3";
const CREAM = "#f1ead8";
const ONE_SHOT: Record<WhalePose, number> = { idle: 0, think: 0, cheer: 1.6, attack: 0.9, hit: 0.9 };

const clay = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.55, ...o });

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Body skin on the lathe UVs: u = 0.5 is the front (+z, phiStart = PI), v = 0 the bottom. ~300 px per world unit both ways.
const BELLY = { u: 0.5, v: 0.32, ru: 0.14, rv: 0.21 };
function bellyPath(g: CanvasRenderingContext2D, W: number, H: number) {
  g.beginPath();
  g.ellipse(BELLY.u * W, (1 - BELLY.v) * H, BELLY.ru * W, BELLY.rv * H, 0, 0, Math.PI * 2);
  g.rect(0, H * 0.88, W, H * 0.12); // underside, shows as the pale bottom from the back
}
const skinTex = (body: string) => canvasTex(2048, 1024, (g) => {
  const W = 2048, H = 1024;
  g.fillStyle = body; g.fillRect(0, 0, W, H);
  g.fillStyle = CREAM; bellyPath(g, W, H); g.fill();
  // "SA" in teal, slightly italic like the logo
  g.save(); g.translate(0.5 * W, (1 - 0.36) * H); g.transform(1.15, 0, -0.14, 1, 0, 0);
  g.fillStyle = "#1d8f98"; g.font = "900 128px 'Be Vietnam Pro','Segoe UI',sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SA", 0, 0);
  g.restore();
});
/** Clay fingerprint noise + a slightly raised belly. */
const bumpTex = () => canvasTex(1024, 512, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2600; i++) {
    const v = 110 + Math.random() * 36 | 0;
    g.fillStyle = `rgba(${v},${v},${v},.35)`;
    g.beginPath(); g.ellipse(Math.random() * 1024, Math.random() * 512, 2 + Math.random() * 7, 2 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill();
  }
  g.filter = "blur(5px)"; g.fillStyle = "rgba(255,255,255,.22)"; bellyPath(g, 1024, 512); g.fill(); g.filter = "none";
}, false);
const stripeTex = (a: string, b: string, diag: boolean) => {
  const t = canvasTex(64, 64, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.strokeStyle = b; g.lineWidth = 9;
    for (let i = -64; i < 128; i += 21) { g.beginPath(); g.moveTo(i, 0); g.lineTo(diag ? i + 64 : i, 64); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** Tube whose radius shrinks from r0 to r1 along the curve. */
function taperTube(curve: THREE.Curve<THREE.Vector3>, segs: number, radial: number, r0: number, r1: number) {
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const pos = g.attributes.position, P = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const c = curve.getPointAt(i / segs), r = r0 + (r1 - r0) * Math.pow(i / segs, 0.8);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      P.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, P.x, P.y, P.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

interface Rig {
  root: THREE.Group; body: THREE.Group; finR: THREE.Group; finL: THREE.Group; tail: THREE.Group; eyes: THREE.Group[];
  skin: THREE.MeshPhysicalMaterial[]; dir: number; pose: WhalePose; t0: number;
}

function buildWhale(spec: WhaleSpec): Rig {
  const base = spec.tint || BLUE;
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);

  // tall egg body, wider low down (lathe profile, bottom -> top)
  const prof = new THREE.SplineCurve([[0, -1.0], [0.5, -0.95], [0.82, -0.74], [0.97, -0.4], [0.99, -0.1], [0.94, 0.25], [0.83, 0.6], [0.63, 0.93], [0.36, 1.15], [0, 1.23]]
    .map(([x, y]) => new THREE.Vector2(x, y)));
  const bodyMat = clay("#ffffff", { map: skinTex(base), bumpMap: bumpTex(), bumpScale: 1.2 });
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof.getSpacedPoints(64), 96, Math.PI), bodyMat);
  torso.scale.set(0.92, 1.08, 0.9);
  body.add(torso);
  const skinMat = clay(base, { bumpMap: bodyMat.bumpMap, bumpScale: 0.8 });

  // stick face parts onto the curved surface: ray from the front, orient along the normal
  root.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), hitN = new THREE.Vector3();
  const stick = (o: THREE.Object3D, x: number, y: number, out = 0) => {
    bodyMat.side = THREE.DoubleSide;
    ray.set(new THREE.Vector3(x, y, 3), new THREE.Vector3(0, 0, -1));
    const h = ray.intersectObject(torso)[0];
    bodyMat.side = THREE.FrontSide;
    const p = h ? h.point : new THREE.Vector3(x, y, 0.8);
    hitN.copy(h?.face?.normal ?? new THREE.Vector3(0, 0, 1)).transformDirection(torso.matrixWorld);
    if (hitN.z < 0) hitN.negate();
    o.position.copy(p).addScaledVector(hitN, out);
    o.lookAt(p.clone().add(hitN));
    body.add(o);
  };

  // eyes: white ring, navy iris, dark pupil, two highlights; high and wide-set
  const eyes: THREE.Group[] = [];
  const white = clay("#ffffff", { roughness: 0.35, clearcoat: 0.4 });
  const iris = clay("#1f3561", { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
  const pupil = clay("#0b1226", { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const navy = clay("#22406e", { roughness: 0.5 });
  for (const s of [-1, 1]) {
    const e = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), white); ring.scale.set(1, 1.08, 0.38);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.138, 32, 20), iris); ir.scale.set(1, 1.08, 0.38); ir.position.z = 0.022;
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), pupil); pu.scale.set(1, 1.08, 0.38); pu.position.z = 0.04;
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 10), shine); h1.position.set(0.045, 0.05, 0.065);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), shine); h2.position.set(-0.045, -0.05, 0.065);
    e.add(ring, ir, pu, h1, h2);
    const eg = new THREE.Group(); eg.add(e); stick(eg, 0.3 * s, 0.48, 0.012); eyes.push(e);
    // small arched brow
    const bg = new THREE.Group();
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.019, 10, 20, Math.PI * 0.7), navy);
    brow.rotation.z = Math.PI * 0.15 + s * 0.12; bg.add(brow);
    stick(bg, 0.29 * s, 0.73, 0.005);
    // subtle cheek
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), new THREE.MeshBasicMaterial({ color: "#ff8fa3", transparent: true, opacity: 0.16, depthWrite: false }));
    stick(ch, 0.5 * s, 0.26, 0.006);
  }

  // open smile (D shape) with a pink tongue
  const mouthShape = new THREE.Shape();
  mouthShape.moveTo(-0.16, 0.035); mouthShape.quadraticCurveTo(0, 0.0, 0.16, 0.035);
  mouthShape.bezierCurveTo(0.15, -0.16, -0.15, -0.16, -0.16, 0.035);
  const mouthG = new THREE.Group();
  const mouth = new THREE.Mesh(new THREE.ExtrudeGeometry(mouthShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 20 }), clay("#6d1f2f", { roughness: 0.45 }));
  const tongueShape = new THREE.Shape(); tongueShape.absellipse(0, -0.075, 0.085, 0.042, 0, Math.PI * 2, false, 0);
  const tongue = new THREE.Mesh(new THREE.ExtrudeGeometry(tongueShape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2 }), clay("#f2788f", { roughness: 0.5 }));
  tongue.position.z = 0.028;
  // bend both onto the face curve so the corners do not stick out from the side
  for (const m of [mouth, tongue]) {
    const q = m.geometry.attributes.position;
    for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - (q.getX(i) ** 2) / 1.5 - (q.getY(i) ** 2) / 3);
    m.geometry.computeVertexNormals();
  }
  mouthG.add(mouth, tongue); mouthG.scale.setScalar(1.15); stick(mouthG, 0, 0.2, -0.02);

  // side flippers angled down and out (pivot at the shoulder; mesh hangs down)
  const finProf = [[0, 0.02], [0.5, -0.1], [0.62, -0.38], [0.45, -0.72], [0.18, -0.95], [0, -1]].map(([x, y]) => new THREE.Vector2(x, y));
  const finGeo = new THREE.LatheGeometry(finProf, 28);
  const mkFin = (s: number) => {
    const g = new THREE.Group(); g.position.set(0.8 * s, -0.03, 0.04);
    const m = new THREE.Mesh(finGeo, skinMat); m.scale.set(0.2, 0.8, 0.46); g.add(m);
    body.add(g); return g;
  };
  const finR = mkFin(1), finL = mkFin(-1);

  // tail: tapered stalk out of the back-bottom curving up, then a two-lobed fluke
  const tail = new THREE.Group(); tail.position.set(0, -0.74, -0.5);
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.1, -0.34), new THREE.Vector3(0, 0.02, -0.62), new THREE.Vector3(0, 0.3, -0.74)]);
  tail.add(new THREE.Mesh(taperTube(tc, 40, 20, 0.4, 0.11), skinMat));
  const fl = new THREE.Shape(); // heart-like fluke, tips curling up
  fl.moveTo(0, -0.02);
  fl.bezierCurveTo(-0.12, 0.02, -0.4, 0.06, -0.46, 0.38);
  fl.bezierCurveTo(-0.34, 0.3, -0.12, 0.36, 0, 0.2);
  fl.bezierCurveTo(0.12, 0.36, 0.34, 0.3, 0.46, 0.38);
  fl.bezierCurveTo(0.4, 0.06, 0.12, 0.02, 0, -0.02);
  const flukeGeo = new THREE.ExtrudeGeometry(fl, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 4, curveSegments: 18 });
  flukeGeo.translate(0, 0, -0.015);
  const fluke = new THREE.Mesh(flukeGeo, skinMat); fluke.scale.setScalar(1.45);
  const end = tc.getPointAt(1), tan = tc.getTangentAt(1);
  fluke.position.copy(end).addScaledVector(tan, -0.04);
  fluke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  tail.add(fluke); body.add(tail);

  // mortarboard: skull cap, bevelled board, button, braided gold cord + tassel at the front-left corner
  const cap = new THREE.Group(); cap.position.set(0.02, 1.17, -0.02); cap.rotation.set(-0.07, 0.3, 0.09);
  const teal = clay("#2aa9a0"), tealDark = clay("#23978f");
  const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.57, 0.32, 8, 1), tealDark); skull.position.y = 0.06; skull.rotation.y = Math.PI / 8;
  const board = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.09, 1.42, 4, 0.04), teal); board.position.y = 0.25;
  const top = 0.3;
  const gold = clay("#ffffff", { roughness: 0.5, map: stripeTex("#f2c24f", "#c9952a", true) });
  gold.map!.repeat.set(14, 1);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 12), teal); btn.scale.y = 0.6; btn.position.y = top + 0.01;
  const cc = new THREE.CatmullRomCurve3([[0, top + 0.02, 0], [-0.3, top + 0.03, 0.3], [-0.65, top + 0.01, 0.65], [-0.72, top - 0.08, 0.72], [-0.73, top - 0.24, 0.73]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const cord = new THREE.Mesh(new THREE.TubeGeometry(cc, 48, 0.018, 8), gold);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), gold); knot.position.set(-0.73, top - 0.25, 0.73);
  const tMat = clay("#ffffff", { roughness: 0.6, map: stripeTex("#f4c75a", "#cf9b30", false) });
  tMat.map!.repeat.set(5, 1);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.07, 0.26, 18, 1), tMat); tassel.position.set(-0.73, top - 0.4, 0.73);
  cap.add(skull, board, btn, cord, knot, tassel);
  body.add(cap);

  // round teal pedestal with sculpted curling waves around the whale's bottom (does not move with the body)
  const ped = new THREE.SplineCurve([[0, -1.36], [1.0, -1.36], [1.1, -1.32], [1.11, -1.22], [1.03, -1.12], [1.0, -1.03], [0.9, -0.98], [0, -0.98]].map(([x, y]) => new THREE.Vector2(x, y)));
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(ped.getSpacedPoints(40), 72), clay("#2697a0", { roughness: 0.5 }));
  const mound = new THREE.TorusGeometry(0.76, 0.2, 24, 120);
  mound.rotateX(Math.PI / 2);
  {
    const p = mound.attributes.position, col: number[] = [];
    const lo = new THREE.Color("#2a9aa3"), hi = new THREE.Color("#8fdcd6"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const up = Math.max(0, y) / 0.2, front = Math.max(0, z / 0.76);
      const ny = y + up * (0.11 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 1) + 0.12 - 0.2 * front) + 0.02;
      p.setY(i, ny);
      c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (ny + 0.1) / 0.45))); col.push(c.r, c.g, c.b);
    }
    mound.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    mound.computeVertexNormals();
  }
  const waves = new THREE.Mesh(mound, clay("#ffffff", { vertexColors: true, roughness: 0.5 }));
  waves.position.y = -0.9;
  root.add(pedestal, waves);
    // breaking waves: extruded clay wave profiles standing round the ring, teal rising to a light aqua lip
  const wv = new THREE.Shape();
  wv.moveTo(-0.38, 0); wv.lineTo(0.4, 0);
  wv.bezierCurveTo(0.3, 0.06, 0.16, 0.38, -0.04, 0.42);
  wv.bezierCurveTo(-0.2, 0.45, -0.34, 0.39, -0.33, 0.28);
  wv.quadraticCurveTo(-0.3, 0.2, -0.2, 0.25);
  wv.bezierCurveTo(-0.13, 0.27, -0.2, 0.06, -0.38, 0);
  const waveGeo = new THREE.ExtrudeGeometry(wv, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.045, bevelSegments: 4, curveSegments: 24 });
  waveGeo.translate(0, 0, -0.08);
  {
    const q = waveGeo.attributes.position, col: number[] = [];
    const lo = new THREE.Color("#23929b"), hi = new THREE.Color("#a6e6e0"), c = new THREE.Color();
    for (let i = 0; i < q.count; i++) { c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (q.getY(i) - 0.18) / 0.26)) ** 1.6); col.push(c.r, c.g, c.b); }
    waveGeo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  }
  const waveMat = clay("#ffffff", { vertexColors: true, roughness: 0.45, clearcoat: 0.3 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2, front = Math.max(0, Math.sin(a));
    const g = new THREE.Group(); g.position.set(Math.cos(a) * 0.82, -1.0, Math.sin(a) * 0.82); g.rotation.y = -a + Math.PI / 2;
    const m = new THREE.Mesh(waveGeo, waveMat);
    m.scale.set((Math.cos(a) > 0 ? -1 : 1) * (0.9 - 0.12 * front), 1.2 - 0.55 * front, 1);
    g.add(m); root.add(g);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 20, 64, 64, 64); r.addColorStop(0, "rgba(15,60,70,.4)"); r.addColorStop(1, "rgba(15,60,70,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  }) }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.365;
  root.add(shadow);

  const dir = spec.mirror ? -1 : 1;
  return { root, body, finR, finL, tail, eyes, skin: [bodyMat, skinMat], dir, pose: "idle", t0: 0 };
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

function animate(w: Rig, t: number) {
  const p = t - w.t0, b = w.body;
  if (ONE_SHOT[w.pose] && p > ONE_SHOT[w.pose]) w.pose = "idle";
  // idle: breathe, small flipper flap, tail sway, blink
  const br = Math.sin(t * 2.2);
  b.position.set(0, 0.1 + br * 0.025, 0);
  b.rotation.set(0, 0, 0);
  b.scale.set(1 - br * 0.008, 1 + br * 0.015, 1 - br * 0.008);
  let fr = 0.7 + Math.sin(t * 3) * 0.1, fl = 0.7 + Math.sin(t * 3 + 1.4) * 0.06, frY = -0.55;
  w.tail.rotation.set(Math.sin(t * 1.7) * 0.06, Math.sin(t * 1.3) * 0.12, 0);
  let lid = 1;
  let glow = 0;
  switch (w.pose) {
    case "cheer": {
      const k = Math.abs(Math.sin((p / 0.8) * Math.PI));
      b.position.y = 0.1 + k * 0.3; b.rotation.y = ease(p / 0.8) * Math.PI * 2;
      fr = fl = 2.1 + Math.sin(t * 14) * 0.3;
      break;
    }
    case "attack": {
      const k = Math.sin(Math.min(1, p / 0.75) * Math.PI);
      b.position.x = k * 0.95 * w.dir; b.rotation.z = -k * 0.3 * w.dir; b.position.y += k * 0.12;
      fr = fl = 0.55 + k * 0.9;
      break;
    }
    case "hit": {
      const k = p < 0.15 ? 0 : Math.sin(Math.min(1, (p - 0.15) / 0.6) * Math.PI);
      b.position.x = -k * 0.45 * w.dir + Math.sin(p * 60) * 0.04 * k; b.rotation.z = k * 0.28 * w.dir;
      lid = k > 0.2 ? 0.15 : 1; glow = k;
      fr = fl = 0.55 + k * 0.6;
      break;
    }
    case "think": {
      b.rotation.z = 0.12 * w.dir + Math.sin(t * 1.2) * 0.03; b.position.y = 0.1 + Math.sin(t * 1.2) * 0.02;
      fr = 2.2; frY = -1.1;
      break;
    }
  }
  w.finR.rotation.set(0, frY, fr);
  w.finL.rotation.set(0, 0.55, -fl);
  if ((t % 4.2) < 0.12 && w.pose !== "hit") lid = 0.15;
  w.eyes.forEach((e) => (e.scale.y = lid));
  w.skin.forEach((m) => m.emissive.setRGB(0.42 * glow, 0.36 * glow, 0.3 * glow)); // warm white flash on hit
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh && !(o as THREE.Sprite).isSprite) return;
    m.geometry?.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => {
      const s = x as THREE.MeshPhysicalMaterial; s.map?.dispose(); s.bumpMap?.dispose(); x.dispose();
    });
  });
}

/** Mounts a scene with 1 or 2 whales into `canvas`. Returns null when WebGL is unavailable. */
export function mountWhales(canvas: HTMLCanvasElement, opts: { orbit?: boolean }): WhaleSceneHandle | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environmentIntensity = 0.35;
  // key / fill / rim
  const key = new THREE.DirectionalLight("#fff4e4", 1.7); key.position.set(3, 5, 5);
  const fill = new THREE.DirectionalLight("#d6efff", 0.55); fill.position.set(-5, 1.5, 3);
  const rim = new THREE.DirectionalLight("#ffffff", 1.3); rim.position.set(-1, 3, -5);
  scene.add(key, fill, rim, new THREE.HemisphereLight("#f0fdfa", "#0f766e", 0.3));

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const controls = opts.orbit ? new OrbitControls(camera, canvas) : null;
  if (controls) {
    controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true;
    canvas.style.touchAction = "pan-y"; // phones keep vertical page scroll; horizontal drag turns the whale
    controls.minAzimuthAngle = -0.8; controls.maxAzimuthAngle = 0.8; controls.minPolarAngle = 1.15; controls.maxPolarAngle = 1.7;
  }
  let rigs: Rig[] = [];
  let flash: { m: THREE.Sprite; t0: number } | null = null;
  const flashTex = canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(251,191,36,.85)"); r.addColorStop(1, "rgba(251,191,36,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  const now = () => performance.now() / 1000;
  let lastKey = -1, lastSig = "";

  const fit = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const span = rigs.length > 1 ? 7.0 : 3.0, tall = 3.5; // world box that must stay visible (perspective: the near pedestal edge and cap corner need the extra)
    const tn = Math.tan((camera.fov * Math.PI) / 360);
    const dist = Math.max(tall / (2 * tn), span / (2 * tn * camera.aspect)) * 1.05;
    camera.position.set(0, 0.4, dist); camera.lookAt(0, 0.1, 0); camera.updateProjectionMatrix();
    controls?.target.set(0, 0.1, 0); controls?.update();
  };

  const handle: WhaleSceneHandle = {
    set(whales, k) {
      const t = now();
      const sig = whales.map((s) => `${s.tint || BLUE}/${s.mirror ? 1 : 0}/${s.yaw ?? ""}`).join();
      if (sig !== lastSig) {
        lastSig = sig;
        rigs.forEach((r) => { scene.remove(r.root); disposeTree(r.root); });
        rigs = whales.map((s, i) => {
          const r = buildWhale(s);
          if (whales.length > 1) { r.root.position.x = (i === 0 ? -1.75 : 1.75); r.root.rotation.y = 0.55 * r.dir; r.root.scale.setScalar(0.92); }
          else r.root.rotation.y = -0.2;
          if (s.yaw !== undefined) r.root.rotation.y = s.yaw;
          scene.add(r.root); return r;
        });
        fit();
      }
      if (k === lastKey) return;
      lastKey = k;
      whales.forEach((s, i) => { const r = rigs[i]; r.pose = s.pose; r.t0 = t; });
      if (whales.some((s) => s.pose === "attack")) {
        if (flash) scene.remove(flash.m);
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, transparent: true, depthWrite: false }));
        m.position.set(0, 0.2, 0.6); scene.add(m); flash = { m, t0: t + 0.25 };
      }
    },
    dispose() {
      stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis);
      controls?.dispose();
      disposeTree(scene);
      flashTex.dispose(); scene.environment?.dispose(); renderer.dispose();
    },
  };

  // render loop runs only while on screen and the tab is visible
  let raf = 0, onScreen = true;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const t = now();
    rigs.forEach((r) => animate(r, t));
    if (flash) {
      const q = (t - flash.t0) / 0.45;
      const s = q < 0 ? 0 : 0.4 + q * 1.6;
      flash.m.scale.setScalar(s); flash.m.material.opacity = q < 0 ? 0 : Math.max(0, 1 - q);
      if (q > 1) { scene.remove(flash.m); flash.m.material.dispose(); flash = null; }
    }
    controls?.update();
    renderer.render(scene, camera);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const sync = () => { if (onScreen && !document.hidden) { if (!raf) frame(); } else stop(); };
  const vis = () => sync();
  document.addEventListener("visibilitychange", vis);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
  io.observe(canvas);
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  sync();
  return handle;
}
