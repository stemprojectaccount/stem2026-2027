---
id: toan-8-2-lesson-31
title: Cách tính xác suất của biến cố bằng tỉ số
nguon: gemini
timanh: roulette wheel numbers; tossing a coin
images:
  - Three fair coin flips tree diagram.svg | Sơ đồ cây biểu diễn các kết quả khi tung đồng xu giúp ta dễ dàng đếm số kết quả.
  - Probability tree diagram.svg | Sơ đồ cây thể hiện các xác suất của biến cố để tính tỉ số.
  - 3 4 fraction.svg | Phân số biểu diễn tỉ số giữa số kết quả thuận lợi và tổng số kết quả.
  - Casio fx-83ES calculator (front) (minor retouch).jpg | Máy tính cầm tay giúp học sinh tính toán các tỉ số xác suất nhanh chóng.
  - Roulette-wheel.svg | Vòng quay xác suất với các ô màu sắc minh họa cho thí nghiệm chọn ngẫu nhiên.
videos:
  - W4m3UsAXmnU | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Hiểu cách tính xác suất của một biến cố bằng tỉ số trong trường hợp các kết quả có thể có khả năng xuất hiện như nhau.
- Vận dụng được công thức xác suất để giải quyết các bài toán thực tế quen thuộc.

## Kiến thức cần nhớ
Em chuẩn bị tung một đồng xu cân đối, em có tò mò xác suất xuất hiện mặt ngửa là bao nhiêu không? Để tìm hiểu điều này, chúng ta cùng học cách tính xác suất bằng tỉ số.

- Xác suất của biến cố $E$, kí hiệu là $P(E)$, bằng tỉ số giữa số kết quả thuận lợi cho biến cố $E$ và tổng số kết quả có thể của hành động hoặc thí nghiệm, với điều kiện các kết quả này có khả năng xuất hiện như nhau.
- Công thức tổng quát: $P(E) = \frac{n(E)}{n(\Omega)}$. Trong đó $n(E)$ là số kết quả thuận lợi cho biến cố $E$, còn $n(\Omega)$ là tổng số kết quả có thể.
- Giá trị của xác suất luôn nằm trong đoạn từ $0$ đến $1$. Xác suất bằng $0$ nghĩa là biến cố không bao giờ xảy ra, còn xác suất bằng $1$ nghĩa là biến cố chắc chắn xảy ra.
**Điều kiện áp dụng.** Công thức chỉ đúng khi các kết quả có thể có khả năng xảy ra như nhau, chẳng hạn xúc xắc cân đối, đồng xu cân đối, thẻ giống hệt nhau và được xáo trộn.

**Các bước tính.**
- Bước 1: đếm số kết quả có thể.
- Bước 2: đếm số kết quả thuận lợi cho biến cố.
- Bước 3: lập tỉ số rồi rút gọn.

**Biến cố đặc biệt.** Biến cố chắc chắn có xác suất $1$ vì mọi kết quả đều thuận lợi. Biến cố không thể có xác suất $0$ vì không có kết quả thuận lợi.

## Ví dụ
**Ví dụ 1.** Gieo một con xúc xắc sáu mặt cân đối. Tính xác suất của biến cố G: "Số chấm xuất hiện là số chia hết cho $3$".
Bước 1. Tổng số kết quả có thể là $6$, tương ứng với các mặt từ $1$ đến $6$. Số kết quả thuận lợi cho biến cố G là $2$ (mặt $3$ và mặt $6$).
Bước 2. Áp dụng công thức, ta có $P(G) = \frac{2}{6} = \frac{1}{3}$.
**Ví dụ 2.** Hộp có $3$ bi đỏ, $5$ bi xanh, $2$ bi vàng, giống nhau về kích thước. Lấy ngẫu nhiên một bi. Tính xác suất lấy được bi đỏ và xác suất lấy được bi không phải màu xanh.
- Tổng số bi là $10$, nên có $10$ kết quả có thể.
- Bi đỏ có $3$ kết quả thuận lợi: $P=\frac3{10}$.
- Bi không xanh gồm $3+2=5$ bi: $P=\frac5{10}=\frac12$.
- Lấy được bi màu trắng là biến cố không thể, có xác suất $0$.
**Ví dụ 3.** Tung hai đồng xu cân đối. Tính xác suất hai mặt giống nhau.
- Kết quả có thể: $NN$, $NS$, $SN$, $SS$ ($4$ kết quả).
- Thuận lợi: $NN$ và $SS$, có $2$ kết quả. Vậy $P=\frac24=\frac12$.

