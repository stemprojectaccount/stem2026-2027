---
id: tin-6-2-lesson-13
title: Thực hành: Tìm kiếm và thay thế
images:
  - Find and Replace Text - Find and Replace Word.png | Một công cụ tìm và thay thế. Ô số 1 chứa văn bản, ô số 2 ghi từ cần tìm, ô số 3 ghi từ thay thế, số 4 là nút thực hiện.
videos:
  - o06_it_hEP8 | Hướng dẫn từng bước lệnh Find và Replace.
  - 0ohcpK8pkxk | Bài giảng trên kênh TTK23 channel.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tin-hoc-6.4699918592
---
## Mục tiêu
- Tìm được một từ trong văn bản dài bằng lệnh Find.
- Thay thế được từ bằng lệnh Replace và kiểm tra lại kết quả.

## Kiến thức cần nhớ
Bài viết dài mười trang, em phát hiện mình gõ sai tên "Nguyễn Huệ" thành "Nguyễn Huê" ở rất nhiều chỗ. Dò bằng mắt vừa lâu vừa sót. Máy tính làm việc này trong một giây.

**Tìm kiếm (Find)** giúp tìm nhanh vị trí của một từ hoặc cụm từ.
1. Vào thẻ Home, chọn Find, hoặc nhấn Ctrl + F.
2. Gõ từ cần tìm.
3. Các vị trí tìm được sẽ được tô sáng, bấm vào từng kết quả để tới chỗ đó.

**Thay thế (Replace)** giúp đổi từ này thành từ khác.
1. Vào thẻ Home, chọn Replace, hoặc nhấn Ctrl + H.
2. Ô **Find what**: gõ từ cần tìm.
3. Ô **Replace with**: gõ từ thay thế.
4. Chọn cách thực hiện:
   - **Find Next**: tới vị trí kế tiếp, chưa thay.
   - **Replace**: thay ở vị trí đang chọn.
   - **Replace All**: thay tất cả cùng lúc.

Replace All rất nhanh nhưng có thể thay nhầm. Từ cần tìm càng ngắn thì càng dễ nhầm. Nếu không chắc, hãy thay từng chỗ. Lỡ tay thì nhấn **Ctrl + Z** để quay lại.

**Tuỳ chọn tìm kiếm:**
- **Match case**: phân biệt chữ hoa, chữ thường. Hữu ích khi chỉ muốn sửa "An" mà không sửa "an".
- **Find whole words only**: chỉ tìm cả từ nguyên vẹn, không tìm từ chứa trong từ khác. Ví dụ tìm "an" không thấy "ngan".
Chọn các tuỳ chọn này giúp Replace All an toàn hơn.

## Ví dụ
**Ví dụ 1.** Sửa "Nguyễn Huê" thành "Nguyễn Huệ" trong cả bài.
Bước 1. Nhấn Ctrl + H.
Bước 2. Find what: Nguyễn Huê. Replace with: Nguyễn Huệ.
Bước 3. Bấm Replace All vì cụm từ này rõ ràng, khó nhầm.
Bước 4. Đọc số lần thay máy báo, rồi tìm lại "Nguyễn Huê" để chắc không còn.

**Ví dụ 2.** Muốn đổi "an" thành "An" (tên bạn) mà bấm Replace All. Chữ "bàn" vẫn giữ nguyên vì có dấu, nhưng "ngan" có thể thành "ngAn". Nên bấm Find Next và thay từng chỗ.

**Ví dụ 3.** Văn bản có chữ "tin" lặp lại nhiều, em chỉ muốn đổi từ "tin" (thông tin) thành "dữ liệu" mà không đổi "tính" hay "tinh".
Bước 1. Mở Replace (Ctrl + H), điền "tin" và "dữ liệu".
Bước 2. Chọn "Find whole words only" để chỉ thay từ nguyên vẹn "tin".
Bước 3. Bấm Find Next xem từng chỗ, thay hợp lí; không chắc thì không thay.

## Dễ nhầm
- Dùng Find khi cần sửa hàng loạt. Find chỉ tìm, không sửa.
- Bấm Replace All với từ quá ngắn mà không kiểm tra lại.

## Tóm tắt
- Ctrl + F để tìm, Ctrl + H để thay thế.
- Replace thay từng chỗ, Replace All thay tất cả.
- Luôn xem lại sau khi thay, sai thì nhấn Ctrl + Z.

## Câu hỏi
1. Em chỉ muốn biết từ "môi trường" xuất hiện ở đâu. Em dùng lệnh nào?
A. Replace All
B. Find
C. Print
D. Delete
Đáp án: B
Giải thích: Find tìm và tô sáng vị trí, không làm thay đổi văn bản.

2. Trong hộp thoại thay thế, từ mới được gõ vào ô nào?
A. Find what
B. Find Next
C. Tên tệp
D. Replace with
Đáp án: D
Giải thích: Replace with nghĩa là "thay bằng".

3. Khi nào nên thay từng chỗ thay vì Replace All?
A. Khi từ cần tìm ngắn, dễ nằm trong từ khác
B. Khi văn bản có ảnh
C. Khi văn bản chỉ có một trang
D. Khi muốn làm nhanh nhất
Đáp án: A
Giải thích: Từ ngắn dễ bị thay nhầm bên trong từ khác, nên cần xem từng chỗ.

4. Lỡ bấm Replace All và văn bản bị sai nhiều chỗ. Làm gì trước tiên?
A. Tắt máy
B. Gõ lại cả bài
C. Nhấn Ctrl + Z để quay lại
D. In ra giấy
Đáp án: C
Giải thích: Ctrl + Z hoàn tác thao tác vừa làm, văn bản trở về như trước.

5. Tuỳ chọn nào giúp chỉ tìm từ nguyên vẹn, không tìm từ nằm trong từ khác?
A. Match case
B. Find whole words only
C. Replace All
D. Find Next
Đáp án: B
Giải thích: Find whole words only chỉ tìm cả từ, tránh sửa nhầm từ chứa nó.

6. Em muốn sửa "Hà" thành "Hoà" nhưng không sửa chữ "hà" viết thường. Em nên bật tuỳ chọn nào?
A. Match case
B. Find Next
C. Close
D. Print
Đáp án: A
Giải thích: Match case phân biệt hoa thường nên chỉ chọn "Hà" viết hoa.
