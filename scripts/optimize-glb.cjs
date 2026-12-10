// Shrinks Blender-exported GLBs without any extra tool: COLOR_0 float -> 8-bit normalized RGBA (core glTF) and
// NORMAL float -> 8-bit normalized (KHR_mesh_quantization, read natively by three.js GLTFLoader and Blender).
// Positions, indices and the node tree are left as they are, so the result loads exactly like the original.
//   node scripts/optimize-glb.cjs public/models/whale.glb [more.glb ...]     (files are rewritten in place)
const fs = require("fs");

const COMP_SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const align4 = (n) => (n + 3) & ~3;

function readGlb(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(file + ": not a GLB");
  const jsonLen = b.readUInt32LE(12);
  const json = JSON.parse(b.slice(20, 20 + jsonLen).toString("utf8").replace(/\0+$/, ""));
  const binStart = 20 + jsonLen;
  const binLen = b.readUInt32LE(binStart);
  const bin = b.slice(binStart + 8, binStart + 8 + binLen);
  return { json, bin };
}

function writeGlb(file, json, bin) {
  let js = Buffer.from(JSON.stringify(json), "utf8");
  const jsPad = align4(js.length) - js.length;
  js = Buffer.concat([js, Buffer.alloc(jsPad, 0x20)]);
  const binPad = align4(bin.length) - bin.length;
  const binBuf = Buffer.concat([bin, Buffer.alloc(binPad, 0)]);
  const total = 12 + 8 + js.length + 8 + binBuf.length;
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(total, 8);
  const jh = Buffer.alloc(8);
  jh.writeUInt32LE(js.length, 0);
  jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8);
  bh.writeUInt32LE(binBuf.length, 0);
  bh.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(file, Buffer.concat([head, jh, js, bh, binBuf]));
}

function readFloats(json, bin, accIndex) {
  const acc = json.accessors[accIndex];
  const bv = json.bufferViews[acc.bufferView];
  const n = TYPE_N[acc.type];
  const stride = bv.byteStride || n * 4;
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Float32Array(acc.count * n);
  for (let i = 0; i < acc.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = bin.readFloatLE(base + i * stride + k * 4);
  return { out, n };
}

for (const file of process.argv.slice(2)) {
  const { json, bin } = readGlb(file);
  const before = fs.statSync(file).size;
  // which accessors are normals / colours, and are their buffer views used only by them?
  const role = new Map();
  for (const m of json.meshes || [])
    for (const p of m.primitives) {
      if (p.attributes.NORMAL != null) role.set(p.attributes.NORMAL, "normal");
      if (p.attributes.COLOR_0 != null) role.set(p.attributes.COLOR_0, "color");
    }
  const viewUse = new Map();
  json.accessors.forEach((a) => viewUse.set(a.bufferView, (viewUse.get(a.bufferView) || 0) + 1));
  const replaced = new Map(); // bufferView -> new Buffer
  let changed = 0;
  for (const [ai, r] of role) {
    const acc = json.accessors[ai];
    if (acc.componentType !== 5126 || acc.sparse || viewUse.get(acc.bufferView) !== 1) continue;
    const { out, n } = readFloats(json, bin, ai);
    const data = Buffer.alloc(acc.count * 4);
    for (let i = 0; i < acc.count; i++) {
      if (r === "normal") {
        let x = out[i * 3], y = out[i * 3 + 1], z = out[i * 3 + 2];
        const l = Math.hypot(x, y, z) || 1;
        x /= l; y /= l; z /= l;
        data.writeInt8(Math.max(-127, Math.min(127, Math.round(x * 127))), i * 4);
        data.writeInt8(Math.max(-127, Math.min(127, Math.round(y * 127))), i * 4 + 1);
        data.writeInt8(Math.max(-127, Math.min(127, Math.round(z * 127))), i * 4 + 2);
        data.writeInt8(0, i * 4 + 3);
      } else {
        for (let k = 0; k < 3; k++) data.writeUInt8(Math.max(0, Math.min(255, Math.round(out[i * n + k] * 255))), i * 4 + k);
        data.writeUInt8(n === 4 ? Math.max(0, Math.min(255, Math.round(out[i * 4 + 3] * 255))) : 255, i * 4 + 3);
      }
    }
    replaced.set(acc.bufferView, data);
    const bv = json.bufferViews[acc.bufferView];
    bv.byteStride = 4;
    bv.target = 34962;
    acc.byteOffset = 0;
    acc.normalized = true;
    if (r === "normal") {
      acc.componentType = 5120;
      acc.type = "VEC3";
    } else {
      acc.componentType = 5121;
      acc.type = "VEC4";
    }
    delete acc.min;
    delete acc.max;
    changed++;
  }
  if (!changed) {
    console.log(file, "nothing to do");
    continue;
  }
  // rebuild the binary chunk, keeping 4-byte alignment for every view
  const parts = [];
  let offset = 0;
  json.bufferViews.forEach((bv, i) => {
    const data = replaced.get(i) || bin.slice(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    const pad = align4(offset) - offset;
    if (pad) parts.push(Buffer.alloc(pad));
    offset += pad;
    bv.byteOffset = offset;
    bv.byteLength = data.length;
    parts.push(data);
    offset += data.length;
  });
  const newBin = Buffer.concat(parts);
  json.buffers[0].byteLength = newBin.length;
  const ext = "KHR_mesh_quantization";
  json.extensionsUsed = Array.from(new Set([...(json.extensionsUsed || []), ext]));
  json.extensionsRequired = Array.from(new Set([...(json.extensionsRequired || []), ext]));
  writeGlb(file, json, newBin);
  const after = fs.statSync(file).size;
  console.log(`${file}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB (${changed} attributes)`);
}
