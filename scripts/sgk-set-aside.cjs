// Moves Gemini-written lessons whose answers were disputed to ke-hoach/sgk/bai-giu-lai, so a writer does them again.
const fs = require("fs"), S = "ke-hoach/sgk/", K = S + "kiem-tra-cheo.json", c = JSON.parse(fs.readFileSync(K, "utf8"));
let n = 0; const rest = []; fs.mkdirSync(S + "bai-giu-lai", { recursive: true });
for (const x of JSON.parse(fs.readFileSync(S + "danh-sach-bai.json", "utf8"))) {
  const f = `${S}bai/${x.thuMuc}/${x.id}.md`, r = c[x.id]; if (!r?.wrong.length || !fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, "utf8"); if (/^checked: yes/m.test(t)) continue;
  if (/^nguon: gemini/m.test(t)) { fs.renameSync(f, `${S}bai-giu-lai/${x.id}.md`); delete c[x.id]; n++; } else rest.push(x.id);
}
fs.writeFileSync(K, JSON.stringify(c, null, 1)); console.log(`cất ${n} bài; bài người khác viết còn lệch: ${rest.join(" ") || "không"}`);
