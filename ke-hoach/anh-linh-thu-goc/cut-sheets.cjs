// Cut characters out of Gemini sheets and remove the mint background.
// usage: node cut-sheets.cjs <projectRoot> <outPreviewPng>
const path = require("path");
const fs = require("fs");
const root = process.argv[2];
const previewOut = process.argv[3];
const { pathToFileURL } = require("url");

const SHEETS = [
  { file: "cat-sheet", n: 4, band: 790, iconBand: null, out: ["pets/cat-1", "pets/cat-2", "pets/cat-3", "pets/cat-4"] },
  { file: "dino-sheet", n: 4, band: 790, out: ["pets/dino-1", "pets/dino-2", "pets/dino-3", "pets/dino-4"] },
  { file: "fox-sheet", n: 4, band: 790, out: ["pets/fox-1", "pets/fox-2", "pets/fox-3", "pets/fox-4"] },
  { file: "bear-sheet", n: 4, band: 790, out: ["pets/bear-1", "pets/bear-2", "pets/bear-3", "pets/bear-4"] },
  { file: "star-sheet", n: 4, band: 790, noGlow: true, out: ["pets/star-1", "pets/star-2", "pets/star-3", "pets/star-4"] },
  { file: "lion-sheet", n: 4, band: 790, out: ["pets/lion-1", "pets/lion-2", "pets/lion-3", "pets/lion-4"] },
  { file: "outfits-sheet-1", n: 4, band: 775, iconBand: [780, 925], out: ["outfits/default", "outfits/scholar", "outfits/detective", "outfits/wizard"], iconOut: ["outfits/default-icon", "outfits/scholar-icon", "outfits/detective-icon", "outfits/wizard-icon"] },
  { file: "outfits-sheet-2", n: 4, band: 775, iconBand: [780, 925], out: ["outfits/cyber", "outfits/superhero", "outfits/royal", "outfits/dragon"], iconOut: ["outfits/cyber-icon", "outfits/superhero-icon", "outfits/royal-icon", "outfits/dragon-icon"] },
  { file: "items-sheet", n: 5, band: 770, out: ["items/cookie", "items/lollipop", "items/shield", "items/elixir", "items/crown"] },
  { file: "whale-sheet", n: 4, band: 722, out: ["whale/hello", "whale/great", "whale/thinking", "whale/rest"] },
];

