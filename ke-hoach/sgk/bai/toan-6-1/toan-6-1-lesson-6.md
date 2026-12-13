---
id: toan-6-1-lesson-6
title: Luỹ thừa với số mũ tự nhiên
images:
  - Exponential growth no name.svg | Đồ thị đường cong thể hiện sự tăng trưởng nhanh của lũy thừa theo số mũ.
  - Exponential-Growth.png | Biểu đồ đường thể hiện giá trị tăng rất nhanh khi nhân đôi liên tiếp.
  - Binary tree simplified.svg | Sơ đồ cây nhị phân minh họa các nhánh số học liên kết với nhau.
  - Binary tree.svg | Sơ đồ cây với các số nguyên kết nối qua các nhánh phân tầng.
  - Nested un-whole cube in red oak.jpg | Khối hộp gỗ đục lỗ tinh xảo liên quan đến khái niệm lập phương.
videos:
  - HhEu0rfVclw | Giải thích lũy thừa và quy tắc nhân, chia lũy thừa cùng cơ số.
  - 0TeUGF-olzY | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-6-tap-mot.4699854777
---
## Mục tiêu
- Đọc, viết và tính lũy thừa với số mũ tự nhiên.
- Dùng quy tắc nhân, chia lũy thừa cùng cơ số.
- Nhận ra cách biểu diễn một quá trình tăng theo nhiều lần nhân bằng lũy thừa.

## Kiến thức cần nhớ
Khi một số được nhân với chính nó nhiều lần, viết gọn bằng lũy thừa. Chẳng hạn $5\cdot5\cdot5\cdot5=5^4$. Số 5 là cơ số, số 4 là số mũ. Với n là số tự nhiên khác 0, $a^n$ là tích của n thừa số, mỗi thừa số đều bằng a. Ta có $a^1=a$ và quy ước $a^0=1$ nếu $a\ne0$. Số $a^2$ gọi là bình phương của a, $a^3$ gọi là lập phương của a.

Khi nhân hai lũy thừa cùng cơ số, giữ nguyên cơ số và cộng các số mũ: $a^m\cdot a^n=a^{m+n}$. Điều này tương ứng với việc nối hai nhóm thừa số giống nhau.

Khi chia hai lũy thừa cùng cơ số khác 0, nếu $m\ge n$, giữ nguyên cơ số và trừ các số mũ: $a^m:a^n=a^{m-n}$. Chẳng hạn chia $3^5$ cho $3^2$ là bỏ hai thừa số 3 ở tích gồm năm thừa số 3.

Các quy tắc cộng và trừ số mũ chỉ áp dụng khi có phép nhân hoặc phép chia và các cơ số giống nhau. Khi gặp phép cộng hai lũy thừa, hãy tính giá trị từng lũy thừa rồi cộng.

## Ví dụ
**Ví dụ 1.** Tính $2^3\cdot2^4$.

Bước 1: Cơ số đều là 2 nên cộng số mũ: $2^{3+4}=2^7$. Bước 2: Tính $2^7=128$. Kiểm tra riêng $8\cdot16=128$.

**Ví dụ 2.** Một hộp ban đầu có 3 viên bi. Qua mỗi lượt, số bi gấp 3 lần. Sau 3 lượt có bao nhiêu viên?

Bước 1: Sau lượt 1 có $3\cdot3=9$ viên. Bước 2: Sau lượt 2 có 27 viên. Bước 3: Sau lượt 3 có $3^4=81$ viên.

## Dễ nhầm
- $4^3$ không phải $4\cdot3$: đó là $4\cdot4\cdot4=64$.
- Không cộng số mũ khi cộng hai lũy thừa.
- Quy tắc chia không áp dụng với cơ số 0.

## Tóm tắt
- Cơ số là thừa số lặp lại, số mũ cho biết số lần xuất hiện.
- Nhân cùng cơ số thì cộng số mũ.
- Chia cùng cơ số khác 0 thì trừ số mũ khi số mũ bị chia không nhỏ hơn số mũ chia.

## Câu hỏi
1. $3^4$ bằng bao nhiêu?
A. 12
B. 27
C. 64
D. 81
Đáp án: D
Giải thích: $3\cdot3\cdot3\cdot3=81$.

2. $7^2\cdot7^5$ bằng biểu thức nào?
A. $7^{10}$
B. $7^7$
C. $14^7$
D. $7^3$
Đáp án: B
Giải thích: Cùng cơ số nên cộng $2+5=7$.

3. $5^6:5^4$ có giá trị bao nhiêu?
A. 25
B. 5
C. 125
D. 625
Đáp án: A
Giải thích: $5^{6-4}=5^2=25$.

4. Giá trị của $10^0$ là gì?
A. 0
B. 10
C. 1
D. 100
Đáp án: C
Giải thích: Lũy thừa số mũ 0 của số khác 0 bằng 1.
