---
id: tin-8-2-lesson-10b
title: Thêm văn bản, tạo hiệu ứng cho ảnh
timanh: GIMP screenshot; blurred background photo
images:
  - Neutral density filter demonstration.jpg | Kính lọc ND dùng khi chụp ảnh
  - Cross-screen photo filter.jpg | Kính lọc cross-screen khi chụp ảnh
  - B+W HTC-PL KSM MRC nano XS-Pro 77 mm collage.jpg | Kính lọc phân cực tròn B+W
  - Pictures With Star filter 03.jpg | Ảnh chụp đêm với kính lọc hiệu ứng sao
  - Filters 6187.jpg | Bốn kính lọc ảnh khác nhau
  - 55mm Tiffen Polarizing filter (6979503930).jpg | Kính lọc phân cực Tiffen 55mm
videos:
  - GFAzq720tjQ | Bài giảng làm mẫu cách viết chữ lên ảnh và áp dụng hiệu ứng cho ảnh.
  - TBqTFwAytkc | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Thêm được văn bản vào ảnh, chọn phông chữ, cỡ chữ, màu chữ dễ đọc.
- Áp dụng được một vài hiệu ứng phù hợp với mục đích dùng ảnh.

## Kiến thức cần nhớ
Lớp 8B muốn làm thiệp tặng thầy cô nhân ngày 20/11 từ một tấm ảnh sân trường. Các bạn cần viết lời chúc lên ảnh và làm nền dịu bớt để chữ nổi rõ.

**Lớp ảnh (layer).** Hãy hình dung nhiều tấm kính trong xếp chồng lên nhau. Ảnh sân trường nằm ở tấm dưới, dòng chữ nằm ở tấm trên. Em dời tấm chữ đi đâu thì ảnh bên dưới vẫn nguyên. Vì vậy nên đặt chữ ở một lớp riêng.

**Thêm văn bản**
1. Tạo lớp mới nằm trên lớp ảnh.
2. Chọn công cụ Text, chọn phông chữ, cỡ chữ, màu chữ.
3. Nháy vào vị trí cần viết rồi gõ nội dung.

Chữ nên tương phản với nền, đặt ở chỗ nền ít chi tiết và không che mặt người.

**Hiệu ứng** làm thay đổi cách ảnh hiện ra. Một số hiệu ứng hay gặp: làm mờ, làm sắc nét, chuyển sang đen trắng, giả tranh vẽ.

| Việc cần làm | Paint.NET | GIMP |
|---|---|---|
| Thêm lớp mới | Layers, Add New Layer | Layer, New Layer |
| Thêm chữ | Công cụ Text | Công cụ Text, tự tạo lớp chữ |
| Làm mờ | Effects, Blurs | Filters, Blur |
| Giả tranh vẽ | Effects, Artistic | Filters, Artistic |
| Chỉnh độ sáng, màu sắc | Adjustments | Colors |

Hiệu ứng chỉ tác động lên **lớp đang chọn**. Nếu em chọn một vùng trước, hiệu ứng chỉ tác động bên trong vùng đó.

**Lưu ảnh.** Tệp riêng của phần mềm (.pdn của Paint.NET, .xcf của GIMP) giữ được các lớp để sửa tiếp. Tệp .jpg hoặc .png dùng để gửi và in.

## Ví dụ
**Ví dụ 1.** Làm thiệp 20/11 từ ảnh sân trường.
Bước 1. Mở ảnh, chọn lớp ảnh và áp dụng hiệu ứng làm mờ nhẹ.
Bước 2. Tạo lớp mới, chọn công cụ Text, chọn chữ trắng, cỡ lớn.
Bước 3. Gõ "Chúc mừng thầy cô" lên phần bầu trời vì chỗ đó ít chi tiết.
Bước 4. Lưu tệp có lớp, rồi xuất thêm một tệp .jpg để in.

**Ví dụ 2.** Làm nổi bật một bông hoa trong ảnh.
Bước 1. Dùng công cụ chọn để khoanh vùng bông hoa.
Bước 2. Dùng lệnh đảo vùng chọn (Invert) để chọn phần nền xung quanh.
Bước 3. Áp dụng hiệu ứng làm mờ. Nền mờ đi, bông hoa vẫn rõ.

## Dễ nhầm
- Viết chữ thẳng lên lớp ảnh nền. Khi muốn dời hay xoá chữ, em làm hỏng luôn phần ảnh bên dưới.
- Áp dụng hiệu ứng mà quên xem lớp nào đang được chọn, nên hiệu ứng rơi vào nhầm lớp.

## Tóm tắt
- Đặt chữ ở lớp riêng, chọn màu tương phản với nền.
- Hiệu ứng tác động lên lớp đang chọn hoặc vùng đang chọn.
- Giữ một tệp có lớp để sửa, xuất một tệp ảnh để dùng.

## Câu hỏi
1. Vì sao nên đặt dòng chữ ở một lớp riêng?
A. Để tệp ảnh có dung lượng nhỏ hơn
B. Để dời hoặc xoá chữ mà không hỏng ảnh nền
C. Để dòng chữ tự động đổi màu theo ảnh nền
D. Để ảnh nền tự động sắc nét hơn trước
Đáp án: B
Giải thích: Mỗi lớp được sửa độc lập. Thay đổi trên lớp chữ không chạm đến lớp ảnh nằm bên dưới.

2. Em viết lời chúc lên phần trời đêm xanh đậm trong ảnh. Màu chữ nào dễ đọc nhất?
A. Xanh tím than
B. Nâu sẫm
C. Đen
D. Trắng
Đáp án: D
Giải thích: Nền đậm cần chữ sáng màu để tương phản. Ba màu còn lại đều tối nên chìm vào nền.

3. Em muốn phía sau bạn Hoa mờ đi còn bạn Hoa vẫn rõ. Cách làm nào đúng?
A. Làm mờ cả bức ảnh rồi viết tên Hoa lên ảnh
B. Thu nhỏ bức ảnh để phần nền khó nhìn hơn
C. Chọn riêng vùng nền rồi áp dụng hiệu ứng làm mờ
D. Chọn vùng có bạn Hoa rồi áp dụng hiệu ứng làm mờ
Đáp án: C
Giải thích: Khi có vùng chọn, hiệu ứng chỉ tác động trong vùng đó. Chọn vùng nền thì chỉ nền bị mờ.

4. Nam áp dụng hiệu ứng làm mờ cho ảnh nền, nhưng kết quả là dòng chữ bị mờ còn ảnh nền vẫn rõ. Nguyên nhân hợp lí nhất là gì?
A. Nam đang chọn lớp chữ khi áp dụng hiệu ứng
B. Phần mềm chỉ có hiệu ứng dành cho chữ
C. Ảnh nền có quá nhiều màu nên không mờ được
D. Nam chưa lưu ảnh trước khi áp dụng hiệu ứng
Đáp án: A
Giải thích: Hiệu ứng tác động lên lớp đang chọn. Nam cần hoàn tác, chọn lớp ảnh nền rồi làm lại.
