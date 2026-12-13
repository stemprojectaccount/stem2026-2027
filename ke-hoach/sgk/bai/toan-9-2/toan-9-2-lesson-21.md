---
id: toan-9-2-lesson-21
title: Giải bài toán bằng cách lập phương trình
checked: yes
nguon: gemini
timanh: word problem math. student studying
images:
  - Quadratic-equation.svg | Biểu thức phương trình bậc hai một ẩn
  - CRATHES CASTLE GARDEN The rectangular pond.JPG | Hồ nước hình chữ nhật trong vườn
  - Forde Abbey, Rectangular Pond - geograph.org.uk - 2874766.jpg | Vườn có hồ nước hình chữ nhật
videos:
  - 1g7N-gdPpGI | Bài giảng cùng bài trên YouTube.
  - GKgl2_Vtlao | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
---
## Mục tiêu
- Nắm vững các bước giải bài toán bằng cách lập phương trình bậc hai.
- Vận dụng thành thạo để giải các bài toán thực tế về số học, hình học và chuyển động.

## Kiến thức cần nhớ
Em muốn tính tuổi của bạn An, biết rằng bình phương số tuổi của An ba năm sau lớn hơn bình phương số tuổi của An trước đây ba năm là $108$. 
- Bước 1: Lập phương trình bằng cách chọn ẩn số, đặt điều kiện thích hợp cho ẩn số và biểu diễn các đại lượng chưa biết theo ẩn và các đại lượng đã biết.
- Bước 2: Giải phương trình vừa tìm được bằng phương pháp phân tích đa thức thành nhân tử hoặc dùng công thức nghiệm.
- Bước 3: Đối chiếu các nghiệm của phương trình với điều kiện ban đầu, chọn nghiệm thích hợp và kết luận bài toán.

**Dạng toán thường gặp.**
- Diện tích: chiều dài, chiều rộng cho bởi tổng hoặc hiệu, diện tích cho trước nên có tích hai ẩn.
- Chuyển động: dùng $t = \frac{s}{v}$, thời gian đi hơn kém nhau dẫn đến phương trình chứa ẩn ở mẫu rồi quy về bậc hai.
- Năng suất: thời gian làm xong công việc bằng khối lượng chia năng suất.

**Hoạt động tài chính (số liệu giả định).** Khi gửi vốn $P$ với lãi suất $r$ mỗi kì và lãi được nhập vào vốn, sau $2$ kì số tiền là $P(1 + r)^2$. Muốn lập kế hoạch đầu tư cá nhân, em ghi rõ: mục tiêu (số tiền cần có), kì hạn, số vốn, lãi suất dự kiến và rủi ro. Lãi suất cao thường đi kèm rủi ro cao; không nên dùng tiền vay hoặc tiền cần chi tiêu gấp để đầu tư, và nên chia nhỏ vốn thay vì dồn hết vào một nơi. Bài toán tăng trưởng: biết vốn đầu và vốn sau hai kì, giải phương trình bậc hai để tìm tỉ lệ tăng trưởng mỗi kì (chọn nghiệm dương).

## Ví dụ
**Ví dụ 1.** Tìm một số tự nhiên biết rằng bình phương của nó trừ đi số đó thì bằng $72$.
Bước 1. Gọi số tự nhiên cần tìm là $x$ với điều kiện $x \in \mathbb{N}$. Theo đề bài ta có phương trình: $x^2 - x = 72$.
Bước 2. Biến đổi phương trình về dạng $x^2 - x - 72 = 0$. Ta phân tích thành nhân tử: $(x - 9)(x + 8) = 0$.
Bước 3. Giải ra ta được hai nghiệm là $x = 9$ và $x = -8$. Đối chiếu điều kiện số tự nhiên, ta chọn $x = 9$. Vậy số cần tìm là $9$.

**Ví dụ 2 (diện tích).** Mảnh vườn hình chữ nhật có chiều dài hơn chiều rộng $3$ m và diện tích $54$ m$^2$. Gọi chiều rộng là $x$ (m), $x > 0$. Ta có $x(x + 3) = 54$, tức $x^2 + 3x - 54 = 0$. Có $\Delta = 9 + 216 = 225$ nên $x = \frac{-3 \pm 15}{2}$, tức $x = 6$ hoặc $x = -9$ (loại). Vậy rộng $6$ m, dài $9$ m (kiểm tra $6 \cdot 9 = 54$).

**Ví dụ 3 (chuyển động).** Một xe đi quãng đường $60$ km. Nếu tăng vận tốc thêm $10$ km/h thì đến sớm hơn $1$ giờ. Gọi vận tốc ban đầu là $v$ (km/h), $v > 0$. Ta có $\frac{60}{v} - \frac{60}{v + 10} = 1$, quy đồng được $600 = v(v + 10)$, tức $v^2 + 10v - 600 = 0$. Có $\Delta = 100 + 2400 = 2500$ nên $v = \frac{-10 \pm 50}{2}$, tức $v = 20$ hoặc $v = -30$ (loại). Vận tốc ban đầu $20$ km/h (kiểm tra: $3$ giờ so với $2$ giờ).

