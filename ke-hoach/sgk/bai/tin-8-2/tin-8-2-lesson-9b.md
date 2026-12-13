---
id: tin-8-2-lesson-9b
title: Thay đổi khung hình, kích thước ảnh
timanh: image cropping; aspect ratio comparison
images:
  - Image cropping 133x1.jpg | Cắt ảnh theo tỉ lệ 1.33:1
  - Image cropping 185x1.jpg | Cắt ảnh theo tỉ lệ 1.85:1
  - Image cropping aspect ratios.jpg | Các tỉ lệ khung hình khi cắt ảnh
  - Image cropping 155x1.jpg | Cắt ảnh theo tỉ lệ 1.55:1
  - Cropped card.jpg | Danh thiếp có dấu cắt trước khi cắt
videos:
  - dF1htqrABDk | Bài giảng làm mẫu thao tác cắt ảnh, xoay ảnh và đổi kích thước ảnh.
  - EMKBm6wHBBk | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Cắt, xoay và đổi kích thước được một bức ảnh bằng phần mềm chỉnh sửa ảnh.
- Chọn đúng thao tác cho từng nhu cầu, giữ được tỉ lệ của ảnh.

## Kiến thức cần nhớ
Em chụp ảnh cả lớp để đăng trang web của trường. Ảnh hơi nghiêng, mép trái lọt vào một thùng rác, còn tệp ảnh thì quá lớn. Ba lỗi này sửa được bằng ba thao tác: xoay, cắt và đổi kích thước.

**Cắt ảnh (crop)** là giữ lại một vùng và bỏ phần bên ngoài. Cắt ảnh giúp bỏ chi tiết thừa, làm nổi bật nhân vật hoặc đổi khung hình từ ngang sang vuông. Phần giữ lại không bị méo.

**Đổi kích thước (resize, scale)** là thay đổi số điểm ảnh theo chiều rộng và chiều cao. Nội dung ảnh vẫn còn đủ. Khi đổi, em giữ tỉ lệ giữa chiều rộng và chiều cao để hình không bị méo. Phóng to quá nhiều làm ảnh mờ, vì phần mềm phải tự thêm các điểm ảnh mới.

**Xoay và lật ảnh (rotate, flip).** Xoay 90° dùng khi ảnh bị nằm ngang. Xoay một góc nhỏ dùng khi ảnh hơi nghiêng. Sau khi xoay góc nhỏ, các góc ảnh có khoảng trống nên em cần cắt lại.

Tên lệnh ở mỗi phần mềm khác nhau một chút:

| Việc cần làm | Paint.NET | GIMP |
|---|---|---|
| Cắt ảnh | Chọn vùng, vào Image, Crop to Selection | Công cụ Crop, kéo vùng rồi nhấn Enter |
| Đổi kích thước | Image, Resize | Image, Scale Image |
| Xoay, lật | Các lệnh Rotate, Flip trong Image | Image, Transform |

Luôn giữ lại ảnh gốc. Sau khi sửa, em dùng Save As hoặc Export As để lưu thành tệp mới.

## Ví dụ
**Ví dụ 1.** Ảnh gốc rộng 4000, cao 3000 điểm ảnh. Trang web cần ảnh rộng 800 điểm ảnh. Chiều cao mới là bao nhiêu để ảnh không méo?
Bước 1. Chiều rộng giảm $4000 : 800 = 5$ lần.
Bước 2. Chiều cao cũng giảm 5 lần: $3000 : 5 = 600$.
Kích thước mới là 800 × 600 điểm ảnh. Nếu bật chế độ giữ tỉ lệ, em chỉ cần nhập 800, phần mềm tự điền 600.

**Ví dụ 2.** Sửa tấm ảnh lớp ở phần mở đầu.
Bước 1. Xoay ảnh một góc nhỏ cho mép bảng nằm ngang.
Bước 2. Cắt bỏ các góc trống và phần có thùng rác.
Bước 3. Đổi kích thước cho vừa trang web.
Bước 4. Lưu thành tệp mới.

## Dễ nhầm
- Lẫn cắt ảnh với đổi kích thước. Cắt làm mất bớt nội dung, còn đổi kích thước giữ nguyên nội dung.
- Chỉ kéo chiều rộng mà không giữ tỉ lệ. Khi đó người trong ảnh bị béo ra hoặc gầy đi.

## Tóm tắt
- Cắt ảnh để bỏ phần thừa và chọn khung hình.
- Đổi kích thước cần giữ tỉ lệ, tránh phóng to quá nhiều.
- Xoay để chỉnh ảnh nghiêng, sau đó cắt lại và lưu thành tệp mới.

## Câu hỏi
1. Mép trái tấm ảnh có một chiếc xe máy không liên quan. Em muốn bỏ nó mà người trong ảnh không bị méo. Thao tác nào phù hợp?
A. Xoay ảnh 180 độ
B. Thu nhỏ cả bức ảnh
C. Kéo hẹp chiều rộng của ảnh
D. Cắt bỏ phần mép trái
Đáp án: D
Giải thích: Cắt ảnh bỏ hẳn phần thừa và giữ nguyên hình dạng phần còn lại. Kéo hẹp chiều rộng làm người bị méo mà xe vẫn còn.

2. Ảnh rộng 2000, cao 1500 điểm ảnh. Em đổi chiều rộng thành 1000 và giữ nguyên tỉ lệ. Chiều cao mới là bao nhiêu?
A. 500 điểm ảnh
B. 750 điểm ảnh
C. 1000 điểm ảnh
D. 1500 điểm ảnh
Đáp án: B
Giải thích: Chiều rộng giảm 2 lần nên chiều cao cũng giảm 2 lần: $1500 : 2 = 750$.

3. Ảnh chụp bằng điện thoại mở trên máy tính bị nằm ngang, người trong ảnh như đang nằm. Em sửa bằng cách nào?
A. Cắt ảnh thành hình vuông
B. Tăng chiều cao gấp đôi
C. Xoay ảnh 90 độ
D. Lật ảnh từ trái sang phải
Đáp án: C
Giải thích: Ảnh bị nằm ngang nghĩa là lệch một góc vuông, nên xoay 90 độ theo đúng chiều là được.

4. Vì sao phóng ảnh 100 × 100 điểm ảnh thành 2000 × 2000 điểm ảnh lại làm ảnh mờ?
A. Vì phần mềm phải tự thêm điểm ảnh, chi tiết thật không tăng
B. Vì phần mềm đã xoá bớt các điểm ảnh của bức ảnh gốc
C. Vì ảnh vuông thì không thể phóng to mà vẫn giữ tỉ lệ
D. Vì ảnh lớn bị máy tính tự chuyển thành ảnh đen trắng
Đáp án: A
Giải thích: Ảnh gốc chỉ có ít thông tin. Các điểm ảnh thêm vào do phần mềm tính ra nên không làm hình rõ hơn.
