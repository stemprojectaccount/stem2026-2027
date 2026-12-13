---
id: toan-9-2-lesson-19
title: Phương trình bậc hai một ẩn
nguon: gemini
timanh: quadratic equation math class; student solving equation
images:
  - Quadratic function graph key values.svg | Đồ thị parabol của hàm số bậc hai đánh dấu nghiệm, đỉnh và trục đối xứng
  - Quadratic equation discriminant.png | Ba đồ thị parabol ứng với biệt thức dương, bằng không và âm trên trục tọa độ
  - Quadratic equation coefficients.svg | Các đường cong parabol thay đổi hình dạng khi thay đổi các hệ số a, b, c
  - Parabolic graph convex 2roots.PNG | Đồ thị parabol bề lõm hướng lên cắt trục hoành tại hai điểm phân biệt
  - Parabolic graph convex 1root.PNG | Đồ thị parabol bề lõm hướng lên tiếp xúc trục hoành tại một điểm duy nhất
  - Parabolic graph convex no roots.PNG | Đồ thị parabol bề lõm hướng lên nằm hoàn toàn phía trên và không cắt trục hoành
  - Parabolic graph concav 2roots.PNG | Đồ thị parabol bề lõm hướng xuống cắt trục hoành tại hai nghiệm phân biệt
  - Parabolic graph concav 1root.PNG | Đồ thị parabol bề lõm hướng xuống tiếp xúc trục hoành tại đúng một điểm
  - Graph of quadratic function y=x²-3x-4.png | Đồ thị hàm số bậc hai y bằng x bình trừ 3x trừ 4 trên mặt phẳng tọa độ
  - Function ax^2.svg | Các đường cong parabol y bằng ax bình với nhiều giá trị hệ số a khác nhau
videos:
  - 6mxCtiRxL_U | Bài giảng cùng bài trên YouTube.
  - 53Gr3qizQcQ | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
---
## Mục tiêu
- Nhận biết và giải được phương trình bậc hai một ẩn theo định nghĩa chuẩn.
- Áp dụng thành thạo công thức nghiệm để giải quyết các bài toán liên quan.

## Kiến thức cần nhớ
Khi em tham gia trò chơi bắn pháo hoa, quỹ đạo bay của quả pháo thường được mô tả bằng một hàm số bậc hai, và để tính thời điểm pháo chạm đất, em cần giải phương trình bậc hai một ẩn. 
Phương trình bậc hai một ẩn là phương trình có dạng $ax^2 + bx + c = 0$, trong đó $x$ là ẩn số, còn các hệ số $a$, $b$, $c$ là số cho trước với điều kiện $a$ khác $0$. 
Để giải phương trình này, em dùng biệt thức $\Delta = b^2 - 4ac$. 
Nếu $\Delta > 0$, phương trình có hai nghiệm phân biệt $x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$. 
Nếu $\Delta = 0$, phương trình có nghiệm kép $x = \frac{-b}{2a}$. 
Nếu $\Delta < 0$, phương trình vô nghiệm.

**Phương trình khuyết.**
- Khuyết $c$ ($c = 0$): $ax^2 + bx = 0$, đặt nhân tử chung $x(ax + b) = 0$ nên $x = 0$ hoặc $x = -\frac{b}{a}$.
- Khuyết $b$ ($b = 0$): $ax^2 + c = 0$, tức $x^2 = -\frac{c}{a}$. Có hai nghiệm đối nhau nếu $-\frac{c}{a} > 0$; vô nghiệm nếu $-\frac{c}{a} < 0$.

**Công thức nghiệm thu gọn.** Khi $b = 2b'$, đặt $\Delta' = b'^2 - ac$. Nếu $\Delta' > 0$ thì $x_{1,2} = \frac{-b' \pm \sqrt{\Delta'}}{a}$; nếu $\Delta' = 0$ thì nghiệm kép $x = \frac{-b'}{a}$; nếu $\Delta' < 0$ thì vô nghiệm. Dấu của $\Delta'$ và $\Delta$ luôn giống nhau.

**Giải bằng máy tính Casio.** Bấm MODE, chọn EQN, chọn dạng phương trình bậc hai ($a x^2 + bx + c = 0$). Nhập $a$, $b$, $c$, mỗi số kết thúc bằng =, rồi bấm = để đọc lần lượt $x_1$, $x_2$. Ví dụ $x^2 - 5x + 6 = 0$ nhập $1, -5, 6$ cho $x_1 = 3$, $x_2 = 2$. Nếu máy hiện nghiệm có chữ $i$ hoặc báo lỗi thì phương trình không có nghiệm thực, khớp với $\Delta < 0$.

