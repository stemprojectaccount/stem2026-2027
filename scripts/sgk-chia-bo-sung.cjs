// Turns the curriculum comparison (doi-chieu/<mon>-<lop>.txt) into work files for writers.
// node scripts/sgk-chia-bo-sung.cjs [prefix,prefix] [lessonsPerFile=14] [thinBelow=1800]
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..", "ke-hoach", "sgk"), D = path.join(R, "doi-chieu"), OUT = path.join(D, "viec");
const want = (process.argv[2] || "").split(",").filter(Boolean), per = +process.argv[3] || 14, thin = +process.argv[4] || 1800;
const files = {};
for (const d of fs.readdirSync(path.join(R, "bai"))) for (const f of fs.readdirSync(path.join(R, "bai", d))) if (f.endsWith(".md")) files[f.slice(0, -3)] = path.join(R, "bai", d, f);
const todo = {}, bad = [], count = {};
for (const f of fs.readdirSync(D).filter((f) => /^[a-z]+-\d\.txt$/.test(f))) {
  const c = (count[f.slice(0, -4)] = { DU: 0, MONG: 0, THIEU: 0 });
  for (const line of fs.readFileSync(path.join(D, f), "utf8").split(/\r?\n/)) {
    const p = line.split("|").map((s) => s.trim());
    if (p.length < 4 || !(p[2] in c)) continue;
    c[p[2]]++;
    if (p[2] === "DU") continue;
    const id = p[1].split(",")[0].trim();
    if (!files[id]) { bad.push(f + ": " + line.slice(0, 90)); continue; }
    (todo[id] ||= []).push(`- [${p[2]}] ${p[0]} → ${p[3]}`);
  }
}
for (const [id, f] of Object.entries(files)) {
  const body = fs.readFileSync(f, "utf8").replace(/^---[\s\S]*?\n---/, "").split("## Câu hỏi")[0].trim().length;
  if (body < thin) (todo[id] ||= []).push(`- [MỎNG] bài mới có ${body} kí tự`);
}
fs.mkdirSync(OUT, { recursive: true });
console.log(count, "lessons to improve:", Object.keys(todo).length, "lines without a lesson:", bad.length); bad.forEach((b) => console.log(b));
const groups = {};
for (const id of Object.keys(todo).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }))) {
  const g = id.split("-").slice(0, 2).join("-");
  if (!want.length || want.some((w) => g.startsWith(w))) (groups[g] ||= []).push(id);
}
for (const [g, ids] of Object.entries(groups)) for (let i = 0; i < ids.length; i += per) {
  const name = `${g}-${i / per + 1}.txt`, part = ids.slice(i, i + per);
  fs.writeFileSync(path.join(OUT, name), part.map((id) => `### ${id}\n${path.relative(path.join(__dirname, ".."), files[id]).replace(/\\/g, "/")}\n${todo[id].join("\n")}`).join("\n\n"));
  console.log(name, part.length);
}
