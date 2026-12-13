---
id: toan-9-2-item-030
title: Xác định tần số, tần số tương đối, vẽ các biểu đồ biểu diễn bảng tần số, tần số tương đối bằng Excel
nguon: gemini
timanh: excel frequency table; data chart computer
images:
  - AELECT candidate questions histogram.svg | Biểu đồ nhiều cột màu biểu diễn số lượng theo từng nhóm.
  - R-US state areas-histogram.svg | Biểu đồ tần số diện tích các bang, chia theo khoảng giá trị.
  - CricketBattingStrikeRateHistogram.png | Hai biểu đồ phân bố số liệu thể thao theo các khoảng tần số.
  - AELECT candidate question ratio histogram.svg | Biểu đồ các cột có màu khác nhau theo từng nhóm dữ liệu.
  - Excel graph in three series.png | Bảng số liệu và biểu đồ kết hợp cột với hai đường màu.
  - Excel barChart 3D.png | Biểu đồ thanh ngang với nhiều màu và chú giải từng nhóm.
  - Firefox-dnl-chart-excel-export1-2006-10-31.png | Hai biểu đồ cột màu cam trình bày những dãy số liệu.
  - Excel chart.PNG | Bảng giá trị x, y cạnh biểu đồ được vẽ trong Excel.
  - 20230606 Composite of bar chart (Sankey diagram), bubble chart, pie chart - all showing same data.svg | Biểu đồ cột và biểu đồ quạt tròn từ cùng bảng Excel
  - Foglio di Lavoro Excel.png | Màn hình trang tính Excel hiển thị các hàng cột nhập dữ liệu
videos:
  - LZEMvEXcKyE | Tần số, tần số tương đối và vẽ biểu đồ bằng Excel (Education).
  - _lfh_SoX8H4 | Bảng tần số và biểu đồ tần số, Bài 22 KNTT (VietJack Tiểu học & THCS).
---
## Mục tiêu
- Biết cách dùng phần mềm Excel để lập bảng tần số và tần số tương đối.
- Thành thạo thao tác vẽ biểu đồ cột và biểu đồ hình quạt tròn từ bảng số liệu có sẵn.

## Kiến thức cần nhớ
Em muốn vẽ biểu đồ cho điểm số của các bạn trong lớp một cách nhanh chóng thì làm thế nào nhỉ.

- Mở phần mềm Excel và nhập bảng số liệu thống kê vào các ô tính.
- Dùng hàm tính tần số hoặc tự nhập số liệu vào bảng thống kê tần số và tần số tương đối.
- Bôi đen bảng số liệu, chọn thẻ Insert trên thanh công cụ để bắt đầu vẽ biểu đồ.
- Chọn dạng biểu đồ cột (Column) hoặc biểu đồ hình quạt tròn (Pie) phù hợp với yêu cầu.
- Đặt tên cho biểu đồ và chỉnh sửa màu sắc, nhãn tên để người xem dễ dàng đọc hiểu.

**Lập bảng tần số bằng Excel.** Nhập dữ liệu thô vào một cột (ví dụ ô A1 đến A10). Ở bảng tần số, dùng hàm COUNTIF(vùng dữ liệu; giá trị) để đếm số lần xuất hiện của từng giá trị, ví dụ COUNTIF(A1:A10; 7). Hàm SUM cộng tổng các tần số.

**Tần số tương đối.** Bằng tần số của từng giá trị chia cho tổng số dữ liệu. Trong Excel, nhập công thức chia ô tần số cho ô tổng, rồi định dạng ô theo kiểu phần trăm. Biểu đồ cột dùng để so sánh các tần số, biểu đồ quạt tròn dùng để thể hiện tỉ lệ phần trăm của từng phần.

## Ví dụ
**Ví dụ 1.** Em hãy vẽ biểu đồ cột thể hiện bảng tần số số lượng học sinh đạt điểm giỏi của các tổ.
Bước 1. Nhập bảng tần số gồm hai hàng là điểm số và số lượng học sinh vào trang tính Excel.
Bước 2. Bôi đen toàn bộ bảng số liệu vừa nhập bằng chuột máy tính.
Bước 3. Nhấp vào thẻ Insert trên thanh công cụ, chọn mục Insert Column Chart và chọn kiểu biểu đồ cột mong muốn.

**Ví dụ 2.** Điểm kiểm tra của $10$ bạn là $7; 8; 8; 9; 7; 10; 8; 9; 7; 8$.
Bước 1. Đếm tần số: điểm $7$ có $3$ lần, điểm $8$ có $4$ lần, điểm $9$ có $2$ lần, điểm $10$ có $1$ lần. Tổng là $3 + 4 + 2 + 1 = 10$.
Bước 2. Tần số tương đối: $\frac{3}{10} = 30\%$, $\frac{4}{10} = 40\%$, $\frac{2}{10} = 20\%$, $\frac{1}{10} = 10\%$. Tổng bằng $100\%$.
Bước 3. Bôi đen cột giá trị và cột tần số, vào thẻ Insert chọn biểu đồ cột; bôi đen cột giá trị và cột tần số tương đối, chọn biểu đồ quạt tròn.

