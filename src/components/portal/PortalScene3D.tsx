// Cảnh 3D nền cổng đăng nhập (port từ canh3d-moi.js, bản chất mờ như đất nặn).
// Máy không có WebGL thì canvas để trống, nền gradient của khung cha vẫn hiện.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useMotionOn } from "../../lib/motionPref";
import { effectsAllowed } from "../../lib/effects";
import { applyFuzz } from "../mascot3d/fuzz";

// weak device (≤4 cores or ≤4 GB): 1× pixels, no shadow map, one still frame instead of the loop
const lowEnd = () => (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
  });
}

export default function PortalScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionOn = useMotionOn();
  const motionRef = useRef(motionOn);
  const kickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const low = lowEnd();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !low, powerPreference: "low-power" });
    } catch {
      return; // không có WebGL
    }
    try {
      renderer.toneMapping = THREE.NeutralToneMapping; // truer colours than ACES (the globe and props looked washed out)
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = !low;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const envTex = pmrem.fromScene(room, 0.04).texture;
      scene.environment = envTex;
      const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      cam.position.set(0, 0, 15);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe9de, 0.95));
      const den = new THREE.DirectionalLight(0xffffff, 1.3);
      den.position.set(6, 10, 8);
      den.castShadow = true;
      den.shadow.mapSize.set(512, 512); // small map + PCF soft = soft clay shadows
      den.shadow.bias = -0.0005;
      Object.assign(den.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10 });
      scene.add(den);
      // soft warm fill from the lower left so the shaded sides stay pastel, not grey
      const fill = new THREE.DirectionalLight(0xfff4dc, 0.45);
      fill.position.set(-8, -4, 6); scene.add(fill);

      // Vật liệu mờ mềm như đất nặn: roughness ≥ 0.6, không clearcoat
      const nhua = (c: THREE.ColorRepresentation, roughness = 0.7) =>
        new THREE.MeshStandardMaterial({ color: c, roughness: Math.max(0.6, roughness), metalness: 0, envMapIntensity: 0.45 });
      const kimLoai = (c: THREE.ColorRepresentation) =>
        new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.5, envMapIntensity: 0.6 });

      const vat: THREE.Object3D[] = [];
      const them = (mesh: THREE.Object3D, fx: number, fy: number, z: number, toc = 1, quay = 0.004) => {
        mesh.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        mesh.position.z = z;
        mesh.userData = { fx, fy, y0: 0, pha: Math.random() * 6, toc, quay };
        scene.add(mesh);
        vat.push(mesh);
        return mesh;
      };

      // Chồng sách: bìa bo tròn + khối giấy
      const sach = new THREE.Group();
      ([["#0f766e", 0], ["#15803D", 0.46], ["#FBBF24", 0.92]] as const).forEach(([c, y], i) => {
        const bia = new THREE.Mesh(new RoundedBoxGeometry(2.3 - i * 0.16, 0.42, 1.6, 4, 0.09), nhua(c));
        bia.position.y = y; bia.rotation.y = i * 0.16; sach.add(bia);
        const giay = new THREE.Mesh(new RoundedBoxGeometry(2.18 - i * 0.16, 0.3, 1.5, 2, 0.04), nhua("#fffdf5", 0.7));
        giay.position.set(0.08, y, 0); giay.rotation.y = i * 0.16; sach.add(giay);
      });
      sach.rotation.set(0.35, -0.5, 0.08);
      them(sach, 0.64, 0.5, -1, 0.8, 0.003);

      // Quả địa cầu: biển xanh dương + lục địa xanh lá + vòng vàng kim loại
      const dc = new THREE.Group();
      dc.add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 64), nhua("#0369A1", 0.2)));
      [[0.3, 0.5, 0], [-0.6, -0.2, 1.4], [0.9, -0.5, 2.6], [-0.2, 0.8, 3.8]].forEach(([x, y, r]) => {
        const ld = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), nhua("#22a04d", 0.45));
        ld.scale.set(1, 0.7, 0.35);
        const v = new THREE.Vector3(x, y, 0.8).normalize().multiplyScalar(1.02);
        ld.position.copy(v); ld.lookAt(v.clone().multiplyScalar(2)); ld.rotation.z = r; dc.add(ld);
      });
      const vong = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.07, 24, 120), kimLoai("#f4c542"));
      vong.rotation.x = 1.2; dc.add(vong);
      them(dc, -0.64, 0.55, -2, 1.1, 0.006);

      // Bút chì lục giác: thân vàng, gỗ, ruột chì, vòng kim loại, tẩy hồng
      const but = new THREE.Group();
      but.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.8, 6), nhua("#FBBF24")));
      const go = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), nhua("#f1d3a1", 0.8)); go.position.y = -1.67; go.rotation.z = Math.PI; but.add(go);
      const chi = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 12), nhua("#1F2937")); chi.position.y = -1.98; chi.rotation.z = Math.PI; but.add(chi);
      const dai = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 24), kimLoai("#cbd5e1")); dai.position.y = 1.55; but.add(dai);
      const tay = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.4, 24), nhua("#f9a8c9")); tay.position.y = 1.9; but.add(tay);
      but.rotation.z = -0.85;
      them(but, 0.7, -0.25, -0.5, 1.3, 0.002);

      // Mũ tốt nghiệp: mặt mũ bo tròn + tua vàng
      const mu = new THREE.Group();
      mu.add(new THREE.Mesh(new RoundedBoxGeometry(2, 0.14, 2, 3, 0.05), nhua("#134e4a")));
      const dau = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.74, 0.55, 40), nhua("#134e4a")); dau.position.y = -0.33; mu.add(dau);
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), kimLoai("#f4c542")); nut.position.y = 0.1; mu.add(nut);
      const day = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), kimLoai("#f4c542")); day.position.set(0.48, -0.32, 0.48); mu.add(day);
      const tua = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 16), kimLoai("#f4c542")); tua.position.set(0.48, -0.85, 0.48); tua.rotation.z = Math.PI; mu.add(tua);
      mu.rotation.set(0.45, 0.6, -0.2);
      them(mu, -0.7, -0.2, -1, 0.9, 0.003);

      // Ngôi sao 3D vát cạnh
      const sh = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.22 : 0.5, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i) sh.lineTo(x, y); else sh.moveTo(x, y);
      }
      sh.closePath();
      const saoGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 5 }).center();
      [[-0.3, 0.78, -2.5], [0.3, -0.72, -2], [-0.9, 0.05, -3.5], [0.9, 0.28, -3]].forEach(([fx, fy, z]) =>
        them(new THREE.Mesh(saoGeo, nhua("#FBBF24", 0.2)), fx, fy, z, 1.4, 0.012));

      // Bong bóng nhỏ nhiều màu: chỉ ở hai bên, giữ cột chữ ở giữa sạch
      const MAU = ["#0f766e", "#15803D", "#0369A1", "#13808a", "#FBBF24", "#ffffff"];
      for (let i = 0; i < 12; i++)
        them(new THREE.Mesh(new THREE.SphereGeometry(0.12 + Math.random() * 0.14, 24, 24), nhua(MAU[i % MAU.length], 0.15)),
          (i % 2 ? 1 : -1) * (0.62 + Math.random() * 0.33), (Math.random() - 0.5) * 1.6, -3 - Math.random() * 3, 0.6 + Math.random(), 0.01);

      // Mặt biển gợn sóng (cá voi mascot bơi trên đó)
      const bien = new THREE.Mesh(new THREE.PlaneGeometry(40, 10, 140, 36),
        new THREE.MeshStandardMaterial({ color: "#8fd6de", roughness: 0.6, envMapIntensity: 0.3, transparent: true, opacity: 0.34 }));
      bien.rotation.x = -1.25; bien.position.set(0, -5.4, -1); bien.receiveShadow = true; scene.add(bien);
      const pos = bien.geometry.attributes.position as THREE.BufferAttribute;
      const goc = (pos.array as Float32Array).slice();

      const coGian = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 1.5));
        renderer.setSize(w, h, false);
        cam.aspect = w / h; cam.position.z = w < 700 ? 20 : 15; cam.updateProjectionMatrix();
        const nuaCao = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z, nuaRong = nuaCao * cam.aspect;
        const co = Math.min(1, Math.max(0.55, nuaRong / 7));
        vat.forEach((m) => {
          const k = 1 - m.position.z / cam.position.z;
          m.position.x = m.userData.fx * nuaRong * k;
          // phone: lift the globe and book stack above the heading so they never sit on the text
          const fy = w < 700 && m.userData.fy > 0.4 && m.userData.fy < 0.7 ? m.userData.fy * 1.35 : m.userData.fy;
          m.userData.y0 = fy * nuaCao * k;
          m.position.y = m.userData.y0;
          m.scale.setScalar(co);
        });
      };
      const t0 = performance.now();
      let raf = 0;
      const ve = () => {
        raf = 0;
        if (document.hidden) return; // visibilitychange sẽ chạy lại
        const chay = motionRef.current && !low && effectsAllowed(), t = chay ? (performance.now() - t0) / 1000 : 0;
        vat.forEach((m) => {
          if (chay) { m.position.y = m.userData.y0 + Math.sin(t * m.userData.toc + m.userData.pha) * 0.25; m.rotation.y += m.userData.quay * m.userData.toc; }
          // the Blender globe spins its ball about the tilted axis while the stand stays put
          if (chay && m.userData.spin) (m.userData.spin as THREE.Object3D).rotateOnAxis(m.userData.spinAxis as THREE.Vector3, 0.006 * m.userData.toc);
          else m.position.y = m.userData.y0;
        });
        for (let i = 0; i < pos.count; i++) {
          const x = goc[i * 3], y = goc[i * 3 + 1];
          pos.array[i * 3 + 2] = Math.sin(x * 0.55 + t * 1.3) * 0.28 + Math.cos(y * 0.9 + t * 0.9) * 0.2;
        }
        pos.needsUpdate = true; bien.geometry.computeVertexNormals();
        cam.lookAt(0, 0, 0);
        renderer.render(scene, cam);
        if (chay) raf = requestAnimationFrame(ve); // tắt hiệu ứng: chỉ vẽ 1 khung, chờ kick lại
      };
      // Vẽ lại ngay (hủy khung đang chờ để không chạy 2 vòng lặp)
      const kick = () => { cancelAnimationFrame(raf); ve(); };
      // Blender models (scripts/blender/portal_props.py → public/models/portal-props.glb) replace the
      // procedural pencil/cap/globe/books once loaded; if the file or loader fails the primitives stay.
      let dead = false;
      if (!low) {
        const props: Record<string, THREE.Group> = { pencil: but, cap: mu, globe: dc, books: sach };
        import("three/examples/jsm/loaders/GLTFLoader.js")
          .then(({ GLTFLoader }) => new GLTFLoader().loadAsync("/models/portal-props.glb"))
          .then((gltf) => {
            if (dead) { disposeTree(gltf.scene); return; }
            // felt grain like the mascots (books' cloth covers, the cap); the painted pencil stays smooth
            applyFuzz(THREE, gltf.scene, 160, /pencil/);
            Object.entries(props).forEach(([name, group]) => {
              const src = gltf.scene.getObjectByName(name);
              if (!src) return;
              const old = [...group.children];
              old.forEach((c) => { group.remove(c); disposeTree(c); });
              [...src.children].forEach((c) => {
                c.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
                group.add(c);
              });
              if (name === "globe") {
                const ball = group.getObjectByName("globe_body");
                if (ball) {
                  // ball centre is (0, 0.3, 0) and its axis is tilted 23.5 deg (scripts/blender/portal_props.py)
                  const tilt = (23.5 * Math.PI) / 180;
                  const pivot = new THREE.Group();
                  pivot.position.set(0, 0.3, 0);
                  group.add(pivot);
                  group.updateMatrixWorld(true);
                  pivot.attach(ball);
                  group.userData.spin = pivot;
                  group.userData.spinAxis = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0).normalize();
                  group.userData.quay = 0.0012; // the stand only sways a little
                }
              }
            });
            kick();
          })
          .catch(() => { /* keep the procedural props */ });
      }
      // Dựng xong khung đầu rồi mới gắn listener: lỗi ở đây rơi vào catch, không để lại listener
      coGian();
      ve();
      kickRef.current = kick;
      // Theo dõi chính canvas: bắt được cả lúc khung cha từ 0×0 hiện ra, không chỉ khi cửa sổ đổi cỡ
      const ro = new ResizeObserver(() => { coGian(); kick(); });

      document.addEventListener("visibilitychange", kick);
      ro.observe(canvas);
      // support profile "Bớt hiệu ứng" toggles a class on <html>: redraw so the loop stops/starts with it
      const mo = new MutationObserver(kick);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      return () => {
        dead = true;
        cancelAnimationFrame(raf);
        kickRef.current = null;
        ro.disconnect();
        mo.disconnect();
        document.removeEventListener("visibilitychange", kick);
        disposeTree(scene);
        disposeTree(room);
        den.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    } catch (e) {
      // three.js lỗi khi dựng cảnh: để canvas trống thay vì làm sập cả app
      console.warn("PortalScene3D: bỏ qua cảnh 3D", e);
      renderer.dispose();
    }
  }, []);

  // Đồng bộ công tắc hiệu ứng; bật lại thì khởi động vòng rAF, tắt thì vẽ 1 khung đứng yên
  useEffect(() => {
    motionRef.current = motionOn;
    kickRef.current?.();
  }, [motionOn]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
