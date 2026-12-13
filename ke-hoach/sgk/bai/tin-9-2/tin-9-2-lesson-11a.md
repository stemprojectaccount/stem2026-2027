---
id: tin-9-2-lesson-11a
title: Sử dụng hàm SUMIF
nguon: gemini
timanh: SUMIF function spreadsheet; conditional sum Excel
images:
  - Excel errors.PNG | Bảng liệt kê lỗi trong Excel
  - Excel chart.PNG | Biểu đồ hàm y = x² làm trong Excel
  - Office Excel 2007 logo.svg | Logo Microsoft Office Excel 2007
videos:
  - qmLxP6r52_w | Bài giảng cùng bài trên YouTube.
---
## Mục tiêu
- Hiểu công dụng của hàm SUMIF: tính tổng các ô thỏa một điều kiện.
- Viết đúng cú pháp hàm SUMIF và áp dụng vào bảng tính thực tế.

## Kiến thức cần nhớ
Em có bảng chi tiêu gia đình, muốn biết tổng tiền đã chi cho "Ăn uống" là bao nhiêu. Thay vì cộng tay từng ô, em dùng hàm SUMIF.

- Hàm SUMIF dùng để tính tổng các giá trị trong một vùng, chỉ với những ô thỏa mãn điều kiện cho trước.
- Cú pháp: **=SUMIF(range, criteria, [sum_range])**
  - **range**: vùng chứa điều kiện cần kiểm tra.
  - **criteria**: điều kiện (số, chữ, biểu thức so sánh).
  - **sum_range**: vùng chứa giá trị cần cộng (có thể bỏ qua nếu trùng với range).
- Điều kiện dạng chữ đặt trong dấu ngoặc kép, ví dụ "Ăn uống".
- Điều kiện so sánh đặt trong ngoặc kép, ví dụ ">500000".
- Khi bỏ qua sum_range, hàm cộng chính các ô trong range thỏa điều kiện.

## Ví dụ
**Ví dụ 1.** Bảng có cột A là Loại chi (từ A2 đến A10), cột B là Số tiền (từ B2 đến B10). Tính tổng tiền loại "Ăn uống".
Bước 1. Chọn ô cần hiện kết quả, ví dụ E2.
Bước 2. Gõ =SUMIF(A2:A10,"Ăn uống",B2:B10).
Bước 3. Nhấn Enter, kết quả là tổng các số tiền ở cột B ứng với ô "Ăn uống" ở cột A.

**Ví dụ 2.** Tính tổng các khoản chi lớn hơn 500000 trong cột B.
Bước 1. Chọn ô kết quả.
Bước 2. Gõ =SUMIF(B2:B10,">500000").
Bước 3. Nhấn Enter. Vì range và sum_range trùng nhau nên chỉ cần một vùng.

## Dễ nhầm
- Quên đặt điều kiện chữ trong dấu ngoặc kép.
- Nhầm thứ tự: range (vùng điều kiện) đứng trước, sum_range (vùng tính tổng) đứng sau.
- Nghĩ SUMIF đếm số ô, thực ra nó tính tổng giá trị. Muốn đếm thì dùng COUNTIF.
- Điều kiện ">500000" phải viết trong ngoặc kép, không viết >500000 trần.

## Tóm tắt
- SUMIF tính tổng có điều kiện.
- Cú pháp: =SUMIF(range, criteria, [sum_range]).
- Điều kiện chữ và điều kiện so sánh đều đặt trong ngoặc kép.
- Phân biệt SUMIF (tính tổng) với COUNTIF (đếm).

## Câu hỏi
1. Hàm SUMIF dùng để làm gì?
A. Đếm số ô thỏa điều kiện.
B. Tính tổng các ô thỏa điều kiện.
C. Tìm giá trị lớn nhất.
D. Sắp xếp dữ liệu.
Đáp án: B
Giải thích: SUMIF tính tổng các giá trị trong vùng chỉ với những ô thỏa mãn điều kiện.

2. Cú pháp đúng của hàm SUMIF là gì?
A. =SUMIF(criteria, range, sum_range)
B. =SUMIF(sum_range, range, criteria)
C. =SUMIF(range, criteria, [sum_range])
D. =SUMIF(range, sum_range, criteria)
Đáp án: C
Giải thích: Thứ tự đúng là range (vùng điều kiện), criteria (điều kiện), sum_range (vùng tính tổng, có thể bỏ qua).

3. Muốn tính tổng số tiền chi cho loại "Đi lại" ở cột A, số tiền ở cột B (A2:A10, B2:B10), em viết công thức nào?
A. =SUMIF(A2:A10,"Đi lại",B2:B10)
B. =SUMIF(B2:B10,"Đi lại",A2:A10)
C. =SUMIF(A2:A10,B2:B10,"Đi lại")
D. =SUMIF("Đi lại",A2:A10,B2:B10)
Đáp án: A
Giải thích: Vùng điều kiện là cột A, điều kiện là "Đi lại" trong ngoặc kép, vùng tính tổng là cột B.

4. Công thức =SUMIF(B2:B10,">500000") thực hiện điều gì?
A. Đếm các ô ở cột B lớn hơn 500000.
B. Tính tổng các ô ở cột B lớn hơn 500000.
C. Tính tổng tất cả các ô ở cột B.
D. Tìm ô lớn hơn 500000 đầu tiên.
Đáp án: B
Giải thích: Vì bỏ qua sum_range nên hàm cộng chính các ô trong vùng B2:B10 thỏa điều kiện lớn hơn 500000.
