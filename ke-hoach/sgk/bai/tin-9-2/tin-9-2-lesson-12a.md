---
id: tin-9-2-lesson-12a
title: Sử dụng hàm IF
nguon: gemini
timanh: spreadsheet IF function; Excel IF formula
images:
  - Microsoft Office Excel (2013–2019).svg | Logo Microsoft Excel 2013-2019
  - Closeup of Excel Spreadsheet template to track printouts (29911005444).jpg | Mẫu bảng tính Excel theo dõi bản in
  - Microsoft Excel Shortcut Keys.jpg | Các phím tắt trong Microsoft Excel
videos:
  - Zzvac6JaYbQ | Bài giảng cùng bài trên YouTube.
---
## Mục tiêu
- Hiểu công dụng của hàm IF trong bảng tính điện tử.
- Viết đúng cú pháp hàm IF và vận dụng vào bài toán xếp loại, đánh giá đơn giản.

## Kiến thức cần nhớ
Em hãy tưởng tượng bảng điểm của lớp: bạn nào từ 8 điểm trở lên thì ghi "Tốt", dưới 8 thì ghi "Cần cố gắng". Thay vì ngồi gõ từng ô, em có thể để máy tính tự làm bằng hàm IF.

- Hàm IF dùng để kiểm tra một điều kiện, rồi trả về một giá trị nếu điều kiện đúng và một giá trị khác nếu điều kiện sai.
- Cú pháp: =IF(điều_kiện, giá_trị_đúng, giá_trị_sai).
- Điều kiện thường là phép so sánh: lớn hơn, nhỏ hơn, bằng, khác.
- Giá trị trả về có thể là số, chữ (đặt trong dấu nháy kép) hoặc công thức khác.
- Nếu điều kiện đúng, máy tính lấy giá trị thứ hai; nếu sai, lấy giá trị thứ ba.
- Có thể lồng nhiều hàm IF để xử lí nhiều mức khác nhau, nhưng cần viết cẩn thận để không nhầm.

## Ví dụ
**Ví dụ 1.** Ô C2 chứa điểm 8.5. Em muốn ghi "Đạt" nếu điểm từ 8 trở lên, ngược lại ghi "Chưa đạt".
Bước 1. Xác định điều kiện: C2>=8.
Bước 2. Giá trị khi đúng: "Đạt". Giá trị khi sai: "Chưa đạt".
Bước 3. Viết công thức: =IF(C2>=8,"Đạt","Chưa đạt"). Kết quả hiện ra là Đạt.

**Ví dụ 2.** Ô D2 chứa số lượng 3. Em muốn ghi "Có" nếu D2 lớn hơn 0, ghi "Không" nếu bằng 0.
Bước 1. Điều kiện: D2>0.
Bước 2. Công thức: =IF(D2>0,"Có","Không"). Kết quả là Có.

## Dễ nhầm
- Quên dấu nháy kép khi giá trị trả về là chữ, ví dụ viết Đạt mà không có "Đạt".
- Viết sai thứ tự: đặt giá trị sai trước, giá trị đúng sau.
- Dùng dấu chấm phẩy thay dấu phẩy phân cách các phần trong công thức (tùy máy, nhưng cần thống nhất theo máy đang dùng).
- Nhầm điều kiện "lớn hơn hoặc bằng" với "lớn hơn".

## Tóm tắt
- Hàm IF kiểm tra điều kiện và trả về một trong hai giá trị.
- Cú pháp: =IF(điều_kiện, giá_trị_đúng, giá_trị_sai).
- Giá trị chữ phải đặt trong dấu nháy kép.
- Có thể lồng nhiều IF để xử lí nhiều mức.

## Câu hỏi
1. Hàm IF dùng để làm gì?
A. Tính tổng các ô được chọn.
B. Kiểm tra điều kiện và trả về một trong hai giá trị.
C. Đếm các ô thỏa mãn điều kiện.
D. Sắp xếp dữ liệu trong bảng.
Đáp án: B
Giải thích: Hàm IF kiểm tra điều kiện, nếu đúng trả về giá trị thứ hai, nếu sai trả về giá trị thứ ba.

2. Cú pháp đúng của hàm IF là gì?
A. =IF(giá_trị_đúng, điều_kiện, giá_trị_sai)
B. =IF(điều_kiện, giá_trị_sai, giá_trị_đúng)
C. =IF(điều_kiện, giá_trị_đúng, giá_trị_sai)
D. =IF(giá_trị_sai, giá_trị_đúng, điều_kiện)
Đáp án: C
Giải thích: Hàm IF có ba phần theo thứ tự: điều kiện, giá trị khi đúng, giá trị khi sai.

3. Ô A1 chứa 6. Công thức =IF(A1>=5,"Đạt","Chưa đạt") cho kết quả nào?
A. Đạt
B. Chưa đạt
C. 6
D. Lỗi công thức
Đáp án: A
Giải thích: A1 bằng 6, lớn hơn hoặc bằng 5 nên điều kiện đúng, trả về "Đạt".

4. Khi giá trị trả về là chữ, em cần viết thế nào?
A. Viết chữ bình thường, không cần dấu.
B. Đặt chữ trong dấu ngoặc đơn.
C. Đặt chữ trong dấu nháy kép.
D. Đặt chữ trong dấu ngoặc vuông.
Đáp án: C
Giải thích: Giá trị chữ trong công thức phải đặt trong dấu nháy kép để máy hiểu là văn bản.
