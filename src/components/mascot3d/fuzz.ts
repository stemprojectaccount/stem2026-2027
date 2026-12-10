// Felt/plush micro-texture for the soft-look models (scripts/blender/soft_look.py), shared by Mascot3D and
// the login portal: a little 3D value noise bends the normals of sheen materials (skin, fabric), so the surface
// catches light like felt instead of smooth plastic. Object-space noise needs no UVs or textures; glossy parts
// (eyes, metal: no sheen) are left alone.
import type * as THREE_NS from "three";

const FUZZ_GLSL = `
varying vec3 vFuzzPos;
float fzHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fzNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(fzHash(i), fzHash(i + vec3(1,0,0)), f.x), mix(fzHash(i + vec3(0,1,0)), fzHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(fzHash(i + vec3(0,0,1)), fzHash(i + vec3(1,0,1)), f.x), mix(fzHash(i + vec3(0,1,1)), fzHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

function addFuzz(material: THREE_NS.Material, scale: number) {
  const m = material as THREE_NS.MeshPhysicalMaterial;
  if (!(m as { isMeshPhysicalMaterial?: boolean }).isMeshPhysicalMaterial || !(m.sheen > 0)) return;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.fuzzScale = { value: scale };
    shader.vertexShader = "varying vec3 vFuzzPos;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vFuzzPos = position;");
    shader.fragmentShader = "uniform float fuzzScale;\n" + FUZZ_GLSL + shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
  vec3 fp = vFuzzPos * fuzzScale;
  vec3 fz = vec3(fzNoise(fp), fzNoise(fp + 17.3), fzNoise(fp + 41.7)) - 0.5;
  vec3 fz2 = vec3(fzNoise(fp * 2.7 + 5.1), fzNoise(fp * 2.7 + 23.9), fzNoise(fp * 2.7 + 61.3)) - 0.5;
  normal = normalize(normal + (fz * 0.16 + fz2 * 0.08));`,
    );
  };
  m.needsUpdate = true;
}

/** Felt grain on every sheen material under `root`, about `grains` grains across its height. Meshes whose name
 *  matches `skip` stay smooth (e.g. a painted pencil). */
export function applyFuzz(THREE: typeof THREE_NS, root: THREE_NS.Object3D, grains: number, skip?: RegExp) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const h = Math.max(1e-3, box.max.y - box.min.y);
  root.traverse((o) => {
    const mesh = o as THREE_NS.Mesh;
    if (!mesh.isMesh || (skip && skip.test(mesh.name))) return;
    const s = mesh.matrixWorld.getMaxScaleOnAxis() || 1;
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((mt) => addFuzz(mt, (grains / h) * s));
  });
}
