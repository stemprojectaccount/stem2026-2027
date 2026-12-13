---
id: khtn-9-1-lesson-12
title: Đoạn mạch nối tiếp, song song
images:
  - Series circuit.svg | Sơ đồ mạch nối tiếp minh họa các phần tử cùng nằm trên một nhánh kín.
  - Adliswil christmas lights 2 20211213.jpg | Dãy đèn trang trí ở Thụy Sĩ
  - Viborg Christmas street illumination 2010-11-30.jpg | Đèn trang trí phố ở Đan Mạch
videos:
  - aH1wBQuztXQ | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
  - mQvfrsgQ0jE | Bài giảng trên kênh VietJack Tiểu học & THCS.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/chi-tiet-sach/khoa-hoc-tu-nhien-9-939997871.939997871
---
## Mục tiêu
- Phân biệt đoạn mạch nối tiếp và song song.
- Tính điện trở tương đương, cường độ và hiệu điện thế.

## Kiến thức cần nhớ
Trong đoạn mạch **nối tiếp**, dòng điện qua các điện trở có cùng cường độ: $I=I_1=I_2$. Hiệu điện thế toàn đoạn bằng tổng hiệu điện thế từng phần: $U=U_1+U_2$. Điện trở tương đương $R=R_1+R_2$. Nếu một phần tử bị ngắt, dòng điện qua cả nhánh dừng.

Trong đoạn mạch **song song**, hai đầu của mỗi điện trở nối vào cùng hai điểm. Hai nhánh có cùng hiệu điện thế: $U=U_1=U_2$. Cường độ toàn mạch bằng tổng dòng nhánh $I=I_1+I_2$. Điện trở tương đương thỏa $1/R=1/R_1+1/R_2$, hay $R=R_1R_2/(R_1+R_2)$.

Với hai điện trở dương, điện trở tương đương nối tiếp lớn hơn mỗi điện trở thành phần; điện trở tương đương song song nhỏ hơn mỗi điện trở thành phần. Nhận dạng mạch dựa trên các nút và nhánh dây dẫn.
**Thực hành lắp mạch nối tiếp.** Dụng cụ: nguồn 3 V (2 pin), hai bóng đèn hoặc hai điện trở, ampe kế, công tắc, dây nối. Cách làm: nối nguồn, công tắc, đèn 1, đèn 2 và ampe kế thành một vòng kín; **ampe kế mắc nối tiếp**, dòng đi vào chốt dương (+) và ra chốt âm (−), chọn thang đo lớn nhất rồi hạ dần. Đọc I tại ba vị trí (trước đèn 1, giữa hai đèn, sau đèn 2). Bảng minh hoạ: 0,30 A; 0,30 A; 0,30 A. Kết luận: trong mạch nối tiếp cường độ dòng điện tại mọi điểm bằng nhau.
**Thực hành lắp mạch song song.** Nối hai bóng đèn song song vào cùng hai điểm của nguồn. Lần lượt mắc ampe kế ở nhánh 1, nhánh 2 và mạch chính. Bảng minh hoạ: $I_1=0{,}20$ A, $I_2=0{,}30$ A, $I=0{,}50$ A. Kết luận: $I=I_1+I_2$. Tháo một đèn thì đèn còn lại vẫn sáng. An toàn: chỉ dùng nguồn pin, không mắc ampe kế trực tiếp vào hai cực nguồn vì dòng rất lớn làm hỏng dụng cụ.
**Mạch hỗn hợp đơn giản**: tính điện trở của phần song song trước, rồi cộng nối tiếp với phần còn lại.

## Ví dụ
**Ví dụ 1.** Điện trở 4 ohm và 8 ohm mắc nối tiếp vào nguồn 6 V. Tính I. Bước 1. $R=4+8=12$ ohm. Bước 2. $I=6:12=0{,}5$ A.

**Ví dụ 2.** Hai điện trở 6 ohm và 3 ohm mắc song song vào hiệu điện thế 6 V. Tính dòng tổng. Bước 1. Dòng hai nhánh lần lượt là 1 A và 2 A. Bước 2. Dòng tổng là 3 A; điện trở tương đương là 2 ohm.
**Ví dụ 3.** Điện trở $R_1=6$ ohm mắc nối tiếp với hai điện trở 12 ohm mắc song song, nguồn 12 V. Tính dòng qua mỗi điện trở. Bước 1. Phần song song: $\frac1{R_{23}}=\frac1{12}+\frac1{12}=\frac16$ nên $R_{23}=6$ ohm; $R=6+6=12$ ohm. Bước 2. $I=12:12=1$ A qua $R_1$. Bước 3. Hiệu điện thế phần song song bằng $1\times6=6$ V nên mỗi điện trở 12 ohm có dòng $6:12=0{,}5$ A.

## Dễ nhầm
- Chỉ cộng trực tiếp các điện trở khi chúng mắc nối tiếp.

## Tóm tắt
- Nối tiếp có cùng I.
- Song song có cùng U.
- Dùng công thức tương đương đúng kiểu mạch.

## Câu hỏi
1. Hai điện trở 2 ohm và 3 ohm nối tiếp có R bao nhiêu?
A. 1 ohm
B. 6 ohm
C. 5 ohm
D. 1,2 ohm
Đáp án: C
Giải thích: R bằng tổng hai điện trở.

2. Hai điện trở 4 ohm song song có R bao nhiêu?
A. 2 ohm
B. 8 ohm
C. 4 ohm
D. 16 ohm
Đáp án: A
Giải thích: Hai điện trở bằng nhau mắc song song có R bằng một nửa mỗi điện trở.

3. Hai nhánh song song có đại lượng nào bằng nhau?
A. Công suất luôn bằng nhau
B. Cường độ luôn bằng nhau
C. Điện trở luôn bằng nhau
D. Hiệu điện thế
Đáp án: D
Giải thích: Hai nhánh nối vào cùng hai điểm điện thế.

4. Dòng tổng 3 A, nhánh thứ nhất 1,2 A. Nhánh thứ hai bằng bao nhiêu?
A. 4,2 A
B. 1,8 A
C. 2,5 A
D. 3,6 A
Đáp án: B
Giải thích: Lấy 3 trừ 1,2 được 1,8 A.

5. Điện trở 6 ohm nối tiếp với hai điện trở 12 ohm song song, nguồn 12 V. Dòng qua mạch chính là bao nhiêu?
A. 0,5 A
B. 1 A
C. 2 A
D. 1,5 A
Đáp án: B
Giải thích: Điện trở tương đương 6 cộng 6 bằng 12 ohm nên I bằng 12 chia 12 bằng 1 A.

6. Ampe kế phải được mắc như thế nào để đo dòng qua một đèn?
A. Song song với đèn
B. Song song với nguồn
C. Nối tiếp với đèn
D. Nối trực tiếp hai cực của nguồn
Đáp án: C
Giải thích: Ampe kế có điện trở nhỏ, phải mắc nối tiếp để dòng điện đi qua nó.
