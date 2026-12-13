// Written lessons that still lack a picture or a video, or whose picture was judged unfit (sgk-image-check.mts).
//   node scripts/sgk-missing.cjs [folder prefix…]
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, ".."), SGK = path.join(ROOT, "ke-hoach", "sgk");
const json = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {});
const cache = json(path.join(SGK, "link-cache.json")), looks = json(path.join(SGK, "kiem-tra-anh.json"));
const want = process.argv.slice(2);
const list = (head, key) => ((new RegExp(`^${key}:[^\\n]*\\n((?:[ \\t]+-[^\\n]*\\n?)*)`, "m").exec(head) || [])[1] || "").split("\n").map((x) => x.replace(/^\s*-\s*/, "").trim()).filter(Boolean);
let n = 0;
for (const x of JSON.parse(fs.readFileSync(path.join(SGK, "danh-sach-bai.json"), "utf8"))) {
  if (want.length && !want.some((w) => x.thuMuc.startsWith(w))) continue;
  const file = path.join(SGK, "bai", x.thuMuc, `${x.id}.md`);
  if (!fs.existsSync(file)) continue;
  const head = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split(/\n---\n/)[0] + "\n";
  const notes = [], good = [];
  for (const s of list(head, "images")) {
    const [name, ...c] = s.split("|"), info = cache.images?.[name.trim().replace(/^File:/i, "")], caption = c.join("|").trim();
    if (info === null) { notes.push(`ảnh "${name.trim()}" không có trên Wikimedia`); continue; }
    if (!info) { good.push(name); continue; } // just written, sgk-build.cjs has not looked it up yet
    const look = looks[crypto.createHash("sha1").update(x.id + info.src + caption).digest("hex").slice(0, 14)];
    if (look?.ok === false) notes.push(`đổi ảnh "${name.trim()}": ${look.problem} Gợi ý: ${look.fix}`);
    else good.push(name);
  }
  if (!good.length) notes.unshift("CHƯA CÓ ẢNH dùng được");
  if (!list(head, "videos").some((s) => cache.videos?.[s.split("|")[0].trim()] !== null)) notes.unshift("CHƯA CÓ VIDEO");
  if (notes.length) { n++; console.log(`${x.thuMuc}/${x.id}.md | ${x.mon} ${x.lop} ${x.nhan} ${x.ten}\n   ${notes.join("\n   ")}`); }
}
console.log(`\n${n} bài còn thiếu`);
