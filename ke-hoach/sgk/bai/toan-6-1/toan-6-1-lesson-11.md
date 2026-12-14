---
id: toan-6-1-lesson-11
title: Ước chung. Ước chung lớn nhất
images:
  - Greatest common divisor chart.svg | Bảng ƯCLN: chọn hai số ở đầu hàng và đầu cột, ô giao cho biết ước chung lớn nhất.
  - GCD through successive divisions.svg | Sơ đồ phép chia tìm ước chung
  - Lcm.png | Biểu đồ Ven tìm ước chung lớn nhất
videos:
  - mWtYss5u7_s | Ôn cách tìm ƯCLN bằng phân tích thừa số nguyên tố.
  - Dqmdl1lprdo | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-6-tap-mot.4699854777
---
## Mục tiêu
- Tìm ước chung và ước chung lớn nhất của hai hoặc ba số tự nhiên khác 0.
- Nhận biết hai số nguyên tố cùng nhau và phân số tối giản.
- Dùng ƯCLN giải bài toán chia thành nhiều phần đều nhau.

## Kiến thức cần nhớ
Một số là ước chung của hai hoặc nhiều số nếu nó là ước của từng số đã cho. Viết ƯC(a,b) để chỉ tập hợp ước chung của a và b, còn ƯCLN(a,b) là số lớn nhất trong tập hợp đó. Với các số tự nhiên khác 0, mọi ước chung đều là ước của ƯCLN.

Để tìm ƯCLN bằng phân tích thừa số nguyên tố, thực hiện ba bước: phân tích từng số; chọn các thừa số nguyên tố xuất hiện ở tất cả các số; lấy mỗi thừa số chung với số mũ nhỏ nhất rồi nhân lại. Nếu không có thừa số nguyên tố chung, ƯCLN bằng 1, và các số được gọi là nguyên tố cùng nhau. Với hai số, nếu số lớn chia hết cho số nhỏ thì ƯCLN là số nhỏ.

Phân số có tử và mẫu là số tự nhiên (mẫu khác 0) có thể rút gọn bằng cách chia cả tử và mẫu cho cùng một ước chung khác 0. Chia cả hai cho ƯCLN của chúng sẽ thu được phân số tối giản. Hai số nguyên tố cùng nhau không nhất thiết tự chúng là số nguyên tố.

**Ba số tự nhiên.** Với ba số, làm tương tự hai số: phân tích từng số, chỉ chọn thừa số nguyên tố có mặt ở cả ba số, lấy số mũ nhỏ nhất. Tập ƯC của các số chính là tập các ước của ƯCLN.

**Dùng ƯCLN chia nhóm.** Khi cần chia các lượng khác nhau thành nhiều phần như nhau, không thừa, số phần lớn nhất chính là ƯCLN. Khi cần cắt một tấm hình chữ nhật thành các hình vuông bằng nhau, không thừa, cạnh hình vuông lớn nhất là ƯCLN của chiều dài và chiều rộng.

## Ví dụ
**Ví dụ 1.** Tìm ƯCLN(48, 72).

Bước 1: $48=2^4\cdot3$, $72=2^3\cdot3^2$. Bước 2: Chọn 2 và 3, số mũ nhỏ lần lượt là 3 và 1. Bước 3: ƯCLN bằng $2^3\cdot3=24$. Các ước chung là 1, 2, 3, 4, 6, 8, 12, 24.

**Ví dụ 2.** Rút gọn phân số $\frac{45}{75}$.

Bước 1: $45=3^2\cdot5$, $75=3\cdot5^2$. Bước 2: ƯCLN bằng $3\cdot5=15$. Bước 3: Chia tử và mẫu cho 15, được $\frac35$, không rút gọn thêm.

**Ví dụ 3.** Tìm ƯCLN và ƯC của 24, 36, 60.

Bước 1: $24=2^3\cdot3$, $36=2^2\cdot3^2$, $60=2^2\cdot3\cdot5$. Bước 2: Thừa số chung là 2 và 3, số mũ nhỏ nhất lần lượt 2 và 1. Bước 3: ƯCLN $=2^2\cdot3=12$. ƯC(24, 36, 60) là các ước của 12: 1, 2, 3, 4, 6, 12.

**Ví dụ 4.** Có 24 quả cam, 36 quả quýt, 60 quả bưởi. Chia vào các đĩa như nhau, nhiều đĩa nhất. Mỗi đĩa có gì?

Bước 1: Số đĩa là ƯCLN(24, 36, 60) $=12$. Bước 2: Mỗi đĩa có $24:12=2$ cam, $36:12=3$ quýt, $60:12=5$ bưởi.

**Ví dụ 5.** Cắt tấm bìa 60 cm $\times$ 84 cm thành các hình vuông bằng nhau, không thừa. Cạnh lớn nhất và số hình?

Bước 1: ƯCLN(60, 84) $=12$ vì $60=2^2\cdot3\cdot5$, $84=2^2\cdot3\cdot7$. Bước 2: Cạnh lớn nhất 12 cm. Bước 3: Số hình $=(60:12)\cdot(84:12)=5\cdot7=35$.

## Dễ nhầm
- Chọn số mũ nhỏ nhất, không phải lớn nhất.
- ƯC là một tập hợp, còn ƯCLN là một số.
- Không kết luận hai số nguyên tố cùng nhau phải đều là số nguyên tố.

## Tóm tắt
- Mọi số đã cho đều chia hết cho mỗi ước chung của chúng.
- ƯCLN là tích thừa số nguyên tố chung với số mũ nhỏ nhất.
- ƯCLN bằng 1 thể hiện hai số nguyên tố cùng nhau.

## Câu hỏi
1. ƯCLN(20, 30) bằng bao nhiêu?
A. 5
B. 10
C. 20
D. 60
Đáp án: B
Giải thích: Các ước chung là 1, 2, 5, 10.

2. Hai số nào nguyên tố cùng nhau?
A. 6 và 9
B. 10 và 15
C. 12 và 18
D. 8 và 15
Đáp án: D
Giải thích: 8 và 15 không có thừa số nguyên tố chung.

3. Phân số tối giản của $\frac{42}{56}$ là gì?
A. $\frac34$
B. $\frac67$
C. $\frac{21}{28}$
D. $\frac23$
Đáp án: A
Giải thích: ƯCLN(42,56)=14, chia cả tử và mẫu cho 14.

4. Có 36 bút và 24 vở, chia đều hết vào số phần quà giống nhau nhiều nhất. Có bao nhiêu phần?
A. 6
B. 24
C. 12
D. 8
Đáp án: C
Giải thích: ƯCLN(36,24)=12; mỗi phần 3 bút, 2 vở.

5. ƯCLN(12, 18, 30) bằng bao nhiêu?
A. 3
B. 6
C. 12
D. 2
Đáp án: B
Giải thích: $12=2^2\cdot3$, $18=2\cdot3^2$, $30=2\cdot3\cdot5$; chung 2 và 3, ƯCLN $=2\cdot3=6$.

6. Cắt tấm bìa 48 cm $\times$ 72 cm thành các hình vuông bằng nhau, không thừa. Cạnh lớn nhất của hình vuông là bao nhiêu?
A. 12 cm
B. 8 cm
C. 36 cm
D. 24 cm
Đáp án: D
Giải thích: ƯCLN(48, 72) $=24$ vì $48=2^4\cdot3$, $72=2^3\cdot3^2$.
