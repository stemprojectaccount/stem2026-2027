# Tham khảo chuyển động cho SmartStudy

Các ví dụ bên dưới dựa trên tài liệu hoặc màn tương tác công khai ngày 10/12/2026. Thời lượng và easing là thông số đề xuất **cho SmartStudy**, chưa phải thông số đo từ sản phẩm tham khảo. Với các trang cần đăng nhập, phần nhận xét chỉ dựa trên đoạn tài liệu công khai đã xem.

| Sản phẩm | Chi tiết đáng học | Chuyển động đề xuất áp dụng |
| --- | --- | --- |
| Duolingo | Linh vật có hành động đọc được bằng hình dáng. Dùng phản hồi ngắn đúng lúc vừa đạt mốc, giữ phần bài học đứng yên. [Tài liệu tạo hình Duo](https://design.duolingo.com/illustration/duo) | Cá voi chúc mừng một nhịp 260–320 ms với `cubic-bezier(.2,.8,.2,1)`. Giảm chuyển động thì hiện hình tĩnh và câu chúc. |
| Brilliant | Một bài được chia thành bước tương tác, nên có thể cho nghệ thuật chuyển cảnh chạy đúng ở chỗ học sinh vừa tác động. [Bài học Algebra](https://brilliant.org/topics/algebra/) | Khi đổi câu, giữ đề mục và tiến độ, cho nội dung vào 6 px + fade trong 180 ms `ease-out`. Không dịch chuyển cả màn. |
| Khan Academy | Nút bỏ qua đưa học sinh tới gợi ý từng bước và bài kế tiếp theo nhịp của họ. [Hướng dẫn Skip](https://support.khanacademy.org/hc/en-us/articles/26236154715789-Update-Navigate-Questions-at-Your-Own-Pace-with-the-Skip-Button) | Mở từng gợi ý tại chỗ 150–180 ms `ease-out`, giữ vị trí phần đề. Chỉ sang câu mới khi học sinh chọn. |
| Quizlet | Lật thẻ giúp người học hiểu mặt trước và sau thuộc cùng một đối tượng. [Bộ thẻ có hướng dẫn lật](https://quizlet.com/vn/1199122898/learn-flash-cards/) | Thẻ SmartStudy lật 220 ms `ease-in-out`, giảm chuyển động chuyển nội dung ngay. Giữ nút lật và focus ở cùng vị trí. |
| Kahoot! | Luồng câu hỏi → kết quả → bảng xếp hạng tạo nhịp rõ. Phản hồi trả lời nên đọc được trước phần thưởng. [Hướng dẫn tổ chức ván](https://support.kahoot.com/hc/en-us/articles/360039900153-Tips-for-hosting-a-live-game) | Kết quả 200 ms `ease-out`, bảng tổng kết 240 ms; chuyển theo nút **Tiếp tục** để học sinh kịp đọc. |
| Desmos | Điểm và đồ thị phản hồi trực tiếp theo thanh trượt. Mối quan hệ giữa thao tác và kết quả luôn nhìn thấy. [Thanh trượt và điểm di động](https://help.desmos.com/hc/en-us/articles/202529069-Sliders-and-Movable-Points-in-a-Graph) | Kéo điểm hình học bám con trỏ, 0 ms và tuyến tính. Khi chạm mốc mới, nhãn đổi 120 ms `ease-out`. |
| GeoGebra | Người học kéo thanh trượt để quan sát hình thay đổi trong cùng khung. Màu sắc và điểm mốc được giữ ổn định. [Mẫu khám phá hình học](https://help.geogebra.org/hc/en-us/articles/35707742746781-Explore-interactive-geometry-with-GeoGebra) | Khi đổi chế độ vẽ, giữ khung hình và đổi lớp chú thích trong 160 ms `ease-out`. Kéo hoặc xoay trực tiếp không thêm trễ. |
| PhET | Mô phỏng có bật/tắt và có thể tiến từng bước. Học sinh kiểm soát được phần chuyển động mang nội dung kiến thức. [Gases Intro](https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_all.html) | Nhãn hoặc bảng điều khiển vào 160 ms `ease-out`. Mô phỏng có nút Phát, Dừng và Bước tiếp, ưu tiên kết quả đúng của mô hình. |
| Scratch | Các dự án mẫu cho phép nhìn kết quả chuyển động rồi thử sửa. Nút bắt đầu và khu vực trình diễn luôn tách rõ. [Starter Projects](https://scratch.mit.edu/help/starter_projects/) | Trong Tin học, làm sáng khối lệnh vừa chọn trong 120 ms `ease-out`, mô phỏng chỉ chạy khi bấm thử, giữ bảng khối lệnh đứng yên. |
| Code.org | Dance Party cho học sinh thay đổi lệnh rồi xem nhân vật chuyển động ngay trên sân khấu. [Kế hoạch bài Dance Party](https://lesson-plans.code.org/dance-2019/20250403010548/teacher-lesson-plans/Dance-Party.pdf) | Khi bắt đầu ván, hiện nhân vật và sân khấu trong 200–240 ms `ease-out`. Giữ nút thoát điều khiển được trong lúc chuyển. |

## Thử trong SmartStudy

1. **Sảnh → màn chuẩn bị → ván chơi.** Dùng fade với dịch nhẹ 4–8 px trong 160–220 ms. Giữ thanh điều hướng cố định, không điều khiển cuộn bằng hiệu ứng. Khi quay lại, khôi phục vị trí thẻ trò vừa mở.
2. **Chọn đáp án → nhận phản hồi → câu mới.** Phản hồi màu, biểu tượng và chữ trong khoảng 120–160 ms. Chờ thao tác tiếp theo, đặc biệt khi bật đọc thành tiếng. Cập nhật focus theo câu mới.
3. **Chọn tùy chọn và nhận thưởng.** Nút phản hồi nhanh 100–140 ms. Hiệu ứng mascot dài hơn chỉ dùng khi hoàn thành bài hoặc đạt cột mốc. Hiệu ứng tôn trọng `prefers-reduced-motion` và nút tắt hiệu ứng trong app.
