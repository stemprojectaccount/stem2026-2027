---
id: toan-8-2-item-036
title: Mô tả thí nghiệm ngẫu nhiên với phần mềm Excel
nguon: gemini
timanh: excel software; random experiment
images:
  - Hoja de calculo.jpg | Màn hình máy tính hiển thị bảng tính Excel giúp tạo số ngẫu nhiên nhanh chóng cho bài toán xác suất.
  - QWERTY keyboard.jpg | Bàn phím máy tính dùng để nhập các hàm tính toán và mô tả thí nghiệm ngẫu nhiên trong Excel.
videos:
  - 2_W9WlVPizs | Mô tả thí nghiệm ngẫu nhiên bằng Excel (Education).
  - TrVwa0O78LY | Mô tả thí nghiệm ngẫu nhiên bằng Excel, Toán 8 KNTT (Cô giáo vùng cao).
---
## Mục tiêu
- Biết cách sử dụng phần mềm Excel để mô tả và thực hiện các thí nghiệm ngẫu nhiên đơn giản.
- Hiểu cách tạo số ngẫu nhiên trong Excel để giải quyết các bài toán xác suất thực tế.

## Kiến thức cần nhớ
Khi em muốn tung một đồng xu hoặc gieo một con xúc xắc trên máy tính để làm bài tập xác suất, em có thể dùng phần mềm Excel rất nhanh chóng.

- Hàm RAND() trong Excel giúp em tạo ra các số ngẫu nhiên lớn hơn hoặc bằng $0$ và nhỏ hơn $1$.
- Hàm RANDBETWEEN(bottom, top) giúp em tạo ra các số nguyên ngẫu nhiên nằm trong khoảng từ số dưới đến số trên.
- Em có thể dùng tính năng Copy và Paste Value để cố định các số ngẫu nhiên vừa tạo ra mà không bị thay đổi mỗi khi tính toán lại.
**Mô phỏng tung đồng xu.** Gõ =RANDBETWEEN(0,1) với quy ước 0 là sấp, 1 là ngửa. Kéo ô xuống 100 hàng để mô phỏng 100 lần tung.

**Mô phỏng gieo xúc xắc.** Gõ =RANDBETWEEN(1,6). Với hai xúc xắc, tổng hai mặt là =RANDBETWEEN(1,6)+RANDBETWEEN(1,6).

**Đếm và tính xác suất thực nghiệm.**
- Đếm số lần xuất hiện một kết quả bằng hàm COUNTIF, ví dụ =COUNTIF(A1:A100,6).
- Xác suất thực nghiệm bằng số lần kết quả xuất hiện chia cho tổng số lần thực hiện.
- Số lần làm càng lớn thì xác suất thực nghiệm thường càng gần xác suất lí thuyết.

**Lưu ý.** Mỗi lần bảng tính tính lại (bấm F9 hoặc sửa một ô) các số ngẫu nhiên đổi theo. Muốn giữ kết quả, copy rồi dán dưới dạng Paste Values.

## Ví dụ
**Ví dụ 1.** Em hãy mô phỏng việc gieo một con xúc xắc cân đối $6$ mặt bằng hàm trong Excel.
Bước 1. Em mở bảng tính Excel và chọn một ô bất kỳ để nhập công thức.
Bước 2. Em gõ vào ô đó công thức =RANDBETWEEN(1, 6) rồi nhấn phím Enter.
**Ví dụ 2.** Gieo $100$ lần một xúc xắc, kết quả nằm ở cột A. Dùng =COUNTIF(A1:A100,6) được $15$. Tính xác suất thực nghiệm của biến cố "gieo được mặt 6".
- Xác suất thực nghiệm là $\frac{15}{100}=0,15$.
- Xác suất lí thuyết là $\frac16\approx0,167$. Hai số gần nhau; nếu gieo nhiều lần hơn thì thường gần hơn.
**Ví dụ 3.** Mô phỏng tung hai đồng xu $50$ lần để tính xác suất hai đồng cùng ngửa.
- Ở hai cột A và B gõ =RANDBETWEEN(0,1), kéo xuống 50 hàng.
- Ở cột C gõ =A1*B1 và kéo xuống: kết quả 1 khi cả hai đều ngửa. Dùng =COUNTIF(C1:C50,1), chia cho $50$ để được xác suất thực nghiệm. Xác suất lí thuyết là $\frac14=0,25$.

