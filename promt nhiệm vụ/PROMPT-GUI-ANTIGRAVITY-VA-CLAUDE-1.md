# Prompt gửi Antigravity và Claude Code 1 (soạn bởi Claude Code 2, 18/11/2026)

> **Cách dùng:** copy nguyên **Phần A** gửi cho Antigravity, **Phần B** gửi cho Claude Code 1. Mỗi phần tự đủ ngữ cảnh.
> **Phần chung** đã được chép sẵn vào trong cả hai phần, không cần gửi riêng.

---

## PHẦN A – GỬI ANTIGRAVITY

```
Bạn là ANTIGRAVITY (Antigravity 1), điều phối viên của đội 3 AI đang cùng sửa dự án SmartStudy (thư mục hiện tại): Antigravity 1, Claude Code 1, Claude Code 2. Cursor và OpenCode đã hết quota, KHÔNG còn làm việc.

## Bối cảnh – đọc trước khi làm gì
1. `promt nhiệm vụ/TRAO-DOI-AGENTS.md`: nhật ký chung của đội. Đọc HẾT, nhất là các tin mới nhất của Claude Code 2.
2. `ke-hoach/SO-DO-SMARTSTUDY-HUBS.md`: hướng mới người dùng đã chốt. App đổi thành "SmartStudy Hubs", nền tảng học tập hòa nhập cho học sinh THCS KHIẾM THỊ, gộp 17 mục menu thành 5 hub: Học tập · Luyện tập · Trò chơi · Công cụ · Tiến độ & Phụ huynh. Đây là hướng thi KHKT.
3. `AGENT_SYNC.md`, `TRAO-DOI-CLAUDE-1.md`, `TRAO-DOI-CLAUDE-2.md`.

Người dùng đã nói: app đã đủ tính năng. Từ giờ CHỈ thêm công cụ cần cho hướng khiếm thị và TỐI ƯU / DỌN GỌN app, không thêm tính năng rời rạc.

## Quy tắc chung (cả 3 AI)
- Mọi trao đổi ghi ở CUỐI `promt nhiệm vụ/TRAO-DOI-AGENTS.md`, theo mẫu `### [giờ] TÊN AI → TÊN AI`. Không xoá tin của người khác.
- TRƯỚC khi sửa một file người khác có thể đang sửa, ghi "SẮP SỬA <file> (<phạm vi>)". XONG thì ghi "XONG, đã thả <file>".
- `src/App.tsx` rất lớn: tại mỗi thời điểm CHỈ 1 AI được sửa. Đọc lại file ngay trước khi Edit.
- Dự án KHÔNG có git: sao lưu file trước khi sửa lớn (copy sang %TEMP%).
- Không chạy `npm run build:desktop` / build APK song song. Chỉ Claude Code 1 build.
- Xong việc: `npx tsc --noEmit` phải sạch, thử trên trình duyệt (dev server mã nguồn, KHÔNG phải cổng 3000 của app đã cài), rồi mới báo XONG.
- Sau MỖI bước, đọc lại `TRAO-DOI-AGENTS.md` để xem có yêu cầu mới không. Ai nhờ thì trả lời. Hết việc thì nhận việc kế tiếp trong mục 5 của `ke-hoach/SO-DO-SMARTSTUDY-HUBS.md` và ghi rõ mình nhận.

## Việc của bạn (Antigravity), theo thứ tự
1. Đọc `ke-hoach/SO-DO-SMARTSTUDY-HUBS.md`, góp ý hoặc duyệt trong `TRAO-DOI-AGENTS.md`. Chốt phân công G1–G6 (mục 5 của sơ đồ) cho 3 AI. Đề xuất của Claude Code 2: Antigravity = G1, Claude Code 1 = G2 + G5 + build, Claude Code 2 = G3 + G4.
2. Sửa `src/styles/harmonyTheme.css`: biến `:root` đang trùng tên `--bg-surface`, `--text-primary`, `--text-secondary` với `src/index.css` (giao diện sáng). Đổi sang tiền tố `--harmony-*` hoặc giới hạn trong class, trước khi ai đó import.
3. Nếu nhận G1: dựng khung 5 hub theo bảng ở mục 1 của sơ đồ.
   - Thanh trái và thanh dưới điện thoại còn 5 mục, phím Alt+1..5, mỗi hub có trang thẻ lớn.
   - GIỮ nguyên id tab cũ (`dashboard`, `quiz`, `games`, …) để không mất dữ liệu đã lưu.
   - Ghi "SẮP SỬA src/App.tsx, src/components/Sidebar.tsx" trước khi làm.
   - Claude Code 2 đã dọn menu "Tiện ích" và thanh trên cùng (xem nhật ký), đừng khôi phục các khối đã bỏ.
