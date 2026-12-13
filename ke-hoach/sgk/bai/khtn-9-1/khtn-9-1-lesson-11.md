---
id: khtn-9-1-lesson-11
title: Điện trở. Định luật Ohm
images:
  - Electronic-Axial-Lead-Resistors-Array.png | Các điện trở có vạch màu giúp nhận biết trị số của linh kiện.
  - Zero-Center Ammeter.JPG | Ampe kế kim giữa vạch số 0
  - An Ammeter.jpg | Ampe kế đo cường độ dòng điện
videos:
  - 8sJU6X_rlEI | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
  - uf58k56ThxU | Bài giảng trên kênh VietJack Tiểu học & THCS.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/chi-tiet-sach/khoa-hoc-tu-nhien-9-939997871.939997871
---
## Mục tiêu
- Nêu định luật Ohm và ý nghĩa của điện trở.
- Tính cường độ dòng điện, hiệu điện thế và điện trở dây dẫn.

## Kiến thức cần nhớ
Điện trở biểu thị mức độ cản trở dòng điện. Với dây dẫn kim loại ở nhiệt độ không đổi, cường độ I tỉ lệ thuận với hiệu điện thế U. **Định luật Ohm** viết $I=U/R$, suy ra $U=IR$ và $R=U/I$. Đơn vị tương ứng là A, V và ohm ($\Omega$).

Khi giữ U không đổi, điện trở càng lớn thì dòng điện càng nhỏ. Đồ thị I theo U của điện trở không đổi là đường thẳng đi qua gốc tọa độ.

Điện trở dây dẫn đồng chất, tiết diện đều phụ thuộc chiều dài l, tiết diện S và vật liệu: $R=\rho l/S$. Điện trở suất $\rho$ đặc trưng cho vật liệu ở nhiệt độ xét, có đơn vị ohm mét. Dây dài hơn có điện trở lớn hơn, dây có tiết diện lớn hơn có điện trở nhỏ hơn khi các yếu tố khác như nhau.

Khi làm bài, đổi mA thành A bằng cách chia 1000.
**Thí nghiệm điện trở cản trở dòng điện.** Dụng cụ: nguồn điện một chiều 3 V (pin hoặc nguồn học sinh), bóng đèn nhỏ hoặc ampe kế, các điện trở 5, 10, 20 ohm, dây nối, công tắc. Cách làm: mắc mạch nối tiếp nguồn, công tắc, điện trở, ampe kế; lần lượt thay điện trở và đọc I. Hiện tượng: R bằng 5 ohm cho I bằng 0,6 A, R bằng 10 ohm cho 0,3 A, R bằng 20 ohm cho 0,15 A. Kết luận: điện trở càng lớn dòng điện càng nhỏ.
**Thí nghiệm xây dựng định luật Ohm.** Mắc điện trở 10 ohm với ampe kế nối tiếp, vôn kế mắc song song điện trở. Tăng dần U bằng cách thay số pin. Bảng minh hoạ: U = 1 V thì I = 0,1 A; 2 V thì 0,2 A; 3 V thì 0,3 A; 4 V thì 0,4 A. Tỉ số $U/I$ luôn bằng 10 ohm. Đồ thị I theo U là đường thẳng đi qua gốc. An toàn: dùng điện áp thấp, không để dây nóng, cắt mạch khi đổi dụng cụ.
**Điện trở tương đương**: nối tiếp $R_{td}=R_1+R_2$; song song $\frac1{R_{td}}=\frac1{R_1}+\frac1{R_2}$.
**Điện trở suất ở khoảng 20°C (đơn vị ohm mét)**: bạc $1{,}6\times10^{-8}$; đồng $1{,}7\times10^{-8}$; nhôm $2{,}8\times10^{-8}$; sắt khoảng $10^{-7}$; nichrome khoảng $1{,}1\times10^{-6}$. Vì vậy dây đồng được dùng làm dây dẫn điện, còn nichrome dùng làm dây đun nóng.

## Ví dụ
**Ví dụ 1.** Điện trở 30 ohm mắc vào hiệu điện thế 6 V. Tính I. Bước 1. Dùng $I=U/R$. Bước 2. $I=6:30=0{,}2$ A, tức 200 mA.

**Ví dụ 2.** Hai dây cùng chất liệu, tiết diện giống nhau, dây A dài gấp ba dây B. So sánh điện trở. Bước 1. Giữ nguyên điện trở suất và tiết diện. Bước 2. R tỉ lệ thuận chiều dài nên điện trở A gấp ba B.
**Ví dụ 3.** Dây đồng dài 100 m, tiết diện 1 mm² (bằng $10^{-6}$ m²). Tính điện trở. Bước 1. $R=\rho l/S=1{,}7\times10^{-8}\times100:10^{-6}$. Bước 2. $R=1{,}7$ ohm.
**Ví dụ 4.** Hai điện trở 30 ohm và 60 ohm. Tính điện trở tương đương khi nối tiếp và song song. Bước 1. Nối tiếp: $30+60=90$ ohm. Bước 2. Song song: $\frac1{R}=\frac1{30}+\frac1{60}=\frac3{60}$ nên $R=20$ ohm.

## Dễ nhầm
- Không được coi R luôn thay đổi theo U. Với điện trở Ohm ở nhiệt độ không đổi, R không đổi.

## Tóm tắt
- Ohm liên hệ I, U, R.
- Dây dài làm tăng R.
- Dây có tiết diện lớn làm giảm R.

## Câu hỏi
1. Dòng qua điện trở 10 ohm với U bằng 5 V bằng bao nhiêu?
A. 50 A
B. 0,5 A
C. 2 A
D. 5 A
Đáp án: B
Giải thích: 5 chia 10 bằng 0,5 A.

2. Nếu I bằng 0,25 A và U bằng 3 V thì R bằng bao nhiêu?
A. 0,75 ohm
B. 3 ohm
C. 12 ohm
D. 8 ohm
Đáp án: C
Giải thích: Lấy 3 chia 0,25 được 12 ohm.

3. Giữ chiều dài và vật liệu, tăng tiết diện gấp đôi thì R thế nào?
A. Giảm một nửa
B. Gấp đôi
C. Gấp bốn
D. Không đổi
Đáp án: A
Giải thích: Điện trở tỉ lệ nghịch với tiết diện.

4. Đại lượng nào đo bằng ohm mét?
A. Hiệu điện thế
B. Công suất
C. Cường độ
D. Điện trở suất
Đáp án: D
Giải thích: Ohm mét là đơn vị điện trở suất.

5. Hai điện trở 30 ohm và 60 ohm mắc song song. Điện trở tương đương bằng bao nhiêu?
A. 90 ohm
B. 45 ohm
C. 10 ohm
D. 20 ohm
Đáp án: D
Giải thích: 1/R bằng 1/30 cộng 1/60 bằng 3/60 nên R bằng 20 ohm.

6. Dây đồng ($\rho=1{,}7\times10^{-8}$ ohm mét) dài 100 m, tiết diện 1 mm² có điện trở bao nhiêu?
A. 1,7 ohm
B. 17 ohm
C. 0,17 ohm
D. 170 ohm
Đáp án: A
Giải thích: R bằng 1,7×10^-8 nhân 100 chia 10^-6 bằng 1,7 ohm.