**Ví dụ 4 (tài chính, tăng trưởng).** Gửi $200$ triệu đồng, sau $2$ kì được $288$ triệu đồng, lãi nhập vốn. Gọi $x$ là lãi suất mỗi kì. Ta có $200(1 + x)^2 = 288$, suy ra $(1 + x)^2 = 1,44$, $1 + x = 1,2$ (chọn dương), $x = 0,2 = 20\%$ mỗi kì.

## Dễ nhầm
- Quên đặt điều kiện hợp lý cho ẩn số như số dương hoặc số tự nhiên.
- Không đối chiếu nghiệm tìm được với điều kiện ban đầu của bài toán.

## Tóm tắt
- Giải bài toán bằng cách lập phương trình gồm ba bước chính là lập phương trình, giải phương trình và chọn nghiệm thích hợp để kết luận.

## Câu hỏi
1. Một hình chữ nhật có chiều dài hơn chiều rộng $5$ cm. Gọi chiều rộng là $x$ (cm) với điều kiện $x > 0$. Phương trình nào biểu thị diện tích hình chữ nhật bằng $60$ cm vuông?
A. $x(x + 5) = 60$
B. $x(x - 5) = 60$
C. $x(2x + 5) = 60$
D. $x(x + 2,5) = 60$
Đáp án: A
Giải thích: Chiều rộng là $x$ (cm) nên chiều dài là $x + 5$ (cm). Diện tích bằng $60$ cm vuông nên $x(x + 5) = 60$.

2. Tìm hai số tự nhiên liên tiếp có tích bằng $156$. Gọi số nhỏ là $x$ với điều kiện $x \in \mathbb{N}$. Phương trình của bài toán này là gì?
A. $x(x - 1) = 156$
B. $x(x + 2) = 156$
C. $x(x + 1) = 156$
D. $2x + 1 = 156$
Đáp án: C
Giải thích: Gọi số tự nhiên nhỏ là $x$, vì là hai số tự nhiên liên tiếp nên số lớn là $x + 1$. Tích của hai số là $156$ nên ta có phương trình $x(x + 1) = 156$. Khai triển ta được phương trình bậc hai $x^2 + x - 156 = 0$. Do đó phương trình cần tìm là $x(x + 1) = 156$.

3. Tổng của một số tự nhiên và bình phương của nó bằng $90$. Gọi số đó là $x$ với điều kiện $x \in \mathbb{N}$. Phương trình lập được là gì?
A. $x^2 + 2x = 90$
B. $x^2 + x = 90$
C. $x + 2x = 90$
D. $2x^2 = 90$
Đáp án: B
Giải thích: Theo đề bài, gọi số tự nhiên cần tìm là $x$ với $x \in \mathbb{N}$. Số đó là $x$ và bình phương của nó là $x^2$. Tổng của số đó và bình phương của nó bằng $90$ nên ta lập được phương trình là $x^2 + x = 90$. Do đó phương trình đúng là $x^2 + x = 90$.

4. Một mảnh vườn hình chữ nhật có diện tích $100$ m vuông, chiều dài lớn hơn chiều rộng $15$ m. Gọi chiều rộng là $x$ (m) với $x > 0$. Phương trình của bài toán là gì?
A. $x(x - 15) = 100$
B. $x(x + 15) = 100$
C. $2x + 15 = 100$
D. $x^2 + 15 = 100$
Đáp án: B
Giải thích: Gọi chiều rộng mảnh vườn là $x$ (m) với điều kiện $x > 0$. Vì chiều dài lớn hơn chiều rộng $15$ m nên chiều dài là $x + 15$ (m). Diện tích hình chữ nhật bằng tích chiều dài và chiều rộng, nên ta có phương trình $x(x + 15) = 100$. Vậy phương trình thích hợp là $x(x + 15) = 100$.

5. Mảnh vườn hình chữ nhật có chu vi $28$ m và diện tích $48$ m$^2$. Chiều dài (lớn hơn) của mảnh vườn là
A. $6$ m
B. $7$ m
C. $8$ m
D. $12$ m
Đáp án: C
Giải thích: Nửa chu vi là $14$ nên hai kích thước là nghiệm của $X^2 - 14X + 48 = 0$, có $\Delta' = 49 - 48 = 1$ nên $X = 7 \pm 1$, tức $8$ và $6$. Chiều dài là $8$ m.

6. Gửi $200$ triệu đồng, lãi nhập vốn, sau hai năm được $288$ triệu đồng. Gọi $x$ là lãi suất mỗi năm. Phương trình lập được là
A. $200(1 + x) = 288$
B. $200(1 + x)^2 = 288$
C. $200 + x^2 = 288$
D. $200x^2 = 288$
Đáp án: B
Giải thích: Sau năm đầu có $200(1 + x)$, sau năm thứ hai có $200(1 + x)^2$ và bằng $288$.
