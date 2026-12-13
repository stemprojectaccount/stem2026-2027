---
id: toan-8-1-lesson-15
title: Định lí Thalès trong tam giác
checked: yes
images:
  - Mid-segment of a triangle.svg | Trong tam giác ABC, DE song song với BC. Các dấu gạch cho biết AD bằng DB và AE bằng EC.
  - Intercept theorem proof3a.svg | Tam giác có đường thẳng song song một cạnh
  - Intercept theorem vectors 2.svg | Hình vẽ các đoạn thẳng tỉ lệ song song
videos:
  - yf8Sy2Uacr8 | Phân biệt cách dùng định lí Thalès thuận để tính độ dài và định lí đảo để chứng minh song song.
  - HBVpEql5NK8 | Bài giảng trên kênh VietJack Tiểu học & THCS.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-8-tap-mot.4700097446
---
## Mục tiêu
- Lập tỉ số hai đoạn thẳng và nhận biết các đoạn thẳng tỉ lệ.
- Dùng định lí Thalès thuận, đảo và hệ quả trong tam giác.

## Kiến thức cần nhớ
Tỉ số hai đoạn thẳng là tỉ số độ dài của chúng khi đo theo cùng đơn vị. Chẳng hạn 30 cm so với 1,2 m có tỉ số $\frac{30}{120}=\frac14$. Nếu $\frac{AB}{CD}=\frac{MN}{PQ}$ thì $AB,CD$ tỉ lệ với $MN,PQ$ theo thứ tự đó.

Xét tam giác $ABC$ với $M$ nằm giữa $A,B$ và $N$ nằm giữa $A,C$.

**Định lí Thalès.** Nếu $MN\parallel BC$ thì đường thẳng $MN$ tạo ra trên hai cạnh các đoạn thẳng tương ứng tỉ lệ. Ta có $\frac{AM}{AB}=\frac{AN}{AC}$ và $\frac{AM}{MB}=\frac{AN}{NC}$.

**Định lí đảo.** Nếu $\frac{AM}{MB}=\frac{AN}{NC}$ thì $MN\parallel BC$. Có thể dùng điều kiện tương đương $\frac{AM}{AB}=\frac{AN}{AC}$.

**Hệ quả.** Khi $MN\parallel BC$, ba cạnh của tam giác nhỏ tỉ lệ với ba cạnh tương ứng của tam giác ban đầu, nên $\frac{AM}{AB}=\frac{AN}{AC}=\frac{MN}{BC}$.
**Giải thích định lí Thalès bằng diện tích.** Cho $MN\parallel BC$. Hai tam giác $AMN$ và $BMN$ có chung chiều cao hạ từ $N$ xuống $AB$, nên $\frac{S_{AMN}}{S_{BMN}}=\frac{AM}{MB}$. Tương tự, hai tam giác $AMN$ và $CMN$ có chung chiều cao hạ từ $M$ xuống $AC$, nên $\frac{S_{AMN}}{S_{CMN}}=\frac{AN}{NC}$. Vì $MN\parallel BC$ nên hai tam giác $BMN$ và $CMN$ có chung đáy $MN$ và chiều cao bằng nhau, do đó $S_{BMN}=S_{CMN}$. Suy ra $\frac{AM}{MB}=\frac{AN}{NC}$.

**Khi nào dùng định lí đảo.** Định lí đảo cho phép kết luận hai đường thẳng song song từ hai tỉ số bằng nhau. Cần hai điều kiện: hai điểm nằm trên hai cạnh (hoặc hai tia chứa cạnh) của cùng một tam giác, và các tỉ số được lập theo cùng thứ tự đỉnh.

**Điểm nằm ngoài cạnh.** Định lí vẫn đúng khi hai điểm nằm trên phần kéo dài của hai cạnh về cùng một phía. Khi đó ta xét tam giác lớn hơn có hai điểm này nằm trên hai cạnh.

## Ví dụ
**Ví dụ 1.** Cho $MN\parallel BC$, $AM=4$ cm, $MB=6$ cm, $AC=15$ cm và $BC=12$ cm. Tính $AN,MN$.

- Tính $AB=4+6=10$ cm. Tỉ số giữa cạnh nhỏ và cạnh lớn là $\frac4{10}=\frac25$.
- Suy ra $AN=\frac25\cdot15=6$ cm và $MN=\frac25\cdot12=4{,}8$ cm.

