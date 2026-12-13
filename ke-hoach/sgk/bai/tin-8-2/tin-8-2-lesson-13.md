---
id: tin-8-2-lesson-13
title: Biểu diễn dữ liệu
timanh: Scratch programming blocks; computer variable
images:
  - Binary image 1.png | Ảnh đen trắng biểu diễn bằng số 0 và 1
  - Binary to Gray Code conversion method.jpg | Cách chuyển nhị phân sang mã Gray
  - Binary Code (cropped and enhanced).jpg | Hình mã nhị phân đã được cắt
  - Number-systems.svg | Sơ đồ quan hệ các tập hợp số
  - Sets of Numbers (Without Complex Numbers).svg | Các tập hợp số không gồm số phức
videos:
  - bf0WmKS0z4E | Bài giảng giải thích biến, hằng, kiểu dữ liệu và biểu thức bằng khối lệnh Scratch.
  - lhuzW3mb0ww | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Phân biệt được hằng và biến, nhận ra kiểu số, kiểu xâu kí tự và kiểu lôgic.
- Viết được biểu thức và dùng biến trong chương trình Scratch đơn giản.

## Kiến thức cần nhớ
Trong trò chơi hứng táo, điểm bắt đầu từ 0. Mỗi quả táo hứng được thêm 10 điểm. Số điểm thay đổi liên tục, còn mức thưởng 10 điểm thì không đổi. Máy tính phải nhớ cả hai loại giá trị này.

**Biến** là vùng nhớ được đặt tên, giá trị của nó có thể thay đổi khi chương trình chạy. Ví dụ biến Điểm. Nên đặt tên biến gợi nghĩa, như Điểm, Tuổi, thay vì a, b.

**Hằng** là giá trị không thay đổi trong suốt quá trình chạy, ví dụ số 10 ở trên.

**Kiểu dữ liệu** cho biết giá trị thuộc loại nào và làm được phép toán gì.

| Kiểu | Ví dụ | Phép toán hay dùng |
|---|---|---|
| Số | 8; 2.5; -3 | Cộng, trừ, nhân, chia, so sánh |
| Xâu kí tự | Lan, lớp 8A | Ghép hai xâu, đếm số kí tự |
| Lôgic | đúng, sai | và, hoặc, không phải |

Khi gõ số thập phân trong Scratch, em dùng dấu chấm, ví dụ 2.5.

**Biểu thức** là sự kết hợp của hằng, biến và phép toán. Biểu thức (Toán + Văn) / 2 cho kết quả là số. Biểu thức Điểm > 50 cho kết quả là đúng hoặc sai. Trong Scratch, dấu * là nhân, dấu / là chia. Khi các khối lồng nhau, khối bên trong được tính trước.

**Hai lệnh hay dùng với biến**
- "Đặt Điểm thành 10": biến nhận giá trị mới là 10, giá trị cũ mất đi.
- "Thay đổi Điểm một lượng 10": cộng thêm 10 vào giá trị đang có.

## Ví dụ
**Ví dụ 1.** Tính điểm trung bình ba bài kiểm tra 8, 7 và 9.
Bước 1. Tạo bốn biến: Bài1, Bài2, Bài3, TrungBình.
Bước 2. Đặt Bài1 thành 8, Bài2 thành 7, Bài3 thành 9.
Bước 3. Đặt TrungBình thành (Bài1 + Bài2 + Bài3) / 3.
Kết quả: $(8 + 7 + 9) : 3 = 8$.

**Ví dụ 2.** Theo dõi giá trị của biến Điểm qua từng lệnh.

| Lệnh | Điểm sau lệnh |
|---|---|
| Đặt Điểm thành 0 | 0 |
| Thay đổi Điểm một lượng 10 | 10 |
| Thay đổi Điểm một lượng 10 | 20 |
| Đặt Điểm thành Điểm * 2 | 40 |

## Dễ nhầm
- Lẫn "đặt" với "thay đổi". Nếu dùng "đặt Điểm thành 10" mỗi lần hứng táo thì điểm mãi là 10.
- Lẫn ghép xâu với cộng số. Ghép 12 và 3 được 123, còn cộng 12 với 3 được 15.

## Tóm tắt
- Biến có thể đổi giá trị, hằng thì không đổi.
- Ba kiểu dữ liệu hay gặp: số, xâu kí tự, lôgic.
- Biểu thức kết hợp hằng, biến, phép toán và cho một kết quả.

## Câu hỏi
1. Trong trò chơi hứng táo, giá trị nào cần lưu bằng biến?
A. Số cạnh của một hình vuông
B. Số quả táo đã hứng được
C. Số ngày trong một tuần
D. Số phút trong một giờ
Đáp án: B
Giải thích: Số táo hứng được tăng dần khi chơi nên phải lưu bằng biến. Ba giá trị còn lại luôn cố định.

2. Chương trình thực hiện lần lượt: đặt x thành 5; thay đổi x một lượng 3; đặt x thành x * 2. Cuối cùng x bằng bao nhiêu?
A. 8
B. 10
C. 11
D. 16
Đáp án: D
Giải thích: Sau lệnh đầu x = 5, sau lệnh hai x = 8, sau lệnh ba $x = 8 \times 2 = 16$.

3. Biểu thức nào cho kết quả thuộc kiểu lôgic?
A. Tuổi > 12
B. Tuổi + 12
C. Tuổi * 12
D. Ghép Tuổi với 12
Đáp án: A
Giải thích: Phép so sánh chỉ có hai kết quả là đúng hoặc sai. Cộng và nhân cho kết quả số, phép ghép cho kết quả xâu.

4. Mỗi quyển vở giá 8000 đồng, mỗi cây bút giá 5000 đồng. Biến v là số vở, biến b là số bút. Biểu thức nào tính đúng tổng tiền?
A. (v + b) * 13000
B. (v + 8000) * (b + 5000)
C. v * 8000 + b * 5000
D. v * 5000 + b * 8000
Đáp án: C
Giải thích: Tiền vở là v * 8000, tiền bút là b * 5000. Thử với 1 vở và 1 bút: 8000 + 5000 = 13000, hợp lí.
