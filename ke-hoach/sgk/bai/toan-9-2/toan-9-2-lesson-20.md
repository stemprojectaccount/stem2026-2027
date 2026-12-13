---
id: toan-9-2-lesson-20
title: Định lí Viète và ứng dụng
checked: yes
nguon: gemini
timanh: vietnamese math classroom; students studying quadratic equation
images:
  - Meryon - Portrait of François Viète, 1861, 1938.1666.jpg | Chân dung nhà toán học François Viète
  - Viète's formula.png | Công thức toán học của François Viète
videos:
  - GDLqnYhRMZw | Bài giảng cùng bài trên YouTube.
  - jEjGpah-D9M | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Nắm vững nội dung và vận dụng được định lí Viète để tính nhẩm nghiệm hoặc tìm hai số khi biết tổng và tích.
- Giải quyết thành thạo các bài toán liên quan đến phương trình bậc hai một ẩn theo chương trình mới.

## Kiến thức cần nhớ
Khi em giải một bài toán thực tế về chuyển động hay tính toán, em thường gặp phương trình bậc hai và việc dùng định lí Viète sẽ giúp tìm nhanh kết quả mà không cần tính delta. Định lí Viète phát biểu rằng nếu phương trình bậc hai $ax^2 + bx + c = 0$ với $a \neq 0$ có hai nghiệm $x_1$ và $x_2$, thì tổng hai nghiệm bằng $-b/a$ và tích hai nghiệm bằng $c/a$. Ngược lại, nếu em tìm được hai số có tổng bằng $S$ và tích bằng $P$ thì hai số đó là nghiệm của phương trình $X^2 - SX + P = 0$, với điều kiện $S^2 - 4P \geq 0$. Em cũng cần nhớ cách nhẩm nghiệm nhanh khi tổng các hệ số bằng không hoặc khi hệ số $a$ trừ $b$ cộng $c$ bằng không.

**Giải thích định lí Viète.** Khi $\Delta \ge 0$, hai nghiệm là $x_1 = \frac{-b + \sqrt{\Delta}}{2a}$ và $x_2 = \frac{-b - \sqrt{\Delta}}{2a}$.
- Cộng hai nghiệm, hai căn triệt tiêu: $x_1 + x_2 = \frac{-2b}{2a} = -\frac{b}{a}$.
- Nhân hai nghiệm: $x_1 x_2 = \frac{b^2 - \Delta}{4a^2} = \frac{4ac}{4a^2} = \frac{c}{a}$.

**Nhẩm nghiệm.**
- Nếu $a + b + c = 0$ thì $x_1 = 1$ và $x_2 = \frac{c}{a}$.
- Nếu $a - b + c = 0$ thì $x_1 = -1$ và $x_2 = -\frac{c}{a}$.

**Tìm hai số biết tổng và tích.** Hai số có tổng $S$ và tích $P$ là hai nghiệm của phương trình $X^2 - SX + P = 0$. Điều kiện để hai số tồn tại là $S^2 - 4P \ge 0$.

## Ví dụ
**Ví dụ 1.** Cho phương trình $x^2 - 5x + 6 = 0$. Hãy tính tổng và tích các nghiệm của phương trình trên.
Bước 1. Xác định các hệ số của phương trình là $a = 1$, $b = -5$, $c = 6$.
Bước 2. Áp dụng định lí Viète ta có tổng hai nghiệm là $x_1 + x_2 = -(-5)/1 = 5$ và tích hai nghiệm là $x_1 x_2 = 6/1 = 6$.

**Ví dụ 2 (nhẩm nghiệm).** Phương trình $2x^2 - 5x + 3 = 0$ có $a + b + c = 2 - 5 + 3 = 0$ nên $x_1 = 1$, $x_2 = \frac{3}{2}$. Kiểm tra tổng: $1 + \frac{3}{2} = \frac{5}{2} = -\frac{b}{a}$, đúng.

**Ví dụ 3.** Phương trình $x^2 + 4x + 3 = 0$ có $a - b + c = 1 - 4 + 3 = 0$ nên $x_1 = -1$, $x_2 = -3$. Kiểm tra: tổng $-4$, tích $3$, đúng.

