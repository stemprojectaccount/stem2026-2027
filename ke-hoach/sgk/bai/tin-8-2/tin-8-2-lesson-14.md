---
id: tin-8-2-lesson-14
title: Cấu trúc điều khiển
timanh: robot vacuum cleaner; loop flowchart
images:
  - Flowchart Program.png | Ký hiệu sơ đồ khối chương trình
  - Flowchart Sistem.png | Ký hiệu sơ đồ khối hệ thống
  - Flowchart icon.svg | Biểu tượng đơn giản của sơ đồ khối
  - Flowchart sw wdt baremetal.svg | Sơ đồ ứng dụng nhúng có bộ đếm watchdog
  - Coradir TITO selection flowchart en.svg | Sơ đồ lựa chọn theo chuỗi câu hỏi
  - BlackMirror Bandersnatch Path v1.3.svg | Sơ đồ nhánh của phim Bandersnatch
videos:
  - 7eQssdDo0_Q | Bài giảng trình bày cấu trúc tuần tự, rẽ nhánh, lặp kèm khối lệnh Scratch.
  - k2Fao09vFvo | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Nhận ra được cấu trúc tuần tự, rẽ nhánh, lặp trong một tình huống và trong chương trình.
- Chọn và dùng đúng khối lệnh Scratch cho từng cấu trúc.

## Kiến thức cần nhớ
Một robot lau nhà bật máy, hạ chổi rồi chạy. Nếu gặp tường, nó quay sang hướng khác. Nó làm như vậy cho đến khi pin yếu. Trong vài câu đó đã có đủ ba cấu trúc điều khiển.

**Cấu trúc tuần tự.** Các lệnh được thực hiện lần lượt từ trên xuống dưới: bật máy, hạ chổi, chạy.

**Cấu trúc rẽ nhánh.** Máy kiểm tra một điều kiện rồi chọn việc làm.
- Dạng thiếu: nếu điều kiện đúng thì làm, sai thì bỏ qua.
- Dạng đủ: nếu điều kiện đúng thì làm việc 1, nếu không thì làm việc 2.

**Cấu trúc lặp.** Một nhóm lệnh được thực hiện nhiều lần.

| Tình huống | Khối lệnh Scratch |
|---|---|
| Chỉ làm thêm khi điều kiện đúng | nếu … thì |
| Chọn một trong hai việc | nếu … thì … nếu không thì … |
| Biết trước số lần lặp | lặp lại 10 |
| Chưa biết số lần, dừng khi có điều kiện | lặp lại cho đến khi … |
| Lặp mãi suốt chương trình | liên tục |

Các cấu trúc có thể **lồng vào nhau**. Với robot, khối "nếu chạm tường thì quay" nằm bên trong khối "lặp lại cho đến khi pin yếu".

Cách chọn nhanh: tự hỏi "Việc này có phải làm nhiều lần không?". Nếu có thì dùng lặp. Rồi hỏi "Có lúc làm, có lúc không?". Nếu có thì dùng rẽ nhánh.

## Ví dụ
**Ví dụ 1.** Nhập điểm, thông báo "Đạt" nếu điểm từ 5 trở lên, ngược lại thông báo "Chưa đạt".
Scratch không có sẵn khối "lớn hơn hoặc bằng", nên em viết theo điều kiện ngược:
Bước 1. Hỏi điểm và đợi.
Bước 2. Nếu trả lời < 5 thì nói "Chưa đạt", nếu không thì nói "Đạt".
Thử với 5: điều kiện 5 < 5 sai nên máy nói "Đạt". Kết quả đúng.

**Ví dụ 2.** Tính tổng $1 + 2 + 3 + 4 + 5$.
Bước 1. Đặt Tổng thành 0, đặt i thành 1.
Bước 2. Lặp lại 5 lần: thay đổi Tổng một lượng i, rồi thay đổi i một lượng 1.

| Lần lặp | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Tổng | 1 | 3 | 6 | 10 | 15 |

## Dễ nhầm
- Khối "lặp lại cho đến khi" dừng lại khi điều kiện **đúng**. Nhiều bạn hiểu ngược là lặp trong lúc điều kiện đúng.
- Để lệnh "đặt Tổng thành 0" bên trong vòng lặp. Mỗi lần lặp, kết quả cũ bị xoá.

## Tóm tắt
- Ba cấu trúc điều khiển: tuần tự, rẽ nhánh, lặp.
- Rẽ nhánh có dạng thiếu và dạng đủ.
- Lặp có thể biết trước số lần, lặp đến khi điều kiện đúng hoặc lặp mãi.

## Câu hỏi
1. Nhân vật phải đi thẳng và dừng lại khi chạm bức tường. Em không biết trước cần bao nhiêu bước. Cách nào phù hợp?
A. Dùng khối lặp lại 10 lần
B. Dùng khối nếu chạm tường thì đi 10 bước
C. Dùng khối lặp lại cho đến khi chạm tường
D. Dùng một khối di chuyển 10 bước
Đáp án: C
Giải thích: Số lần lặp chưa biết trước và có điều kiện dừng rõ ràng, nên dùng lặp lại cho đến khi chạm tường.

2. Đặt x thành 2. Sau đó lặp lại 3 lần lệnh "đặt x thành x * 2". Cuối cùng x bằng bao nhiêu?
A. 6
B. 8
C. 12
D. 16
Đáp án: D
Giải thích: Sau ba lần lặp, x lần lượt là 4, 8, 16.

3. Chương trình có lệnh: nếu Tuổi < 12 thì nói "Vé trẻ em", nếu không thì nói "Vé người lớn". Với Tuổi bằng 12, máy nói gì?
A. "Vé trẻ em"
B. "Vé người lớn"
C. Nói cả hai câu
D. Không nói câu nào
Đáp án: B
Giải thích: Điều kiện 12 < 12 là sai nên máy làm phần "nếu không thì". Dạng đủ luôn chọn đúng một trong hai việc.

4. Chương trình lịch: vào ngày sinh nhật thì hiện thêm một lời chúc, những ngày khác không làm gì thêm. Cấu trúc nào phù hợp?
A. Rẽ nhánh dạng thiếu
B. Rẽ nhánh dạng đủ
C. Lặp với số lần biết trước
D. Lặp mãi không dừng
Đáp án: A
Giải thích: Chỉ có việc để làm khi điều kiện đúng, điều kiện sai thì bỏ qua. Đó là rẽ nhánh dạng thiếu.
