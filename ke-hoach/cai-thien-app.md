# Cải thiện SmartStudy từ ba nền tảng học THCS

Đối chiếu ngày 10/12/2026 từ các trang công khai và tài liệu chính thức. OLM và VioEdu dùng để xem cách tổ chức học ở Việt Nam. Khan Academy dùng để tham khảo tiến độ theo kỹ năng. Nội dung của SmartStudy tiếp tục theo chương trình THCS Việt Nam.

| Nền tảng | Điều quan sát được | Có thể áp dụng vào SmartStudy |
|---|---|---|
| OLM (Việt Nam) | Trang chủ có lối vào riêng cho lớp 6, 7, 8, 9 và chọn môn ngay trong mỗi khối. [Trang chủ OLM](https://olm.vn/) | Ghim lớp hiện tại, cho đổi lớp trong một lần bấm, tách rõ môn và học kỳ. Số bài hiển thị theo bộ lọc. |
| VioEdu (Việt Nam) | Hướng dẫn vào học phân tách lý thuyết và thực hành theo chủ điểm. Thể lệ cũng có nhiệm vụ tuần theo lớp và phân khu cho đấu trường tính giờ. [Hướng dẫn học](https://s3.vio.edu.vn/tintuc/wp-content/uploads/Tai-lieu-huong-dan-su-dung-VioEdu.pdf#page=18) · [Thể lệ 2026–2027](https://tintuc.vio.edu.vn/dttq-26-27/) | Đặt “Đọc lý thuyết” và “Luyện 5 câu” cạnh nhau trong bài. Với trò chơi, hiển thị mục tiêu ôn tập trước khi chơi và mở lại đúng chủ đề sau lượt chơi. |
| Khan Academy (quốc tế) | Toán lớp 8 có bài luyện, bài kiểm tra theo chương và bài kiểm tra tổng hợp. Tiến độ theo từng kỹ năng có thể thay đổi qua các lần làm và dẫn tới bài gợi ý. [Khóa Toán 8](https://www.khanacademy.org/math/cc-eighth-grade-math?t=practice) · [Course and Unit Mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery) | Cho biết kỹ năng nào còn nhầm và dẫn thẳng đến ví dụ liên quan. Trạng thái tiến độ dựa vào kết quả thực hành lặp lại và có trạng thái “Chưa có dữ liệu”. |

## Thứ tự triển khai

| Ưu tiên | Thay đổi và chỗ bắt đầu | Cách nghiệm thu |
|---|---|---|
| P0 | **Nối bài học và câu hỏi.** Kiểm kê khóa lớp/môn/chủ đề đã dùng trong `src/data/libraryLessons.ts` và ngân hàng câu hỏi. Ánh xạ câu hỏi đã được duyệt tới ID bài/chủ đề ổn định. Nối điều hướng từ `LessonReader` sang `QuizArena` và chiều quay về. Thử với Toán 8 trước. | Khách mở một bài Toán 8, luyện tối đa 5 câu đúng chủ đề, xem lời giải và quay về đúng bài. Chủ đề thiếu câu báo số câu thực tế. Mất kết nối vẫn đọc bài và làm bộ câu có sẵn. |
| P0 | **Giữ lớp và bộ lọc.** Dùng hồ sơ học sinh làm lớp mặc định. Giữ bộ lọc đã chọn khi đi từ Thư viện sang bài rồi quay lại. Đồng bộ nhãn lớp/môn/học kỳ giữa Thư viện và Luyện đề. | Chọn Lớp 8 → KHTN → HK2, mở rồi đóng một bài, bộ lọc còn nguyên. Có cách xóa bộ lọc khi không có kết quả. |
| P1 | **Sổ câu sai và ôn lại.** Sau khi nộp đề, lưu ID câu, ID chủ đề và kết quả trong lịch sử đang dùng. Nút “Ôn câu sai” mở phiên ngắn gồm câu sai và câu tương đương đã duyệt. Mất dữ liệu lịch sử thì hiện trạng thái trống. | Giải sai một câu, xem lý do và ôn lại được. Nộp lại hoặc tải lại trang không nhân đôi lượt. Dữ liệu Khách cũ vẫn đọc được. |
| P1 | **Tiến độ theo chủ đề.** Thử ba trạng thái “Chưa luyện”, “Đang ôn”, “Đã vững”. Cho thấy số câu đã làm và ngày ôn gần nhất. Thí điểm ngưỡng “Đã vững” sau hai lượt độc lập đạt ít nhất 4/5 và hiệu chỉnh theo kết quả thử. | Mở được bài và lượt ôn từ từng trạng thái. Điểm XP hoặc lượt chơi tự do không làm tăng mức thành thạo của bài. |
| P2 | **Gắn trò chơi với bài đã học.** Đi từ chủ đề sang trò tương ứng với lớp và môn đã chọn. Sau lượt chơi, hiển thị số câu đúng, một câu cần ôn, và liên kết về bài. Hiện tùy chọn thời gian/điều khiển trước khi chơi. | Cùng chủ đề chạy được qua Luyện đề và một trò. Thử một lượt không dùng camera và kiểm tra khả năng quay lại bài. |

## Bớt khỏi luồng mặc định

- Đưa bảng xếp hạng, số Xu và tiến hóa xuống phần tiến độ hoặc giải trí. Giữ hành động học tiếp và ôn lại ở vị trí học sinh gặp trước.
- Dẹp số liệu minh họa khỏi hồ sơ Khách và thẻ “Chủ đề cần củng cố”. Chỗ thiếu dữ liệu hiển thị “Làm một lượt luyện để xem gợi ý”.
- Gộp “Nhiệm vụ hôm nay” với “Kế hoạch hôm nay”. Mỗi ngày có tối đa ba mục có thể thực hiện ngay và mỗi mục mở đúng bài hoặc phiên ôn.
- Để chế độ có tính giờ và thi đấu ở nhánh tự chọn. Theo dõi mức hiểu bằng câu hỏi theo chủ đề và kết quả thực tế.

Đánh giá thử với học sinh THCS bằng thời gian tìm được đúng bài, tỷ lệ mở được lượt luyện từ bài đọc, tỷ lệ hiểu lý do sai và số lần quay lại ôn. Dùng những kết quả này để chọn việc tiếp theo sau P0.
