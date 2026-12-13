---
id: toan-8-1-lesson-7
title: Lập phương của một tổng. Lập phương của một hiệu
images:
  - Binomial expansion visualisation.svg | Nhìn hàng thứ ba của hình. Khối cạnh a + b tách thành hai khối lập phương và hai nhóm, mỗi nhóm ba khối hộp chữ nhật.
  - Paper model of a cube.jpg | Mô hình khối lập phương bằng giấy
videos:
  - 5h41njOqy78 | Luyện bài tập về lập phương của một tổng và lập phương của một hiệu.
  - YZGl4Uft5XA | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-8-tap-mot.4700097446
---
## Mục tiêu
- Giải thích các hệ số trong khai triển lập phương của một tổng.
- Khai triển lập phương của một hiệu và tính nhanh giá trị số.

## Kiến thức cần nhớ
Lập phương của $A+B$ là tích của ba thừa số giống nhau. Hãy nhân hai thừa số đầu trước, ta được $(A+B)^3=(A^2+2AB+B^2)(A+B)$.

Nhân ngoặc đầu với $A$ cho $A^3+2A^2B+AB^2$. Nhân với $B$ cho $A^2B+2AB^2+B^3$. Khi cộng, hệ số của $A^2B$ là $2+1=3$ và hệ số của $AB^2$ là $1+2=3$.

- **Lập phương của một tổng** là $(A+B)^3=A^3+3A^2B+3AB^2+B^3$.
- **Lập phương của một hiệu** là $(A-B)^3=A^3-3A^2B+3AB^2-B^3$.

Công thức thứ hai nhận được bằng cách thay $B$ bằng $-B$ trong công thức thứ nhất. Các hạng tử chứa lũy thừa bậc lẻ của $B$ đổi dấu. Trong mỗi hạng tử, tổng số mũ của $A$ và $B$ luôn bằng 3.

## Ví dụ
**Ví dụ 1.** Khai triển $(2x-y)^3$.

- Chọn $A=2x$, $B=y$. Hai lập phương ở đầu và cuối là $8x^3$ và $y^3$.
- Tính riêng hai tích trong công thức, $3(2x)^2y=12x^2y$ và $3(2x)y^2=6xy^2$.
- Ghép theo dấu xen kẽ được $8x^3-12x^2y+6xy^2-y^3$.

**Ví dụ 2.** Tính nhẩm $21^3$.

- Viết $21=20+1$. Theo công thức lập phương của tổng, $21^3=20^3+3\cdot20^2+3\cdot20+1$.
- Cộng lại được $8000+1200+60+1=9261$. Kiểm tra bằng $441\cdot21=9261$.

## Dễ nhầm
- $(A+B)^3$ có thêm hai tích ở giữa so với $A^3+B^3$.
- Trong $(2x)^3$, hệ số phải là $2^3=8$.

## Tóm tắt
- Hệ số trong khai triển tổng là 1, 3, 3, 1.
- Số mũ của $A$ giảm dần, số mũ của $B$ tăng dần.
- Lập phương của hiệu có dấu cộng, trừ, cộng, trừ theo thứ tự.

## Câu hỏi
1. Hệ số của $x^2$ trong $(x+2)^3$ là bao nhiêu?
A. 2
B. 3
C. 6
D. 12
Đáp án: C
Giải thích: $3x^2\cdot2=6x^2$.

2. Hạng tử tự do trong $(x-3)^3$ là gì?
A. $-27$
B. 27
C. $-9$
D. 9
Đáp án: A
Giải thích: Thay $x=0$ được $(-3)^3=-27$.

3. Trong $(a-b)^3$, hạng tử chứa $ab^2$ là gì?
A. $-3ab^2$
B. $-ab^2$
C. $ab^2$
D. $3ab^2$
Đáp án: D
Giải thích: $3a(-b)^2=3ab^2$.

4. Biểu thức nào bằng $x^3+3x^2+3x+1$?
A. $(x-1)^3$
B. $(x+1)^3$
C. $x^3+1$
D. $(x+3)^3$
Đáp án: B
Giải thích: Nhận dạng công thức với $A=x$, $B=1$.

