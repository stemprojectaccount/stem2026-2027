# Giao diện mới SmartStudy (theo bản test đã duyệt)

Bản mẫu gốc: `ke-hoach/giao-dien-moi/smartstudy-giao-dien-test-ket-hop.html` (nguồn: `template-ket-hop.html`).
Ngày chốt: 2026-12-01.

## Ý định
Làm app đẹp, gọn, chuyên nghiệp hơn cho học sinh THCS và khi trình bày KHKT, nhưng giữ nhận diện cũ
(xanh dương thương hiệu, mascot cá voi 3D mềm) và giữ đủ phần hỗ trợ học sinh khuyết tật.

## Mục tiêu
- Cổng vào: cảnh 3D phủ toàn màn hình, nội dung căn giữa, không còn nhãn "Cổng học tập thông minh".
  Giữ nguyên luồng: Học sinh / Phụ huynh → Chế độ tiêu chuẩn / hỗ trợ → Khó nghe / Khó vận động → Vào học.
- Trang chủ theo bố cục mẫu: thẻ chào, "Góc học tập" (đầu xanh lá #15803D, nút vàng + xanh dương),
  4 ô số liệu, môn học (mỗi môn một màu), Kế hoạch hôm nay, Bảng xếp hạng lớp.
- Phần trong app giữ màu xanh dương như bản đang publish.
- Hiệu ứng: nút lún khi bấm, thẻ nghiêng nhẹ theo chuột (tối đa ~4°), không nghiêng ở thẻ có ô nhập.
  Bật/tắt trong Cài đặt (mặc định theo cài đặt giảm chuyển động của máy), không có nút nổi trên màn hình.
- 3D chất mờ mềm (không bóng nhựa), chạy offline (dùng `three` đã cài sẵn, không tải từ CDN).
- Sửa ảnh mascot còn sót nền (viền/mảng trắng): `great.webp`, `thinking.webp`, `rest.webp`.

## Không làm trong đợt này
- Không đổi logic đăng nhập, dữ liệu, Firestore.
- Không làm lại các tab khác (Bài học, Luyện đề, Trò chơi, Từ điển, Công cụ, Hồ sơ): đợt sau, từng tab một.
- Không build exe/Android.

## Màu (kết hợp)
Gradient thương hiệu #2e5cb8 → #0369A1 → #13808a ở cổng vào; trong app xanh dương #2e5cb8 → #4675c7.
Xanh lá #15803D (đúng/xong, Góc học tập), vàng #FBBF24 (nút nhấn), nền #F6FBF7, chữ #1F2937.

## Cách làm (đã chọn)
Bản test HTML là bản mẫu; đưa vào code React hiện có, dùng lại component sẵn có (`TiltCard`, `WhaleMascot`)
và token trong `src/index.css`. Kiểm tra bằng `npx tsc`, chụp puppeteer máy tính + điện thoại,
rồi `npm run export:web` → GitHub → AI Studio → Republish.
