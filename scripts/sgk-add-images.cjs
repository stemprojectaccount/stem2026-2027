// Adds pictures found on the Gemini website: lines "lesson id | File name.ext | caption". Only files that exist on
// Wikimedia Commons are kept; sgk-image-check.mts looks at them later.      node scripts/sgk-add-images.cjs FILE…
const fs = require("fs"), path = require("path"), S = path.join(__dirname, "..", "ke-hoach", "sgk"), UA = { "User-Agent": "EducationApp/1.0" };
const list = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(S, "danh-sach-bai.json"), "utf8")).map((x) => [x.id, x]));
const key = (s) => s.replace(/_/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
(async () => {
  const rows = process.argv.slice(2).flatMap((f) => fs.readFileSync(f, "utf8").split(/\r?\n/)).map((l) => /^\s*([a-z]+-\d-\d-[\w-]+)\s*\|\s*(?:File:|Tập tin:)?(.+?\.(?:jpe?g|png|svg|webp))\s*\|\s*(.+?)\s*$/i.exec(l)).filter((m) => m && list[m[1]]).map((m) => ({ id: m[1], name: key(m[2]), cap: m[3].replace(/\|/g, " ") }));
  const names = [...new Set(rows.map((r) => r.name))], good = new Set();
  for (let i = 0; i < names.length; i += 45) {
    for (let t = 0; t < 4; t++) {
      const r = await fetch("https://commons.wikimedia.org/w/api.php", { method: "POST", headers: { ...UA, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "mime", titles: names.slice(i, i + 45).map((n) => `File:${n}`).join("|") }) });
      if (r.ok) { for (const p of Object.values((await r.json()).query?.pages || {})) if (/^image\//.test(p.imageinfo?.[0]?.mime || "")) good.add(p.title.replace(/^File:/, "")); break; }
      await new Promise((z) => setTimeout(z, 15000 * (t + 1)));
    }
    await new Promise((z) => setTimeout(z, 2000));
  }
  let added = 0; const full = new Set();
  for (const id of new Set(rows.map((r) => r.id))) {
    const f = path.join(S, "bai", list[id].thuMuc, `${id}.md`); if (!fs.existsSync(f)) continue;
    const t = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"), m = /^images:[^\n]*\n((?:[ \t]+-[^\n]*\n)*)/m.exec(t); if (!m) continue;
    const now = m[1].split("\n").map((s) => s.replace(/^\s*-\s*/, "").trim()).filter(Boolean), had = new Set(now.map((s) => key(s.split("|")[0])));
    for (const r of rows) if (r.id === id && good.has(r.name) && !had.has(r.name) && now.length < 10) { had.add(r.name); now.push(`${r.name} | ${r.cap}`); added++; }
    if (now.length >= 10) full.add(id);
    fs.writeFileSync(f, t.replace(m[0], () => `images:\n${now.map((s) => `  - ${s}\n`).join("")}`));
  }
  console.log(`${rows.length} dòng, ${good.size}/${names.length} ảnh có thật, thêm ${added} ảnh, ${full.size} bài đủ 10 ảnh`);
})();
