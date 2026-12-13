---
id: tin-9-2-lesson-15
title: Bài toán tin học
timanh: algorithm flowchart; source code screen
images:
  - Euclid algorithm flowchart diagram in Breton.svg | Sơ đồ thuật toán Euclid bằng tiếng Breton
  - Cornacchia algorithm flowchart ru.svg | Sơ đồ thuật toán Cornacchia bằng tiếng Nga
videos:
  - W2i_Q0VWKE0 | Bài 15 Tin 9: bài toán tin học, trang 79 và 82 KNTT (VietJack).
  - bcXEpWTuMxY | Bài 15 Tin 9: bài toán tin học (IT-Master).
---
## Mục tiêu
- Giải thích được bài toán trong tin học là gì, chỉ ra được đầu vào và đầu ra.
- Trình bày được các bước giao bài toán cho máy tính giải quyết.

## Kiến thức cần nhớ
Lớp em bán bánh gây quỹ. Cuối ngày, thủ quỹ có số lượng và giá từng loại bánh, cần biết tổng tiền. Việc này giao cho máy tính được vì dữ liệu cho trước đã rõ, kết quả cần có cũng rõ và có cách tính từng bước.

**Bài toán trong tin học** là một nhiệm vụ có thể giao cho máy tính thực hiện. Sắp xếp danh sách lớp theo tên hay tìm một số trong danh bạ cũng là bài toán tin học.

**Xác định bài toán** là trả lời hai câu hỏi:
- Đầu vào (input): cho trước dữ liệu gì?
- Đầu ra (output): cần nhận được kết quả gì?

"Chọn món ngon nhất" chưa giao cho máy được vì ngon là cảm nhận riêng. "Tìm món có nhiều phiếu bầu nhất" thì giao được.

**Quy trình giao bài toán cho máy tính**

| Bước | Việc làm |
|---|---|
| 1. Xác định bài toán | Chỉ rõ đầu vào, đầu ra |
| 2. Xây dựng thuật toán | Nêu các bước đi từ đầu vào tới đầu ra, bằng lời hoặc sơ đồ khối |
| 3. Viết chương trình | Diễn tả thuật toán bằng ngôn ngữ lập trình |
| 4. Chạy thử, gỡ lỗi | Chạy với nhiều bộ dữ liệu, sửa chỗ sai |

**Chương trình** là bản mô tả thuật toán bằng ngôn ngữ mà máy tính hiểu và thực hiện được. Con người nghĩ ra cách giải, máy tính làm theo từng lệnh.

## Ví dụ
**Ví dụ 1.** Tìm chiều cao lớn nhất trong đội bóng rổ.
Bước 1. Đầu vào: chiều cao của từng bạn. Đầu ra: chiều cao lớn nhất.
Bước 2. Thuật toán: ghi chiều cao bạn đầu tiên vào Max. Lần lượt so từng bạn còn lại với Max, ai cao hơn thì thay Max bằng chiều cao của bạn đó.
Bước 3. Viết chương trình với biến Max và một vòng lặp chứa lệnh rẽ nhánh.
Bước 4. Chạy thử với 150, 162, 158, máy phải báo 162. Thử thêm khi bạn cao nhất đứng đầu hoặc đứng cuối danh sách.

**Ví dụ 2.** Kiểm tra chương trình tính tiền bán bánh.
Bước 1. Chọn dữ liệu dễ tính tay: 12 bánh mì giá 8 nghìn đồng, 20 bánh quy giá 3 nghìn đồng.
Bước 2. Tính tay: $12 \times 8 + 20 \times 3 = 156$ nghìn đồng.
Bước 3. So với kết quả máy in ra. Nếu khác 156 thì chương trình còn lỗi.

## Dễ nhầm
- Nghĩ bài toán tin học phải có phép tính. Tìm kiếm, sắp xếp cũng là bài toán tin học.
- Lẫn thuật toán với chương trình. Thuật toán là cách làm, chương trình là cách làm đó viết bằng ngôn ngữ lập trình.

## Tóm tắt
- Bài toán tin học là nhiệm vụ có thể giao cho máy tính thực hiện.
- Xác định bài toán là chỉ ra đầu vào và đầu ra.
- Bốn bước: xác định bài toán, xây dựng thuật toán, viết chương trình, chạy thử và gỡ lỗi.

## Câu hỏi
1. Nhiệm vụ nào đã đủ rõ để giao cho máy tính thực hiện?
A. Chọn bài hát hay nhất từ trước tới nay
B. Vẽ một bức tranh làm ai xem cũng vui
C. Sắp xếp tên học sinh theo bảng chữ cái
D. Nghĩ một lời chúc khiến bạn cảm động
Đáp án: C
Giải thích: Đầu vào là danh sách tên, đầu ra là danh sách đã sắp xếp. Ba việc kia dựa vào cảm nhận, chưa có tiêu chí rõ.

2. Bài toán: tính số viên gạch vuông cần để lát kín nền một căn phòng hình chữ nhật. Đầu ra của bài toán là gì?
A. Số viên gạch cần dùng
B. Chiều dài, chiều rộng phòng
C. Độ dài cạnh một viên gạch
D. Cách xếp gạch trên nền
Đáp án: A
Giải thích: Đầu ra là kết quả cần nhận được. Kích thước phòng và kích thước viên gạch là đầu vào.

3. Nam đã xác định bài toán và vẽ xong sơ đồ khối của thuật toán. Bước tiếp theo là gì?
A. Chạy thử với nhiều bộ dữ liệu
B. Xác định lại đầu vào, đầu ra
C. Gỡ lỗi của chương trình
D. Viết chương trình theo thuật toán
Đáp án: D
Giải thích: Có thuật toán rồi thì viết chương trình. Phải có chương trình mới chạy thử và gỡ lỗi được.

4. Chương trình tìm số lớn nhất chạy đúng với dãy 3, 8, 5 nhưng chạy sai với dãy 9, 2, 4. Em nên làm gì?
A. Bỏ qua dãy 9, 2, 4 vì đã có một lần chạy đúng
B. Tìm chỗ sai, sửa rồi chạy lại với cả hai dãy
C. Sửa đầu ra của bài toán cho khớp với kết quả máy báo
D. Đổi sang máy tính nhanh hơn rồi chạy lại chương trình
Đáp án: B
Giải thích: Chương trình đúng phải cho kết quả đúng với mọi đầu vào hợp lệ. Sửa xong cần thử lại cả dữ liệu cũ để chắc chắn không sinh lỗi mới.
