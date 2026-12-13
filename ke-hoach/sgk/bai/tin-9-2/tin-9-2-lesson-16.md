---
id: tin-9-2-lesson-16
title: Thực hành: Lập chương trình máy tính
timanh: Scratch programming blocks; if else flowchart
images:
  - Python Code.png | Ảnh minh họa đoạn mã Python
  - Python Turtle Graphics example.png | Ví dụ đồ họa Turtle bằng Python
  - CPT-TheoryOfComp-Binary-Search-Python.png | Mã Python thuật toán tìm kiếm nhị phân
videos:
  - PiSxWM6e8v4 | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Lập được một chương trình đơn giản theo đủ bốn bước giao bài toán cho máy tính.
- Biết chọn dữ liệu chạy thử để tìm lỗi.

## Kiến thức cần nhớ
Câu lạc bộ đặt in áo. Mỗi áo giá 90 nghìn đồng, đặt từ 20 áo trở lên thì mỗi áo chỉ còn 80 nghìn đồng. Em viết chương trình để nhập số áo là biết ngay số tiền.

Bài này dùng Scratch. Tên khối có thể khác đôi chút tuỳ phiên bản.

**Ba cấu trúc điều khiển**

| Cấu trúc | Khi nào dùng | Khối trong Scratch |
|---|---|---|
| Tuần tự | Các việc làm lần lượt | Các khối ghép nối từ trên xuống |
| Rẽ nhánh | Phải chọn theo điều kiện | nếu… thì… nếu không thì… |
| Lặp | Một việc làm nhiều lần | lặp lại, lặp lại cho đến khi |

**Biến** lưu dữ liệu trong lúc chương trình chạy. Đặt tên biến theo ý nghĩa, như **số áo**, **tiền**, **tổng**.

**Thứ tự làm**
- Viết ra giấy đầu vào, đầu ra và thuật toán trước khi kéo khối.
- Ghép từng phần nhỏ rồi chạy thử ngay, đừng đợi xong hết.
- Chuẩn bị vài bộ dữ liệu đã tính tay. Nhớ thử cả giá trị nằm sát mốc của điều kiện.

## Ví dụ
**Ví dụ 1.** Chương trình tính tiền in áo.
Bước 1. Đầu vào: số áo. Đầu ra: số tiền, tính theo nghìn đồng.
Bước 2. Thuật toán: nhập số áo. Nếu số áo nhỏ hơn 20 thì tiền bằng số áo nhân 90, nếu không thì tiền bằng số áo nhân 80. Báo số tiền.
Bước 3. Ghép khối theo thứ tự: khi bấm vào cờ xanh; hỏi "Đặt bao nhiêu áo?" và đợi; đặt **số áo** thành trả lời; một khối rẽ nhánh để tính **tiền**; nói **tiền**.
Bước 4. Chạy thử: 10 áo phải ra 900, 19 áo ra 1710, 20 áo ra 1600.

**Ví dụ 2.** Tính trung bình số bước chân mỗi ngày trong 7 ngày.
Bước 1. Đặt **tổng** thành 0. Lệnh này đứng trước vòng lặp.
Bước 2. Lặp lại 7 lần: hỏi số bước của một ngày rồi cộng câu trả lời vào **tổng**.
Bước 3. Sau vòng lặp, báo kết quả **tổng** chia cho 7.
Bước 4. Thử với 1, 2, 3, 4, 5, 6, 7. Tổng là 28, trung bình phải là 4.

## Dễ nhầm
- Để lệnh đặt **tổng** thành 0 nằm trong vòng lặp. Khi đó các số đã cộng bị xoá, chỉ còn số cuối.
- Chỉ thử một bộ dữ liệu. Chương trình đúng với 10 áo vẫn có thể sai với 20 áo.

## Tóm tắt
- Xác định đầu vào, đầu ra và thuật toán trước, ghép khối sau.
- Chương trình kết hợp ba cấu trúc tuần tự, rẽ nhánh và lặp.
- Chạy thử nhiều bộ dữ liệu, nhất là giá trị sát mốc, rồi sửa lỗi.

## Câu hỏi
1. Vì sao nên chạy thử chương trình tính tiền áo với cả 19 áo và 20 áo?
A. Vì hai số này nằm ngay hai bên mốc đổi giá
B. Vì đây là hai số lớn nhất mà máy nhận được
C. Vì hai số này luôn cho cùng một kết quả
D. Vì Scratch chỉ nhận các số có hai chữ số
Đáp án: A
Giải thích: Giá đổi từ 20 áo trở lên. Nếu viết nhầm điều kiện thành "nhỏ hơn hoặc bằng 20" thì chỉ khi thử 20 áo em mới thấy kết quả sai.

2. Nhập 25 áo, chương trình ở Ví dụ 1 báo số tiền nào, tính theo nghìn đồng?
A. 2250
B. 1800
C. 2500
D. 2000
Đáp án: D
Giải thích: 25 không nhỏ hơn 20 nên tính theo giá 80. Ta có $25 \times 80 = 2000$.

3. Ở Ví dụ 2, một bạn để lệnh đặt tổng thành 0 ở đầu vòng lặp. Nhập lần lượt 1, 2, 3, 4, 5, 6, 7 thì máy báo trung bình là bao nhiêu?
A. 4
B. 1
C. 7
D. 28
Đáp án: B
Giải thích: Mỗi lần lặp, tổng về 0 rồi mới cộng số vừa nhập. Sau lần cuối tổng chỉ bằng 7, nên kết quả là $7 : 7 = 1$.

4. Em muốn máy hỏi lại mỗi khi người dùng nhập số áo không lớn hơn 0. Nên thêm gì vào chương trình?
A. Một khối nói để nhắc người dùng nhập cho đúng
B. Một khối rẽ nhánh kiểm tra số áo đúng một lần
C. Một vòng lặp hỏi cho đến khi số áo lớn hơn 0
D. Một vòng lặp hỏi số áo đúng 10 lần rồi dừng
Đáp án: C
Giải thích: Không biết trước người dùng nhập sai mấy lần, nên dùng vòng lặp có điều kiện dừng là số áo lớn hơn 0.
