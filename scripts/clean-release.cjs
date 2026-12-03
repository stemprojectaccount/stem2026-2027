// Frees disk space: deletes old builds in release/cac-ban-cu/ (made by organize-release.cjs), keeping the
// newest KEEP versions there plus the current one in release/. Deleting is permanent.
// Run: npm run clean:release            (keeps the current version + 1 older one)
//      npm run clean:release -- --dry   (only lists what would go)
const fs = require("fs");
const path = require("path");

const KEEP = 1;
const ROOT = path.resolve(__dirname, "..");
const OLD = path.join(ROOT, "release", "cac-ban-cu");
const dry = process.argv.includes("--dry");

const ver = (v) => v.split(".").map(Number);
const newestFirst = (a, b) => { const x = ver(a), y = ver(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; };
const sizeOf = (p) => {
  const st = fs.statSync(p);
  return st.isDirectory() ? fs.readdirSync(p).reduce((n, f) => n + sizeOf(path.join(p, f)), 0) : st.size;
};
const gb = (n) => `${(n / 1024 ** 3).toFixed(2)} GB`;

if (!fs.existsSync(OLD)) {
  console.log("Chưa có release/cac-ban-cu/: chạy npm run organize:release trước.");
  process.exit(0);
}
const versions = fs.readdirSync(OLD).filter((d) => /^\d+\.\d+\.\d+$/.test(d)).sort(newestFirst);
const drop = versions.slice(KEEP);
let freed = 0;
for (const v of drop) {
  const dir = path.join(OLD, v);
  const size = sizeOf(dir);
  freed += size;
  console.log(`${dry ? "Sẽ xoá" : "Xoá"} ${v} (${gb(size)})`);
  if (!dry) fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`${dry ? "Sẽ giải phóng" : "Đã giải phóng"} ${gb(freed)}. Giữ lại: ${versions.slice(0, KEEP).join(", ") || "(không có)"} và bản mới nhất trong release/.`);
