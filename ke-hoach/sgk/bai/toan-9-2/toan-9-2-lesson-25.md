---
id: toan-9-2-lesson-25
title: Phép thử ngẫu nhiên và không gian mẫu
nguon: gemini
timanh: rolling dice, tossing coin
images:
  - Dice 2.jpeg | Hình ảnh một con xúc xắc sáu mặt khối lập phương với các chấm tròn
  - Dice (typical role playing game dice).jpg | Sáu viên xúc xắc nhiều màu có số mặt từ 4 đến 20 đặt cạnh nhau
  - Dice-faces Seiten eines Augenwürfels (51704426326).jpg | Ảnh chụp thể hiện đầy đủ các mặt từ một đến sáu chấm của xúc xắc
  - Two red dice 01.svg | Hình vẽ hai viên xúc xắc màu đỏ có các chấm trắng trên mỗi mặt
  - Six sided dice.png | Hình vẽ một viên xúc xắc lập phương sáu mặt với các chấm tròn màu đen
  - White dice.svg | Hình vẽ một con xúc xắc màu trắng thấy rõ ba mặt chấm tròn
  - Coin tossing.JPG | Ảnh chụp bàn tay đang tung một đồng xu lên không trung để thử ngẫu nhiên
  - Coin Toss (3635981474).jpg | Bàn tay đang bật đồng xu kim loại lên cao trong phép thử tung đồng xu
  - Toss Coin.png | Hình minh họa động tác tung đồng xu với hai khả năng sấp hoặc ngửa
  - Coin flip outcomes.png | Sơ đồ liệt kê tất cả các kết quả có thể xảy ra khi tung đồng xu
videos:
  - ESWOb4VMsLY | Bài giảng cùng bài trên YouTube.
  - B9SdS833xuQ | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Nhận biết được thế nào là phép thử ngẫu nhiên và không gian mẫu.
- Mô tả được không gian mẫu trong một số trò chơi quen thuộc.

## Kiến thức cần nhớ
Khi em tung một đồng xu, em không thể biết trước mặt nào sẽ xuất hiện.

- Phép thử ngẫu nhiên là hành động mà kết quả của nó không thể đoán trước được mặc dù biết tập hợp tất cả các kết quả có thể xảy ra.
- Tập hợp tất cả các kết quả có thể xảy ra của một phép thử ngẫu nhiên được gọi là không gian mẫu, thường kí hiệu là $\Omega$.
- Số phần tử của không gian mẫu $\Omega$ được kí hiệu là $n(\Omega)$.

**Biến cố.** Biến cố là một tập con của không gian mẫu $\Omega$, gồm các kết quả mà em quan tâm; mỗi kết quả trong đó gọi là kết quả thuận lợi cho biến cố. Biến cố chắc chắn là biến cố luôn xảy ra (bằng $\Omega$), biến cố không thể là biến cố không bao giờ xảy ra (tập rỗng).

**Liệt kê không gian mẫu có hệ thống.** Khi phép thử có nhiều bước, em dùng bảng hoặc sơ đồ cây để không bỏ sót. Ví dụ gieo hai con xúc xắc, em lập bảng $6 \times 6$ nên có $36$ kết quả $(a; b)$ với $a$ là số chấm con thứ nhất và $b$ là số chấm con thứ hai. Các kết quả được xem là có khả năng xảy ra như nhau khi đồng xu, xúc xắc cân đối và đồng chất.

## Ví dụ
**Ví dụ 1.** Gieo một con xúc xắc cân đối và đồng chất một lần. Hãy xác định không gian mẫu của phép thử này.
Bước 1. Xác định các kết quả có thể xảy ra là số chấm xuất hiện từ $1$ đến $6$.
Bước 2. Viết tập hợp các kết quả đó để được không gian mẫu $\Omega = \{1; 2; 3; 4; 5; 6\}$ và số phần tử là $n(\Omega) = 6$.

**Ví dụ 2.** Tung một đồng xu cân đối hai lần. Kí hiệu $N$ là mặt ngửa, $S$ là mặt sấp. Không gian mẫu là $\Omega = \{NN; NS; SN; SS\}$ nên $n(\Omega) = 4$. Biến cố "có đúng một mặt ngửa" gồm $NS$ và $SN$.

