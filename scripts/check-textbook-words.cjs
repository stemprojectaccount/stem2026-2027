// Checks src/data/textbookWords.ts against the unit list in src/data/gameCurriculum.ts:
// missing units, unknown unit ids, too few words, odd characters, duplicates inside a unit.
// Usage: node scripts/check-textbook-words.cjs
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const curriculum = fs.readFileSync(path.join(ROOT, "src", "data", "gameCurriculum.ts"), "utf8");
const words = fs.readFileSync(path.join(ROOT, "src", "data", "textbookWords.ts"), "utf8");

const englishBlock = curriculum.slice(curriculum.indexOf("ENGLISH_UNITS"), curriculum.indexOf("HISTORY_TOPICS"));
const unitIds = [...englishBlock.matchAll(/id: "(e\d-\d+)"/g)].map((m) => m[1]);
const block = words.slice(words.indexOf("UNIT_WORDS"), words.indexOf("export const TEXTBOOK_WORDS"));
const units = {};
for (const m of block.matchAll(/"(e\d-\d+)":\s*\[([^\]]*)\]/g)) {
  units[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

const problems = [];
for (const id of unitIds) if (!units[id]) problems.push(`Thiếu Unit ${id}`);
for (const [id, list] of Object.entries(units)) {
  if (!unitIds.includes(id)) problems.push(`Unit lạ: ${id}`);
  if (list.length < 15) problems.push(`${id}: chỉ có ${list.length} từ (cần ≥ 15)`);
  const seen = new Set();
  for (const w of list) {
    if (!/^[A-Za-z][A-Za-z' -]*$/.test(w)) problems.push(`${id}: ký tự lạ trong "${w}"`);
    if (w.split(" ").length > 3) problems.push(`${id}: "${w}" dài hơn 3 từ (từ điển chỉ tra ≤ 3 từ)`);
    const k = w.toLowerCase();
    if (seen.has(k)) problems.push(`${id}: trùng "${w}"`);
    seen.add(k);
  }
}

const total = Object.values(units).reduce((n, l) => n + l.length, 0);
console.log(`${Object.keys(units).length}/${unitIds.length} Unit, ${total} từ.`);
if (problems.length) {
  console.log("Cần sửa:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("Không có lỗi. (Vẫn cần giáo viên đối chiếu với sách.)");