**Ví dụ 4 (tìm hai số).** Tìm hai số có tổng $9$ và tích $20$. Hai số là nghiệm của $X^2 - 9X + 20 = 0$. Ta có $\Delta = 81 - 80 = 1$ nên $X = \frac{9 \pm 1}{2}$, tức $5$ và $4$.

**Ví dụ 5.** Hai số có tổng $2$ và tích $5$ không tồn tại vì $S^2 - 4P = 4 - 20 = -16 < 0$.

## Dễ nhầm
- Quên đổi dấu của tổng nghiệm trong công thức hoặc nhầm lẫn giữa hệ số của ẩn.
- Quên kiểm tra điều kiện tồn tại của hai số khi áp dụng định lí Viète đảo.

## Tóm tắt
- Định lí Viète liên hệ giữa các nghiệm và hệ số của phương trình bậc hai.
- Tổng nghiệm là $-b/a$ và tích nghiệm là $c/a$.

## Câu hỏi
1. Cho phương trình bậc hai $2x^2 - 4x - 6 = 0$. Tổng hai nghiệm của phương trình này là bao nhiêu?
A. Số âm hai
B. Số sáu
C. Số hai
D. Số ba
Đáp án: C
Giải thích: Theo định lí Viète, tổng hai nghiệm của phương trình $ax^2 + bx + c = 0$ là $-b/a$. Thay số vào ta có tổng hai nghiệm bằng $-(-4)/2 = 2$. Do đó phương án C đúng.

2. Nếu hai số có tổng bằng bảy và tích bằng mười hai thì hai số đó là nghiệm của phương trình nào dưới đây?
A. $X^2 - 12X + 7 = 0$
B. $X^2 - 7X + 12 = 0$
C. $X^2 + 7X + 12 = 0$
D. $X^2 + 12X - 7 = 0$
Đáp án: B
Giải thích: Theo định lí Viète đảo, nếu hai số có tổng $S$ và tích $P$ thì chúng là nghiệm của phương trình $X^2 - SX + P = 0$. Thay $S = 7$ và $P = 12$ ta được phương trình $X^2 - 7X + 12 = 0$. Do đó phương án B đúng.

3. Cho phương trình $x^2 + 7x + 10 = 0$. Tích hai nghiệm của phương trình này bằng giá trị nào?
A. Số mười
B. Số âm bảy
C. Số âm mười
D. Số bảy
Đáp án: A
Giải thích: Theo định lí Viète, tích hai nghiệm của phương trình là $c/a$. Với phương trình đã cho ta có $a = 1$ và $c = 10$, vậy tích hai nghiệm bằng $10/1 = 10$. Do đó phương án A đúng.

4. Phương trình nào dưới đây có tổng các hệ số $a + b + c = 0$ nên có một nghiệm bằng một?
A. $2x^2 - 5x + 4 = 0$
B. $x^2 + 4x + 3 = 0$
C. $3x^2 + 2x - 5 = 0$
D. $x^2 - 6x + 8 = 0$
Đáp án: C
Giải thích: Xét phương trình $3x^2 + 2x - 5 = 0$ ta có các hệ số $a = 3$, $b = 2$, $c = -5$. Tính tổng $a + b + c = 3 + 2 + (-5) = 0$, suy ra phương trình có một nghiệm bằng một và nghiệm kia bằng $c/a = -5/3$. Do đó phương án C đúng.

5. Hai nghiệm của phương trình $x^2 - 3x - 4 = 0$ là
A. $1$ và $-4$
B. $1$ và $4$
C. $-1$ và $-4$
D. $-1$ và $4$
Đáp án: D
Giải thích: Ta có $a - b + c = 1 + 3 - 4 = 0$ nên $x_1 = -1$ và $x_2 = -\frac{c}{a} = 4$. Kiểm tra tổng $-1 + 4 = 3$, tích $-4$.

6. Hai số có tổng bằng $11$ và tích bằng $30$ là
A. $5$ và $7$
B. $4$ và $7$
C. $5$ và $6$
D. $3$ và $8$
Đáp án: C
Giải thích: Hai số là nghiệm của $X^2 - 11X + 30 = 0$, có $\Delta = 121 - 120 = 1$ nên $X = \frac{11 \pm 1}{2}$, tức $6$ và $5$.
