# Bảng đánh giá & nhận xét SmartStudy (bản đang phát triển, sau 1.5.0)

Ngày đánh giá: 24/11/2026. Cách đánh giá: chạy app ở máy, kiểm tra tự động 17 màn hình × 3 kiểu (điện thoại 390×844, máy tính 1400×900, chữ 200% + tương phản cao + giãn chữ), dùng thử bằng bàn phím, đọc mã các tính năng hỗ trợ.
Chưa làm: thử với học sinh khuyết tật thật, thử với TalkBack (Android) / NVDA (Windows). Điểm dưới đây là nhận xét của người phát triển, chưa phải kết quả khảo sát.

## 1. Đã sửa trong lần này

| # | Vấn đề | Ai bị ảnh hưởng | Đã sửa |
|---|---|---|---|
| 1 | 6 ô nhập (tìm bài học, tìm trò chơi, tìm podcast, tìm mốc tri thức, tìm đối thủ, giờ nhắc học) không có tên cho trình đọc màn hình | Khiếm thị | Thêm nhãn đọc được |
| 2 | Không thấy đang chọn nút nào khi dùng bàn phím (chỉ có ở chế độ tương phản cao) | Khó vận động, dùng bàn phím/công tắc | Viền xanh 3px luôn hiện khi dùng bàn phím; chuột và cảm ứng không bị ảnh hưởng |
| 3 | Muốn tới nội dung phải bấm Tab qua hơn 40 nút của thanh bên | Bàn phím, trình đọc màn hình | Link "Bỏ qua, tới nội dung chính" ở lần bấm Tab đầu tiên |
| 4 | Tiêu đề trang luôn là "SmartStudy", trình đọc màn hình không biết đang ở mục nào | Khiếm thị | Tiêu đề đổi theo mục, ví dụ "Luyện đề · SmartStudy" |
| 5 | Câu hỏi trắc nghiệm chỉ có chữ | Nhìn kém, khó đọc (dyslexia) | Nút "Nghe câu hỏi" đọc câu hỏi và 4 đáp án bằng giọng tiếng Việt; tự dừng khi em chọn đáp án |
| 6 | Nút kính lúp trong ô tìm bài học chỉ 20×20px | Khó vận động | Nới lên 24×24px |

Kết quả kiểm tra sau khi sửa: 0 màn bị tràn ngang ở cả 3 kiểu, 0 nút không có tên, 0 ảnh thiếu chú thích, kiểm tra kiểu TypeScript sạch.

## 2. Bảng chấm điểm

| Tiêu chí | Điểm /10 | Nhận xét |
|---|---|---|
| Nội dung học (THCS 6–9) | 8 | Bài học, luyện đề, flashcard, podcast, từ điển, 12 công cụ, 10+ trò chơi bám chương trình. Phần luyện đề ngẫu nhiên phụ thuộc AI. |
| Hỗ trợ khiếm thính | 8 | Báo đúng/sai bằng khung màu + ✓✗ + rung; podcast có lời thoại chạy theo giọng đọc; bảng hội thoại hai chiều; trò chơi gắn nhãn "Không cần nghe". Chưa có video ngôn ngữ ký hiệu. |
| Hỗ trợ nhìn kém | 7 | Chữ tới 200% không vỡ giao diện, tương phản cao, đọc bài và đọc câu hỏi. Trò chơi hành động vẽ trên canvas nên trình đọc màn hình không dùng được. |
| Hỗ trợ khó đọc / khó tập trung | 7.5 | Giãn chữ, bản "Dễ hiểu" + giải thích nghĩa bóng, bớt hiệu ứng, chọn giờ: gấp đôi hoặc không giới hạn. Trang chủ và trang trò chơi vẫn khá nhiều hiệu ứng mặc định. |
| Hỗ trợ khó vận động | 6.5 | Đã có bàn phím, viền focus, link bỏ qua, nút đủ lớn. Một số trò (máy gắp, chiến binh pixel) cần bấm nhanh/canh chính xác; đã gắn nhãn cảnh báo nhưng chưa có cách chơi thay thế. |
| Dễ bật hỗ trợ | 9 | Lần đầu mở app hỏi "Em cần hỗ trợ gì?" bằng hình to; bạn bè không thấy; đồng bộ theo tài khoản; phụ huynh bật từ xa được. Điểm mạnh nhất so với app khác. |
| Giao diện | 7.5 | Màu thống nhất theo logo, hợp điện thoại và máy tính. Còn trộn tiếng Anh ("Dashboard", "Review Missed Questions", "Voice Cmd"), nhiều chữ 9–11px ở cỡ thường. |
| Hoạt động không mạng | 6.5 | Thư viện mẫu, từ điển, công cụ chạy được. Khi hết lượt AI, luyện đề ngẫu nhiên phải chờ hơn 6 giây (lúc thử) rồi mới ra câu dự phòng. |
| Phụ huynh / nhà trường | 8 | Khóa học tập, nhắn tin, báo cáo, đề xuất kế hoạch học tập in được, nhật ký buổi thử ẩn danh để làm số liệu KHKT. |
| Bằng chứng hiệu quả | 4 | Đã có công cụ ghi số liệu nhưng chưa có buổi thử nào với học sinh thật. Đây là phần giám khảo KHKT sẽ hỏi nhiều nhất. |
| **Tổng (trung bình)** | **7.2** | |

## 3. Nhận xét chung

**Điểm mạnh**
- Hỗ trợ khuyết tật nằm trong cùng một app học bình thường, không tách thành "app riêng cho bạn khuyết tật". Học sinh không bị đánh dấu là khác bạn.
- Mọi thứ tắt sẵn; bật một lần là áp dụng cho cả bài học, luyện đề và trò chơi.
- Có bảng hội thoại hai chiều và bản "Dễ hiểu": ít app học tập Việt Nam nào có.

**Điểm yếu cần làm trước vòng trường**
1. Làm 1–2 buổi thử với học sinh thật (dùng mã HS01… trong Cài đặt › Hỗ trợ học tập) để có số liệu trước/sau.
2. Luyện đề: khi hết lượt AI thì dùng ngay câu có sẵn, không bắt chờ.
3. Đổi các nhãn tiếng Anh còn sót sang tiếng Việt.
4. Thử nhanh với TalkBack trên điện thoại Android (bật trong Cài đặt › Hỗ trợ tiếp cận).

**Để sau (không cần cho vòng trường)**
- Video ngôn ngữ ký hiệu cho các từ khóa môn học.
- Cách chơi chậm/theo lượt cho các trò cần phản xạ nhanh.
- Tách `App.tsx` (~340 KB) để dễ sửa.
