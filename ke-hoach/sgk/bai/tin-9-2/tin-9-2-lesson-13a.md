---
id: tin-9-2-lesson-13a
title: Hoàn thiện bảng tính quản lí tài chính gia đình
nguon: gemini
timanh: spreadsheet family budget; Excel budget table
images:
  - 20250425 Radar chart example.svg | Ví dụ về biểu đồ radar
  - 20260531 WAFFLE CHART SVG example.svg | Ví dụ biểu đồ waffle 10x10
  - 20230606 Composite of bar chart (Sankey diagram), bubble chart, pie chart - all showing same data.svg | Biểu đồ cột, bong bóng và tròn cùng dữ liệu
videos:
  - eGaCk0FrbPo | Bài giảng cùng bài trên YouTube.
---
## Mục tiêu
- Biết cách hoàn thiện một bảng tính quản lí tài chính gia đình: nhập dữ liệu, dùng công thức, định dạng và kiểm tra kết quả.
- Vận dụng được các hàm đã học (SUM, SUMIF, COUNTIF, IF) và công cụ xác thực dữ liệu để bảng tính hoạt động đúng, dễ đọc.

## Kiến thức cần nhớ
Tình huống: Em giúp bố mẹ lập bảng tính ghi các khoản thu, chi trong tháng để biết gia đình còn lại bao nhiêu tiền.

- Bảng tính quản lí tài chính gia đình thường có các cột: Ngày, Nội dung, Loại (Thu/Chi), Số tiền, Ghi chú.
- Dùng công cụ xác thực dữ liệu (Data Validation) để cột Loại chỉ cho chọn Thu hoặc Chi, tránh nhập sai.
- Dùng SUMIF để tính tổng thu, tổng chi theo từng loại.
- Dùng COUNTIF để đếm số lần một loại giao dịch xuất hiện.
- Dùng IF để tính số tiền còn lại: nếu tổng thu lớn hơn tổng chi thì ghi số dư, ngược lại báo thiếu.
- Định dạng số tiền, kẻ khung, tô màu tiêu đề để bảng dễ nhìn.
- Kiểm tra lại công thức và dữ liệu trước khi hoàn thiện.

## Ví dụ
**Ví dụ 1.** Tính tổng chi trong tháng.
Bước 1. Chọn ô cần hiện kết quả, ví dụ ô E2.
Bước 2. Nhập công thức =SUMIF(C2:C20,"Chi",D2:D20).
Bước 3. Nhấn Enter, kiểm tra kết quả đúng với dữ liệu đã nhập.

**Ví dụ 2.** Tính số dư cuối tháng.
Bước 1. Tính tổng thu vào ô E3 bằng =SUMIF(C2:C20,"Thu",D2:D20).
Bước 2. Ở ô E4 nhập =IF(E3>E2,E3-E2,"Thiếu tiền").
Bước 3. Định dạng số tiền cho các ô kết quả và lưu tệp.

## Dễ nhầm
- Nhầm phạm vi trong SUMIF: vùng điều kiện và vùng tính tổng phải cùng số dòng.
- Quên đặt điều kiện trong dấu ngoặc kép khi là chữ, ví dụ "Thu", "Chi".
- Dùng IF so sánh sai thứ tự, dẫn tới báo số dư không đúng.
- Chưa định dạng cột Số tiền nên số hiện khó đọc.

## Tóm tắt
- Bảng tính tài chính gia đình gồm các cột Ngày, Nội dung, Loại, Số tiền, Ghi chú.
- Dùng Data Validation giới hạn Loại là Thu hoặc Chi.
- Dùng SUMIF tính tổng thu, tổng chi; COUNTIF đếm giao dịch; IF tính số dư.
- Định dạng và kiểm tra lại để hoàn thiện bảng tính.

## Câu hỏi
1. Để cột Loại chỉ cho phép chọn Thu hoặc Chi, em dùng công cụ nào?
A. Data Validation
B. Sort
C. Filter
D. Chart
Đáp án: A
Giải thích: Data Validation giới hạn dữ liệu nhập vào theo danh sách cho trước.

2. Công thức nào tính tổng các khoản chi trong vùng C2:C20 và D2:D20?
A. =COUNTIF(C2:C20,"Chi")
B. =SUMIF(C2:C20,"Chi",D2:D20)
C. =IF(C2:C20,"Chi",D2:D20)
D. =SUM(D2:D20)
Đáp án: B
Giải thích: SUMIF cộng các giá trị ở D khi cột C có giá trị "Chi".

3. Hàm IF dùng để làm gì trong bảng tính tài chính?
A. Đếm số giao dịch
B. Sắp xếp dữ liệu
C. Tính số dư hoặc đưa ra thông báo theo điều kiện
D. Tô màu ô
Đáp án: C
Giải thích: IF trả về một giá trị tùy theo điều kiện đúng hay sai.

4. Việc nào nên làm cuối cùng khi hoàn thiện bảng tính?
A. Xóa dữ liệu đã nhập
B. Đổi tên tệp thành tiếng Anh
C. Kiểm tra công thức và định dạng bảng
D. Tắt máy tính
Đáp án: C
Giải thích: Kiểm tra lại công thức và định dạng giúp bảng tính chính xác, dễ đọc.
