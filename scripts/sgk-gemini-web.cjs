// Checking answers through the Gemini website when the free API quota is used up.
//   node scripts/sgk-gemini-web.cjs goi          packs the unchecked questions (no answers) into small files q-1.txt…
//   node scripts/sgk-gemini-web.cjs nhan FILE    reads Gemini's lines "id | ACBD | remark" into kiem-tra-cheo.json
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { readLesson } = require("./sgk-build.cjs");
const ROOT = path.resolve(__dirname, ".."), SGK = path.join(ROOT, "ke-hoach", "sgk"), DIR = path.join(SGK, "gemini-web"), STATE = path.join(SGK, "kiem-tra-cheo.json");
const state = JSON.parse(fs.readFileSync(STATE, "utf8")), [cmd, file] = process.argv.slice(2);
const all = {};
for (const x of JSON.parse(fs.readFileSync(path.join(SGK, "danh-sach-bai.json"), "utf8"))) {
  const f = path.join(SGK, "bai", x.thuMuc, `${x.id}.md`); if (!fs.existsSync(f)) continue;
  const r = readLesson(fs.readFileSync(f, "utf8"), x.id); if (r.errors.length) continue;
  all[x.id] = { x, r, hash: crypto.createHash("sha1").update(r.content + JSON.stringify(r.quiz)).digest("hex").slice(0, 12) };
}
if (cmd === "soat") { // whole lessons without the keys, for a helper that also reads the content: soat/<subject-grade>-N.txt
  const D = path.join(SGK, "doi-chieu", "soat"), g = {}; fs.mkdirSync(D, { recursive: true });
  for (const [id, { x, r, hash }] of Object.entries(all)) if (state[id]?.hash !== hash && !r.meta.checked) (g[id.split("-").slice(0, 2).join("-")] ||= []).push(`### ${id} (${x.mon} ${x.lop}: ${x.ten})\n${r.content}\n\nCÂU HỎI\n${r.quiz.map((q, i) => `${i + 1}. ${q.question}\n${q.options.map((o, k) => `${"ABCD"[k]}. ${o}`).join("\n")}`).join("\n")}\n`);
  for (const [k, v] of Object.entries(g)) for (let i = 0; i < v.length; i += 12) { fs.writeFileSync(path.join(D, `${k}-${i / 12 + 1}.txt`), v.slice(i, i + 12).join("\n")); console.log(`${k}-${i / 12 + 1}`, v.slice(i, i + 12).length); }
} else if (cmd === "goi") {
  fs.mkdirSync(DIR, { recursive: true }); for (const f of fs.readdirSync(DIR).filter((f) => /^q-/.test(f))) fs.unlinkSync(path.join(DIR, f));
  let part = "", n = 0, files = 0; const flush = () => { if (part) fs.writeFileSync(path.join(DIR, `q-${++files}.txt`), part); part = ""; };
  for (const [id, { x, r, hash }] of Object.entries(all)) {
    if (state[id]?.hash === hash || r.meta.checked) continue;
    const t = `### ${id} (${x.mon} ${x.lop}: ${x.ten})\n${r.quiz.map((q, i) => `${i + 1}. ${q.question}\n${q.options.map((o, k) => `${"ABCD"[k]}. ${o}`).join("\n")}`).join("\n")}\n\n`;
    if (Buffer.byteLength(part + t) > 9500) flush(); part += t; n++;
  }
  flush(); console.log(`${n} bài, ${files} file`);
} else {
  let ok = 0, held = 0; const bad = [];
  for (const l of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([a-z]+-\d-\d-[\w-]+)\s*\|\s*([ABCDX]{4,})\s*\|\s*(.*)$/.exec(l); if (!m || !all[m[1]]) continue;
    const { r, hash } = all[m[1]], note = m[3].trim();
    const wrong = r.quiz.flatMap((q, i) => ("ABCD"[q.correctIndex] === m[2][i] ? [] : [{ n: i + 1, key: "ABCD"[q.correctIndex], other: m[2][i] || "chưa trả lời", why: note }]));
    state[m[1]] = { hash, wrong, notes: wrong.length || note.length < 4 ? [] : [note] };
    if (wrong.length) { held++; bad.push(`${m[1]} ${wrong.map((w) => `c${w.n} ${w.key}/${w.other}`).join(" ")} ${note}`.slice(0, 200)); } else ok++;
  }
  fs.writeFileSync(STATE, JSON.stringify(state, null, 1)); console.log(`khớp ${ok}, lệch ${held}`); console.log(bad.join("\n"));
}
