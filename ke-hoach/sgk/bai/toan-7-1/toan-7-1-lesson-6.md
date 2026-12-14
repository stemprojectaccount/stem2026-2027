---
id: toan-7-1-lesson-6
title: Số vô tỉ. Căn bậc hai số học
images:
  - Quadrat-Wurzel-2.svg | Hình vuông có cạnh bằng 1. Đường chéo màu đỏ có độ dài bằng căn bậc hai số học của 2.
  - Square root of 2 triangle.svg | Cạnh huyền tam giác vuông bằng căn hai
  - Spiral of Theodorus.svg | Xoắn ốc Theodorus gồm các căn bậc hai
  - Square root of naturals (4 symmetric).svg | Hình vuông biểu diễn căn bậc hai
videos:
  - eYtBuqbrR2Y | Nhận biết số vô tỉ và tìm căn bậc hai số học của số không âm.
  - ZsDzsDNNr6g | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-7-tap-mot.4714106181
---
## Mục tiêu
- Nhận biết số vô tỉ qua dạng thập phân.
- Tìm căn bậc hai số học và kiểm tra bằng phép bình phương.
- Dùng máy tính để tìm giá trị gần đúng.

## Kiến thức cần nhớ
Đường chéo của một hình vuông cạnh 1 dài bao nhiêu? Hãy tưởng tượng ghép bốn nửa hình vuông đơn vị, mỗi nửa cắt theo đường chéo, quanh một điểm sao cho bốn góc vuông gặp nhau. Đường bao là hình vuông có diện tích $4\cdot\frac12=2$. Mỗi cạnh của hình mới chính là một đường chéo ban đầu.

Để tìm độ dài ấy, ta cần số dương có bình phương bằng 2. Số đó kí hiệu là $\sqrt2$. Dạng thập phân của nó kéo dài vô hạn và không tuần hoàn. Những số có dạng thập phân như vậy gọi là **số vô tỉ**, kí hiệu tập hợp là $\mathbb I$. Không thể viết chúng thành phân số có tử và mẫu nguyên, mẫu khác 0.

Với $a\ge0$, **căn bậc hai số học** của $a$ là số $x$ không âm thỏa mãn $x^2=a$. Ta viết $x=\sqrt a$. Đặc biệt, $\sqrt0=0$. Có dấu căn chưa đủ để kết luận một số là vô tỉ, chẳng hạn $\sqrt{16}=4$.

**Dùng máy tính cầm tay (ví dụ Casio fx-570VN).** Các bước tính căn bậc hai số học:

- Nhấn phím căn bậc hai $\sqrt{\ }$. Trên fx-570VN và fx-580VN, đây là một phím riêng, không cần nhấn SHIFT. Máy loại khác có thể khác, em xem kí hiệu in trên máy mình.
- Nhập số dưới dấu căn, ví dụ 30, rồi nhấn dấu $=$.
- Nếu máy hiện kết quả dạng căn hoặc phân số, nhấn phím S⇔D để đổi sang số thập phân.

**Cách đọc kết quả.** Với số vô tỉ, màn hình chỉ hiện một số chữ số đầu của số thập phân vô hạn, nên đó là giá trị gần đúng. Em làm tròn theo yêu cầu, rồi kiểm tra bằng cách bình phương kết quả đã làm tròn xem có gần số ban đầu không.

## Ví dụ
**Ví dụ 1.** Tìm $\sqrt{0{,}81}$.

- Ta có $0{,}81=\frac{81}{100}=(\frac9{10})^2$.
- Vì $\frac9{10}>0$, kết quả là $0{,}9$. Số $-0{,}9$ cũng có bình phương bằng $0{,}81$ nhưng không thỏa mãn điều kiện không âm.

**Ví dụ 2.** Một tấm bìa hình vuông có diện tích 30 cm². Tính cạnh đến hàng phần trăm của xentimét.

- Gọi số đo cạnh theo xentimét là $x$. Vì $x^2=30$ và $x>0$, ta có $x=\sqrt{30}$.
- Nhập $\sqrt{30}$ trên máy tính, được $5{,}477225\ldots$. Cạnh dài khoảng $5{,}48$ cm.
- Kiểm tra nhanh bằng $25<30<36$, nên cạnh phải nằm giữa 5 cm và 6 cm.

**Ví dụ 3.** Tính $\sqrt{20}$ đến hàng phần trăm.

- Nhập $\sqrt{20}$ và nhấn $=$. Máy hiện $2\sqrt5$, nhấn S⇔D được $4{,}472135955$.
- Chữ số hàng phần nghìn là 2, nhỏ hơn 5, nên $\sqrt{20}\approx4{,}47$.
- Kiểm tra: $4{,}47^2=19{,}9809$, gần 20.

## Dễ nhầm
- Số thập phân vô hạn có chu kì vẫn là số hữu tỉ.
- Không tách căn của một tổng thành tổng hai căn. Chẳng hạn $\sqrt{9+16}=5$ còn $3+4=7$.

## Tóm tắt
- Số vô tỉ có phần thập phân vô hạn không tuần hoàn.
- Căn bậc hai số học luôn không âm.
- Dùng bình phương để kiểm tra và làm tròn ở bước cuối.

## Câu hỏi
1. Số nào vô tỉ?
A. $\sqrt2$
B. $\sqrt9$
C. $0{,}(12)$
D. $\frac17$
Đáp án: A
Giải thích: $\sqrt2$ có dạng thập phân vô hạn không tuần hoàn. Ba số còn lại đều hữu tỉ.

2. $\sqrt{49}$ bằng bao nhiêu?
A. $-7$
B. 24,5
C. 7
D. 14
Đáp án: C
Giải thích: $7\ge0$ và $7^2=49$.

3. $\sqrt{13}$ nằm giữa hai số nguyên liên tiếp nào?
A. 1 và 2
B. 3 và 4
C. 4 và 5
D. 6 và 7
Đáp án: B
Giải thích: $3^2<13<4^2$.

4. Hình vuông diện tích 2,25 m² có cạnh dài bao nhiêu?
A. 1,125 m
B. 4,5 m
C. 2 m
D. 1,5 m
Đáp án: D
Giải thích: $1{,}5^2=2{,}25$ nên cạnh dài 1,5 m.

5. Máy tính hiện $\sqrt{56}=7{,}483314774$. Làm tròn đến hàng phần mười được kết quả nào?
A. $7{,}4$
B. $7{,}5$
C. $7{,}48$
D. $8$
Đáp án: B
Giải thích: Chữ số hàng phần trăm là 8, từ 5 trở lên nên tăng 4 thành 5, được $7{,}5$.

6. Hình vuông diện tích 50 cm² có cạnh nằm giữa hai số nguyên liên tiếp nào?
A. 6 và 7
B. 7 và 8
C. 8 và 9
D. 24 và 25
Đáp án: B
Giải thích: $7^2=49<50<64=8^2$ nên $7<\sqrt{50}<8$.
