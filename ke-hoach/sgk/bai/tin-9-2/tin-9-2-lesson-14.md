---
id: tin-9-2-lesson-14
title: Giải quyết vấn đề
timanh: flowchart symbols; classroom bookshelf
images:
  - Flowchart Program.png | Các ký hiệu sơ đồ khối chương trình
  - Flowchart Sistem.png | Các ký hiệu sơ đồ khối hệ thống
  - Flowchart icon.svg | Biểu tượng minh họa sơ đồ khối
videos:
  - NinLNg2s_60 | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Trình bày được các bước giải quyết một vấn đề và mô tả giải pháp bằng thuật toán.
- Chỉ ra được bước nào có thể giao cho máy tính, bước nào con người phải làm.

## Kiến thức cần nhớ
Tủ sách lớp em hay thất lạc sách. Sổ mượn ghi tay khó tra, không ai biết cuốn nào đã quá hạn. Cả lớp cần một cách giải quyết.

**Quá trình giải quyết vấn đề**

| Bước | Việc cần làm | Với tủ sách lớp |
|---|---|---|
| 1. Tìm hiểu vấn đề | Nêu rõ điều đã biết, điều cần đạt | Cần biết sách nào quá hạn, ai đang giữ |
| 2. Phân tích vấn đề | Chia thành các việc nhỏ | Ghi lượt mượn, tìm sách quá hạn, nhắc bạn trả |
| 3. Chọn giải pháp | So sánh các cách làm | Dùng bảng tính thay sổ giấy |
| 4. Thực hiện | Làm theo các bước đã định | Nhập dữ liệu mỗi ngày |
| 5. Đánh giá | Xem đã đạt mục tiêu chưa | Sau một tháng, đếm lại sách |

**Mô tả giải pháp dưới dạng thuật toán** theo hai cách: liệt kê các bước bằng lời hoặc vẽ sơ đồ khối. Thuật toán dùng ba cấu trúc: tuần tự, rẽ nhánh, lặp.

Trong sơ đồ khối, hình bầu dục chỉ chỗ bắt đầu và kết thúc, hình bình hành chỉ dữ liệu vào và ra, hình chữ nhật chỉ việc xử lí, hình thoi chỉ điều kiện cần kiểm tra.

**Bước nào giao cho máy tính?** Những bước có dữ liệu rõ, quy tắc rõ và lặp lại nhiều lần: tính toán, sắp xếp, lọc, đếm. Con người đặt mục tiêu, chọn giải pháp và đánh giá kết quả.

## Ví dụ
**Ví dụ 1.** Thuật toán tìm sách quá hạn, biết mỗi lượt được mượn 14 ngày.
Bước 1. Nhập ngày hôm nay và danh sách các lượt mượn chưa trả.
Bước 2. Lấy một lượt mượn, tính số ngày đã mượn.
Bước 3. Nếu số ngày lớn hơn 14 thì ghi tên bạn mượn vào danh sách nhắc.
Bước 4. Còn lượt mượn thì quay lại bước 2, hết thì in danh sách nhắc.
Ở đây bước 3 là rẽ nhánh, còn bước 2 tới bước 4 tạo thành vòng lặp.

**Ví dụ 2.** Lớp có 43 bạn đi tham quan, mỗi xe chở nhiều nhất 15 bạn. Việc nào giao cho máy?
Bước 1. Chia việc: đếm số bạn đi, tính số xe, chọn nhà xe.
Bước 2. Tính số xe có quy tắc rõ nên giao cho máy được: 43 chia 15 được 2 dư 13, cần 3 xe.
Bước 3. Chọn nhà xe phải cân nhắc an toàn, giá cả, nên thầy cô và phụ huynh quyết định.

## Dễ nhầm
- Làm ngay khi chưa rõ cần đạt điều gì. Làm xong mà vấn đề vẫn còn.
- Nghĩ máy tính tự giải quyết được cả vấn đề. Máy chỉ làm những bước đã được mô tả rõ ràng.

## Tóm tắt
- Năm bước: tìm hiểu, phân tích, chọn giải pháp, thực hiện, đánh giá.
- Giải pháp được mô tả bằng các bước liệt kê hoặc sơ đồ khối.
- Giao cho máy những bước có dữ liệu và quy tắc rõ ràng.

## Câu hỏi
1. Lớp em muốn giảm rác trong hộc bàn. Việc nào nên làm đầu tiên?
A. Mua thêm thùng rác lớn đặt ở cuối lớp
B. Phạt bạn có hộc bàn nhiều rác nhất
C. Viết bản tổng kết kết quả vào cuối tháng
D. Tìm hiểu đó là rác gì, vì sao bị bỏ lại
Đáp án: D
Giải thích: Phải tìm hiểu vấn đề trước thì mới chọn được giải pháp trúng nguyên nhân. Tổng kết là việc của bước đánh giá.

2. Trong sơ đồ khối, câu hỏi "Số ngày mượn lớn hơn 14?" được đặt trong hình nào?
A. Hình thoi
B. Hình chữ nhật
C. Hình bình hành
D. Hình bầu dục
Đáp án: A
Giải thích: Hình thoi dùng cho điều kiện cần kiểm tra, từ đó có hai nhánh đúng và sai.

3. Câu lạc bộ tổ chức cuộc thi ảnh. Việc nào hợp nhất để giao cho máy tính?
A. Quyết định chủ đề của cuộc thi
B. Đánh giá bức ảnh nào giàu cảm xúc
C. Cộng phiếu bầu và xếp hạng theo số phiếu
D. Chọn người tham gia ban giám khảo
Đáp án: C
Giải thích: Cộng phiếu và xếp hạng có dữ liệu rõ, quy tắc rõ. Ba việc kia cần con người cân nhắc.

4. "Em lần lượt xem từng bài tập trong danh sách, bài nào chưa làm thì làm, đến khi hết danh sách." Cách làm này có những cấu trúc nào ngoài tuần tự?
A. Không có cấu trúc nào khác
B. Cả cấu trúc lặp và rẽ nhánh
C. Chỉ có cấu trúc rẽ nhánh
D. Chỉ có cấu trúc lặp
Đáp án: B
Giải thích: "Lần lượt từng bài đến khi hết" là lặp. "Bài nào chưa làm thì làm" là rẽ nhánh.
