# Kế hoạch nội dung SGK, ảnh, video (13/12/2026)

Yêu cầu: đủ bài 2 học kỳ, 7 môn, lớp 6–9; gắn sẵn ảnh và video; bài mới thì AI tìm; gọn chữ và giao diện; test toàn app; đăng web.
Luật: kiểm tra ChatGPT 30 giây một lần, không để dừng tới khi người dùng dậy kiểm tra; lượt mới dùng Astra 6.3 mức Vừa; hết lượt thì chờ có lượt lại rồi chạy tiếp, không mua thêm.

| Bước | Ai | Trạng thái |
|---|---|---|
| 1. Danh sách 1.071 bài (`ke-hoach/sgk/danh-sach-bai.json`) | Claude | xong |
| 2. Giao việc, chia Luồng A ("Soạn bài SGK", Sol) và Luồng B ("Tạo bài học SGK", Astra 6.3 Vừa) | Claude | xong |
| 3. Soạn bài vào `ke-hoach/sgk/bai/` | ChatGPT (Astra 6.3 Vừa); hết lượt thì Haiku 5.5 mức trung bình | **đang chạy**, 145/1071 bài lúc 8h32 |
| 4. `scripts/sgk-build.cjs` (mẫu, link), `scripts/sgk-check.mts` (soát đáp án bằng AI thứ hai), `scripts/sgk-loop.sh` (30 giây một lần) | Claude | xong |
| 5. Thư viện → Sách giáo khoa, ảnh trong bài, video phát trong app, câu hỏi theo bài, lưu gọn | Claude | xong, đã test máy tính và điện thoại |
| 6. `/api/lesson-media` cho bài học sinh tự tạo: ảnh chạy được; video cần `YOUTUBE_API_KEY` (khóa Gemini miễn phí không có Google Search) | Claude | xong phần code |
| 7. Gọn chữ, bỏ ghi chú thừa, giao diện, cấu trúc code (`ke-hoach/GIAO-VIEC-GON-CHU.md`) | ChatGPT | bản giao việc đã viết, chờ lượt, ưu tiên nội dung trước |
| 8. Test toàn app: bấm thử mọi nút 20 màn (scratchpad `click-all.mts`), sửa lỗi | cả hai | Claude xong lượt 1 (2h40): 224 lần bấm máy tính, 214 lần bấm điện thoại; sửa 3 game gọi ảnh không có; 8 bộ kiểm tra đạt. Cần chạy lại sau khi ChatGPT gọn chữ |
| 9. Web: đã đăng 8h31 (smartstudy-thcs.ai.studio), đã thử máy tính và điện thoại. Server tự lấy `public/sgk` từ GitHub nhánh main, chỉ cần đẩy GitHub là web có bài mới | Claude | xong, đăng lại khi đổi code |

Khi tiếp tục: chạy lại `sh scripts/sgk-loop.sh` nếu đã dừng, xem cửa sổ ChatGPT, nhắn từng luồng "tiếp tục từ bài chưa có file".
