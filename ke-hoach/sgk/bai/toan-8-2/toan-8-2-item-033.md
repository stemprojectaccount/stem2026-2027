---
id: toan-8-2-item-033
title: Một vài ứng dụng của hàm số bậc nhất trong tài chính
checked: yes
nguon: gemini
timanh: finance graph, money calculator
images:
  - Woman pushing shopping cart in a store aisle.jpg | Người phụ nữ đẩy xe đẩy hàng trong siêu thị, liên quan đến bài toán tính tổng số tiền mua sắm.
videos:
  - vesHxleBBJ4 | Bài giảng cùng bài trên YouTube.
---
## Mục tiêu
- Hiểu cách dùng hàm số bậc nhất để giải quyết các bài toán tài chính thực tế.
- Biết cách tính toán chi phí và lợi nhuận đơn giản dựa vào công thức hàm số.

## Kiến thức cần nhớ
Khi em đi mua sắm hoặc tính tiền điện nước, số tiền em phải trả thường thay đổi theo số lượng hàng hóa hay dịch vụ em sử dụng. 

- Hàm số bậc nhất có dạng $y = ax + b$ với $a$ khác $0$.
- Trong bài toán tài chính, $x$ thường là số lượng sản phẩm hoặc thời gian, $y$ là tổng số tiền cần thanh toán.
- Hệ số $a$ là chi phí cho một đơn vị, còn $b$ là chi phí cố định ban đầu.
**Chuyển động đều.** Một vật chuyển động đều với vận tốc $v$ (km/h). Nếu lúc bắt đầu tính giờ vật đã ở cách gốc $s_0$ km thì quãng đường tính từ gốc sau $t$ giờ là $s=vt+s_0$. Đây là hàm số bậc nhất của $t$, với $a=v$ và $b=s_0$.

**Vẽ và đọc đồ thị.** Lập bảng giá trị, chẳng hạn $t=0$ và $t=1$, vẽ hai điểm rồi nối thành đường thẳng. Điểm cắt trục tung cho biết vị trí lúc bắt đầu. Đường thẳng càng dốc thì vận tốc càng lớn. Hai đường cắt nhau tại điểm có hoành độ là thời điểm hai vật cùng ở một vị trí.

**Điều kiện.** Thời gian $t\ge0$, nên đồ thị chỉ là một tia hoặc một phần đường thẳng.

## Ví dụ
**Ví dụ 1.** Một cửa hàng bán áo khoác tính giá tiền một chiếc áo là $200$ nghìn đồng và phí vận chuyển là $30$ nghìn đồng cho mỗi đơn hàng. Tính tổng số tiền $y$ (nghìn đồng) phải trả khi mua $x$ chiếc áo trong một đơn hàng.
Bước 1. Xác định chi phí cố định là $b = 30$ và giá tiền biến đổi theo số lượng áo là $200x$.
Bước 2. Lập công thức hàm số bậc nhất biểu diễn tổng số tiền là $y = 200x + 30$.
**Ví dụ 2.** Một xe máy ở vị trí cách điểm gốc $10$ km, chạy với vận tốc $40$ km/h. Lập công thức $s$ theo $t$, vẽ đồ thị và đọc kết quả.
- Công thức: $s=40t+10$. Bảng giá trị: $t=0$ cho $s=10$; $t=1$ cho $s=50$.
- Nối hai điểm $(0;10)$ và $(1;50)$ thành tia. Tại $t=2$ thì $s=40\cdot2+10=90$ km.
- Khi $s=130$: $40t+10=130$ suy ra $t=3$ giờ.
**Ví dụ 3.** An đi xe đạp từ gốc với vận tốc $15$ km/h. Bình đã ở cách gốc $6$ km và đi cùng chiều với vận tốc $9$ km/h, cùng lúc xuất phát. Khi nào An đuổi kịp Bình?
- An: $s=15t$. Bình: $s=9t+6$.
- Gặp nhau khi $15t=9t+6$, suy ra $6t=6$, $t=1$ giờ. Vị trí gặp là $s=15$ km.
- Trên đồ thị, hai đường thẳng cắt nhau tại điểm $(1;15)$.

