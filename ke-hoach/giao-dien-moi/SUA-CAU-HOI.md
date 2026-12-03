# Sửa câu hỏi (đợt 2, mục 4)

Công cụ: `npm run check:questions` (`scripts/check-questions.mts`).
Lần chạy 2026-12-02: quét 3 835 mục (~3 700 công thức KaTeX, ~470 câu tính lại; số dao động vì câu tự sinh là ngẫu nhiên).
Kết quả: **0 lỗi chắc chắn** ngay từ lần chạy đầu, nên không phải sửa câu nào vì lỗi chắc chắn.

| Câu / vị trí | Trước | Sau | Lí do |
| --- | --- | --- | --- |
| `src/data.ts`, `SAMPLE_LESSONS` sample-5, `notes` | `(a+b)^2 = a^2 + 2ab + b^2.` | `(a + b)² = a² + 2ab + b².` | Cảnh báo mềm: kí hiệu mũ viết thô. Ghi chú hiện dạng chữ thường (không qua KaTeX), nên học sinh sẽ thấy dấu `^`. Đổi sang chỉ số trên ². |

## Cảnh báo mềm còn lại (giữ nguyên, có lí do)
- `FALLBACK` lớp 9 `g9_m_14`, phần giải thích: `\text{cạnh đối}`, `\text{cạnh huyền}` trong công thức. KaTeX báo thiếu phông cho chữ "ạ" nhưng vẫn hiển thị (trình duyệt dùng phông dự phòng). Câu tiếng Việt đúng, không sửa.
