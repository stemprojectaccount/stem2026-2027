---
id: tin-8-2-lesson-15
title: Gỡ lỗi
timanh: software debugging; first computer bug moth
images:
  - Programmer writing code with Unit Tests.jpg | Lập trình viên viết mã kiểm thử đơn vị
  - Informatics General programmer at terminal.jpg | Lập trình viên làm việc bên màn hình máy tính
videos:
  - PGTrlKYg11k | Bài giảng chạy thử chương trình có lỗi, tìm nguyên nhân rồi sửa từng bước.
  - Wueh926qAuI | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Phân biệt được lỗi cú pháp với lỗi lôgic.
- Chạy thử, tìm và sửa được lỗi trong một chương trình Scratch đơn giản.

## Kiến thức cần nhớ
Em làm chương trình tính điểm trung bình hai bài kiểm tra. Nhập 8 và 6, máy nói 11. Chương trình vẫn chạy trơn tru, không báo gì cả, nhưng trung bình của 8 và 6 không thể lớn hơn 8. Chương trình này có lỗi.

**Hai loại lỗi thường gặp**
- **Lỗi cú pháp**: lệnh viết sai quy tắc của ngôn ngữ lập trình, nên chương trình không chạy được. Trong Scratch lỗi này rất hiếm vì các khối chỉ ghép được khi khớp nhau.
- **Lỗi lôgic**: chương trình vẫn chạy nhưng cho kết quả sai. Nguyên nhân là dùng nhầm phép toán, sai điều kiện hoặc sai thứ tự lệnh.

**Gỡ lỗi** là tìm ra chỗ sai và sửa. Các bước nên làm:
1. Chạy thử với dữ liệu em đã biết kết quả đúng. Chọn cả giá trị bình thường và giá trị ở ranh giới của điều kiện.
2. So sánh kết quả của máy với kết quả đúng.
3. Khoanh vùng chỗ sai: chạy từng phần, cho hiện giá trị của biến trên sân khấu, thêm khối "nói" hoặc "đợi" để kịp quan sát.
4. Sửa một chỗ rồi chạy thử lại.

| Biểu hiện | Nguyên nhân hay gặp |
|---|---|
| Chơi lại mà điểm không về 0 | Quên đặt Điểm thành 0 lúc bắt đầu |
| Nhân vật chạy mãi không dừng | Điều kiện dừng không bao giờ đúng |
| Kết quả tính sai | Các phép toán lồng nhau sai thứ tự |
| Tổng thiếu một số cuối | Vòng lặp dừng sớm một lần |

## Ví dụ
**Ví dụ 1.** Sửa chương trình tính điểm trung bình ở trên.
Bước 1. Xem biểu thức đang dùng: 8 + (6 / 2). Máy chia trước được 3, cộng 8 được 11.
Bước 2. Sửa lại để cộng trước: (8 + 6) / 2 = 7.
Bước 3. Thử thêm với 10 và 0, máy nói 5. Kết quả đúng.

**Ví dụ 2.** Chương trình tính tổng từ 1 đến 5 lại cho 10 thay vì 15. Đoạn lệnh: đặt i thành 1, lặp lại cho đến khi i = 5, mỗi lần cộng i vào Tổng rồi tăng i thêm 1.
Bước 1. Theo dõi: máy cộng 1, 2, 3, 4. Khi i bằng 5 thì vòng lặp dừng ngay, số 5 chưa được cộng.
Bước 2. Sửa điều kiện thành "cho đến khi i > 5".
Bước 3. Chạy lại, Tổng bằng 15.

## Dễ nhầm
- Nghĩ rằng chương trình chạy được là đã đúng. Lỗi lôgic không có thông báo, em phải tự so kết quả.
- Sửa nhiều chỗ cùng lúc. Khi kết quả thay đổi, em không biết chỗ nào là nguyên nhân.

## Tóm tắt
- Lỗi cú pháp làm chương trình không chạy, lỗi lôgic làm kết quả sai.
- Kiểm thử bằng dữ liệu đã biết kết quả, có cả giá trị ranh giới.
- Theo dõi giá trị biến để khoanh vùng, sửa từng chỗ rồi thử lại.

## Câu hỏi
1. Chương trình tính diện tích hình chữ nhật dài 5, rộng 4. Nó chạy bình thường và cho kết quả 9. Nhận xét nào đúng?
A. Không có lỗi vì chương trình vẫn chạy
B. Có lỗi lôgic vì đã cộng thay cho nhân
C. Có lỗi cú pháp vì kết quả bị sai
D. Máy tính bị hỏng nên tính nhầm
Đáp án: B
Giải thích: Diện tích đúng là $5 \times 4 = 20$. Kết quả 9 bằng 5 + 4, nghĩa là chương trình dùng nhầm phép toán.

2. Chương trình báo "Đạt" khi điểm từ 5 trở lên. Bộ dữ liệu nào kiểm tra chương trình tốt nhất?
A. 8; 9; 10
B. 1; 2; 3
C. 4.9; 5; 9
D. 6; 7; 8
Đáp án: C
Giải thích: Bộ này có giá trị ngay dưới ranh giới, đúng ranh giới và trên ranh giới. Lỗi điều kiện thường lộ ra ở ranh giới.

3. Mỗi lần chơi lại, điểm không về 0 mà tiếp tục từ số điểm cũ. Cách sửa nào đúng?
A. Thêm lệnh đặt Điểm thành 0 khi bấm lá cờ xanh
B. Thêm lệnh thay đổi Điểm một lượng 0 ở cuối
C. Đổi tên biến Điểm thành một tên khác
D. Xoá lệnh cộng điểm khi hứng được táo
Đáp án: A
Giải thích: Biến giữ giá trị của lần chơi trước. Cần đặt lại về 0 ngay lúc bắt đầu.

4. Biến Tổng bị sai sau một vòng lặp 10 lần. Cách nào giúp biết nó bắt đầu sai từ lần lặp nào?
A. Tăng số lần lặp lên 20
B. Xoá vòng lặp rồi viết lại từ đầu
C. Đổi màu các khối lệnh trong vòng lặp
D. Cho hiện giá trị của Tổng sau mỗi lần lặp
Đáp án: D
Giải thích: Quan sát Tổng sau từng lần lặp rồi so với kết quả tính tay sẽ thấy ngay lần đầu tiên bị sai.