## Dễ nhầm
- Nhầm lẫn giữa chi phí cố định ban đầu với chi phí tính trên từng đơn vị sản phẩm.
- Quên điều kiện hệ số $a$ phải khác $0$ khi xác định hàm số bậc nhất.

## Tóm tắt
- Hàm số bậc nhất trong tài chính giúp biểu diễn mối quan hệ giữa tổng chi phí và số lượng tiêu dùng.
- Công thức tổng quát có dạng $y = ax + b$.

## Câu hỏi
1. Một gói cước internet tính phí thuê bao hàng tháng là $150$ nghìn đồng và cước sử dụng thêm là $5$ nghìn đồng cho mỗi giờ vượt định mức. Gọi $x$ là số giờ vượt định mức và $y$ là tổng số tiền cước trong tháng. Công thức biểu diễn $y$ theo $x$ là gì?
A. $y = 5x + 150$
B. $y = 150x + 5$
C. $y = 155x$
D. $y = 150 - 5x$
Đáp án: A
Giải thích: Chi phí cố định hàng tháng không đổi là $b = 150$, chi phí tăng thêm theo số giờ vượt mức $x$ là $5x$, nên tổng số tiền cước là $y = 5x + 150$.

2. Cửa hàng cho thuê xe đạp tính phí dịch vụ gồm $40$ nghìn đồng tiền đặt cọc và $30$ nghìn đồng cho mỗi giờ thuê. Nếu em thuê xe trong $x$ giờ, tổng số tiền $y$ (nghìn đồng) cần trả được tính bằng công thức nào?
A. $y = 40x + 30$
B. $y = 70x$
C. $y = 30x + 40$
D. $y = 40 - 30x$
Đáp án: C
Giải thích: Tiền thuê tính theo giờ là $30x$ và tiền đặt cọc cố định là $40$, do đó công thức tính tổng số tiền là $y = 30x + 40$.

3. Một người thợ mộc làm bàn, mỗi cái tốn $500$ nghìn đồng tiền vật liệu, và đã mua dụng cụ ban đầu hết $200$ nghìn đồng. Tổng chi phí $y$ khi làm $x$ cái bàn được tính theo hàm số nào?
A. $y = 200x + 500$
B. $y = 500x + 200$
C. $y = 700x$
D. $y = 500x - 200$
Đáp án: B
Giải thích: Chi phí mua dụng cụ ban đầu là cố định bằng $200$, chi phí làm mỗi cái bàn là $500x$, vậy hàm số biểu diễn tổng chi phí là $y = 500x + 200$.

4. Một công ty taxi thu phí mở cửa là $20$ nghìn đồng cho kilômét đầu tiên và $12$ nghìn đồng cho mỗi kilômét tiếp theo. Tổng số tiền cước $y$ cho quãng đường $x$ kilômét (với $x$ lớn hơn hoặc bằng một) được tính bằng biểu thức nào?
A. $y = 12x + 20$
B. $y = 32x$
C. $y = 12x + 8$
D. $y = 20x + 12$
Đáp án: C
Giải thích: Phí cho kilômét đầu tiên là $20$, còn $x - 1$ kilômét tiếp theo giá $12$ nghìn đồng, ta có $y = 12(x - 1) + 20 = 12x - 12 + 20 = 12x + 8$.
5. Một xe có $s=40t+10$ ($s$ tính bằng km, $t$ tính bằng giờ). Sau $2$ giờ, xe ở vị trí nào?
A. $50$ km
B. $80$ km
C. $100$ km
D. $90$ km
Đáp án: D
Giải thích: $s=40\cdot2+10=90$ km.
6. An có $s=15t$ và Bình có $s=9t+6$ (km, giờ). Hai bạn gặp nhau sau bao lâu?
A. $2$ giờ
B. $1$ giờ
C. $6$ giờ
D. $0,5$ giờ
Đáp án: B
Giải thích: $15t=9t+6$ nên $t=1$.
