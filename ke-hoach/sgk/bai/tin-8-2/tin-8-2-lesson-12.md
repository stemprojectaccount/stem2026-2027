---
id: tin-8-2-lesson-12
title: Từ thuật toán đến chương trình
timanh: Scratch programming; algorithm flowchart
images:
  - Python logo (icon only).svg | Logo ngôn ngữ lập trình Python
  - Python Code.png | Một đoạn mã lệnh Python
  - CPT-TheoryOfComp-Binary-Search-Python.png | Script tìm kiếm nhị phân bằng Python
  - Fibonnacci-Python.png | Dãy Fibonacci viết bằng Python
  - Python Turtle Graphics example.png | Ví dụ đồ hoạ Turtle bằng Python
  - Python sul Terminale.jpg | Python chạy trên màn hình terminal
  - Python, schema toku kodu v 1.png | Sơ đồ thông dịch mã Python
  - Java code demonstrating source-code abilities.jpg | Ảnh chụp đoạn mã nguồn Java
videos:
  - G22HvXgNx1Q | Bài giảng đi từ lời kể tình huống đến thuật toán rồi đến chương trình Scratch.
  - f57-AVWDs6w | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Mô tả được một kịch bản đơn giản dưới dạng thuật toán.
- Chuyển được thuật toán thành chương trình Scratch và hiểu chương trình là dãy các lệnh.

## Kiến thức cần nhớ
Em muốn làm chương trình Scratch có chú mèo bán vở. Mèo hỏi em mua mấy quyển rồi nói số tiền phải trả. Nếu kéo khối lệnh ngay, em dễ rối vì chưa rõ việc nào làm trước, việc nào làm sau. Nên đi qua ba bước.

**Bước 1. Viết kịch bản.** Kể bằng lời những gì sẽ xảy ra: ai hỏi, em nhập gì, nhân vật làm gì.

**Bước 2. Viết thuật toán.** Thuật toán là dãy các chỉ dẫn rõ ràng, có thứ tự, cho biết cách đi từ đầu vào đến đầu ra. Em có thể liệt kê từng bước hoặc vẽ sơ đồ khối.

**Bước 3. Viết chương trình.** Chương trình là dãy các lệnh điều khiển máy tính thực hiện thuật toán. Các lệnh phải viết bằng một ngôn ngữ lập trình.

| | Thuật toán | Chương trình |
|---|---|---|
| Dành cho ai | Con người đọc để hiểu cách làm | Máy tính thực hiện |
| Viết bằng gì | Lời nói hằng ngày, sơ đồ khối | Ngôn ngữ lập trình như Scratch, Python |
| Yêu cầu | Rõ ràng, đúng thứ tự | Đúng quy tắc của ngôn ngữ lập trình |

Cùng một thuật toán có thể viết thành chương trình ở nhiều ngôn ngữ lập trình khác nhau.

Viết xong, em chạy thử với vài giá trị đã biết kết quả. Nếu máy cho kết quả khác, em xem lại thuật toán trước, rồi xem lại từng lệnh.

## Ví dụ
**Ví dụ 1.** Mèo bán vở, mỗi quyển giá 8000 đồng.
Thuật toán:
1. Nhập số quyển vở.
2. Tính số tiền bằng số quyển nhân với 8000.
3. Thông báo số tiền.

Chương trình Scratch:
1. Khối bắt đầu khi bấm vào lá cờ xanh.
2. Khối hỏi "Bạn mua mấy quyển vở?" và đợi.
3. Khối đặt biến Tiền thành trả lời nhân 8000.
4. Khối nói Tiền.

Chạy thử với 5 quyển, mèo phải nói 40000.

**Ví dụ 2.** Mèo vẽ hình vuông có cạnh 100 bước.
Thuật toán: đặt bút, sau đó làm 4 lần việc "đi 100 bước rồi quay phải 90 độ", cuối cùng nhấc bút.
Chương trình Scratch: dùng nhóm lệnh Bút vẽ, khối lặp lại 4, bên trong có khối di chuyển 100 bước và khối xoay phải 90 độ.

## Dễ nhầm
- Coi thuật toán và chương trình là một. Thuật toán là cách làm, chương trình là cách làm đó được viết bằng ngôn ngữ máy tính hiểu được.
- Đảo thứ tự các bước. Nếu tính tiền trước khi hỏi số quyển vở thì kết quả sẽ sai.

## Tóm tắt
- Kịch bản kể điều muốn xảy ra, thuật toán nêu các bước, chương trình là dãy lệnh.
- Một thuật toán có thể viết bằng nhiều ngôn ngữ lập trình.
- Luôn chạy thử với giá trị đã biết trước kết quả.

## Câu hỏi
1. Phát biểu nào đúng về chương trình máy tính?
A. Là lời kể về những gì nhân vật sẽ làm trên màn hình
B. Là sơ đồ khối vẽ trên giấy để con người đọc
C. Là dãy lệnh điều khiển máy tính thực hiện một thuật toán
D. Là kết quả hiện ra sau khi máy tính làm xong việc
Đáp án: C
Giải thích: Chương trình gồm các lệnh viết bằng ngôn ngữ lập trình để máy tính thực hiện. Lời kể là kịch bản, sơ đồ khối là cách mô tả thuật toán.

2. Các bước tính chu vi hình chữ nhật bị xáo trộn: (1) Thông báo chu vi; (2) Nhập chiều dài, chiều rộng; (3) Lấy tổng chiều dài và chiều rộng nhân với 2. Thứ tự nào đúng?
A. 2, 3, 1
B. 1, 2, 3
C. 3, 2, 1
D. 2, 1, 3
Đáp án: A
Giải thích: Phải có số đo trước rồi mới tính được chu vi. Tính xong mới có kết quả để thông báo.

3. Trong chương trình mèo bán vở giá 8000 đồng một quyển, em nhập số 6. Mèo sẽ nói gì?
A. 8006
B. 14000
C. 40000
D. 48000
Đáp án: D
Giải thích: Số tiền bằng $6 \times 8000 = 48000$.

4. Huy có thuật toán đúng và đã viết bằng Scratch. Nay Huy muốn có chương trình viết bằng Python. Huy cần làm gì?
A. Nghĩ lại một thuật toán hoàn toàn khác
B. Giữ thuật toán, viết lại các lệnh theo quy tắc của Python
C. Đổi tên tệp chương trình Scratch thành tên mới
D. Chép nguyên lời kịch bản vào Python rồi chạy
Đáp án: B
Giải thích: Thuật toán không phụ thuộc ngôn ngữ lập trình. Khi đổi ngôn ngữ, em chỉ viết lại các lệnh.