## Dễ nhầm
- Quên bôi đen toàn bộ bảng số liệu trước khi bấm chọn vẽ biểu đồ trong phần mềm.
- Chọn nhầm dạng biểu đồ khiến cho việc biểu diễn dữ liệu thống kê không chính xác.

## Tóm tắt
- Excel giúp tính toán và vẽ biểu đồ thống kê nhanh chóng, chính xác.
- Cần chọn đúng loại biểu đồ cột hoặc hình quạt tròn phù hợp với dữ liệu.

## Câu hỏi
1. Khi dùng phần mềm Excel để vẽ biểu đồ cho bảng tần số, thao tác đầu tiên với bảng số liệu là gì?
A. Nhấn phím Enter trên bàn phím máy tính để mở hộp thoại vẽ biểu đồ ngay.
B. Bôi đen toàn bộ vùng chứa bảng số liệu thống kê cần biểu diễn trên trang tính.
C. Nhấp chuột vào nút lệnh lưu tệp tin bài làm để không bị mất dữ liệu đã nhập.
D. Chọn ngay một màu sắc nổi bật cho phần nền của bảng số liệu trong trang tính.
Đáp án: B
Giải thích: Trước khi tạo bất kỳ biểu đồ nào trong Excel, em bắt buộc phải bôi đen toàn bộ vùng chứa bảng số liệu để phần mềm nhận diện dữ liệu cần vẽ.

2. Để vẽ biểu đồ cột biểu diễn bảng tần số trong Excel, sau khi bôi đen dữ liệu, em vào thẻ nào trên thanh công cụ?
A. Thẻ Home để chỉnh sửa định dạng phông chữ và kích thước chữ của bảng số liệu.
B. Thẻ Insert để chọn các nhóm biểu đồ cột hoặc biểu đồ hình quạt tròn phù hợp.
C. Thẻ Page Layout để thiết lập lề trang giấy và hướng in ấn tài liệu thống kê.
D. Thẻ Formulas để kiểm tra các hàm tính toán đã dùng trong bảng tính điện tử.
Đáp án: B
Giải thích: Thẻ Insert là nơi chứa các công cụ giúp người dùng chèn hình ảnh, bảng biểu và các loại biểu đồ khác nhau vào trang tính Excel.

3. Dạng biểu đồ nào trong Excel thường được dùng để so sánh số liệu giữa các nhóm trong bảng tần số?
A. Biểu đồ đoạn thẳng nối các điểm dữ liệu liên tiếp.
B. Biểu đồ cột biểu diễn trực quan tần số từng nhóm.
C. Biểu đồ đường thẳng biểu diễn xu hướng thời gian.
D. Sơ đồ tư duy dạng cây phân nhánh nội dung.
Đáp án: B
Giải thích: Biểu đồ cột là dạng biểu đồ thông dụng và phù hợp nhất để so sánh tần số hoặc tần số tương đối giữa các nhóm dữ liệu khác nhau.

4. Biểu đồ hình quạt tròn vẽ bằng phần mềm Excel rất thích hợp để biểu diễn nội dung nào dưới đây?
A. Tỉ lệ phần trăm hoặc tần số tương đối của từng thành phần so với toàn bộ dữ liệu.
B. Sự thay đổi tăng giảm liên tục của một đại lượng theo thời gian qua các năm học.
C. Giá trị trung bình cộng của tất cả các số liệu có trong bảng thống kê ban đầu.
D. Khoảng cách giữa giá trị lớn nhất và giá trị nhỏ nhất của dãy số liệu thống kê.
Đáp án: A
Giải thích: Biểu đồ hình quạt tròn chia một hình tròn thành các phần tương ứng với tỉ lệ phần trăm hoặc tần số tương đối, rất thích hợp để biểu diễn cơ cấu tỉ lệ.

5. Trong Excel, hàm nào dùng để đếm số ô trong một vùng có giá trị bằng một số cho trước?
A. SUM
B. AVERAGE
C. MAX
D. COUNTIF
Đáp án: D
Giải thích: Hàm COUNTIF đếm số ô thoả điều kiện, ví dụ COUNTIF(A1:A10; 8) cho số lần điểm $8$ xuất hiện. SUM là hàm tính tổng, AVERAGE tính trung bình, MAX tìm giá trị lớn nhất.

6. Một bảng tần số có điểm $8$ xuất hiện $4$ lần trong tổng số $10$ bạn. Tần số tương đối của điểm $8$ là
A. $4\%$
B. $25\%$
C. $40\%$
D. $80\%$
Đáp án: C
Giải thích: Tần số tương đối bằng $\frac{4}{10} = 0,4 = 40\%$.
