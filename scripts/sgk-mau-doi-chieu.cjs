// Random sample of requirements that were MONG/THIEU, with the lesson as it is now, for an independent re-check.
//   node scripts/sgk-mau-doi-chieu.cjs [n=84]   → doi-chieu/mau-N.txt (same seed, same sample)
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "ke-hoach", "sgk"), D = path.join(R, "doi-chieu"), { readLesson } = require("./sgk-build.cjs");
const rows = {};
for (const f of fs.readdirSync(D).filter((f) => /^[a-z]+-\d\.txt$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(D, f), "utf8").split(/\r?\n/)) {
  const p = l.split("|").map((s) => s.trim()); if (p.length >= 4 && /^(MONG|THIEU)$/.test(p[2])) (rows[f.slice(0, -4)] ||= []).push(p);
}
let seed = 20261214; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const keys = Object.keys(rows), n = +process.argv[2] || 84, per = Math.round(n / keys.length), out = []; let k = 0;
for (const g of keys) { const a = rows[g].slice(); for (let i = 0; i < per && a.length; i++) { const [p] = a.splice(Math.floor(rnd() * a.length), 1); const ids = p[1].split(",").map((s) => s.trim()).slice(0, 2);
  out.push(`### ${++k} | ${g} | ${p[2]}\nYÊU CẦU: ${p[0]}\nTRƯỚC ĐÂY THIẾU: ${p[3]}\n` + ids.map((id) => { const f = path.join(R, "bai", id.split("-").slice(0, 3).join("-"), `${id}.md`); return fs.existsSync(f) ? `--- bài ${id}\n${readLesson(fs.readFileSync(f, "utf8"), id).content}` : ""; }).join("\n")); } }
const half = Math.ceil(out.length / 2); fs.writeFileSync(path.join(D, "mau-a.txt"), out.slice(0, half).join("\n\n")); fs.writeFileSync(path.join(D, "mau-b.txt"), out.slice(half).join("\n\n"));
console.log(out.length, "yêu cầu");
