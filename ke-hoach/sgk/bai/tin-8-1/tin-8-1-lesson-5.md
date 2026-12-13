---
id: tin-8-1-lesson-5
title: Sử dụng bảng tính giải quyết bài toán thực tế
nguon: gemini
timanh: spreadsheet data; computer screen finance
images:
  - Supermarket in recife, pernambuco, Brazil.jpg | Siêu thị ở Recife, Pernambuco, Brazil
  - Supermarket, Ferney-Voltaire (EB190326).jpg | Siêu thị Grand Frais ở Ferney-Voltaire, Pháp
  - Fredmeyer edit 1.jpg | Siêu thị Fred Meyer trên đường Lombard
  - Plus Supermarket in Bulgaria.png | Siêu thị Plus mới khai trương ở Bulgaria
  - Supermarket na Rua Santo Cristo, Rio de Janeiro.jpg | Siêu thị ở Rio de Janeiro, Brazil
videos:
  - YJsXsjwXk-E | Bài giảng cùng bài trên YouTube.
  - zuDFzgvpTVU | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Biết cách dùng phần mềm bảng tính để xử lý dữ liệu và giải quyết bài toán thực tế.
- Vận dụng được các hàm và công thức đã học để tính toán nhanh chóng.

## Kiến thức cần nhớ
Em muốn tính tổng chi tiêu trong tháng của gia đình nhưng không biết bắt đầu từ đâu. Sử dụng bảng tính điện tử là giải pháp tối ưu giúp em giải quyết bài toán này một cách chính xác và nhanh gọn.
- Xác định bài toán thực tế cần giải quyết bằng bảng tính.
- Xây dựng cấu trúc bảng dữ liệu hợp lý, khoa học và dễ đọc.
- Sử dụng hàm tính toán như SUM, AVERAGE, MAX, MIN để xử lý số liệu.
- Định dạng bảng tính và kiểm tra lại kết quả sau khi tính toán.

**Địa chỉ tương đối và địa chỉ tuyệt đối của ô tính:**
- **Địa chỉ tương đối** (ví dụ `B2`): khi sao chép công thức, địa chỉ tự đổi theo vị trí mới.
- **Địa chỉ tuyệt đối** (ví dụ `$B$7`): có dấu `$` trước cột và hàng, luôn trỏ vào đúng ô đó khi sao chép. Gõ `B7` rồi nhấn F4 để thêm dấu `$`.

**Sự thay đổi địa chỉ khi sao chép công thức.** Công thức `=B2*C2` đặt ở D2:

| Sao chép tới | Công thức mới | Vì sao |
|---|---|---|
| D3 (xuống 1 hàng) | `=B3*C3` | Hàng tăng 1 |
| D4 (xuống 2 hàng) | `=B4*C4` | Hàng tăng 2 |
| E2 (sang phải 1 cột) | `=C2*D2` | Cột tăng 1 |

**Ví dụ có địa chỉ tuyệt đối:** tính tỉ lệ phần trăm so với ô tổng cố định `B7`: ở C2 gõ `=B2/$B$7`, chép xuống C6 thì thành `=B3/$B$7`, `=B4/$B$7`... mẫu số vẫn là `B7`.

**Sao chép dữ liệu từ tệp văn bản, trang trình chiếu sang bảng tính:**
1. Trong Word hoặc PowerPoint, chọn nội dung hoặc bảng, nhấn Ctrl + C.
2. Mở bảng tính, chọn ô đầu, nhấn Ctrl + V.
3. Nếu dữ liệu nằm hết trong một cột, chọn cột đó, vào thẻ Data, chọn Text to Columns để tách theo dấu cách hoặc dấu phân cách.
4. Nếu số bị canh trái và không tính được, đổi sang kiểu số hoặc nhập lại.

## Ví dụ
**Ví dụ 1.** Tính tổng tiền điện các tháng trong năm của gia đình.
Bước 1. Nhập dữ liệu các tháng vào cột A và số tiền tương ứng vào cột B.
Bước 2. Gõ hàm SUM vào ô cần hiển thị kết quả tổng cộng.

**Ví dụ 2.** Bảng chi tiêu tháng (nghìn đồng): Ăn uống 2400, Học tập 600, Điện nước 500, Đi lại 300, Giải trí 200 ở B2 đến B6. Tính tổng và tỉ lệ phần trăm.
Bước 1. Ô B7: `=SUM(B2:B6)`, $2400 + 600 + 500 + 300 + 200 = 4000$.
Bước 2. Ô C2: `=B2/$B$7` được $2400 : 4000 = 0{,}6$, định dạng % thành 60%.
Bước 3. Chép C2 xuống C6: Học tập 15%, Điện nước 12,5%, Đi lại 7,5%, Giải trí 5%. Tổng các tỉ lệ là $60 + 15 + 12{,}5 + 7{,}5 + 5 = 100\%$.

