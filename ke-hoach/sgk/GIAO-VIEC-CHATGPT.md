# Giao việc ChatGPT: soạn đủ bài học SGK, tìm ảnh và video

Người dùng giao đêm 13/12/2026. Claude viết code (bộ ghép, kiểm tra link, màn hiển thị, AI tìm cho bài mới).
ChatGPT soạn nội dung, tìm ảnh, tìm video. Hai bên làm song song, không sửa file của nhau.

## Việc
1. Mở `ke-hoach/sgk/danh-sach-bai.json`. Mỗi mục là **một bài phải soạn** (đã lấy từ mục lục SGK, cả hai học kỳ).
2. Mỗi bài viết một file: `ke-hoach/sgk/bai/<thuMuc>/<id>.md`. Bài nào đã có file thì bỏ qua.
3. Chia hai luồng để không trùng nhau. Trong mỗi môn đi từ lớp 6 đến 9, học kỳ 1 rồi 2:
   - **Luồng A** (cuộc trò chuyện "Soạn bài SGK"): Toán → Tiếng Anh → Tin học → Ngữ văn lớp 6, 7.
   - **Luồng B** (cuộc trò chuyện mới): KHTN → Lịch sử và Địa lí → GDCD → Ngữ văn lớp 8, 9.
   - Luồng nào xong trước thì nhận phần chưa có file của luồng kia, bắt đầu từ cuối danh sách.
   - **Luồng H1, H2, H3** (Haiku 5.5, chỉ chạy khi ChatGPT hết lượt): H1 = Tin học 6–9, H2 = GDCD 6–9, H3 = Tiếng Anh 6–9. ChatGPT có lượt lại thì hai luồng A, B bỏ qua bài đã có file.
4. Xong mỗi thư mục thì chạy `node scripts/sgk-build.cjs <thuMuc>` và sửa hết lỗi nó báo, xem `ke-hoach/sgk/can-xem-lai.md` (AI thứ hai soát bài) có nêu bài của mình không rồi giải lại, sai thì sửa. Ghi một dòng vào Nhật ký trong `AGENTS-TRAO-DOI.md`, rồi **làm ngay thư mục kế tiếp, không dừng lại hỏi**.

## Mẫu file (giữ đúng mẫu, script đọc theo mẫu này)
```
---
id: khtn-7-1-lesson-2
title: Nguyên tử
images:
  - Atom diagram.svg | Mô hình nguyên tử: hạt nhân ở giữa, electron chuyển động xung quanh
videos:
  - xxxxxxxxxxx | Vì sao nên xem, một câu ngắn
sources:
  - https://…
---
## Mục tiêu
- 2 đến 3 ý: học xong làm được gì.

## Kiến thức cần nhớ
Giải thích dễ hiểu, câu ngắn. Công thức viết LaTeX giữa hai dấu $…$.

## Ví dụ
Ít nhất 1 ví dụ có lời giải từng bước (Toán, KHTN: 2 ví dụ).

## Dễ nhầm
- 1 đến 3 lỗi học sinh hay mắc và cách tránh.

## Tóm tắt
- 3 ý.

## Câu hỏi
1. Nội dung câu hỏi?
A. …
B. …
C. …
D. …
Đáp án: B
Giải thích: …
```
Chữ tiếng Việt để ngoài dấu $…$ khi được. Mỗi bài 4 câu hỏi. Thân bài khoảng 350–700 chữ. Tiếng Anh: giải thích bằng tiếng Việt, từ vựng có phiên âm và nghĩa, ví dụ bằng tiếng Anh.

## Đúng kiến thức
- Phạm vi theo đúng bài trong SGK (Kết nối tri thức, Global Success) và Chương trình GDPT 2018. Tra trên trang chính thức: taphuan.nxbgd.vn, hanhtrangso.nxbgd.vn, moet.gov.vn. Đọc trực tuyến để đối chiếu.
- **Không tải SGK từ trang chia sẻ lậu, không lưu PDF vào dự án, không chép câu chữ, bài tập hay hình của SGK.** Tự viết lời giảng, ví dụ và câu hỏi. Tác phẩm văn học: chỉ phân tích, dẫn tối đa một hai câu thơ hoặc câu văn ngắn.
- Tự giải lại từng ví dụ và từng câu hỏi trước khi lưu. Chỉ có một đáp án đúng.
- Lịch sử và Địa lí: SGK chỉnh sửa 2026, đơn vị hành chính mới (34 tỉnh, thành). Con số, ngày tháng không chắc thì tra lại, vẫn không chắc thì bỏ. Không chắc cả bài thì thêm dòng `review: lý do` vào phần đầu file.

## Ảnh (1–3 ảnh mỗi bài)
- Chỉ dùng **Wikimedia Commons**. Ghi đúng tên file (phần sau `File:`), chú thích tiếng Việt. Không ghi link, script tự lấy link, tác giả, giấy phép.
- Tìm bằng từ khóa tiếng Anh, **mở xem ảnh thật** trước khi chọn. Ảnh phải giúp hiểu bài, chữ trong ảnh nên ít hoặc dễ đọc. Không ảnh máu me, phản cảm. Bản đồ Việt Nam phải có Hoàng Sa, Trường Sa, không chắc thì không dùng.
- **Chú thích chỉ nói điều nhìn thấy được trong ảnh**: đúng con số, đúng tên điểm, đúng loại hình. Ảnh không dùng kiến thức vượt lớp (ví dụ không dùng hệ trục tọa độ ở lớp 6).
- Một AI khác nhìn từng ảnh rồi ghi ảnh chưa hợp vào `ke-hoach/sgk/anh-can-xem.md`. Mỗi lần xong một thư mục thì mở file đó, đổi ảnh cho các bài của mình có ghi "ĐỔI ẢNH".
- Không có ảnh hợp thì để trống `images:`, không gắn ảnh cho có.

## Video (1–2 video mỗi bài)
Không cần mở được trang YouTube. Làm như sau:
1. Dùng công cụ tìm kiếm với từ khóa như `site:youtube.com KHTN 7 bài 2 nguyên tử`, lấy link có trong **kết quả tìm kiếm thật**.
2. Xác minh bằng lệnh: `curl -s "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=MÃ"`. Có `title` và `author_name` là video thật và nhúng được. Báo lỗi thì bỏ.
3. Đọc `title`: phải đúng bài, đúng lớp. Ghi mã 11 ký tự vào file.
- **Không đoán mã.** Ưu tiên tiếng Việt, kênh giáo dục hoặc giáo viên; tiếng Anh dùng British Council, BBC Learning English.
- Không tìm được thì để trống và làm bài tiếp, đừng dừng lâu ở video.

## Không được làm
- Không sửa `src/`, `server.ts`, `scripts/`, `public/` trong đợt này. Không đọc hay in file khóa (`api-keys.env`, `api-keys/`, file adminsdk). Không mua thêm lượt dùng.