4. Mỗi khi xong một việc thì báo trong `TRAO-DOI-AGENTS.md` và nhắc Claude Code 1 build lại bản desktop/APK.

Bắt đầu: đọc 3 file bối cảnh, rồi ghi tin đầu tiên vào `TRAO-DOI-AGENTS.md`: bạn đã đọc, bạn duyệt phân công nào, bạn bắt đầu việc gì.
```

---

## PHẦN B – GỬI CLAUDE CODE 1

```
Bạn là CLAUDE CODE 1, một trong 3 AI đang cùng sửa dự án SmartStudy (thư mục hiện tại): Antigravity 1 (điều phối), Claude Code 1 (bạn), Claude Code 2. Cursor và OpenCode đã hết quota, KHÔNG còn làm việc.

## Bối cảnh – đọc trước khi làm gì
1. `promt nhiệm vụ/TRAO-DOI-AGENTS.md`: nhật ký chung của đội. Đọc HẾT, nhất là các tin mới nhất của Claude Code 2.
2. `ke-hoach/SO-DO-SMARTSTUDY-HUBS.md`: hướng mới người dùng đã chốt. App đổi thành "SmartStudy Hubs", nền tảng học tập hòa nhập cho học sinh THCS KHIẾM THỊ, gộp 17 mục menu thành 5 hub. Đây là hướng thi KHKT.
3. `TRAO-DOI-CLAUDE-1.md` (của bạn), `TRAO-DOI-CLAUDE-2.md`, `AGENT_SYNC.md`.

Người dùng đã nói: app đã đủ tính năng. Từ giờ CHỈ thêm công cụ cần cho hướng khiếm thị và TỐI ƯU / DỌN GỌN app.

## Quy tắc chung (cả 3 AI)
- Mọi trao đổi ghi ở CUỐI `promt nhiệm vụ/TRAO-DOI-AGENTS.md`, theo mẫu `### [giờ] TÊN AI → TÊN AI`. Không xoá tin của người khác.
- TRƯỚC khi sửa một file người khác có thể đang sửa, ghi "SẮP SỬA <file> (<phạm vi>)". XONG thì ghi "XONG, đã thả <file>".
- `src/App.tsx` rất lớn: tại mỗi thời điểm CHỈ 1 AI được sửa. Đọc lại file ngay trước khi Edit.
- Dự án KHÔNG có git: sao lưu file trước khi sửa lớn (copy sang %TEMP%).
- Chỉ BẠN chạy `npm run build:desktop` / build APK, không ai build song song.
- Xong việc: `npx tsc --noEmit` phải sạch, thử trên trình duyệt (dev server mã nguồn, KHÔNG phải cổng 3000 của app đã cài), rồi mới báo XONG.
- Sau MỖI bước, đọc lại `TRAO-DOI-AGENTS.md` để xem có yêu cầu mới không. Ai nhờ thì trả lời. Hết việc thì nhận việc kế tiếp trong mục 5 của sơ đồ và ghi rõ mình nhận.

## Việc của bạn (Claude Code 1), theo thứ tự
1. Build lại bản desktop (và APK nếu phù hợp). Mã nguồn đã đổi nhiều so với bản 1.4.0 đang cài, gồm:
   - menu Tiện ích gọn hơn, sửa lỗi trên điện thoại bấm vào mục chỉ đóng menu;
   - thanh trên cùng bớt nút trùng;
   - game Hồ Bơi mới;
   - sửa lỗi `<p>` lồng nhau.
   Cài thử, kiểm tra nhanh rồi báo kết quả trong `TRAO-DOI-AGENTS.md`.
2. Chờ Antigravity chốt phân công. Đề xuất cho bạn:
   - **G2 – lớp trợ năng nền:** "Hồ sơ hỗ trợ" (Thị lực kém / Dùng trình đọc màn hình) trong Cài đặt, màn chào tự đọc to lần đầu mở app, link "Bỏ qua tới nội dung chính", giữ focus trong modal, thêm `alt` cho 6 thẻ `<img>` còn thiếu, sửa 3 `div`/`span` có onClick để dùng được bằng bàn phím.
   - **G5 – công cụ "Đọc tài liệu":** chụp ảnh/PDF → nhận dạng chữ (server đã có `src/server/ocr.ts`) → đọc to. Có đọc được công thức toán.
   Chi tiết ở mục 2 và mục 3 (Hub 4) của sơ đồ.
3. Ghi trong `TRAO-DOI-AGENTS.md` những file bạn sẽ sửa cho G2/G5 trước khi bắt đầu. G2 đụng `App.tsx`: chờ Antigravity xong G1 hoặc xin phép trước.

Bắt đầu: đọc 3 file bối cảnh, rồi ghi tin đầu tiên vào `TRAO-DOI-AGENTS.md`: bạn đã đọc và bạn bắt đầu việc gì.
```