const pageFn = async (dataUrl, cfg) => {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0);
  const px = cx.getImageData(0, 0, W, H).data;
  const sy = H / 1116; // configs are written for 2000x1116
  const band = cfg.band * sy;

  // ---- background model: cubic surface per channel, iteratively refit ----
  const feats = (x, y) => { const u = (2 * x) / W - 1, v = (2 * y) / H - 1; return [1, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v]; };
  const K = 10;
  const solve = (A, b) => { const n = b.length; const M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
  let coef = null;
  const bgAt = (x, y) => { const f = feats(x, y); const o = [0, 0, 0]; for (let c = 0; c < 3; c++) { let s = 0; for (let k = 0; k < K; k++) s += coef[c][k] * f[k]; o[c] = s; } return o; };
  const fit = (pred) => {
    const A = Array.from({ length: K }, () => new Float64Array(K)); const B = [new Float64Array(K), new Float64Array(K), new Float64Array(K)];
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
      if (!pred(x, y)) continue; const i = (y * W + x) * 4; const f = feats(x, y);
      for (let a = 0; a < K; a++) { for (let b = 0; b < K; b++) A[a][b] += f[a] * f[b]; for (let c = 0; c < 3; c++) B[c][a] += f[a] * px[i + c]; }
    }
    const Aa = A.map((r) => Array.from(r));
    coef = [0, 1, 2].map((c) => solve(Aa.map((r) => r.slice()), Array.from(B[c])));
  };
  const dist = (i, x, y) => { const b = bgAt(x, y); const dr = px[i] - b[0], dg = px[i + 1] - b[1], db = px[i + 2] - b[2]; return Math.sqrt(dr * dr + dg * dg + db * db); };
  fit((x, y) => y < 110 * sy || x < 50 || x > W - 50);
  for (let it = 0; it < 3; it++) fit((x, y) => dist((y * W + x) * 4, x, y) < 16);

  // precompute bg distance + shadow-likeness
  const D = new Float32Array(W * H); const SH = new Uint8Array(W * H); const GL = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { const rowStart = y * W; for (let x = 0; x < W; x++) {
    const p = rowStart + x, i = p * 4; const b = bgAt(x, y);
    const r = px[i], g = px[i + 1], bl = px[i + 2];
    const dr = r - b[0], dg = g - b[1], db = bl - b[2];
    D[p] = Math.sqrt(dr * dr + dg * dg + db * db);
    const lum = (r + g + bl) / 3, blum = (b[0] + b[1] + b[2]) / 3;
    const chroma = Math.max(r, g, bl) - Math.min(r, g, bl);
    SH[p] = lum < blum - 6 && lum > blum * 0.4 && chroma < 60 && bl >= g - 8 ? 1 : 0;
    // glow: colour lying on the segment bg -> white (soft light halo around figures)
    const vx = 255 - b[0], vy = 255 - b[1], vz = 255 - b[2]; const vv = vx * vx + vy * vy + vz * vz || 1;
    const t = (dr * vx + dg * vy + db * vz) / vv;
    if (t > 0 && t < 0.62) { const ex = dr - t * vx, ey = dg - t * vy, ez = db - t * vz; if (Math.sqrt(ex * ex + ey * ey + ez * ez) < 13) GL[p] = 1; }
  } }

  // ---- pass 1: flood bg from border on the whole sheet ----
  const T = 22;
  const floodBg = (x0, y0, x1, y1, allowShadowFromY) => {
    const w = x1 - x0, h = y1 - y0; const bg = new Uint8Array(w * h); const st = [];
    const ok = (x, y) => { const p = y * W + x; return D[p] < T || (!cfg.noGlow && GL[p]) || (y >= allowShadowFromY && SH[p]); };
    const push = (x, y) => { const q = (y - y0) * w + (x - x0); if (bg[q]) return; if (!ok(x, y)) return; bg[q] = 1; st.push(x, y); };
    for (let x = x0; x < x1; x++) { push(x, y0); push(x, y1 - 1); }
    for (let y = y0; y < y1; y++) { push(x0, y); push(x1 - 1, y); }
    while (st.length) { const y = st.pop(), x = st.pop(); if (x > x0) push(x - 1, y); if (x < x1 - 1) push(x + 1, y); if (y > y0) push(x, y - 1); if (y < y1 - 1) push(x, y + 1); }
    return bg;
  };
  const components = (mask, w, h) => { // mask: 1 = fg
    const lab = new Int32Array(w * h).fill(-1); const comps = [];
    for (let s = 0; s < w * h; s++) { if (!mask[s] || lab[s] >= 0) continue; const id = comps.length; const c = { id, area: 0, x0: 1e9, y0: 1e9, x1: -1, y1: -1, sx: 0, sy: 0, lum: 0, chroma: 0, shadow: 0, pix: [] }; const st = [s]; lab[s] = id;
      while (st.length) { const q = st.pop(); const x = q % w, y = (q / w) | 0; c.area++; c.pix.push(q); c.sx += x; c.sy += y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = ny * w + nx; if (mask[n] && lab[n] < 0) { lab[n] = id; st.push(n); } } }
      c.cx = c.sx / c.area; c.cy = c.sy / c.area; comps.push(c); }
    return comps;
  };
  const statComp = (c, ox, oy, w) => { let lum = 0, ch = 0, sh = 0; for (const q of c.pix) { const x = ox + (q % w), y = oy + ((q / w) | 0); const p = y * W + x, i = p * 4; const r = px[i], g = px[i + 1], b = px[i + 2]; lum += (r + g + b) / 3; ch += Math.max(r, g, b) - Math.min(r, g, b); sh += SH[p]; } c.lum = lum / c.area; c.chroma = ch / c.area; c.shadow = sh / c.area; };

  const bg1 = floodBg(0, 0, W, H, 1e9);
  const fg1 = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) fg1[p] = bg1[p] ? 0 : 1;
  const comps = components(fg1, W, H);
  comps.forEach((c) => statComp(c, 0, 0, W));

  const pickRow = (yLo, yHi, n) => {
    const inBand = comps.filter((c) => c.cy >= yLo && c.cy < yHi && c.area > 120);
    const flat = (c) => c.shadow > 0.55 && (c.y1 - c.y0) < 0.45 * (c.x1 - c.x0);
    const mains = inBand.filter((c) => !flat(c) && !(c.area < 6000 && c.lum > 215 && c.chroma < 45)).sort((a, b) => b.area - a.area).slice(0, n).sort((a, b) => a.cx - b.cx);
    return mains.map((m) => {
      const box = { x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 };
      for (const c of inBand) { if (c === m || mains.includes(c)) continue;
        if (flat(c)) continue;
        if (c.area < 4000 && c.lum > 222 && c.chroma < 40) continue; // sparkles
        const near = c.cx > m.x0 - 40 && c.cx < m.x1 + 40 && c.cy > m.y0 - 90 && c.cy < m.y1 + 40;
        const closest = mains.reduce((best, o) => Math.abs(o.cx - c.cx) < Math.abs(best.cx - c.cx) ? o : best, m);
        if (near && closest === m) { box.x0 = Math.min(box.x0, c.x0); box.y0 = Math.min(box.y0, c.y0); box.x1 = Math.max(box.x1, c.x1); box.y1 = Math.max(box.y1, c.y1); }
      }
      return box;
    });
  };

  const cutBox = (box, maxSide) => {
    const pad = 14;
    const x0 = Math.max(0, box.x0 - pad), y0 = Math.max(0, box.y0 - pad), x1 = Math.min(W, box.x1 + pad + 1), y1 = Math.min(H, box.y1 + pad + 1);
    const w = x1 - x0, h = y1 - y0;
    const shadowFrom = y0 + h * 0.9;
    const bg = floodBg(x0, y0, x1, y1, shadowFrom);
    const fg = new Uint8Array(w * h); for (let q = 0; q < w * h; q++) fg[q] = bg[q] ? 0 : 1;
    const cs = components(fg, w, h); cs.forEach((c) => statComp(c, x0, y0, w));
    const big = cs.reduce((a, b) => (b.area > a.area ? b : a), cs[0]);
    const keep = new Uint8Array(w * h);
    for (const c of cs) {
      const sparkle = c.area < 4000 && c.lum > 222 && c.chroma < 40;
      const shadow = c.shadow > 0.5 && c.cy > h * 0.6 && (c.y1 - c.y0) < 0.45 * (c.x1 - c.x0);
      if (c === big || (c.area > 60 && !sparkle && !shadow)) for (const q of c.pix) keep[q] = 1;
    }
    // soft edge: alpha from bg distance on boundary pixels
    const alpha = new Uint8ClampedArray(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x; if (!keep[q]) continue;
      let edge = false; for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h || !keep[ny * w + nx]) { edge = true; break; } }
      const p = (y0 + y) * W + (x0 + x);
      alpha[q] = edge ? Math.min(255, Math.max(70, (D[p] / 40) * 255)) : 255;
    }
    // trim
    let tx0 = w, ty0 = h, tx1 = -1, ty1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (alpha[y * w + x]) { if (x < tx0) tx0 = x; if (x > tx1) tx1 = x; if (y < ty0) ty0 = y; if (y > ty1) ty1 = y; }
    const tw = tx1 - tx0 + 1, th = ty1 - ty0 + 1;
    const oc = document.createElement("canvas"); oc.width = tw; oc.height = th; const ox = oc.getContext("2d");
    const od = ox.createImageData(tw, th);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const q = (ty0 + y) * w + (tx0 + x); const i = ((y0 + ty0 + y) * W + (x0 + tx0 + x)) * 4; const o = (y * tw + x) * 4; od.data[o] = px[i]; od.data[o + 1] = px[i + 1]; od.data[o + 2] = px[i + 2]; od.data[o + 3] = alpha[q]; }
    ox.putImageData(od, 0, 0);
    const s = Math.min(1, maxSide / Math.max(tw, th));
    const fc = document.createElement("canvas"); fc.width = Math.round(tw * s); fc.height = Math.round(th * s);
    const fx = fc.getContext("2d"); fx.imageSmoothingQuality = "high"; fx.drawImage(oc, 0, 0, fc.width, fc.height);
    return { url: fc.toDataURL("image/webp", 0.9), w: fc.width, h: fc.height };
  };

  const res = { W, H, figs: [], icons: [], dbg: comps.slice().sort((a, b) => b.area - a.area).slice(0, 8).map((c) => [c.area, Math.round(c.cx), Math.round(c.cy), c.x0, c.y0, c.x1, c.y1, Math.round(c.lum), Math.round(c.chroma), c.shadow.toFixed(2)].join(" ")) };
  for (const b of pickRow(150 * sy, band, cfg.n)) res.figs.push(cutBox(b, 512));
  if (cfg.iconBand) for (const b of pickRow(cfg.iconBand[0] * sy, cfg.iconBand[1] * sy, cfg.n)) res.icons.push(cutBox(b, 192));
  return res;
};