## Dễ nhầm
- Nhầm lẫn giữa số kết quả thuận lợi và tổng số kết quả có thể dẫn đến việc lập sai phân số tỉ số.
- Quên điều kiện các kết quả phải có khả năng xuất hiện như nhau mới dùng được công thức tỉ số.

## Tóm tắt
- Xác suất tính bằng tỉ số kết quả thuận lợi trên tổng số kết quả có thể.
- Xác suất của một biến cố là một số từ $0$ đến $1$.

## Câu hỏi
1. Gieo ngẫu nhiên một con xúc xắc sáu mặt cân đối. Xác suất của biến cố số chấm xuất hiện là một số nguyên tố là bao nhiêu?
A. $\frac{2}{3}$
B. $\frac{1}{2}$
C. $\frac{1}{3}$
D. $\frac{5}{6}$
Đáp án: B
Giải thích: Tổng số kết quả có thể là $6$. Các số nguyên tố từ $1$ đến $6$ là $2, 3, 5$, vậy có $3$ kết quả thuận lợi. Xác suất là $\frac{3}{6} = \frac{1}{2}$, chọn phương án B.

2. Một hộp có $5$ thẻ cùng loại ghi số $1, 2, 3, 4, 5$. Rút ngẫu nhiên một thẻ. Xác suất để thẻ rút được ghi số chẵn là gì?
A. $\frac{3}{5}$
B. $\frac{1}{5}$
C. $\frac{4}{5}$
D. $\frac{2}{5}$
Đáp án: D
Giải thích: Tổng số thẻ là $5$. Các số chẵn trong hộp là $2$ và $4$, nên có $2$ kết quả thuận lợi. Xác suất rút được thẻ ghi số chẵn là $\frac{2}{5}$, chọn phương án D.

3. Tung một đồng xu cân đối một lần. Xác suất để xuất hiện mặt sấp là bao nhiêu?
A. $\frac{1}{2}$
B. $1$
C. $0$
D. $\frac{1}{4}$
Đáp án: A
Giải thích: Đồng xu có $2$ mặt là sấp và ngửa, nên tổng số kết quả có thể là $2$. Số kết quả thuận lợi cho mặt sấp là $1$. Xác suất là $\frac{1}{2}$, chọn phương án A.

4. Lớp học có $40$ học sinh gồm $24$ nam và $16$ nữ. Chọn ngẫu nhiên một học sinh lên bảng. Xác suất chọn được học sinh nữ là bao nhiêu?
A. $\frac{3}{5}$
B. $\frac{2}{5}$
C. $\frac{1}{2}$
D. $\frac{3}{8}$
Đáp án: B
Giải thích: Tổng số học sinh là $40$. Số học sinh nữ là $16$, nên có $16$ kết quả thuận lợi. Xác suất là $\frac{16}{40} = \frac{2}{5}$, chọn phương án B.
5. Hộp có $3$ bi đỏ, $5$ bi xanh, $2$ bi vàng. Lấy ngẫu nhiên một bi. Xác suất lấy được bi đỏ là bao nhiêu?
A. $\dfrac37$
B. $\dfrac35$
C. $\dfrac3{10}$
D. $\dfrac13$
Đáp án: C
Giải thích: Có $3$ bi đỏ trong tổng $10$ bi.
6. Tung hai đồng xu cân đối. Xác suất để hai mặt giống nhau là bao nhiêu?
A. $\dfrac14$
B. $\dfrac13$
C. $\dfrac34$
D. $\dfrac12$
Đáp án: D
Giải thích: Có $2$ kết quả thuận lợi ($NN$, $SS$) trong $4$ kết quả có thể.
