---
id: toan-7-2-lesson-30
title: Làm quen với xác suất của biến cố
images:
  - Dice 1-6.svg | Nếu xúc xắc cân đối và đồng chất thì mỗi mặt có cùng khả năng xuất hiện khi gieo ngẫu nhiên.
  - Dice-prob-1.svg | Sơ đồ xác suất khi gieo xúc xắc
  - Dice-prob-3.svg | Hình minh họa xác suất gieo xúc xắc
  - Dice Distribution (bar).svg | Biểu đồ xác suất tổng hai xúc xắc
videos:
  - 2Ao7dA5BIzk | Tìm xác suất trong những thí nghiệm có các kết quả đồng khả năng.
  - UJVoGsyR-KM | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-7-tap-hai.4700015846
---
## Mục tiêu
- Hiểu ý nghĩa của xác suất và hai giá trị đặc biệt 0, 1.
- Tính xác suất trong một số thí nghiệm đơn giản có kết quả đồng khả năng.

## Kiến thức cần nhớ
Hai hộp đều có thẻ xanh và thẻ vàng. Hộp thứ nhất có 9 thẻ xanh và 1 thẻ vàng, hộp thứ hai chỉ có 1 thẻ xanh và 9 thẻ vàng. Rút một thẻ ngẫu nhiên từ mỗi hộp, em có thể gặp thẻ xanh ở cả hai, nhưng khả năng này lớn hơn ở hộp thứ nhất.

**Xác suất** là số từ 0 đến 1 dùng để đo khả năng xảy ra của một biến cố. Biến cố chắc chắn có xác suất 1. Biến cố không thể có xác suất 0. Xác suất càng lớn thì biến cố càng có nhiều khả năng xảy ra.

Khi có $n$ kết quả đồng khả năng và mỗi lần thử chỉ cho một trong những kết quả đó, xác suất của từng kết quả là $\frac1n$. Nếu có $k$ kết quả làm biến cố xảy ra, xác suất của biến cố bằng $\frac kn$.

Muốn dùng cách đếm này, hãy kiểm tra các kết quả được đếm có cùng khả năng xuất hiện hay không. Hai màu thẻ không nhất thiết có cùng khả năng được chọn.

## Ví dụ
**Ví dụ 1.** Có 10 thẻ giống nhau về hình dạng và kích thước, ghi các số từ 1 đến 10. Trộn đều rồi rút ngẫu nhiên một thẻ. Tính xác suất rút được số chia hết cho 3.

- Mỗi thẻ có cơ hội như nhau. Có 10 kết quả đồng khả năng.
- Các số thỏa mãn là 3, 6, 9. Xác suất cần tìm bằng $\frac3{10}=0{,}3$.

**Ví dụ 2.** Gieo ngẫu nhiên một xúc xắc cân đối, đồng chất có sáu mặt ghi từ 1 đến 6. So sánh khả năng ra số 5 với khả năng ra số lớn hơn 4.

- Chỉ một mặt ghi số 5 nên xác suất ra số 5 là $\frac16$.
- Có hai mặt ghi số lớn hơn 4 là 5 và 6 nên xác suất tương ứng là $\frac26=\frac13$. Biến cố thứ hai có xác suất gấp đôi biến cố thứ nhất.

## Dễ nhầm
- Có hai cách gọi kết quả như “xanh” và “vàng” chưa đủ để kết luận mỗi màu có xác suất $\frac12$.
- Xác suất $\frac12$ không bảo đảm cứ hai lần thử thì biến cố xảy ra đúng một lần.

## Tóm tắt
- Xác suất nằm trong khoảng từ 0 đến 1, kể cả hai đầu.
- Kiểm tra tính đồng khả năng trước khi đếm.
- Chia số kết quả thuận lợi cho tổng số kết quả đồng khả năng.

## Câu hỏi
1. Biến cố chắc chắn có xác suất nào?
A. 0
B. $\frac12$
C. 1
D. 2
Đáp án: C
Giải thích: Mọi kết quả đều làm biến cố xảy ra.

2. Rút đều ngẫu nhiên một trong 8 thẻ ghi số từ 1 đến 8. Xác suất rút được thẻ 6 bằng bao nhiêu?
A. $\frac18$
B. $\frac68$
C. $\frac12$
D. 1
Đáp án: A
Giải thích: Chỉ một trong tám thẻ ghi số 6.

3. Trong 12 thẻ đồng khả năng được chọn có 9 thẻ xanh. Xác suất chọn được thẻ xanh là bao nhiêu?
A. $\frac14$
B. $\frac13$
C. $\frac12$
D. $\frac34$
Đáp án: D
Giải thích: $\frac9{12}=\frac34$.

4. Giá trị nào không thể là xác suất?
A. $0{,}9$
B. $1{,}1$
C. 0
D. $\frac57$
Đáp án: B
Giải thích: $1{,}1>1$ nên nằm ngoài miền giá trị của xác suất.

