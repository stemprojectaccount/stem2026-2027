---
id: tin-7-2-lesson-15
title: Thuật toán tìm kiếm nhị phân
timanh: binary search algorithm; dictionary pages
images:
  - Latin dictionary.jpg | Bộ từ điển tiếng Latinh nhiều tập
  - Dictionary indents headon.jpg | Từ điển có chỉ mục ở mép trang
  - Diccionario-basico-escolar 2010.jpg | Từ điển cơ bản dành cho học sinh
  - Serbian-English and English-Serbian dictionaries.jpg | Từ điển Serbia-Anh và Anh-Serbia
  - Auerbach open.jpg | Từ điển Thụy Điển và Đức mở ra
  - Rotary phone 1946 phone book Workhouse Svendborg.jpg | Điện thoại quay số năm 1946 bên danh bạ
  - San Francisco and Bay counties telephone directory (1917) (14570058278).jpg | Danh bạ điện thoại San Francisco năm 1917
  - Page 33 of the 1919 Central Ontario telephone directory, showing numbers for Deseronto. (5884134337).jpg | Trang danh bạ điện thoại Ontario, Canada, 1919
  - National Telephone Directory from October 1896.jpg | Danh bạ điện thoại quốc gia tháng 10 năm 1896
videos:
  - qPS1RRoBqDg | Giảng đúng bài này theo sách Kết nối tri thức, có mô phỏng cách chia đôi danh sách.
  - DVV0VavdEAU | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Mô tả được các bước của thuật toán tìm kiếm nhị phân.
- Giải thích được vì sao danh sách phải sắp xếp trước và vì sao cách này nhanh.

## Kiến thức cần nhớ
Bạn em nghĩ một số từ 1 đến 100 và chỉ trả lời "đúng", "lớn hơn" hoặc "nhỏ hơn". Nếu đoán 1, 2, 3 lần lượt thì rất lâu. Nếu đoán 50 trước, câu trả lời sẽ loại ngay khoảng một nửa số các số. Tìm kiếm nhị phân làm đúng như vậy.

**Điều kiện:** danh sách đã được sắp xếp.

**Các bước** với danh sách tăng dần:
1. Vùng tìm kiếm ban đầu là cả danh sách.
2. Lấy phần tử ở giữa vùng tìm kiếm, so sánh với giá trị cần tìm.
3. Nếu bằng nhau thì báo vị trí và kết thúc.
4. Nếu giá trị cần tìm nhỏ hơn thì giữ lại nửa trước. Nếu lớn hơn thì giữ lại nửa sau.
5. Vùng tìm kiếm còn phần tử thì quay lại bước 2. Không còn thì báo không tìm thấy.

**Vị trí giữa:** lấy vị trí đầu cộng vị trí cuối, chia cho 2 rồi bỏ phần lẻ. Ví dụ vùng từ 1 đến 8: $(1 + 8) : 2 = 4{,}5$, lấy vị trí 4.

| So sánh | Tuần tự | Nhị phân |
|---|---|---|
| Danh sách | Không cần sắp xếp | Phải sắp xếp trước |
| Mỗi lần so sánh | Loại 1 phần tử | Loại khoảng một nửa |
| Với 1000 phần tử | Nhiều nhất 1000 lần | Nhiều nhất 10 lần |

Vì vậy, sắp xếp trước giúp việc tìm kiếm sau đó nhanh hơn nhiều.

**Mối liên quan giữa sắp xếp và tìm kiếm.** Tìm kiếm nhị phân chỉ làm được khi danh sách đã sắp xếp. Sắp xếp một lần thì sau đó tìm nhiều lần đều nhanh.

**Ví dụ thực tế:**
- Danh bạ điện thoại xếp theo tên: tìm tên "Nam" bằng cách mở giữa, so sánh rồi chia đôi.
- Từ điển xếp theo bảng chữ cái: em mở khoảng giữa, thấy chữ "M" thì biết từ "T" ở nửa sau, từ "B" ở nửa trước.
Nếu danh sách không xếp thứ tự, em phải xem từng phần tử, rất lâu.