**Ví dụ 3.** Hộp có $3$ bi đỏ và $2$ bi xanh được đánh số khác nhau. Lấy ngẫu nhiên một bi thì không gian mẫu có $5$ kết quả. Biến cố "lấy được bi đỏ" có $3$ kết quả thuận lợi.

**Ví dụ 4.** Gieo hai con xúc xắc, biến cố $A$: "tổng số chấm bằng $7$". Các kết quả thuận lợi là $(1; 6)$, $(2; 5)$, $(3; 4)$, $(4; 3)$, $(5; 2)$, $(6; 1)$, có $6$ kết quả.

## Dễ nhầm
- Nhầm lẫn giữa các kết quả có thể xảy ra và không gian mẫu, quên không đặt các kết quả trong dấu ngoặc nhọn.

## Tóm tắt
- Phép thử ngẫu nhiên là hành động không đoán trước được kết quả.
- Không gian mẫu là tập hợp tất cả các kết quả có thể xảy ra của phép thử ngẫu nhiên.

## Câu hỏi
1. Khi tung một đồng xu cân đối và đồng chất hai lần liên tiếp, không gian mẫu của phép thử có bao nhiêu phần tử?
A. $2$
B. $4$
C. $6$
D. $8$
Đáp án: B
Giải thích: Các kết quả có thể xảy ra khi tung đồng xu hai lần là ngửa-ngửa, ngửa-sấp, sấp-ngửa, sấp-sấp. Vậy không gian mẫu có $4$ phần tử.

2. Gieo một con xúc xắc sáu mặt một lần. Không gian mẫu của phép thử này là gì?
A. $\Omega = \{1; 2; 3; 4; 5; 6\}$
B. $\Omega = \{0; 1; 2; 3; 4; 5\}$
C. $\Omega = \{2; 4; 6\}$
D. $\Omega = \{1; 3; 5\}$
Đáp án: A
Giải thích: Con xúc xắc có sáu mặt được đánh số từ $1$ đến $6$, do đó tập hợp tất cả các kết quả có thể xảy ra là từ $1$ đến $6$.

3. Bạn An chọn ngẫu nhiên một ngày trong tuần để đi chơi. Không gian mẫu của phép thử này có số phần tử là bao nhiêu?
A. $5$
B. $6$
C. $7$
D. $30$
Đáp án: C
Giải thích: Một tuần có bảy ngày từ thứ Hai đến Chủ Nhật, nên tập hợp các kết quả có thể xảy ra có $7$ phần tử.

4. Trong một hộp có ba chiếc thẻ được đánh số $1$, $2$, $3$. Rút ngẫu nhiên một thẻ từ hộp đó. Không gian mẫu của phép thử là tập hợp nào?
A. $\Omega = \{1; 2\}$
B. $\Omega = \{1; 3\}$
C. $\Omega = \{2; 3\}$
D. $\Omega = \{1; 2; 3\}$
Đáp án: D
Giải thích: Hộp có ba chiếc thẻ được đánh số từ $1$ đến $3$, nên khi rút ngẫu nhiên một thẻ, các kết quả có thể xảy ra là lấy được thẻ số $1$, thẻ số $2$ hoặc thẻ số $3$.

5. Gieo hai con xúc xắc cân đối. Không gian mẫu có bao nhiêu phần tử?
A. $12$
B. $24$
C. $36$
D. $6$
Đáp án: C
Giải thích: Con thứ nhất có $6$ kết quả, con thứ hai có $6$ kết quả nên có $6 \cdot 6 = 36$ kết quả.

6. Khi gieo hai con xúc xắc, biến cố "tổng số chấm bằng $7$" có bao nhiêu kết quả thuận lợi?
A. $5$
B. $6$
C. $7$
D. $8$
Đáp án: B
Giải thích: Các cặp là $(1; 6)$, $(2; 5)$, $(3; 4)$, $(4; 3)$, $(5; 2)$, $(6; 1)$, tổng cộng $6$ cặp.
