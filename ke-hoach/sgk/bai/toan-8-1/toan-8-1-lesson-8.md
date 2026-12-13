---
id: toan-8-1-lesson-8
title: Tổng và hiệu hai lập phương
images:
  - Difference of squares and cubes visual proof.svg | Xem phần dưới của hình. Sau khi bỏ khối lập phương cạnh b, ba khối còn lại có chung một kích thước a − b.
  - Sum and difference of 2 cubes.svg | Hình khối minh họa tổng hiệu hai lập phương
videos:
  - 4B-6j1wfLh4 | Xem cách nhận ra hai lập phương và xác định dấu trong từng nhân tử.
  - qHXielOfmlE | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-8-tap-mot.4700097446
---
## Mục tiêu
- Viết tổng hoặc hiệu hai lập phương thành tích và làm ngược lại.
- Nhận biết dấu của hạng tử giữa để tránh nhầm với lập phương của tổng hoặc hiệu.

## Kiến thức cần nhớ
Có thể viết $x^3+8$ dưới dạng tích chứa $x+2$ hay không? Nếu nhân $(x+2)(x^2-2x+4)$, ta được $x^3-2x^2+4x+2x^2-4x+8$. Hai cặp hạng tử trái dấu triệt tiêu, chỉ còn $x^3+8$.

Với hai biểu thức $A,B$, cách nhân trên cho hai hằng đẳng thức.

- **Tổng hai lập phương** có dạng $A^3+B^3=(A+B)(A^2-AB+B^2)$.
- **Hiệu hai lập phương** có dạng $A^3-B^3=(A-B)(A^2+AB+B^2)$.

Trong ngoặc thứ nhất, giữ dấu của tổng hoặc hiệu ban đầu. Trong ngoặc thứ hai, hạng tử $AB$ mang dấu ngược lại, còn hai bình phương luôn mang dấu cộng. Hệ số của tích $AB$ ở đây có độ lớn là 1.

Khi gặp lũy thừa bậc 6, có thể xem đó là lập phương của một bình phương, chẳng hạn $y^6=(y^2)^3$.
**Cách nhận biết.** Hai hạng tử cuối đều là lập phương của một biểu thức. Để tìm $A$ và $B$, lấy "căn bậc ba" của từng hạng tử, chẳng hạn $27y^3=(3y)^3$ và $64=4^3$.

**Phân biệt với lập phương của tổng.** $(A+B)^3$ có các hệ số $3$ ở hai hạng tử giữa, còn $A^3+B^3$ chỉ có hai hạng tử. Ngoặc thứ hai $A^2-AB+B^2$ không phải là $(A-B)^2$ vì hệ số của $AB$ là 1, không phải 2.

**Ứng dụng.** Hai hằng đẳng thức này dùng để phân tích đa thức thành nhân tử và rút gọn phân thức. Khi rút gọn, nhớ điều kiện nhân tử bị chia khác 0.

## Ví dụ
**Ví dụ 1.** Viết $8x^3+27y^3$ thành tích.

- Nhận ra $8x^3=(2x)^3$ và $27y^3=(3y)^3$.
- Dùng công thức tổng hai lập phương với $A=2x$, $B=3y$, được $(2x+3y)(4x^2-6xy+9y^2)$.

**Ví dụ 2.** Tính nhanh $\frac{31^3-30^3}{31-30}$.

- Viết tử số thành $(31-30)(31^2+31\cdot30+30^2)$.
- Vì $31-30=1\ne0$, rút gọn được $961+930+900=2791$.
**Ví dụ 3.** Rút gọn $\dfrac{x^3-27}{x-3}$ với $x\ne3$.
- Viết $27=3^3$, dùng hiệu hai lập phương: $x^3-27=(x-3)(x^2+3x+9)$.
- Vì $x\ne3$ nên chia cả tử và mẫu cho $x-3$. Kết quả là $x^2+3x+9$.
- Thử với $x=4$: vế trái $=\frac{64-27}{1}=37$; vế phải $=16+12+9=37$. Khớp.

## Dễ nhầm
- $(A+B)^3$ có thêm $3A^2B+3AB^2$ so với $A^3+B^3$.
- Ngoặc thứ hai của công thức hiệu là $A^2+AB+B^2$, không có hệ số 2 trước $AB$.

## Tóm tắt
- Xác định đúng hai biểu thức được nâng lên lũy thừa ba.
- Giữ dấu ở ngoặc đầu, đổi dấu của tích ở ngoặc sau.
- Nhân lại để kiểm tra các hạng tử giữa có triệt tiêu không.

## Câu hỏi
1. $x^3-8$ bằng tích nào?
A. $(x-2)(x^2+2x+4)$
B. $(x-2)(x^2-2x+4)$
C. $(x+2)(x^2-2x+4)$
D. $(x-2)^3$
Đáp án: A
Giải thích: $8=2^3$ nên dùng công thức hiệu hai lập phương.

2. Trong $a^3+1=(a+1)(a^2+ka+1)$, hệ số $k$ bằng bao nhiêu để đẳng thức đúng với mọi $a$?
A. 2
B. 1
C. $-1$
D. $-2$
Đáp án: C
Giải thích: Ngoặc sau là $a^2-a+1$.

3. $(m-n)(m^2+mn+n^2)$ bằng gì?
A. $(m-n)^3$
B. $m^3-n^3$
C. $m^3+n^3$
D. $m^2-n^2$
Đáp án: B
Giải thích: Áp dụng công thức hiệu hai lập phương theo chiều ngược.

4. Biểu thức nào có lập phương bằng $64x^6$ với mọi $x$?
A. $8x^2$
B. $4x^3$
C. $2x^2$
D. $4x^2$
Đáp án: D
Giải thích: $(4x^2)^3=4^3x^6=64x^6$.
5. Với $x\ne-2$, biểu thức $\dfrac{x^3+8}{x+2}$ bằng gì?
A. $x^2+2x+4$
B. $x^2-2x+4$
C. $x^2-4x+4$
D. $x^2+4$
Đáp án: B
Giải thích: $x^3+8=(x+2)(x^2-2x+4)$, chia cho $x+2$ được $x^2-2x+4$.
6. $a^3+27$ bằng biểu thức nào?
A. $(a+3)^3$
B. $(a+3)(a^2+3a+9)$
C. $(a+3)(a^2-3a+9)$
D. $(a-3)(a^2+3a+9)$
Đáp án: C
Giải thích: Với $B=3$, ngoặc thứ hai là $a^2-3a+9$.