## Ví dụ
**Ví dụ 1.** Tìm 23 trong dãy 5, 8, 12, 16, 23, 31, 40.
Bước 1. Vùng từ vị trí 1 đến 7, giữa là vị trí 4, có số 16. Vì 23 > 16 nên giữ vị trí 5 đến 7.
Bước 2. Giữa là vị trí 6, có số 31. Vì 23 < 31 nên chỉ giữ vị trí 5.
Bước 3. Vị trí 5 có số 23. Tìm thấy, sau 3 lần so sánh.

**Ví dụ 2.** Tìm 10 trong dãy trên.
Bước 1. So sánh với 16. Vì 10 < 16 nên giữ vị trí 1 đến 3.
Bước 2. Giữa là vị trí 2, có số 8. Vì 10 > 8 nên giữ vị trí 3.
Bước 3. Vị trí 3 có số 12. Vì 10 < 12 và không còn phần tử nào nên kết luận không tìm thấy.

**Ví dụ 3.** Danh sách 1000 tên đã xếp theo vần A, B, C. Tìm một tên nhiều lần. Có nên sắp xếp trước không?
Bước 1. Nếu chưa sắp xếp, mỗi lần tìm có thể phải xem tới 1000 tên.
Bước 2. Sau khi sắp xếp, mỗi lần tìm nhị phân chỉ cần nhiều nhất khoảng 10 lần so sánh.
Bước 3. Kết luận: sắp xếp một lần rồi tìm nhiều lần tiết kiệm thời gian.

## Dễ nhầm
- Dùng cho danh sách chưa sắp xếp. Khi loại một nửa, em có thể loại luôn cả phần tử cần tìm.
- Giữ lại phần tử giữa ở bước sau. Phần tử đó đã so sánh rồi nên phải bỏ khỏi vùng tìm kiếm.

## Tóm tắt
- Tìm kiếm nhị phân chỉ dùng cho danh sách đã sắp xếp.
- Mỗi bước so sánh với phần tử giữa rồi bỏ đi khoảng một nửa.
- Danh sách càng dài thì cách này càng nhanh hơn tìm tuần tự.

## Câu hỏi
1. Dãy nào dùng được ngay tìm kiếm nhị phân?
A. 9, 3, 7, 1, 5
B. 2, 4, 3, 8, 9
C. 8, 1, 6, 2, 4
D. 1, 4, 6, 9, 12
Đáp án: D
Giải thích: Chỉ dãy này đã được xếp tăng dần.

2. Cần tìm số 9 trong dãy 2, 5, 9, 14, 20, 27, 35 bằng tìm kiếm nhị phân. Lần so sánh đầu tiên là với số nào?
A. 2
B. 14
C. 9
D. 20
Đáp án: B
Giải thích: Dãy có 7 số, vị trí giữa là $(1 + 7) : 2 = 4$. Số ở vị trí 4 là 14.

3. Tìm số 27 trong dãy 2, 5, 9, 14, 20, 27, 35 bằng tìm kiếm nhị phân. Cần bao nhiêu lần so sánh?
A. 2
B. 6
C. 3
D. 7
Đáp án: A
Giải thích: Lần 1 so với 14, giữ nửa sau là 20, 27, 35. Lần 2 so với 27 thì tìm thấy.

4. Dãy xếp tăng dần, số cần tìm lớn hơn số ở giữa. Bước tiếp theo là gì?
A. Kết luận không tìm thấy
B. Tìm lại từ đầu dãy
C. Tìm trong nửa sau của dãy
D. Tìm trong nửa trước của dãy
Đáp án: C
Giải thích: Dãy tăng dần nên các số lớn hơn số ở giữa đều nằm ở nửa sau.

5. Vì sao từ điển được xếp theo thứ tự chữ cái?
A. Để đẹp mắt
B. Để dễ tìm từ nhanh bằng cách chia đôi
C. Để tăng số trang
D. Để khó tìm hơn
Đáp án: B
Giải thích: Thứ tự giúp tìm nhanh bằng cách mở giữa rồi loại một nửa.

6. Muốn dùng tìm kiếm nhị phân cho danh sách tên chưa xếp, em cần làm gì trước?
A. Xoá bớt tên
B. Đổi tên các bạn
C. Sắp xếp danh sách theo thứ tự
D. Không cần làm gì
Đáp án: C
Giải thích: Tìm nhị phân đòi hỏi danh sách đã được sắp xếp.
