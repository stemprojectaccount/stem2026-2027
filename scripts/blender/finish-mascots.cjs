// Finish the self-contained Blender exports after the AO bake. Vertex colours,
// geometry and transforms stay in their original buffer.
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { Matrix4, Euler, Quaternion, Vector3 } = require("three");

const surfaces = {
  fur:   { rough: 0.87, spec: 0.32, sheen: [0.16, 0.13, 0.11] },
  mane:  { rough: 0.91, spec: 0.26, sheen: [0.22, 0.15, 0.09] },
  cloth: { rough: 0.85, spec: 0.30, sheen: [0.12, 0.15, 0.15] },
  velour: { rough: 0.83, spec: 0.30, sheen: [0.095, 0.11, 0.13] },
  skin:  { rough: 0.69, spec: 0.38 },
  shell: { rough: 0.84, spec: 0.32 },
  ink:   { rough: 0.82, spec: 0.25 },
  nose:  { rough: 0.53, spec: 0.44 },
  eye:   { rough: 0.21, spec: 0.70, coat: 0.19 },
  brass: { rough: 0.46, spec: 0.65, metal: 0.68 },
};

function surfaceFor(model, part) {
  const name = part.toLowerCase();
  if (/^(eye_|pupil_|iris_|catchlight_)/.test(name)) return "eye";
  if (/^(gold_star_charm|gold_clasp|cap_button)$/.test(name)) return "brass";
  if (/^(cap_|scarf|bag_strap|backpack|boot_)/.test(name)) return "cloth";
  if (/^(mane_|tail_tuft)/.test(name)) return "mane";
  if (/^(shell_|gold_horn)/.test(name)) return "shell";
  if (/^(nose|pink_nose|tongue|paw_pad)/.test(name)) return "nose";
  if (/^(belly_sa|text|mouth|smile|brow_|blowhole|nostril)/.test(name)) return "ink";
  if (model === "whale") return "velour";
  if (model === "pet-dino") return "skin";
  return "fur";
}

// Pose the brim around its own centre so the dino can peek out. Fan the
// whale's flukes sideways and vary the upper locks around the lion's face.
function refineSilhouette(doc, node, model) {
  if (node.extras?.smartstudySilhouette || node.children?.length) return;
  const scale = new Vector3(1, 1, 1);
  const shift = new Vector3();
  const rotation = new Euler();
  if (model === "pet-dino" && node.name === "shell_top") {
    rotation.x = -0.10;
    shift.set(0, 0.024, -0.042);
  } else if (model === "whale" && node.name === "fluke") {
    scale.x = 1.10;
  } else if (model === "pet-lion" && /^mane_lock_[123]$/.test(node.name)) {
    const lock = Number(node.name.slice(-1));
    scale.set(1.10, lock === 2 ? 1.08 : 0.96, 1);
    rotation.z = (lock - 2) * 0.09;
  } else return;
  const accessor = doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION];
  const centre = new Vector3().fromArray(accessor.min).add(new Vector3().fromArray(accessor.max)).multiplyScalar(0.5);
  const adjusted = new Matrix4().compose(centre.clone().add(shift), new Quaternion().setFromEuler(rotation), scale)
    .multiply(new Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z));
  const initial = node.matrix ? new Matrix4().fromArray(node.matrix) : new Matrix4().compose(
    new Vector3().fromArray(node.translation ?? [0, 0, 0]), new Quaternion().fromArray(node.rotation ?? [0, 0, 0, 1]),
    new Vector3().fromArray(node.scale ?? [1, 1, 1]));
  node.matrix = initial.multiply(adjusted).toArray();
  delete node.translation;
  delete node.rotation;
  delete node.scale;
  node.extras = { ...node.extras, smartstudySilhouette: true };
}

function finish(filename, model) {
  if (!/^(whale|pet-(bear|cat|dino|fox|lion|star))$/.test(model)) return;
  const bytes = fs.readFileSync(filename);
  if (bytes.toString("ascii", 0, 4) !== "glTF" || bytes.readUInt32LE(8) !== bytes.length) {
    throw new Error("Invalid GLB: " + filename);
  }
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.toString("utf8", 20, end));
  const materials = [];
  const indices = new Map();
  const originals = doc.materials;
  const nodes = doc.nodes.filter(node => node.mesh !== undefined);
  // Each authored part in these files has its own mesh.
  if (new Set(nodes.map(node => node.mesh)).size !== doc.meshes.length ||
      nodes.length !== doc.meshes.length) throw new Error("Review shared meshes: " + filename);
  const used = new Set(doc.extensionsUsed || []);
  for (const node of nodes) {
    refineSilhouette(doc, node, model);
    const role = surfaceFor(model, node.name);
    const style = surfaces[role];
    for (const prim of doc.meshes[node.mesh].primitives) {
      const key = prim.material + "/" + role;
      if (!indices.has(key)) {
        const material = structuredClone(originals[prim.material]);
        material.name = material.name.split("__")[0] + "__" + role;
        material.extras = { ...material.extras, smartstudySurface: role };
        const pbr = material.pbrMetallicRoughness ??= {};
        pbr.roughnessFactor = style.rough;
        pbr.metallicFactor = style.metal ?? 0;
        const ext = material.extensions ??= {};
        delete ext.KHR_materials_sheen;
        delete ext.KHR_materials_clearcoat;
        ext.KHR_materials_specular = { specularFactor: style.spec };
        if (style.sheen) ext.KHR_materials_sheen = {
          sheenColorFactor: style.sheen, sheenRoughnessFactor: 0.83,
        };
        if (style.coat) ext.KHR_materials_clearcoat = {
          clearcoatFactor: style.coat, clearcoatRoughnessFactor: 0.22,
        };
        for (const extension of Object.keys(ext)) used.add(extension);
        indices.set(key, materials.length);
        materials.push(material);
      }
      prim.material = indices.get(key);
    }
  }
  doc.materials = materials;
  doc.extensionsUsed = [...used];
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const header = Buffer.from(bytes.subarray(0, 20));
  header.writeUInt32LE(20 + padded.length + bytes.length - end, 8);
  header.writeUInt32LE(padded.length, 12);
  const result = Buffer.concat([header, padded, bytes.subarray(end)]);
  if (!result.equals(bytes)) {
    const temporary = filename + "." + randomUUID() + ".tmp";
    try {
      fs.writeFileSync(temporary, result);
      fs.renameSync(temporary, filename);
    } finally {
      fs.rmSync(temporary, { force: true });
    }
  }
  console.log(model, nodes.length, "parts", materials.length, "materials");
}

for (const file of process.argv.slice(2)) finish(file, path.basename(file, ".glb"));
