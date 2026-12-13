---
id: tin-9-2-lesson-10a
title: Sử dụng hàm COUNTIF
timanh: spreadsheet software; household expenses
images:
  - Microsoft Excel Shortcut Keys.jpg | Các phím tắt trong Microsoft Excel
  - Microsoft Excel Bezug.jpg | Lỗi tham chiếu trong Microsoft Excel
  - Microsoft Excel 2013-2019 logo.svg | Logo Microsoft Excel 2013-2019
videos:
  - 9C3Q2sJdtBQ | Bài giảng giải thích cú pháp hàm COUNTIF và làm mẫu trên bảng thu chi.
---
## Mục tiêu
- Viết đúng hàm COUNTIF để đếm các ô thoả mãn một điều kiện.
- Dùng được COUNTIF để trả lời câu hỏi trong bảng dữ liệu thực tế.

## Kiến thức cần nhớ
Bảng chi tiêu của gia đình em có 60 dòng. Mẹ hỏi: "Tháng này nhà mình chi cho ăn uống mấy lần?". Đếm bằng mắt vừa lâu vừa dễ sót. Hàm COUNTIF trả lời trong một giây.

**Cú pháp:** `=COUNTIF(vùng, điều kiện)`
- **Vùng**: các ô cần kiểm tra, ví dụ B2:B61.
- **Điều kiện**: dấu hiệu để một ô được đếm.

Kết quả là **số ô** trong vùng thoả mãn điều kiện.

| Muốn đếm ô | Cách viết điều kiện |
|---|---|
| Có nội dung là Ăn uống | "Ăn uống" |
| Bằng 100 | 100 |
| Lớn hơn 100 | ">100" |
| Từ 100 trở lên | ">=100" |
| Khác 0 | "<>0" |
| Giống nội dung ô E2 | E2 |

**Lưu ý khi viết**
- Văn bản và phép so sánh phải đặt trong dấu ngoặc kép.
- Hàm không phân biệt chữ hoa, chữ thường: "ăn uống" và "Ăn uống" được coi như nhau.
- Một số máy dùng dấu chấm phẩy thay cho dấu phẩy giữa vùng và điều kiện.
- Khi sao chép công thức xuống dòng dưới, vùng dữ liệu có thể bị dời theo. Em chọn vùng trong công thức rồi nhấn phím F4 để cố định nó (địa chỉ tuyệt đối).

## Ví dụ
Dùng bảng sau, số tiền tính bằng nghìn đồng:

| Dòng | Cột A: Ngày | Cột B: Khoản chi | Cột C: Số tiền |
|---|---|---|---|
| 2 | 1/3 | Ăn uống | 120 |
| 3 | 2/3 | Đi lại | 50 |
| 4 | 3/3 | Ăn uống | 90 |
| 5 | 4/3 | Học tập | 200 |
| 6 | 5/3 | Ăn uống | 150 |

**Ví dụ 1.** Nhà em chi cho ăn uống mấy lần?
Bước 1. Vùng cần kiểm tra là cột Khoản chi: B2:B6.
Bước 2. Viết `=COUNTIF(B2:B6, "Ăn uống")`.
Kết quả là 3, ứng với các dòng 2, 4, 6.

**Ví dụ 2.** Có mấy lần chi từ 150 nghìn đồng trở lên?
Bước 1. Vùng cần kiểm tra là cột Số tiền: C2:C6.
Bước 2. Viết `=COUNTIF(C2:C6, ">=150")`.
Kết quả là 2, ứng với 200 và 150.

## Dễ nhầm
- Nghĩ rằng COUNTIF cộng số tiền. Hàm này chỉ đếm số ô, không tính tổng.
- Quên dấu ngoặc kép ở điều kiện so sánh. Viết >=150 mà không có ngoặc kép thì máy báo lỗi.

## Tóm tắt
- COUNTIF đếm số ô trong một vùng thoả mãn một điều kiện.
- Viết vùng trước, điều kiện sau.
- Cố định vùng dữ liệu khi cần sao chép công thức.

## Câu hỏi
1. Cột B, từ dòng 2 đến dòng 50, ghi các khoản chi. Công thức nào đếm đúng số lần chi cho học tập?
A. =COUNTIF(B2:B50, "Học tập")
B. =COUNTIF("Học tập", B2:B50)
C. =COUNT(B2:B50, "Học tập")
D. =SUM(B2:B50, "Học tập")
Đáp án: A
Giải thích: COUNTIF cần vùng trước, điều kiện sau. COUNT chỉ đếm ô chứa số, SUM dùng để tính tổng.

2. Các ô D2 đến D7 lần lượt chứa 5, 8, 10, 7, 8, 9. Công thức =COUNTIF(D2:D7, ">=8") cho kết quả nào?
A. 2
B. 3
C. 4
D. 35
Đáp án: C
Giải thích: Các số từ 8 trở lên là 8, 10, 8, 9, tất cả có 4 ô. Số 35 là tổng của chúng, không phải số lượng.

3. Em sao chép =COUNTIF(B2:B50, E2) xuống dòng dưới thì công thức thành =COUNTIF(B3:B51, E3) và đếm thiếu. Cách sửa nào đúng?
A. Đổi COUNTIF thành COUNT ở mọi dòng
B. Xoá điều kiện E2 ra khỏi công thức
C. Đặt cả vùng B2:B50 trong dấu ngoặc kép
D. Cố định vùng B2:B50 bằng địa chỉ tuyệt đối
Đáp án: D
Giải thích: Vùng dữ liệu phải giữ nguyên ở mọi dòng. Địa chỉ tuyệt đối giúp vùng không bị dời khi sao chép.

4. Hàm COUNTIF khác hàm COUNT ở điểm nào?
A. COUNTIF tính tổng, COUNT tính trung bình
B. COUNTIF đếm ô theo điều kiện, COUNT đếm ô chứa số
C. COUNTIF chỉ dùng cho số, COUNT chỉ dùng cho chữ
D. COUNTIF đếm cột, COUNT đếm hàng của trang tính
Đáp án: B
Giải thích: COUNT đếm mọi ô chứa số trong vùng. COUNTIF chỉ đếm những ô thoả mãn điều kiện em đặt ra.
