// Danh sách bài cần soạn, lấy từ mục lục SGK: node ke-hoach/sgk/tao-danh-sach.cjs
// LƯU Ý: 16 bài "Skills" Tiếng Anh (id ...-review-N) được thêm tay vào danh-sach-bai.json; chạy lại lệnh này sẽ mất chúng.
const fs = require("fs"), path = require("path");
const d = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "smartstudy-du-lieu-chung-thcs-6-9.json"), "utf8"));
// Mục chỉ là tiêu đề nhóm trong sách Ngữ văn, không phải một bài riêng
const HEADING = /^(đọc|viết|nói và nghe|củng cố,? mở rộng|thực hành đọc|trước khi đọc|đọc mở rộng|tri thức ngữ văn|đọc hiểu|đọc – hiểu văn bản)$/i;
const out = [];
for (const c of d.courses) for (const t of c.terms) {
  let unit = "";
  for (const x of t.items) {
    if (x.kind === "unit") unit = `${x.bookLabel}. ${x.title}`;
    if (x.kind === "review") continue;
    if (x.kind === "section" && HEADING.test(x.title.trim())) continue;
    out.push({ id: x.id, mon: c.name, lop: c.grade, hocKy: t.semester, thuMuc: `${c.id}-${t.semester}`, nhan: x.bookLabel || "", ten: x.title, chuong: x.bookGroup || unit, trang: x.referencePage, loai: x.kind });
  }
}
fs.writeFileSync(path.join(__dirname, "danh-sach-bai.json"), JSON.stringify(out, null, 1));
const n = {}; for (const x of out) n[x.mon] = (n[x.mon] || 0) + 1;
console.log(out.length, n);
