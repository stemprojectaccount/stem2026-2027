---
id: toan-7-2-lesson-33
title: Quan hệ giữa ba cạnh của một tam giác
images:
  - TriangleInequality.svg | Khi đỉnh giữa tiến gần đường nối hai đầu mút, tổng x + y tiến gần z. Với tam giác thực sự, z luôn nhỏ hơn x + y.
  - Triangle inequality.svg | Hình minh họa bất đẳng thức tam giác
videos:
  - bBXXqyvPebw | Kiểm tra ba độ dài có thể tạo thành tam giác và tìm giới hạn của cạnh còn thiếu.
  - 5PZPRY7UMFM | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-7-tap-hai.4700015846
---
## Mục tiêu
- Kiểm tra ba độ dài có thể là ba cạnh của một tam giác hay không.
- Tìm các giá trị có thể của cạnh thứ ba khi biết hai cạnh.

## Kiến thức cần nhớ
Dùng hai thanh dài 3 cm và 5 cm nối tiếp nhau. Nếu duỗi thẳng hết mức, hai đầu ngoài cách nhau 8 cm. Muốn tạo thành tam giác, phải gập hai thanh tại chỗ nối, nên khoảng cách giữa hai đầu ngoài phải nhỏ hơn 8 cm.

**Bất đẳng thức tam giác** cho biết tổng độ dài hai cạnh bất kì của một tam giác lớn hơn độ dài cạnh còn lại. Với ba độ dài dương đã sắp xếp $a\le b\le c$, ta chỉ cần kiểm tra $a+b>c$. Hai tổng chứa cạnh dài nhất đều tự động lớn hơn cạnh còn lại.

Nếu biết hai cạnh $a,b$ và cần tìm cạnh $x$, ta có $x<a+b$. Từ $a+x>b$ và $b+x>a$, suy ra $x>b-a$ và $x>a-b$. Kết hợp lại được $|a-b|<x<a+b$.

**Tam giác cân và bất đẳng thức tam giác.** Với tam giác cân, nếu biết hai độ dài khác nhau, có hai cách chọn độ dài cạnh còn lại. Cạnh thứ ba bằng độ dài này hoặc độ dài kia. Em thử cả hai trường hợp bằng bất đẳng thức.

**Đếm số giá trị nguyên.** Khi $|a-b|<x<a+b$ với $x$ nguyên, các giá trị là các số nguyên nằm giữa hai đầu mút, không kể hai đầu mút.

## Ví dụ
**Ví dụ 1.** Có ba que dài 4 cm, 7 cm và 11 cm. Có ghép thành tam giác không?

- Que dài nhất là 11 cm. Tổng hai que ngắn hơn là $4+7=11$ cm.
- Tổng này chỉ bằng độ dài que thứ ba nên các que chỉ có thể nằm thẳng hàng khi nối kín. Không tạo được tam giác.

**Ví dụ 2.** Hai cạnh một tam giác dài 5 cm và 9 cm. Cạnh còn lại có số đo là số nguyên chẵn theo xentimét. Tìm tất cả khả năng.

- Gọi số đo đó là $x$. Áp dụng bất đẳng thức được $9-5<x<9+5$, tức $4<x<14$.
- Các số nguyên chẵn thỏa mãn là 6, 8, 10 và 12. Cả bốn giá trị đều cho tam giác.

**Ví dụ 3.** Hai cạnh một tam giác là 7 cm và 2 cm. Cạnh thứ ba là số nguyên. Có những giá trị nào?

- Ta có $7-2<x<7+2$, tức $5<x<9$.
- Các số nguyên là 6, 7, 8.

**Ví dụ 4.** Tam giác cân có hai cạnh dài 4 cm và 9 cm. Tính chu vi.

- Nếu cạnh thứ ba là 4 cm, ba cạnh là 4, 4, 9. Vì $4+4=8<9$ nên không lập được tam giác.
- Nếu cạnh thứ ba là 9 cm, ba cạnh 9, 9, 4 thỏa $4+9>9$. Chu vi là $9+9+4=22$ cm.

## Dễ nhầm
- Không lấy hai đầu mút của khoảng vì cả hai bất đẳng thức đều nghiêm ngặt.
- Khi chỉ kiểm tra một tổng, phải chọn tổng của hai độ dài nhỏ nhất.

## Tóm tắt
- Tổng hai cạnh lớn hơn cạnh còn lại.
- Cạnh thứ ba lớn hơn hiệu giữa cạnh lớn và cạnh nhỏ đã biết.
- Lọc thêm các điều kiện về số nguyên, chẵn hoặc lẻ nếu có.

## Câu hỏi
1. Bộ độ dài nào tạo thành tam giác?
A. 2, 3, 5
B. 3, 4, 6
C. 1, 4, 7
D. 2, 6, 9
Đáp án: B
Giải thích: Chỉ có $3+4>6$ trong các phép so sánh tổng hai số nhỏ nhất với số lớn nhất.

2. Hai cạnh dài 6 cm và 10 cm. Cạnh thứ ba dài $x$ cm thỏa mãn điều kiện nào chính xác nhất?
A. $4\le x\le16$
B. $0<x<16$
C. $6<x<10$
D. $4<x<16$
Đáp án: D
Giải thích: Hiệu là 4, tổng là 16 và phải loại cả hai đầu mút.

3. Hai cạnh có độ dài 3 và 7. Độ dài nguyên nhỏ nhất của cạnh còn lại là bao nhiêu?
A. 5
B. 4
C. 3
D. 10
Đáp án: A
Giải thích: Số nguyên nhỏ nhất lớn hơn 4 và nhỏ hơn 10 là 5.

4. Ba cạnh của tam giác là 5, 5 và $x$. Giá trị nào không thể là $x$?
A. 1
B. 6
C. 10
D. 9
Đáp án: C
Giải thích: Phải có $x<5+5=10$.

5. Tam giác cân có hai cạnh dài 3 cm và 8 cm. Chu vi bằng bao nhiêu?
A. 14 cm
B. 19 cm
C. 11 cm
D. 16 cm
Đáp án: B
Giải thích: Ba cạnh 3, 3, 8 không lập được tam giác vì $3+3<8$. Ba cạnh 8, 8, 3 có chu vi $8+8+3=19$ cm.

6. Hai cạnh một tam giác dài 7 cm và 2 cm. Cạnh thứ ba là số nguyên có bao nhiêu giá trị?
A. 2
B. 4
C. 3
D. 5
Đáp án: C
Giải thích: $5<x<9$ nên $x\in\{6,7,8\}$.