## Ví dụ
**Ví dụ 1.** Giải phương trình $x^2 - 5x + 6 = 0$.
Bước 1. Xác định các hệ số $a = 1$, $b = -5$, $c = 6$.
Bước 2. Tính biệt thức $\Delta = (-5)^2 - 4 \cdot 1 \cdot 6 = 25 - 24 = 1$.
Bước 3. Vì $\Delta > 0$, phương trình có hai nghiệm phân biệt là $x_1 = \frac{5 + \sqrt{1}}{2} = 3$ và $x_2 = \frac{5 - \sqrt{1}}{2} = 2$.

**Ví dụ 2 (khuyết).** Giải $2x^2 - 6x = 0$: $2x(x - 3) = 0$ nên $x = 0$ hoặc $x = 3$. Giải $2x^2 - 8 = 0$: $x^2 = 4$ nên $x = 2$ hoặc $x = -2$.

**Ví dụ 3 (nghiệm kép).** Giải $x^2 - 6x + 9 = 0$. Ta có $b' = -3$, $\Delta' = 9 - 9 = 0$ nên phương trình có nghiệm kép $x = \frac{3}{1} = 3$.

**Ví dụ 4 (vô nghiệm).** Phương trình $2x^2 - 2x + 1 = 0$ có $\Delta = (-2)^2 - 4 \cdot 2 \cdot 1 = 4 - 8 = -4 < 0$ nên vô nghiệm.

**Ví dụ 5.** Giải $x^2 - 2x - 3 = 0$ bằng $\Delta'$: $b' = -1$, $\Delta' = 1 + 3 = 4$, $\sqrt{\Delta'} = 2$. Nghiệm $x = 1 + 2 = 3$ và $x = 1 - 2 = -1$.

## Dễ nhầm
- Quên điều kiện hệ số $a$ phải khác $0$ khi nhận diện phương trình bậc hai.
- Nhầm lẫn dấu trừ khi tính giá trị của biệt thức $\Delta$.

## Tóm tắt
- Phương trình bậc hai có dạng $ax^2 + bx + c = 0$ với $a \neq 0$.
- Số nghiệm phụ thuộc vào dấu của biệt thức $\Delta$.

## Câu hỏi
1. Phương trình nào sau đây là phương trình bậc hai một ẩn?
A. $2x + 3 = 0$
B. $x^3 - x = 0$
C. $x^2 - 4x + 4 = 0$
D. $\frac{1}{x} + 2 = 0$
Đáp án: C
Giải thích: Phương trình bậc hai một ẩn có dạng tổng quát $ax^2 + bx + c = 0$ với $a \neq 0$. Do đó, phương trình $x^2 - 4x + 4 = 0$ thỏa mãn điều kiện này với $a = 1, b = -4, c = 4$.

2. Biệt thức $\Delta$ của phương trình $2x^2 - 4x + 1 = 0$ có giá trị bằng bao nhiêu?
A. $\Delta = 8$
B. $\Delta = 16$
C. $\Delta = 24$
D. $\Delta = 12$
Đáp án: A
Giải thích: Ta áp dụng công thức tính biệt thức $\Delta = b^2 - 4ac$. Thay số vào ta có $\Delta = (-4)^2 - 4 \cdot 2 \cdot 1 = 16 - 8 = 8$.

3. Phương trình $3x^2 - 6x = 0$ có tập nghiệm là gì?
A. S = {0}
B. S = {0; 2}
C. S = {2}
D. S = {-2; 2}
Đáp án: B
Giải thích: Đưa phương trình về dạng nhân tử $3x(x - 2) = 0$. Phương trình này tương đương với $3x = 0$ hoặc $x - 2 = 0$, từ đó tìm được hai nghiệm là $x = 0$ và $x = 2$.

4. Phương trình $x^2 + x + 5 = 0$ có bao nhiêu nghiệm?
A. Vô nghiệm
B. Một nghiệm kép
C. Hai nghiệm phân biệt
D. Vô số nghiệm
Đáp án: A
Giải thích: Ta tính biệt thức $\Delta = 1^2 - 4 \cdot 1 \cdot 5 = 1 - 20 = -19$. Vì $\Delta < 0$ nên phương trình vô nghiệm.

5. Tập nghiệm của phương trình $3x^2 - 12 = 0$ là
A. $\{2\}$
B. $\{-2; 2\}$
C. $\{4\}$
D. Vô nghiệm
Đáp án: B
Giải thích: $3x^2 = 12$ nên $x^2 = 4$, suy ra $x = 2$ hoặc $x = -2$.

6. Tập nghiệm của phương trình $x^2 - 2x - 3 = 0$ là
A. $\{1; -3\}$
B. $\{3; 1\}$
C. $\{-3; -1\}$
D. $\{3; -1\}$
Đáp án: D
Giải thích: $b' = -1$, $\Delta' = 1 + 3 = 4$ nên $x = 1 \pm 2$, tức $x = 3$ hoặc $x = -1$.
