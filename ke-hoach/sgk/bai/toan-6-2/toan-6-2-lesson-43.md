---
id: toan-6-2-lesson-43
title: Xác suất thực nghiệm
images:
  - Dice 1-6.svg | Sáu mặt của xúc xắc. Khi theo dõi sự kiện ra số chẵn, hãy đánh dấu các lần xuất hiện 2, 4 hoặc 6.
  - Lawoflargenumbers.svg | Đồ thị minh họa luật số lớn
videos:
  - Zs-BaHzZ63w | Cùng lập bảng đếm và tính xác suất thực nghiệm từ kết quả quan sát.
  - EGo1lb23ugc | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-6-tap-hai.4699864675
---
## Mục tiêu
- Ghi lại kết quả của những lần lặp lại cùng một thí nghiệm.
- Tính và giải thích xác suất thực nghiệm của một sự kiện.

## Kiến thức cần nhớ
Một chiếc cốc úp có thể đứng thẳng hoặc nằm nghiêng sau khi được thả xuống thảm. Muốn biết trong thí nghiệm của lớp cốc đứng thẳng thường xuyên đến mức nào, em cần ghi cả những lần cốc nằm nghiêng.

Trước khi làm, hãy thống nhất điều kiện thử và cách nhận biết sự kiện cần theo dõi. Mỗi lần thử xong, ghi một kết quả. Nếu sự kiện xảy ra $k$ lần trong tổng cộng $N$ lần thử, với $N>0$, thì **xác suất thực nghiệm** của sự kiện ấy là $\frac{k}{N}$.

Vì $0\le k\le N$, kết quả luôn từ 0 đến 1. Nếu không quan sát thấy sự kiện lần nào, kết quả bằng 0. Điều này chưa đủ để kết luận sự kiện không thể xảy ra. Hai nhóm làm cùng một thí nghiệm có thể thu được những tỉ số khác nhau.

**Ghi kết quả bằng bảng kiểm.** Khi thử nhiều lần, kẻ bảng hai cột "kết quả" và "số lần", cứ mỗi lần thử gạch một nét rồi đếm cuối cùng. Tổng số lần ở tất cả các kết quả phải bằng $N$.

**Hai điều cần nhớ.** Nếu các kết quả không thể xảy ra cùng lúc (như mặt sấp hoặc mặt ngửa của một lần tung) thì các xác suất thực nghiệm cộng lại bằng 1. Số lần thử càng nhiều thì tỉ số thường càng ổn định, nhưng không bao giờ cho biết chắc chắn kết quả của lần sau. Có thể viết kết quả dưới dạng phân số, số thập phân hoặc phần trăm.

## Ví dụ
**Ví dụ 1.** Một nhóm gieo xúc xắc 20 lần. Số lần xuất hiện các mặt từ 1 đến 6 lần lượt là 3, 5, 2, 4, 4, 2. Tính xác suất thực nghiệm của sự kiện ra số chẵn.

- Kiểm tra tổng số lượt bằng $3+5+2+4+4+2=20$.
- Các mặt chẵn là 2, 4, 6. Cộng số lần xuất hiện của ba mặt ấy được $5+4+2=11$.
- Tỉ số cần tìm là $\frac{11}{20}=0{,}55$.

**Ví dụ 2.** Mai ném bóng vào rổ, trúng 6 trong 10 lần đầu và 9 trong 20 lần tiếp theo. Tính xác suất thực nghiệm ném trúng trong cả buổi.

- Số lần trúng là $6+9=15$. Tổng số lần ném là $10+20=30$.
- Kết quả bằng $\frac{15}{30}=\frac12$. Hai đợt có số lần ném khác nhau nên lấy trung bình cộng hai tỉ số sẽ cho kết quả sai.

**Ví dụ 3.** Tung một đồng xu 50 lần, mặt sấp xuất hiện 27 lần. Tính xác suất thực nghiệm của mặt sấp và mặt ngửa.

Bước 1: Mặt sấp: $\frac{27}{50}=0{,}54=54\%$. Bước 2: Mặt ngửa xuất hiện $50-27=23$ lần, tỉ số $\frac{23}{50}=0{,}46$. Bước 3: Kiểm tra $0{,}54+0{,}46=1$.

**Ví dụ 4.** Nhóm A tung 30 lần được 14 lần sấp, nhóm B tung 20 lần được 13 lần sấp. Tính xác suất thực nghiệm sấp khi gộp hai nhóm.

Bước 1: Số lần sấp $14+13=27$. Bước 2: Tổng số lần $30+20=50$. Bước 3: Tỉ số $\frac{27}{50}=0{,}54$.

**Ví dụ 5.** Lấy bóng từ hộp 40 lần (có trả lại), được bóng đỏ 18 lần. Xác suất thực nghiệm lấy được bóng đỏ là $\frac{18}{40}=\frac9{20}$ và lấy bóng không đỏ là $\frac{22}{40}=\frac{11}{20}$.

## Dễ nhầm
- Mẫu số bao gồm cả những lần sự kiện không xảy ra.
- Tỉ số quan sát được không cho biết chắc chắn kết quả lần thử tiếp theo.

## Tóm tắt
- Xác định rõ sự kiện trước khi đếm.
- Chia số lần xảy ra cho tổng số lần thử.
- Khi gộp các đợt, cộng riêng hai số đếm rồi mới chia.

## Câu hỏi
1. Trong 25 lần thử, đèn sáng 10 lần. Xác suất thực nghiệm đèn sáng bằng bao nhiêu?
A. $\frac{10}{15}$
B. $\frac25$
C. $\frac35$
D. $\frac52$
Đáp án: B
Giải thích: Chia 10 cho 25 rồi rút gọn được $\frac25$.

2. Trong 18 lần quay, kim chỉ màu xanh 7 lần. Có bao nhiêu lần kim không chỉ màu xanh?
A. 7
B. 18
C. 25
D. 11
Đáp án: D
Giải thích: Có $18-7=11$ lần còn lại.

3. Giá trị nào không thể là xác suất thực nghiệm?
A. $1{,}2$
B. $0$
C. $0{,}8$
D. $1$
Đáp án: A
Giải thích: Số lần xảy ra không vượt quá tổng số lần thử nên tỉ số không lớn hơn 1.

4. Sau 40 lần thử, xác suất thực nghiệm của sự kiện A là $0{,}35$. A xảy ra bao nhiêu lần?
A. 12
B. 13
C. 14
D. 26
Đáp án: C
Giải thích: Số lần xảy ra là $40\cdot0{,}35=14$.

5. Tung đồng xu 50 lần, mặt sấp xuất hiện 27 lần. Xác suất thực nghiệm của mặt sấp là bao nhiêu?
A. $\frac{27}{23}$
B. $\frac{23}{50}$
C. $\frac{27}{50}$
D. $\frac{50}{27}$
Đáp án: C
Giải thích: Số lần sấp chia cho tổng số lần tung.

6. Lấy bóng 40 lần, bóng đỏ 18 lần. Xác suất thực nghiệm lấy được bóng không đỏ là bao nhiêu?
A. $\frac9{20}$
B. $\frac{11}{20}$
C. $\frac{18}{22}$
D. $\frac{22}{18}$
Đáp án: B
Giải thích: Số lần không đỏ là $40-18=22$, tỉ số $\frac{22}{40}=\frac{11}{20}$.
