---
id: toan-8-1-lesson-9
title: Phân tích đa thức thành nhân tử
images:
  - Difference of squares visual proof.svg | Hình chữ nhật sau khi ghép có hai kích thước a − b và a + b, gợi cách phân tích hiệu hai bình phương thành tích.
  - Algebra tile factoring.jpg | Thẻ đại số ghép hình phân tích đa thức
  - Factorisatie.svg | Sơ đồ minh họa phân tích thành nhân tử
videos:
  - UuA9GzhWmo4 | Phối hợp đặt nhân tử chung, nhóm hạng tử và dùng hằng đẳng thức.
  - vkVs3J79cxo | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-8-tap-mot.4700097446
---
## Mục tiêu
- Phân tích đa thức thành nhân tử bằng ba phương pháp cơ bản.
- Dùng dạng tích để tính nhanh hoặc tìm giá trị của biến.

## Kiến thức cần nhớ
Khi nhân $x(x+3)$, ta được $x^2+3x$. Đi theo chiều ngược lại, từ một đa thức viết thành một tích các đa thức khác đa thức hằng, ta đang **phân tích đa thức thành nhân tử**.

Có thể lần lượt đặt ba câu hỏi khi nhìn vào một đa thức.

- Các hạng tử có chung thừa số nào? Dùng tính chất phân phối theo chiều ngược, $AB+AC=A(B+C)$. Nhân tử chung có thể là cả một biểu thức như $x+1$.
- Có nhận ra một hằng đẳng thức không? Chẳng hạn $x^2-6x+9=(x-3)^2$ vì $6x=2\cdot x\cdot3$.
- Có thể nhóm các hạng tử để làm xuất hiện nhân tử chung không? Khi đặt dấu trừ trước một nhóm, nhớ đổi dấu các hạng tử trong nhóm để giữ nguyên giá trị.

Sau mỗi bước, xét xem từng nhân tử có thể phân tích tiếp hay không. Cuối cùng nhân ngược để kiểm tra.
**Thứ tự nên thử.** Luôn tìm nhân tử chung trước, rồi mới nghĩ đến hằng đẳng thức, cuối cùng mới nhóm hạng tử.

**Đặt nhân tử chung.** Lấy hệ số là ước chung lớn nhất của các hệ số, lấy biến chung với số mũ nhỏ nhất. Nếu hạng tử đầu mang dấu trừ, có thể đặt cả dấu trừ làm nhân tử chung: $-x^2+2x=-x(x-2)$.

**Tách hạng tử để nhóm.** Với đa thức dạng $x^2+px+q$, ta tìm hai số có tổng $p$ và tích $q$ rồi tách hạng tử giữa. Ví dụ $x^2-5x+6$ có hai số $-2$ và $-3$ (tổng $-5$, tích $6$).

**Tích bằng 0.** $AB=0$ khi $A=0$ hoặc $B=0$. Nhờ đó phân tích thành nhân tử giúp giải phương trình.

## Ví dụ
**Ví dụ 1.** Phân tích $3x^3-12xy^2$ thành nhân tử.

- Hai hạng tử có nhân tử chung $3x$. Đặt ra ngoài được $3x(x^2-4y^2)$.
- Trong ngoặc là hiệu hai bình phương $x^2-(2y)^2$. Kết quả là $3x(x-2y)(x+2y)$.

**Ví dụ 2.** Tìm $x$ biết $x^2+2x-5x-10=0$.

- Nhóm hai hạng tử đầu và hai hạng tử cuối, được $x(x+2)-5(x+2)=0$.
- Đặt nhân tử chung $x+2$, suy ra $(x+2)(x-5)=0$.
- Một tích bằng 0 khi ít nhất một thừa số bằng 0. Vậy $x=-2$ hoặc $x=5$. Thay lại được $4-4+10-10=0$ và $25+10-25-10=0$.
**Ví dụ 3.** Phân tích $x^2-5x+6$ thành nhân tử rồi tính nhanh $85^2-15^2$.
- Tách $-5x=-2x-3x$, được $x^2-2x-3x+6=x(x-2)-3(x-2)=(x-2)(x-3)$. Nhân ngược: $x^2-3x-2x+6$ khớp.
- Tính nhanh: $85^2-15^2=(85-15)(85+15)=70\cdot100=7000$.

## Dễ nhầm
- Khi đặt $x$ ra ngoài $x^2+x$, phải viết $x(x+1)$ vì $x:x=1$ trong phép chia đơn thức.
- Không chia ngay hai vế của $x(x-3)=0$ cho $x$, vì sẽ bỏ mất nghiệm 0.

## Tóm tắt
- Tìm nhân tử chung trước.
- Dùng hằng đẳng thức hoặc nhóm hạng tử khi cần.
- Nhân lại để kiểm tra và xét từng nhân tử nếu tích bằng 0.

## Câu hỏi
1. Dạng tích nào bằng $6x^2+9x$?
A. $3x(2x+9)$
B. $3x(2x+3)$
C. $3(2x+3)$
D. $x(6x+3)$
Đáp án: B
Giải thích: Chia hai hạng tử cho $3x$ được $2x$ và 3.

2. $a^2-25$ bằng gì?
A. $(a-5)^2$
B. $(a+5)^2$
C. $(a-25)(a+25)$
D. $(a-5)(a+5)$
Đáp án: D
Giải thích: $25=5^2$ nên đây là hiệu hai bình phương.

3. Phân tích $ax+ay+bx+by$ được gì?
A. $(a+b)(x+y)$
B. $(a+x)(b+y)$
C. $(a-b)(x-y)$
D. $(a+b)xy$
Đáp án: A
Giải thích: Nhóm thành $a(x+y)+b(x+y)$ rồi đặt $x+y$ ra ngoài.

4. Tất cả giá trị của $x$ để $x^2-4x=0$ là gì?
A. Chỉ 4
B. Chỉ 0
C. 0 và 4
D. 0 và $-4$
Đáp án: C
Giải thích: $x(x-4)=0$ cho $x=0$ hoặc $x=4$.
5. Giá trị của $85^2-15^2$ là bao nhiêu?
A. $70$
B. $700$
C. $7225$
D. $7000$
Đáp án: D
Giải thích: $(85-15)(85+15)=70\cdot100=7000$.
6. $x^2-5x+6$ bằng tích nào?
A. $(x+2)(x+3)$
B. $(x-1)(x-6)$
C. $(x-2)(x-3)$
D. $(x+1)(x-6)$
Đáp án: C
Giải thích: $(x-2)(x-3)=x^2-3x-2x+6=x^2-5x+6$.