## Dễ nhầm
- Nhầm lẫn giữa hàm RAND() tạo số thập phân từ $0$ đến dưới $1$ và hàm RANDBETWEEN tạo số nguyên trong khoảng cho trước.

## Tóm tắt
- Phần mềm Excel hỗ trợ tạo số ngẫu nhiên rất tiện lợi cho các thí nghiệm.
- Dùng hàm RANDBETWEEN để mô phỏng các trò chơi như gieo xúc xắc hoặc tung đồng xu.

## Câu hỏi
1. Khi em muốn tạo ra một số nguyên ngẫu nhiên từ $1$ đến $6$ để mô phỏng việc gieo xúc xắc trong Excel, em sẽ dùng hàm nào sau đây?
A. Hàm RANDBETWEEN(1, 6)
B. Hàm RAND()nhân với sáu
C. Hàm AVERAGE từ một đến sáu
D. Hàm SUM của các số từ một đến sáu
Đáp án: A
Giải thích: Hàm RANDBETWEEN(bottom, top) dùng để trả về một số nguyên ngẫu nhiên nằm giữa hai số cho trước, nên để mô phỏng xúc xắc $6$ mặt ta dùng RANDBETWEEN(1, 6).

2. Công thức nào sau đây trong Excel tạo ra một số thập phân ngẫu nhiên lớn hơn hoặc bằng $0$ và nhỏ hơn $1$?
A. Hàm RANDBETWEEN(0, 1)
B. Hàm RAND()không có đối số
C. Hàm MIN từ số không đến một
D. Hàm MAX của khoảng không một
Đáp án: B
Giải thích: Hàm RAND() trong Excel không cần nhận đối số và luôn trả về một số thực ngẫu nhiên lớn hơn hoặc bằng $0$ và nhỏ hơn $1$.

3. Để đếm số lần xuất hiện của một kết quả cụ thể sau khi đã tạo bảng số liệu mô phỏng thí nghiệm ngẫu nhiên bằng Excel, em dùng hàm nào?
A. Hàm tính tổng giá trị SUM
B. Hàm đếm theo điều kiện COUNTIF
C. Hàm sắp xếp dữ liệu là SORT
D. Hàm tìm giá trị lớn nhất MAX
Đáp án: B
Giải thích: Hàm COUNTIF trong Excel dùng để đếm số lượng các ô trong một vùng thỏa mãn một điều kiện cho trước, rất hữu ích khi thống kê kết quả thí nghiệm.

4. Sau khi dùng hàm tạo số ngẫu nhiên trong Excel, nếu em bấm phím F9 thì điều gì sẽ xảy ra với các số ngẫu nhiên đó?
A. Các số ngẫu nhiên đó sẽ tự động xóa sạch
B. Các số ngẫu nhiên đó sẽ được tính toán và đổi mới
C. Máy tính sẽ tắt nguồn và khởi động lại ngay lập tức
D. Bảng tính sẽ tự động in ra máy in của phòng học
Đáp án: B
Giải thích: Trong Excel, khi em nhấn phím F9, bảng tính sẽ được tính toán lại hoàn toàn và các hàm sinh số ngẫu nhiên như RAND() hay RANDBETWEEN sẽ tạo ra các giá trị mới.
5. Cột A chứa kết quả gieo xúc xắc ở các ô A1 đến A100. Công thức nào đếm số lần xuất hiện mặt 6?
A. =RAND()
B. =SUM(A1:A100)
C. =COUNTIF(A1:A100,6)
D. =RANDBETWEEN(1,6)
Đáp án: C
Giải thích: COUNTIF đếm số ô thoả điều kiện bằng 6.
6. Gieo $200$ lần, mặt 6 xuất hiện $30$ lần. Xác suất thực nghiệm của mặt 6 là bao nhiêu?
A. $0,3$
B. $6$
C. $0,015$
D. $0,15$
Đáp án: D
Giải thích: $\frac{30}{200}=0,15$.
