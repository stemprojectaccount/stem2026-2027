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

## Ví dụ
**Ví dụ 1.** Một nhóm gieo xúc xắc 20 lần. Số lần xuất hiện các mặt từ 1 đến 6 lần lượt là 3, 5, 2, 4, 4, 2. Tính xác suất thực nghiệm của sự kiện ra số chẵn.

- Kiểm tra tổng số lượt bằng $3+5+2+4+4+2=20$.
- Các mặt chẵn là 2, 4, 6. Cộng số lần xuất hiện của ba mặt ấy được $5+4+2=11$.
- Tỉ số cần tìm là $\frac{11}{20}=0{,}55$.

**Ví dụ 2.** Mai ném bóng vào rổ, trúng 6 trong 10 lần đầu và 9 trong 20 lần tiếp theo. Tính xác suất thực nghiệm ném trúng trong cả buổi.

- Số lần trúng là $6+9=15$. Tổng số lần ném là $10+20=30$.
- Kết quả bằng $\frac{15}{30}=\frac12$. Hai đợt có số lần ném khác nhau nên lấy trung bình cộng hai tỉ số sẽ cho kết quả sai.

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

