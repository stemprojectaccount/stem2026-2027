---
id: tin-7-2-lesson-9
title: Trình bày bảng tính
timanh: spreadsheet table; LibreOffice Calc screenshot
images:
  - Temperature Bar Chart Ocean-Indian Ocean--1851-2020--2021-07-13.png | Biểu đồ cột nhiệt độ Ấn Độ Dương 1851-2020
  - Ipcc 2014 bar graph.png | Biểu đồ cột của IPCC năm 2014
  - Bar Chart Showing South African Internet Usage by Year.png | Biểu đồ cột sử dụng Internet ở Nam Phi
  - Tri-parametric-bar-chart.svg | Biểu đồ cột ba thông số: nhiệt độ, độ ẩm
  - Temperature Bar Chart Pacific-Nauru--1909-2020--2021-07-13.png | Biểu đồ cột nhiệt độ Nauru, 1909-2020
videos:
  - 44dciVzs7bY | Giảng đúng bài này theo sách Kết nối tri thức, có định dạng số và gộp ô.
  - HWxQw7yGcwc | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Định dạng được số, phần trăm, ngày tháng cho dễ đọc.
- Chèn, xoá, ẩn, hiện được hàng, cột và gộp được các ô.

## Kiến thức cần nhớ
Bảng thu chi của lớp ghi 1250000 và 0.35. Người xem phải đếm từng chữ số mới đọc được. Cũng dữ liệu đó, nếu hiện là 1,250,000 và 35% thì nhìn một lần là hiểu.

**Định dạng số** chỉ đổi cách hiện, không đổi giá trị trong ô. Các nút nằm ở nhóm Number, thẻ Home:

| Nút lệnh | Tác dụng | Ví dụ |
|---|---|---|
| Comma Style | Tách hàng nghìn | 1250000 hiện thành 1,250,000.00 |
| Percent Style | Hiện dạng phần trăm | 0.35 hiện thành 35% |
| Increase Decimal | Hiện thêm một chữ số thập phân | 2.5 hiện thành 2.50 |
| Decrease Decimal | Hiện bớt một chữ số thập phân | 8.67 hiện thành 8.7 |

Dấu chấm và dấu phẩy có thể đổi chỗ cho nhau, tuỳ cài đặt của máy.

Với ngày tháng, chọn vùng rồi nhấn Ctrl + 1, vào thẻ Number, chọn Date để lấy kiểu ngày, tháng, năm mong muốn.

**Chỉnh hàng và cột:**
- Độ rộng cột: kéo đường ranh giữa hai tên cột. Bấm đúp vào đường ranh để cột vừa khít nội dung.
- Chèn: bấm chuột phải vào tên hàng hoặc tên cột, chọn Insert. Hàng mới nằm phía trên, cột mới nằm bên trái.
- Xoá: bấm chuột phải vào tên, chọn Delete.
- Ẩn: bấm chuột phải vào tên, chọn Hide. Muốn hiện lại, chọn hai hàng hoặc hai cột ở hai bên chỗ ẩn rồi chọn Unhide.

**Gộp ô.** Chọn vùng rồi bấm Merge & Center. Lệnh này hay dùng cho tiêu đề bảng. Khi gộp, chỉ dữ liệu ở ô góc trên bên trái được giữ lại.

## Ví dụ
**Ví dụ 1.** Trình bày bảng thu chi có cột B là số tiền, cột C là tỉ lệ.
Bước 1. Chọn cột B, bấm Comma Style rồi bấm Decrease Decimal hai lần. Số 1250000 hiện thành 1,250,000.
Bước 2. Chọn cột C, bấm Percent Style. Số 0.35 hiện thành 35%.
Bước 3. Chèn một hàng phía trên hàng 1, gõ "Thu chi quỹ lớp". Chọn A1:C1 rồi bấm Merge & Center.

**Ví dụ 2.** Ô D2 có `=26/3`. Em bấm Decrease Decimal tới khi ô hiện 8.7. Ô E2 có `=D2*3`. Kết quả là bao nhiêu?
Bước 1. Ô D2 chỉ hiện gọn lại, giá trị bên trong vẫn là 8.666…
Bước 2. Máy lấy giá trị đầy đủ để nhân, nên E2 bằng 26, không phải 26.1.

## Dễ nhầm
- Nghĩ Decrease Decimal làm mất phần thập phân thật. Nó chỉ đổi cách hiện.
- Dùng phím Delete để xoá một hàng. Phím này chỉ xoá nội dung, hàng trống vẫn còn. Muốn xoá cả hàng phải chọn lệnh Delete trong bảng chọn chuột phải.

## Tóm tắt
- Định dạng giúp số dễ đọc mà không làm đổi giá trị.
- Bấm chuột phải vào tên hàng, tên cột để chèn, xoá, ẩn, hiện.
- Merge & Center gộp ô và chỉ giữ dữ liệu của ô góc trên bên trái.

## Câu hỏi
1. Ô B2 chứa 0.08. Sau khi bấm Percent Style, ô hiện gì?
A. 0.8%
B. 80%
C. 8%
D. 800%
Đáp án: C
Giải thích: 0.08 bằng 8 phần trăm, nên ô hiện 8%.

2. Ô A2 chứa 3.456. Em bấm Decrease Decimal tới khi ô hiện 3.5. Khi tính toán, máy dùng giá trị nào của A2?
A. 3.5
B. 3
C. 4
D. 3.456
Đáp án: D
Giải thích: Định dạng chỉ đổi cách hiện. Giá trị lưu trong ô vẫn là 3.456.

3. Em muốn thêm một cột vào giữa cột B và cột C. Cách nào đúng?
A. Bấm chuột phải vào tên cột C, chọn Insert
B. Bấm chuột phải vào tên cột B, chọn Insert
C. Bấm chuột phải vào tên cột C, chọn Hide
D. Chọn cả cột C rồi nhấn phím Delete
Đáp án: A
Giải thích: Cột mới được chèn vào bên trái cột đang chọn. Chọn cột C thì cột mới nằm giữa B và C cũ.

4. Ba ô A1, B1, C1 đều có chữ. Em chọn vùng A1:C1 rồi bấm Merge & Center. Sau khi gộp, ô mới có gì?
A. Chữ của cả ba ô nối liền nhau
B. Chỉ có chữ của ô A1
C. Chỉ có chữ của ô C1
D. Không còn chữ nào
Đáp án: B
Giải thích: Khi gộp, phần mềm chỉ giữ dữ liệu của ô góc trên bên trái, ở đây là A1.
