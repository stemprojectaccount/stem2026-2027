---
id: tin-7-1-lesson-8
title: Công cụ hỗ trợ tính toán
timanh: spreadsheet sum function; LibreOffice Calc
images:
  - Aurora electronic calculator DT210 10.jpg | Máy tính Aurora DT210 hiển thị 8 chữ số
  - Mechanical-calculator-Brunsviga-800-02.jpg | Máy tính cơ học Brunsviga 800
  - Casio fx-83ES calculator (front) (minor retouch).jpg | Máy tính Casio fx-83ES hiển thị phép tính
  - Marchant F80 with a leather carry case -power up.jpg | Máy tính Smith Corona Marchant F80
  - USSR. Calculator. Elektronika MK-51. Calculator keyboard.jpg | Máy tính Elektronika MK-51 của Liên Xô
  - Aurora electronic calculator DT210 04.jpg | Bàn phím máy tính Aurora DT210
  - Texas Instruments SR-10 Calculator.jpg | Máy tính bỏ túi Texas Instruments SR-10
videos:
  - huXI3Xk0Wxs | Giảng đúng bài này theo sách Kết nối tri thức, có cách dùng từng hàm.
  - Se2rOiXVfLU | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Viết đúng cú pháp của hàm trong bảng tính.
- Dùng được các hàm SUM, AVERAGE, MAX, MIN, COUNT cho một bảng dữ liệu thật.

## Kiến thức cần nhớ
Lớp 7A có 40 bạn quyên góp sách. Muốn tính tổng, em phải gõ công thức cộng 40 ô liền nhau, vừa dài vừa dễ sót. Với hàm SUM, em chỉ cần viết một dòng ngắn.

**Hàm** là công thức có sẵn trong phần mềm bảng tính. Cách viết chung:

`=TÊN HÀM(tham số)`

- Bắt đầu bằng dấu `=` giống công thức. Tên hàm viết hoa hay viết thường đều được.
- Tham số đặt trong ngoặc tròn. Tham số có thể là số, địa chỉ ô hoặc vùng dữ liệu.
- Nhiều tham số cách nhau bằng dấu phẩy. Một số máy được cài đặt dùng dấu chấm phẩy.

| Hàm | Việc hàm làm |
|---|---|
| SUM | Tính tổng các số |
| AVERAGE | Tính trung bình cộng |
| MAX | Tìm số lớn nhất |
| MIN | Tìm số nhỏ nhất |
| COUNT | Đếm số ô chứa số |

Khi tham số là một vùng, cả năm hàm đều bỏ qua ô trống và ô chứa chữ. Ô chứa số 0 thì vẫn được tính.

**Cách nhập hàm.** Em gõ trực tiếp vào ô như gõ công thức. Nếu quên tên hàm, bấm nút fx cạnh thanh công thức để chọn trong danh sách.

**Sao chép ô chứa hàm** giống sao chép công thức. Ô B7 có `=SUM(B2:B6)`, chép sang C7 thì thành `=SUM(C2:C6)`.

## Ví dụ
**Ví dụ 1.** Vùng C2:C6 ghi số sách của năm tổ: 12, 8, 15, ô trống, 10.
Bước 1. `=SUM(C2:C6)` cho 45.
Bước 2. `=COUNT(C2:C6)` cho 4 vì có một ô trống.
Bước 3. `=AVERAGE(C2:C6)` lấy 45 chia 4, được 11,25.
Bước 4. `=MAX(C2:C6)` cho 15, `=MIN(C2:C6)` cho 8.
Nếu tổ 4 thật sự không góp quyển nào, em phải gõ số 0 vào ô. Khi đó trung bình là 45 chia 5, bằng 9.

**Ví dụ 2.** Tiền quỹ tháng 9 ở vùng B2:B6, tháng 10 ở vùng D2:D6. Tính tổng cả hai tháng.
Bước 1. Hai vùng nằm rời nhau nên dùng hai tham số.
Bước 2. Viết `=SUM(B2:B6,D2:D6)`.

## Dễ nhầm
- Viết `=SUM(C2,C6)` khi cần cả vùng. Dấu phẩy chỉ lấy hai ô C2 và C6, dấu hai chấm mới lấy mọi ô từ C2 đến C6.
- Để ô trống thay cho số 0. COUNT và AVERAGE bỏ qua ô trống nên kết quả khác hẳn.

## Tóm tắt
- Hàm viết theo mẫu: dấu bằng, tên hàm, tham số trong ngoặc tròn.
- SUM tính tổng, AVERAGE tính trung bình, MAX và MIN tìm số lớn nhất, nhỏ nhất, COUNT đếm ô chứa số.
- Ô trống và ô chứa chữ trong vùng không được tính.

## Câu hỏi
1. Công thức nào tính tổng tất cả các số từ ô A1 đến ô A10?
A. =SUM(A1,A10)
B. =SUM(A1-A10)
C. =SUM(A1:A10)
D. SUM(A1:A10)
Đáp án: C
Giải thích: Dấu hai chấm lấy cả vùng. Dấu phẩy chỉ lấy hai ô, còn thiếu dấu bằng thì không phải công thức.

2. Vùng B2:B6 lần lượt chứa 7, 9, ô trống, 8 và chữ "vắng". Hàm =COUNT(B2:B6) cho kết quả nào?
A. 5
B. 3
C. 4
D. 24
Đáp án: B
Giải thích: COUNT chỉ đếm ô chứa số: 7, 9 và 8. Ô trống và ô chữ bị bỏ qua.

3. Một vùng có ba ô số 6, 9, 9 và hai ô trống. Hàm AVERAGE của vùng đó cho kết quả nào?
A. 4,8
B. 9
C. 24
D. 8
Đáp án: D
Giải thích: Tổng là 24, có 3 ô chứa số nên trung bình là 24 : 3 = 8. Ô trống không tính.

4. Cột C ghi thời gian chạy 60 m của từng bạn, tính bằng giây. Hàm nào tìm ra thành tích tốt nhất?
A. MIN
B. MAX
C. SUM
D. COUNT
Đáp án: A
Giải thích: Chạy nhanh nhất là mất ít thời gian nhất, nên cần tìm số nhỏ nhất.
