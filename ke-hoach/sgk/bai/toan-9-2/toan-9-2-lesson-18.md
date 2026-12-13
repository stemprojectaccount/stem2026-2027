---
id: toan-9-2-lesson-18
title: Hàm số y = ax² (a ≠ 0)
checked: yes
nguon: gemini
timanh: quadratic graph parabola; math classroom student
images:
  - Parabola.svg | Đồ thị hình parabol của hàm bậc hai
  - Quadratic Bezier parabola equivalence.svg | Đường cong parabol và các tiếp tuyến
videos:
  - peu5avSB6xA | Bài giảng cùng bài trên YouTube.
  - 9FUaKhvfU50 | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Hiểu được định nghĩa và tính chất của hàm số $y = ax^2$ với $a \neq 0$.
- Biết cách tính giá trị của hàm số và vẽ đồ thị của hàm số này.

## Kiến thức cần nhớ
Em hãy tưởng tượng khi thả một hòn đá rơi tự do, quãng đường đi được liên hệ với thời gian qua một công thức có dạng hàm số bậc hai. Hàm số $y = ax^2$ với hệ số $a$ khác không là một dạng hàm số rất quen thuộc trong toán học và đời sống.
- Tập xác định: Hàm số này xác định với mọi số thực $x$.
- Tính chất biến thiên:
  + Nếu hệ số $a$ lớn hơn không thì hàm số đồng biến khi $x$ lớn hơn không và nghịch biến khi $x$ nhỏ hơn không. Giá trị nhỏ nhất của hàm số là không khi $x$ bằng không.
  + Nếu hệ số $a$ nhỏ hơn không thì hàm số đồng biến khi $x$ nhỏ hơn không và nghịch biến khi $x$ lớn hơn không. Giá trị lớn nhất của hàm số là không khi $x$ bằng không.
- Đồ thị: Là một đường cong gọi là parabol đi qua gốc tọa độ, nhận trục tung làm trục đối xứng.

**Lập bảng giá trị.** Chọn một số giá trị $x$ (nên chọn các số đối nhau như $-2, -1, 0, 1, 2$), tính $y = ax^2$ rồi ghi vào bảng. Vì $(-x)^2 = x^2$ nên hai giá trị $x$ đối nhau cho cùng một giá trị $y$. Đó là lí do đồ thị đối xứng qua trục tung.

**Các bước vẽ parabol.**
- Bước 1: lập bảng giá trị với vài giá trị $x$ đối nhau.
- Bước 2: vẽ các điểm $(x; y)$ trên mặt phẳng toạ độ.
- Bước 3: nối các điểm bằng đường cong trơn, đi qua gốc $O$. Nếu $a > 0$ parabol quay bề lõm lên trên (đỉnh $O$ là điểm thấp nhất), nếu $a < 0$ quay bề lõm xuống dưới (đỉnh $O$ là điểm cao nhất).
- Điểm $M(x_0; y_0)$ thuộc đồ thị khi $y_0 = a x_0^2$.

**Ứng dụng trong Vật lí.** Vật rơi tự do (bỏ qua sức cản) đi được quãng đường $s = \frac{1}{2} g t^2$, trong đó $g \approx 10$ m/s$^2$ (lấy gần đúng). Khi đó $s = 5t^2$, là hàm số dạng $y = ax^2$ với $a = 5$. Quỹ đạo của vật ném ngang cũng là một phần của parabol.

## Ví dụ
**Ví dụ 1.** Cho hàm số $y = 2x^2$. Tính giá trị của hàm số khi $x = -3$.
Bước 1. Thay giá trị $x = -3$ vào biểu thức của hàm số đã cho.
Bước 2. Ta có $y = 2 \cdot (-3)^2 = 2 \cdot 9 = 18$. Vậy giá trị của hàm số là $18$.

**Ví dụ 2.** Cho hàm số $y = -0.5x^2$. Điểm nào sau đây thuộc đồ thị hàm số?
Bước 1. Thay tọa độ các điểm vào công thức hàm số để kiểm tra.
Bước 2. Với điểm có tọa độ $(2; -2)$, ta có $-0.5 \cdot 2^2 = -0.5 \cdot 4 = -2$, thỏa mãn.

**Ví dụ 3.** Lập bảng và vẽ đồ thị $y = 2x^2$.
| $x$ | $-2$ | $-1$ | $0$ | $1$ | $2$ |
|---|---|---|---|---|---|
| $y$ | $8$ | $2$ | $0$ | $2$ | $8$ |

