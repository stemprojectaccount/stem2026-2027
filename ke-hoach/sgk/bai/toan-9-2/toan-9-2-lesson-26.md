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

**Biến cố đối.** Biến cố đối của $A$ (kí hiệu $\overline{A}$) xảy ra khi $A$ không xảy ra. Ta có $P(\overline{A}) = 1 - P(A)$. Khi đếm trực tiếp $A$ phức tạp, em tính xác suất biến cố đối rồi lấy $1$ trừ đi.

**Mô phỏng bằng Excel.** Gõ công thức RANDBETWEEN(1; 6) (hoặc RANDBETWEEN(1, 6) tuỳ máy) vào một ô để mô phỏng gieo một con xúc xắc; RANDBETWEEN(0; 1) mô phỏng tung đồng xu ($0$ là sấp, $1$ là ngửa). Kéo công thức xuống nhiều dòng (ví dụ $600$ dòng), dùng hàm COUNTIF đếm số lần xuất hiện của từng kết quả, rồi tính tần số thực nghiệm bằng số lần chia tổng số lần. Số lần thử càng lớn thì tần số thực nghiệm càng gần xác suất lí thuyết (với mặt $6$ là $\frac{1}{6} \approx 0,167$). Bấm F9 để Excel tạo lại các số ngẫu nhiên.

## Ví dụ
**Ví dụ 1.** Tính xác suất của biến cố gieo được mặt số chẵn khi tung một con xúc xắc sáu mặt cân đối một lần.
Bước 1. Không gian mẫu gồm sáu kết quả là các mặt từ một đến sáu, nên tổng số kết quả là sáu.
Bước 2. Các kết quả thuận lợi cho mặt số chẵn là hai, bốn, sáu, tổng cộng có ba kết quả.
Bước 3. Xác suất cần tìm là $P(A) = \frac{3}{6} = \frac{1}{2}$.

**Ví dụ 2 (hai đồng xu).** Tung đồng xu hai lần. Không gian mẫu $\{NN; NS; SN; SS\}$ có $4$ kết quả. Biến cố "hai mặt giống nhau" gồm $NN$ và $SS$ nên xác suất là $\frac{2}{4} = \frac{1}{2}$.

**Ví dụ 3 (lấy bi, biến cố đối).** Hộp có $3$ bi đỏ và $5$ bi xanh. Lấy ngẫu nhiên một bi. Xác suất lấy được bi xanh là $\frac{5}{8}$. Biến cố đối "không lấy được bi xanh" (tức bi đỏ) có xác suất $1 - \frac{5}{8} = \frac{3}{8}$, trùng với $\frac{3}{8}$ tính trực tiếp.

**Ví dụ 4 (hai xúc xắc).** Gieo hai con xúc xắc, $n(\Omega) = 36$. Tổng bằng $7$ có $6$ kết quả nên xác suất là $\frac{6}{36} = \frac{1}{6}$. Tổng lớn hơn hoặc bằng $10$ gồm $(4; 6), (5; 5), (6; 4), (5; 6), (6; 5), (6; 6)$, có $6$ kết quả nên xác suất cũng là $\frac{1}{6}$.

**Ví dụ 5 (mô phỏng).** Mô phỏng $600$ lần gieo xúc xắc, mặt $6$ dự kiến xuất hiện khoảng $600 \cdot \frac{1}{6} = 100$ lần; kết quả thực tế dao động quanh số này.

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

5. Hộp có $4$ bi đỏ và $6$ bi xanh. Lấy ngẫu nhiên một bi. Xác suất để lấy được bi không phải màu đỏ là
A. $\frac{2}{5}$
B. $\frac{1}{2}$
C. $\frac{3}{5}$
D. $\frac{3}{10}$
Đáp án: C
Giải thích: Có $6$ bi xanh trong tổng $10$ bi nên xác suất là $\frac{6}{10} = \frac{3}{5}$.

6. Gieo hai con xúc xắc cân đối. Xác suất để tổng số chấm bằng $4$ là
A. $\frac{1}{9}$
B. $\frac{1}{12}$
C. $\frac{1}{6}$
D. $\frac{1}{4}$
Đáp án: B
Giải thích: Tổng bằng $4$ gồm $(1; 3)$, $(2; 2)$, $(3; 1)$, có $3$ kết quả trong $36$ kết quả, xác suất là $\frac{3}{36} = \frac{1}{12}$.
