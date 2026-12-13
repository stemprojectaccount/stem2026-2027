---
id: toan-9-2-lesson-26
title: Xác suất của biến cố liên quan tới phép thử
nguon: gemini
timanh: rolling dice; coin toss probability
images:
  - Probas 1d6.svg | Biểu đồ xác suất đồng đều một phần sáu cho mỗi mặt khi gieo một xúc xắc
  - Probas 2d6.svg | Bảng và biểu đồ xác suất tổng số chấm khi gieo đồng thời hai viên xúc xắc
  - Dices-probability-def-2.png | Hình minh họa tính xác suất các biến cố khi gieo xúc xắc sáu mặt
  - Backgammon probability.png | Biểu đồ phân bố xác suất các tổng điểm từ 1 đến 12 khi gieo hai xúc xắc
  - Urn problem qtl6.svg | Sơ đồ tính xác suất rút ba quả bóng đỏ có hoàn lại và không hoàn lại
  - 01 Baumdiagramm-2 Münzenwürfe.svg | Sơ đồ hình cây biểu diễn xác suất các kết quả khi tung đồng xu hai lần
  - 01 Wahrscheinlichkeits-Quadrat 2 Münzenwürfe.svg | Bảng hình vuông chia xác suất cho bốn kết quả khi tung hai đồng xu
  - HeadsTailsTree.JPG | Sơ đồ hình cây ghi nhánh sấp và ngửa để tính xác suất tung đồng xu
  - Event Tree Diagram.JPG | Sơ đồ cây sự kiện phân nhánh các khả năng kèm giá trị xác suất tương ứng
  - HistPropOfHeads.png | Biểu đồ thể hiện tỉ lệ xuất hiện mặt ngửa qua nhiều lần tung đồng xu
videos:
  - JxXfTsxsyx4 | Bài giảng cùng bài trên YouTube.
  - 7nVZYTKrJTc | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Hiểu cách tính xác suất của biến cố trong phép thử ngẫu nhiên.
- Vận dụng được công thức xác suất cổ điển vào các bài toán thực tế.

## Kiến thức cần nhớ
Khi em gieo một con xúc xắc cân đối, em có biết khả năng mặt số sáu xuất hiện là bao nhiêu không. Để tính toán điều này, chúng ta dùng xác suất của biến cố.
- Cho một phép thử ngẫu nhiên với không gian mẫu là tập hợp $\Omega$ gồm các kết quả có khả năng xuất hiện như nhau.
- Xác suất của biến cố $A$, ký hiệu là $P(A)$, bằng số kết quả thuận lợi cho biến cố $A$ chia cho tổng số kết quả có thể xảy ra của không gian mẫu.
- Công thức tính là $P(A) = \frac{n(A)}{n(\Omega)}$.
- Xác suất của một biến cố luôn nhận giá trị trong đoạn từ không đến một.

## Ví dụ
**Ví dụ 1.** Tính xác suất của biến cố gieo được mặt số chẵn khi tung một con xúc xắc sáu mặt cân đối một lần.
Bước 1. Không gian mẫu gồm sáu kết quả là các mặt từ một đến sáu, nên tổng số kết quả là sáu.
Bước 2. Các kết quả thuận lợi cho mặt số chẵn là hai, bốn, sáu, tổng cộng có ba kết quả.
Bước 3. Xác suất cần tìm là $P(A) = \frac{3}{6} = \frac{1}{2}$.

## Dễ nhầm
- Quên đếm tổng số phần tử của không gian mẫu hoặc nhầm lẫn giữa kết quả thuận lợi và tổng số kết quả.

## Tóm tắt
- Xác suất đo lường khả năng xảy ra của một biến cố.
- Công thức tính là số kết quả thuận lợi chia cho số kết quả của không gian mẫu.

## Câu hỏi
1. Gieo một con xúc xắc sáu mặt cân đối một lần. Xác suất để xuất hiện mặt có số chấm lớn hơn bốn là gì?
A. Một phần ba
B. Một phần hai
C. Hai phần ba
D. Một phần sáu
Đáp án: A
Giải thích: Không gian mẫu có sáu kết quả. Các kết quả có số chấm lớn hơn bốn là mặt năm và mặt sáu, gồm hai kết quả. Xác suất là $2/6 = 1/3$.

2. Chọn ngẫu nhiên một số tự nhiên từ một đến mười. Xác suất để chọn được số chia hết cho ba là gì?
A. Ba phần mười
B. Một phần hai
C. Hai phần năm
D. Một phần năm
Đáp án: A
Giải thích: Các số từ một đến mười có tổng cộng mười số. Các số chia hết cho ba là ba, sáu, chín, gồm ba số. Xác suất là $3/10$.

3. Một hộp chứa bốn thẻ đánh số từ một đến bốn. Rút ngẫu nhiên một thẻ. Xác suất để rút được thẻ ghi số lẻ là gì?
A. Một phần hai
B. Ba phần tư
C. Một phần tư
D. Một phần ba
Đáp án: A
Giải thích: Tổng số thẻ là bốn. Các thẻ ghi số lẻ là một và ba, gồm hai thẻ. Xác suất là $2/4 = 1/2$.

4. Tung một đồng xu cân đối hai lần liên tiếp. Xác suất để có đúng một lần xuất hiện mặt ngửa là gì?
A. Một phần hai
B. Một phần tư
C. Ba phần tư
D. Một phần ba
Giải thích: Không gian mẫu gồm bốn kết quả là ngửa ngửa, ngửa sấp, sấp ngửa, sấp sấp. Các kết quả có đúng một lần mặt ngửa là ngửa sấp và sấp ngửa, gồm hai kết quả. Xác suất là $2/4 = 1/2$.
Đáp án: A