**Ví dụ 2.** Trong một tam giác khác, $AM=3$, $MB=5$, $AN=6$, $NC=10$, cùng đơn vị. Chứng minh $MN\parallel BC$.

- So sánh hai tỉ số $\frac{AM}{MB}=\frac35$ và $\frac{AN}{NC}=\frac6{10}=\frac35$.
- Hai tỉ số bằng nhau và các điểm nằm trên hai cạnh như giả thiết. Theo định lí Thalès đảo, $MN\parallel BC$.
**Ví dụ 3.** Cho tam giác $ABC$. Điểm $M$ nằm trên tia $AB$ sao cho $B$ nằm giữa $A$ và $M$, điểm $N$ nằm trên tia $AC$ sao cho $C$ nằm giữa $A$ và $N$. Biết $AB=4$, $BM=2$, $AC=6$, $CN=3$. Chứng minh $BC\parallel MN$.
- Tính $AM=4+2=6$ và $AN=6+3=9$.
- Xét tam giác $AMN$ có $B\in AM$ và $C\in AN$. Ta có $\frac{AB}{AM}=\frac46=\frac23$ và $\frac{AC}{AN}=\frac69=\frac23$.
- Hai tỉ số bằng nhau, theo định lí Thalès đảo thì $BC\parallel MN$.

## Dễ nhầm
- Nếu vế trái là phần đầu chia toàn cạnh thì vế phải cũng phải theo thứ tự ấy.
- Không lấy hình vẽ trông có vẻ song song làm giả thiết.

## Tóm tắt
- Đổi về cùng đơn vị trước khi lập tỉ số.
- Từ song song suy ra các tỉ số bằng nhau.
- Từ các đoạn tương ứng tỉ lệ có thể suy ra song song.

## Câu hỏi
1. Tỉ số của 45 cm và 1,5 m bằng bao nhiêu?
A. 3
B. $\frac3{10}$
C. 30
D. $\frac{10}3$
Đáp án: B
Giải thích: $45:150=0{,}3$.

2. Với vị trí $M,N$ như trên và $MN\parallel BC$, tỉ số nào bằng $\frac{AM}{MB}$?
A. $\frac{AC}{AN}$
B. $\frac{NC}{AN}$
C. $\frac{AN}{AC}$
D. $\frac{AN}{NC}$
Đáp án: D
Giải thích: Cùng lấy phần gần $A$ chia phần còn lại.

3. Nếu $MN\parallel BC$, $AM:AB=1:3$, $BC=18$ cm thì $MN$ dài bao nhiêu?
A. 6 cm
B. 9 cm
C. 12 cm
D. 54 cm
Đáp án: A
Giải thích: $MN=18:3=6$ cm.

4. Từ $\frac{AM}{MB}=\frac{AN}{NC}$ suy ra $MN\parallel BC$ nhờ kết quả nào?
A. Định lí tổng ba góc
B. Tính chất trung tuyến
C. Định lí Thalès đảo
D. Tính chất phân giác
Đáp án: C
Giải thích: Đây là chiều từ tỉ lệ đoạn thẳng đến quan hệ song song.
5. Tam giác $ABC$ có $M\in AB$, $N\in AC$ và $MN\parallel BC$. Biết $AM=3$, $MB=2$, $AN=4{,}5$. Độ dài $NC$ bằng bao nhiêu?
A. $3$
B. $2{,}7$
C. $6{,}75$
D. $3{,}5$
Đáp án: A
Giải thích: $\frac{AM}{MB}=\frac{AN}{NC}$ suy ra $\frac32=\frac{4{,}5}{NC}$, nên $NC=3$.
6. Điểm $B$ nằm giữa $A$ và $M$, điểm $C$ nằm giữa $A$ và $N$, với $AB=4$, $AM=6$, $AC=6$, $AN=9$. Kết luận nào đúng?
A. $BC$ cắt $MN$
B. $BC\perp MN$
C. Không kết luận được
D. $BC\parallel MN$
Đáp án: D
Giải thích: $\frac{AB}{AM}=\frac{AC}{AN}=\frac23$, theo định lí Thalès đảo thì $BC\parallel MN$.