(async () => {
  const puppeteer = (await import(pathToFileURL(path.join(root, "node_modules", "puppeteer", "lib", "puppeteer", "puppeteer.js")).href)).default;
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.goto("about:blank");
  const sheetsDir = path.join(root, "ke-hoach", "anh-linh-thu-goc");
  const outDir = path.join(root, "public", "mascots");
  const preview = [];
  for (const cfg of SHEETS) {
    const data = "data:image/webp;base64," + fs.readFileSync(path.join(sheetsDir, cfg.file + ".webp")).toString("base64");
    const res = await page.evaluate(pageFn, data, cfg);
    const save = (list, names) => list.forEach((r, i) => { if (!names[i]) return; const f = path.join(outDir, names[i] + ".webp"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(r.url.split(",")[1], "base64")); preview.push({ name: names[i], url: r.url, w: r.w, h: r.h }); });
    save(res.figs, cfg.out);
    if (cfg.iconOut) save(res.icons, cfg.iconOut);
    console.log(cfg.file, "figs", res.figs.length, "icons", res.icons.length);
    if (res.figs.length < cfg.n) console.log(res.dbg.join("\n"));
  }
  // contact sheet
  const html = `<body style="margin:0;background:#334;font:12px sans-serif;color:#fff;display:flex;flex-wrap:wrap;gap:6px;padding:6px;width:1800px">${preview.map((p) => `<div style="width:140px;text-align:center"><div style="height:150px;display:flex;align-items:end;justify-content:center;background:repeating-conic-gradient(#556 0 25%,#445 0 50%) 0 0/16px 16px"><img src="${p.url}" style="max-width:136px;max-height:146px"></div>${p.name}</div>`).join("")}</body>`;
  await page.setViewport({ width: 1812, height: 800 });
  await page.setContent(html);
  await page.screenshot({ path: previewOut, fullPage: true });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
