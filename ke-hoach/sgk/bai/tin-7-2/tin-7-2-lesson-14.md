---
id: tin-7-2-lesson-14
title: Thuật toán tìm kiếm tuần tự
timanh: linear search algorithm; library card catalog
images:
  - Whot-cards Nigerian playing rules example1.jpg | Bài Whot Nigeria, ví dụ luật chơi 1
  - Whot-Cards-Nigeria-2.jpg | Bài Whot Nigeria, ví dụ luật chơi 2
  - Original Stag playing cards, printed by the Canadian Playing Card Company.png | Bộ bài Stag của Canadian Playing Card Company
  - 9 of Collars, from The Cloisters Playing Cards MET DP354533.jpg | Lá bài 9 of Collars, bộ bài The Cloisters
  - Part of a bookshelf containing books by Aristotle (1).jpg | Kệ sách có sách của Aristotle
  - Bookshelf Prunksaal OeNB Vienna AT matl00786ch.jpg | Kệ sách Prunksaal ở Vienna, Áo
  - Public bookcase Stadtgarten Ettlingen.jpg | Tủ sách công cộng ở công viên Ettlingen
  - Wooden public bookcase Groenstraat Heverlee.jpg | Tủ sách gỗ công cộng ở Heverlee
videos:
  - hem9qnz8LBc | Giảng đúng bài này theo sách Kết nối tri thức, có mô phỏng từng bước tìm kiếm.
  - knZ-vKWR8iQ | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Mô tả được các bước của thuật toán tìm kiếm tuần tự.
- Mô phỏng được thuật toán trên một danh sách ngắn và đếm số lần so sánh.

## Kiến thức cần nhớ
Danh sách trực nhật dán ở cửa lớp không xếp theo thứ tự nào. Em muốn tìm tên Hoa nên nhìn từ dòng đầu, lần lượt xuống từng dòng cho tới khi thấy. Cách làm đó chính là tìm kiếm tuần tự.

**Ý tưởng.** Xét lần lượt từng phần tử, bắt đầu từ đầu danh sách. So sánh phần tử đang xét với giá trị cần tìm. Dừng lại khi tìm thấy hoặc khi đã hết danh sách.

**Đầu vào:** danh sách và giá trị cần tìm. **Đầu ra:** vị trí tìm thấy, hoặc thông báo không tìm thấy.

**Các bước:**
1. Xét phần tử đầu tiên của danh sách.
2. Nếu phần tử đang xét bằng giá trị cần tìm thì báo vị trí và kết thúc.
3. Nếu không bằng và vẫn còn phần tử phía sau thì chuyển sang phần tử tiếp theo, quay lại bước 2.
4. Nếu đã hết danh sách thì báo không tìm thấy và kết thúc.

Bước 2 và bước 3 được lặp lại nhiều lần. Điều kiện để lặp tiếp là chưa tìm thấy và chưa hết danh sách.

**Số lần so sánh** với danh sách có $n$ phần tử:
- Ít nhất 1 lần, khi giá trị cần tìm nằm ngay đầu.
- Nhiều nhất $n$ lần, khi giá trị nằm ở cuối hoặc không có trong danh sách.

**Ưu điểm:** đơn giản, dùng được cho mọi danh sách, kể cả danh sách chưa sắp xếp. **Hạn chế:** danh sách càng dài thì tìm càng lâu.

## Ví dụ
**Ví dụ 1.** Tìm số 7 trong dãy 4, 9, 2, 7, 5.

| Lần | Số đang xét | Có bằng 7 không? | Việc tiếp theo |
|---|---|---|---|
| 1 | 4 | Không | Xét số tiếp theo |
| 2 | 9 | Không | Xét số tiếp theo |
| 3 | 2 | Không | Xét số tiếp theo |
| 4 | 7 | Có | Dừng lại |

Kết quả: tìm thấy ở vị trí 4, sau 4 lần so sánh.

**Ví dụ 2.** Tìm số 6 trong dãy trên.
Bước 1. So sánh lần lượt 4, 9, 2, 7, 5 với 6. Không có số nào bằng 6.
Bước 2. Đã hết danh sách nên kết luận không tìm thấy, sau 5 lần so sánh.

## Dễ nhầm
- Mới xét vài phần tử đã kết luận là không có. Phải xét hết danh sách mới được kết luận như vậy.
- Tìm thấy rồi vẫn xét tiếp. Thuật toán này dừng ngay ở lần gặp đầu tiên.

## Tóm tắt
- Tìm kiếm tuần tự xét từng phần tử từ đầu đến cuối danh sách.
- Thuật toán dừng khi tìm thấy hoặc khi hết danh sách.
- Danh sách không cần sắp xếp, nhưng càng dài thì tìm càng lâu.

## Câu hỏi
1. Tìm số 8 trong dãy 3, 8, 5, 8, 1 bằng tìm kiếm tuần tự. Thuật toán dừng ở vị trí nào?
A. Vị trí 1
B. Vị trí 4
C. Vị trí 2
D. Vị trí 5
Đáp án: C
Giải thích: Số thứ hai đã là 8 nên thuật toán dừng ngay, không xét số 8 ở vị trí 4.

2. Một dãy có 20 số. Tìm kiếm tuần tự cần nhiều nhất bao nhiêu lần so sánh?
A. 20
B. 10
C. 19
D. 1
Đáp án: A
Giải thích: Nếu số cần tìm ở cuối hoặc không có trong dãy thì phải so sánh với cả 20 số.

3. Khi nào thuật toán kết luận "không tìm thấy"?
A. Khi phần tử đầu tiên không đúng
B. Khi đã xét được một nửa danh sách
C. Khi gặp một số lớn hơn số cần tìm
D. Khi đã xét hết danh sách mà chưa gặp
Đáp án: D
Giải thích: Danh sách có thể chưa sắp xếp nên phải xem hết mới chắc là không có.

4. Việc nào giống với tìm kiếm tuần tự?
A. Mở giữa quyển từ điển rồi lật về phía cần tìm
B. Xem từng tấm vé trong hộp tới khi thấy vé của mình
C. Xếp các quyển sách theo chiều cao tăng dần
D. Đếm xem trong hộp có bao nhiêu viên bi
Đáp án: B
Giải thích: Xem lần lượt từng vé và dừng khi thấy đúng là cách làm của tìm kiếm tuần tự.
