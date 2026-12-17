// Object-space fibre relief for the Blender mascots and portal props.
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
    shader.uniforms.isWoven = { value: m.userData.smartstudySurface === "cloth" ? 1 : 0 };
    shader.vertexShader = "varying vec3 vFuzzPos;\n" + shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n vFuzzPos = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));");
    shader.fragmentShader = "uniform float fuzzScale;\nuniform float isWoven;\n" + FUZZ_GLSL + shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
  vec3 fp = vFuzzPos * fuzzScale;
  vec3 footprint = fwidth(fp);
  float resolved = 1.0 - smoothstep(0.3, 1.0, max(max(footprint.x, footprint.y), footprint.z));
  float nap = fzNoise(fp * vec3(1.0, 0.52, 1.0));
  float weave = sin(3.14 * (fp.x + fp.z)) * sin(3.14 * fp.y);
  float height = mix(nap, 0.7 * nap + 0.12 * weave, isWoven);
  vec3 dpdx = dFdx(-vViewPosition), dpdy = dFdy(-vViewPosition);
  vec3 tx = cross(dpdy, normal), ty = cross(normal, dpdx);
  float det = dot(dpdx, tx);
  vec3 grad = tx * dFdx(height) + ty * dFdy(height);
  normal = normalize(normal - resolved * 0.10 * sign(det) * grad /
                     max(abs(det) * fuzzScale, 1e-7));`,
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
  const seen = new Set<THREE_NS.Material>();
  root.traverse((o) => {
    const mesh = o as THREE_NS.Mesh;
    if (!mesh.isMesh || (skip && skip.test(mesh.name))) return;
    for (const mt of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (seen.has(mt)) continue;
      seen.add(mt);
      addFuzz(mt, grains / h);
    }
  });
}
