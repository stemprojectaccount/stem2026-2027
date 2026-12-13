---
id: toan-6-1-lesson-10
title: Số nguyên tố
images:
  - Factor Tree 60.svg | Cây thừa số phân tích số 60 thành tích của các số nguyên tố.
  - Sieve of Eratosthenes 288.svg | Bảng sàng Eratosthenes đánh dấu số nguyên tố
  - Prime Factorization of 42 (Second Example).png | Sơ đồ cây phân tích số 42
videos:
  - dsDM45N0UH0 | Hệ thống lý thuyết số nguyên tố, hợp số và phân tích thừa số.
  - 8Wio7dYpeU4 | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-6-tap-mot.4699854777
---
## Mục tiêu
- Phân biệt số nguyên tố, hợp số và hai trường hợp đặc biệt 0, 1.
- Kiểm tra một số tự nhiên nhỏ có phải số nguyên tố hay không.
- Phân tích số tự nhiên lớn hơn 1 thành tích thừa số nguyên tố.

## Kiến thức cần nhớ
Số nguyên tố là số tự nhiên lớn hơn 1 có đúng hai ước dương: 1 và chính nó. Các số 2, 3, 5, 7, 11 là những ví dụ. Một số tự nhiên lớn hơn 1 có nhiều hơn hai ước dương được gọi là hợp số. Chẳng hạn 8 có các ước 1, 2, 4, 8 nên là hợp số.

Số 0 và số 1 không thuộc hai nhóm trên. Số 2 là số nguyên tố chẵn duy nhất, vì mọi số chẵn lớn hơn 2 đều có ước 2 khác 1 và chính nó.

Để kiểm tra số nhỏ, tìm xem số đó có ước nào khác 1 và chính nó không. Có thể dùng dấu hiệu chia hết cho 2, 3, 5 rồi thử các ước thích hợp khác. Chỉ cần tìm được một ước như vậy là kết luận hợp số.

Mọi số tự nhiên lớn hơn 1 đều viết được thành tích các thừa số nguyên tố (hoặc chính nó nếu là số nguyên tố). Có thể phân tích bằng sơ đồ cây: tách một hợp số thành hai thừa số rồi tiếp tục tách các thừa số còn là hợp số. Hoặc chia liên tiếp cho các số nguyên tố tới khi thương bằng 1. Sau đó nhóm thừa số giống nhau bằng lũy thừa. Các cách phân tích đúng cho cùng các thừa số nguyên tố, không kể thứ tự.

## Ví dụ
**Ví dụ 1.** Xét số 29.

Bước 1: 29 không chia hết cho 2, 3, 5. Bước 2: Nếu 29 là tích hai số lớn hơn 1 thì ít nhất một số không vượt quá 5, vì $6\cdot6=36>29$. Thử thêm 4 cũng không chia hết. Bước 3: 29 là số nguyên tố.

**Ví dụ 2.** Phân tích 84.

Bước 1: $84=2\cdot42$. Bước 2: $42=2\cdot21$ và $21=3\cdot7$. Bước 3: $84=2^2\cdot3\cdot7$. Kiểm tra: $4\cdot3\cdot7=84$.

## Dễ nhầm
- Không coi 1 là số nguyên tố.
- Phân tích chưa xong nếu vẫn còn thừa số là hợp số.
- Không phải số lẻ nào cũng nguyên tố, chẳng hạn 21.

## Tóm tắt
- Nguyên tố: lớn hơn 1 và có đúng hai ước dương.
- Hợp số: lớn hơn 1 và có nhiều hơn hai ước dương.
- Phân tích bằng cách tiếp tục chia hoặc tách đến khi chỉ còn thừa số nguyên tố.

## Câu hỏi
1. Số nào là số nguyên tố?
A. 21
B. 17
C. 25
D. 27
Đáp án: B
Giải thích: 17 không có ước dương nào ngoài 1 và 17.

2. Số 1 thuộc nhóm nào?
A. Nguyên tố
B. Hợp số
C. Cả hai nhóm
D. Không nhóm nào
Đáp án: D
Giải thích: Cả hai định nghĩa đều yêu cầu số lớn hơn 1.

3. Phân tích 72 thành thừa số nguyên tố.
A. $2^3\cdot3^2$
B. $2^2\cdot3^3$
C. $8\cdot9$
D. $2^3\cdot3$
Đáp án: A
Giải thích: $72=8\cdot9=2^3\cdot3^2$, còn 8 và 9 trong C chưa là nguyên tố.

4. Số nguyên tố chẵn duy nhất là gì?
A. 0
B. 4
C. 2
D. 6
Đáp án: C
Giải thích: 2 có đúng hai ước 1 và 2.
