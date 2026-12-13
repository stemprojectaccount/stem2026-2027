---
id: tin-6-2-lesson-16
title: Các cấu trúc điều khiển
images:
  - Flowchart-If Then Else.svg | Cấu trúc rẽ nhánh dạng đủ. Q là điều kiện. Đúng (T) thì làm A, sai (F) thì làm B.
  - Flowchart-While.svg | Cấu trúc lặp. Chừng nào điều kiện Q còn đúng (T) thì làm A, B rồi quay lại kiểm tra. Q sai (F) thì thoát ra.
videos:
  - HrgpNpYIthE | Giảng ba cấu trúc tuần tự, rẽ nhánh, lặp kèm ví dụ.
  - paNuSzQ-A48 | Bài giảng trên kênh TTK23 channel.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tin-hoc-6.4699918592
---
## Mục tiêu
- Nhận ra ba cấu trúc điều khiển: tuần tự, rẽ nhánh, lặp.
- Chọn được cấu trúc phù hợp để mô tả một việc.

## Kiến thức cần nhớ
Buổi sáng em đánh răng, ăn sáng, đi học. Nếu trời mưa thì mang áo mưa. Trong giờ thể dục em nhảy dây cho tới khi đủ 50 cái. Ba câu đó chứa ba cấu trúc điều khiển.

**1. Cấu trúc tuần tự.** Làm lần lượt từng bước, từ trên xuống dưới, mỗi bước một lần.

**2. Cấu trúc rẽ nhánh.** Kiểm tra điều kiện rồi mới quyết định làm gì.
- **Dạng thiếu**: Nếu điều kiện đúng thì làm việc A. Sai thì bỏ qua.
- **Dạng đủ**: Nếu điều kiện đúng thì làm việc A, nếu không thì làm việc B.

**3. Cấu trúc lặp.** Làm đi làm lại một số việc, có thể:
- biết trước số lần: lặp lại 10 lần;
- không biết trước số lần: lặp cho tới khi thoả mãn điều kiện.

Vòng lặp luôn phải có lúc dừng. Nếu điều kiện dừng không bao giờ xảy ra thì các bước sẽ lặp mãi.

**Từ để nhận biết:**

| Cấu trúc | Từ hay gặp |
|---|---|
| Tuần tự | đầu tiên, sau đó, cuối cùng |
| Rẽ nhánh | nếu… thì…, nếu không thì |
| Lặp | lặp lại, trong khi, cho tới khi |

**Kết hợp các cấu trúc trong một thuật toán.** Một việc thực tế thường dùng cả ba cấu trúc.
Ví dụ: "Chuẩn bị đi học": Đánh răng, ăn sáng (tuần tự). Nếu trời mưa thì mang áo mưa (rẽ nhánh). Kiểm tra sách vở cho tới khi đủ theo thời khoá biểu (lặp).

**Lỗi hay gặp:** quên điều kiện dừng khiến lặp mãi; đặt sai thứ tự các bước; điều kiện không rõ ràng như "nếu trời đẹp" (cần nói rõ thế nào là đẹp).

## Ví dụ
**Ví dụ 1.** Máy kiểm tra điểm: "Nếu điểm từ 5 trở lên thì báo Đạt, nếu không thì báo Cần cố gắng".
Bước 1. Điều kiện: điểm từ 5 trở lên.
Bước 2. Đúng thì báo Đạt, sai thì báo Cần cố gắng. Có cả hai nhánh nên là dạng đủ.
Bước 3. Thử điểm 5: điều kiện đúng, báo Đạt.

**Ví dụ 2.** "Rửa từng cái bát cho tới khi hết bát bẩn." Việc rửa lặp lại, không biết trước số lần, dừng khi hết bát bẩn. Đây là cấu trúc lặp.

**Ví dụ 3.** Thuật toán "In 3 lần chữ Chào". Xác định cấu trúc và tính số lần.
Bước 1. Việc lặp lại, biết trước số lần: lặp 3 lần.
Bước 2. Mỗi lần in một chữ "Chào", sau 3 lần dừng.
Bước 3. Kết quả: Chào Chào Chào.

## Dễ nhầm
- Thấy có nhiều bước là nghĩ tới lặp. Nhiều bước khác nhau, mỗi bước một lần là tuần tự.
- Quên điều kiện dừng của vòng lặp.

## Tóm tắt
- Tuần tự: lần lượt từng bước.
- Rẽ nhánh: tuỳ điều kiện, có dạng thiếu và dạng đủ.
- Lặp: làm lại nhiều lần và phải có lúc dừng.

## Câu hỏi
1. "Nếu trời mưa thì em mang áo mưa." Đây là cấu trúc nào?
A. Tuần tự
B. Rẽ nhánh dạng thiếu
C. Rẽ nhánh dạng đủ
D. Lặp
Đáp án: B
Giải thích: Có điều kiện và chỉ nêu việc làm khi điều kiện đúng.

2. "Quét lớp cho tới khi sạch rác." Đây là cấu trúc nào?
A. Lặp
B. Tuần tự
C. Rẽ nhánh dạng thiếu
D. Rẽ nhánh dạng đủ
Đáp án: A
Giải thích: Việc quét làm đi làm lại và dừng khi lớp sạch.

3. Thuật toán: "Nếu số dư khi chia n cho 2 bằng 0 thì báo số chẵn, nếu không thì báo số lẻ". Với n = 7, kết quả là gì?
A. Báo số chẵn
B. Không báo gì
C. Báo cả hai
D. Báo số lẻ
Đáp án: D
Giải thích: 7 chia 2 dư 1, điều kiện sai nên làm nhánh "nếu không thì".

4. Đặt 1 viên bi vào hộp, lặp lại 4 lần, mỗi lần thêm 2 viên. Trong hộp có mấy viên?
A. 6
B. 8
C. 9
D. 10
Đáp án: C
Giải thích: Ban đầu có 1 viên, bốn lần thêm được $4 \times 2 = 8$ viên, tổng là $1 + 8 = 9$.

5. Câu "Nếu trời lạnh thì mặc thêm áo ấm" là cấu trúc nào?
A. Tuần tự
B. Rẽ nhánh
C. Lặp biết trước số lần
D. Lặp không biết trước số lần
Đáp án: B
Giải thích: Có điều kiện "nếu trời lạnh" quyết định làm hay không làm.

6. Vòng lặp "Cho tới khi nước sôi" có điều gì quan trọng?
A. Không cần điều kiện dừng
B. Phải có điều kiện dừng là "nước sôi"
C. Lặp đúng 10 lần
D. Không bao giờ dừng
Đáp án: B
Giải thích: Vòng lặp phải có điều kiện dừng, ở đây là khi nước sôi.
