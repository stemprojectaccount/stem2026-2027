# Giao việc ChatGPT: gọn chữ, gọn giao diện, sắp xếp code (làm sau khi nội dung SGK đã đủ hoặc khi người dùng bảo)

Người dùng yêu cầu: thu gọn giao diện một chút, bỏ chữ ghi chú không cần thiết và không giúp hiểu rõ hơn, dùng từ dễ hiểu nhất, sắp xếp lại cấu trúc code, test lại toàn app.

## Cách xét từng dòng chữ
Giữ khi chữ đó giúp học sinh **biết làm gì, biết chuyện gì vừa xảy ra, hoặc tránh mất dữ liệu**. Bỏ khi chỉ là khen, quảng cáo, lặp lại tên nút, hoặc giải thích điều nhìn là thấy.
- Nút: động từ + việc ("Làm kiểm tra", "Tạo bài"). Không quá 3–4 chữ.
- Một màn một tên gọi cho một thứ: "Xu", "XP", "bài học", "Luyện đề". Không gọi lẫn (giáo án, bài giảng, bài nháp).
- Thông báo lỗi: chuyện gì, làm gì tiếp. Không đổ lỗi, không dùng từ kỹ thuật (API, server, cloud, mô phỏng).
- Không dùng emoji thay biểu tượng. Chữ tối thiểu 14px.
- **Giữ nguyên** câu chữ người dùng đã duyệt: Khiếm thính, Khuyết tật về vận động, HSKT, Báo bằng hình ảnh các nội dung thông tin, Ra lệnh bằng giọng nói, màn Chọn chế độ học tập.

## Thứ tự màn
Trang chủ → Thư viện (mới có "Sách giáo khoa") → Đọc bài → Luyện đề → Học bài và ôn tập → Trò chơi → Công cụ → Từ điển → Podcast → Hồ sơ → Cửa hàng → Xếp hạng → Phụ huynh → Cài đặt. Xong một màn: `npx tsc --noEmit -p .`, chụp 390 và 1400 px, ghi Nhật ký.

## Cấu trúc code
- `src/App.tsx` (hơn 270 KB): tách từng phần ra `src/app/` (thư viện bài, thanh trên, các hộp thoại), **không đổi hành vi**. Mỗi lần tách một phần, chạy tsc và mở thử màn đó rồi mới tách tiếp.
- Không đụng `src/lib/sgk.ts`, `src/server/lessonMedia.ts`, `src/components/LessonMedia.tsx`, `scripts/sgk-*` (Claude giữ). Khóa file trong `AGENTS-TRAO-DOI.md` trước khi sửa.
- Không bỏ tính năng nào, không bỏ môn nào. Không đọc hay in file khóa.

## Test cuối
`npm run check:voice`, `check:motion`, `check:effects`, `check:questions`, `check:autodraw` và bấm thử từng màn ở chế độ Khách.