Nhận xét: $x = -2$ và $x = 2$ cho cùng $y = 8$. Vẽ các điểm $(-2; 8), (-1; 2), (0; 0), (1; 2), (2; 8)$ rồi nối lại, ta được parabol quay lên.

**Ví dụ 4.** Đồ thị $y = -\frac{1}{2}x^2$: với $x = -4, -2, 0, 2, 4$ ta có $y = -8, -2, 0, -2, -8$. Parabol đi qua $O$ và quay bề lõm xuống dưới vì $a < 0$.

**Ví dụ 5 (vật lí).** Một vật rơi tự do, quãng đường $s = 5t^2$ (m) với $t$ là số giây. Sau $3$ giây, $s = 5 \cdot 9 = 45$ m. Để vật rơi được $80$ m thì $5t^2 = 80$, suy ra $t^2 = 16$, $t = 4$ giây (chọn $t > 0$).

## Dễ nhầm
- Nhầm lẫn tính đồng biến và nghịch biến khi hệ số $a$ âm hoặc dương.
- Quên điều kiện $a \neq 0$ của hàm số.

## Tóm tắt
- Hàm số $y = ax^2$ ($a \neq 0$) xác định trên tập số thực.
- Đồ thị là một parabol có đỉnh là gốc tọa độ.

## Câu hỏi
1. Cho hàm số $y = -3x^2$. Phát biểu nào sau đây là đúng về tính chất của hàm số này?
A. Hàm số nghịch biến khi $x$ lớn hơn không và đồng biến khi $x$ nhỏ hơn không.
B. Hàm số đồng biến khi $x$ lớn hơn không và nghịch biến khi $x$ nhỏ hơn không.
C. Hàm số đồng biến trên toàn bộ tập số thực.
D. Hàm số nghịch biến trên toàn bộ tập số thực.
Đáp án: A
Giải thích: Vì hệ số $a = -3 < 0$, theo tính chất, hàm số đồng biến khi $x < 0$ và nghịch biến khi $x > 0$. Do đó phát biểu ở phương án A là đúng.

2. Điểm nào sau đây thuộc đồ thị của hàm số $y = 0.5x^2$?
A. Điểm có tọa độ $(2; 2)$.
B. Điểm có tọa độ $(-2; -2)$.
C. Điểm có tọa độ $(4; 4)$.
D. Điểm có tọa độ $(2; -2)$.
Đáp án: A
Giải thích: Thay $x = 2$ vào hàm số: $y = 0.5 \cdot 2^2 = 2$ nên điểm $(2; 2)$ thuộc đồ thị. Với $x = -2$ thì $y = 2$, với $x = 4$ thì $y = 8$ nên các điểm còn lại không thuộc đồ thị.

3. Giá trị của hàm số $y = -2x^2$ tại $x = -3$ là bao nhiêu?
A. Số âm mười tám.
B. Số mười tám.
C. Số sáu.
D. Số âm sáu.
Đáp án: A
Giải thích: Thay $x = -3$ vào hàm số ta có $y = -2 \cdot (-3)^2 = -2 \cdot 9 = -18$. Vậy giá trị cần tìm là số âm mười tám.

4. Đồ thị của hàm số $y = ax^2$ với $a \neq 0$ có đặc điểm gì?
A. Là một đường thẳng đi qua gốc tọa độ.
B. Là một đoạn thẳng nối hai điểm trên mặt phẳng.
C. Là một đường cong parabol nhận trục tung làm trục đối xứng.
D. Là hai nhánh của một đường hypebol.
Đáp án: C
Giải thích: Theo lý thuyết về đồ thị hàm số bậc hai, đồ thị của hàm số $y = ax^2$ ($a \neq 0$) là một đường cong parabol đi qua gốc tọa độ và nhận trục tung làm trục đối xứng.

5. Điểm nào sau đây thuộc đồ thị hàm số $y = -\frac{1}{2}x^2$?
A. $(2; 2)$
B. $(2; -2)$
C. $(-2; 2)$
D. $(4; 8)$
Đáp án: B
Giải thích: Với $x = 2$, $y = -\frac{1}{2} \cdot 4 = -2$ nên $(2; -2)$ thuộc đồ thị. Điểm $(2; 2)$ và $(-2; 2)$ không thoả mãn.

6. Vật rơi tự do với quãng đường $s = 5t^2$ (m, $t$ tính bằng giây). Sau $4$ giây vật rơi được
A. $20$ m
B. $40$ m
C. $80$ m
D. $160$ m
Đáp án: C
Giải thích: $s = 5 \cdot 4^2 = 5 \cdot 16 = 80$ m.