**Ví dụ 3 (bài toán thực tế đầy đủ).** Điểm 3 môn của 5 bạn: An 8, 9, 7; Bình 6, 7, 8; Chi 9, 9, 10; Dũng 5, 6, 7; Hà 8, 8, 8. Tìm bạn có điểm trung bình từ 8 trở lên.
Bước 1. Nhập bảng: A: Tên; B, C, D: ba môn; E: Trung bình.
Bước 2. E2: `=AVERAGE(B2:D2)`, chép xuống E6. An $= 24 : 3 = 8$; Bình $= 21 : 3 = 7$; Chi $= 28 : 3 \approx 9{,}33$; Dũng $= 18 : 3 = 6$; Hà $= 24 : 3 = 8$.
Bước 3. Lọc cột E có giá trị $\ge 8$: An, Chi, Hà.
Bước 4. Chọn cột Tên và Trung bình, chèn biểu đồ cột để so sánh trực quan.
Bài tập: thêm cột "Xếp loại" dùng kết quả trên và tìm bạn cao nhất bằng hàm MAX.

## Dễ nhầm
- Quên dấu bằng trước tên hàm khi nhập công thức tính toán.
- Chọn nhầm vùng dữ liệu cần tính toán dẫn đến kết quả sai.

## Tóm tắt
- Bảng tính giúp giải quyết các bài toán thực tế hiệu quả.
- Cần xác định đúng yêu cầu bài toán trước khi nhập dữ liệu.
- Sử dụng thành thạo các hàm cơ bản để xử lý số liệu.

## Câu hỏi
1. Bước đầu tiên khi em muốn giải quyết một bài toán thực tế bằng bảng tính là gì?
A. Nhập dữ liệu vào các ô tính trên trang tính
B. Xác định rõ yêu cầu bài toán và dữ liệu cần có
C. Viết công thức tính toán cho toàn bộ bảng dữ liệu
D. Định dạng màu sắc và kẻ khung cho bảng tính
Đáp án: B
Giải thích: Trước khi làm việc trên phần mềm, em cần xác định rõ yêu cầu bài toán và dữ liệu cần thu thập.

2. Hàm nào sau đây thường được dùng để tính giá trị trung bình trong bảng tính?
A. Hàm SUM dùng để tính tổng các số
B. Hàm MAX dùng để tìm số lớn nhất
C. Hàm AVERAGE dùng để tính trung bình
D. Hàm MIN dùng để tìm số nhỏ nhất
Đáp án: C
Giải thích: Hàm AVERAGE trong bảng tính được sử dụng để tính giá trị trung bình cộng của một dãy số.

3. Khi nhập công thức hoặc hàm vào ô tính, ký tự bắt buộc phải gõ ở đầu tiên là gì?
A. Dấu bằng
B. Dấu cộng
C. Dấu hai chấm
D. Dấu ngoặc đơn
Đáp án: A
Giải thích: Mọi công thức hoặc hàm tính toán trong bảng tính điện tử đều phải bắt đầu bằng dấu bằng.

4. Việc xây dựng cấu trúc bảng dữ liệu khoa học trước khi tính toán mang lại lợi ích gì?
A. Giúp trang tính có nhiều màu sắc đẹp hơn
B. Giúp em dễ dàng nhập và xử lý dữ liệu
C. Làm cho dung lượng tệp tin tính toán nhẹ đi
D. Giúp máy tính chạy nhanh hơn khi tính toán
Đáp án: B
Giải thích: Cấu trúc bảng dữ liệu khoa học giúp em dễ dàng nhập liệu, quản lý và sử dụng hàm tính toán chính xác.

5. Công thức `=B2*C2` ở D2 được sao chép sang D3. Công thức mới là gì?
A. `=B2*C2`
B. `=C3*D3`
C. `=B3*C3`
D. `=B2*C3`
Đáp án: C
Giải thích: Địa chỉ tương đối đổi theo vị trí mới: hàng tăng 1.

6. Để địa chỉ ô tổng B7 không đổi khi sao chép xuống, em viết thế nào?
A. B7
B. $B$7
C. (B7)
D. 7B
Đáp án: B
Giải thích: `$B$7` là địa chỉ tuyệt đối, luôn trỏ tới ô B7.

7. Dữ liệu dán từ Word vào bảng tính nằm hết trong một cột, em cần tách thành nhiều cột bằng lệnh nào?
A. Text to Columns
B. Print
C. Save As
D. Close
Đáp án: A
Giải thích: Text to Columns tách dữ liệu theo dấu phân cách.
