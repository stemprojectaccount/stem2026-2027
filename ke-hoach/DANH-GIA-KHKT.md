# Đánh giá dự án SmartStudy cho cuộc thi KHKT 2026–2027

Ngày đánh giá: 25/11/2026. Hồ sơ được đánh giá:
- Phiên bản ứng dụng 1.6.20.
- Các tài liệu trong `ke-hoach/bao-cao-khkt/`: báo cáo kết quả 15 trang, báo cáo tóm tắt, nhật ký nghiên cứu 7 trang, phiếu khai báo AI, phiếu đồng ý tham gia.

## 1. Lĩnh vực dự thi (đã chốt)

| Mục | Nội dung |
|---|---|
| **Loại dự án** | Dự án kỹ thuật |
| **Lĩnh vực** | **Phần mềm hệ thống** |
| **Đối tượng hướng tới** | Học sinh THCS (lớp 6–9) học hòa nhập, có khó khăn về nghe, nói, nhìn, đọc hiểu, tập trung hoặc vận động |
| **Sản phẩm** | Gói “Hỗ trợ học tập” chia 5 mảng, gắn vào một ứng dụng tự học dùng chung, chạy trên Android, Windows và web |
| **Câu hỏi chính** | Có thể gắn hỗ trợ cho học sinh khuyết tật vào một ứng dụng học chung mà không làm khác trải nghiệm của học sinh khác, và giúp các em học dễ hơn không? |

**Vì sao chọn Phần mềm hệ thống:**
- Kết quả chính là một phần mềm chạy được.
- Báo cáo đi đúng quy trình của dự án kỹ thuật: vấn đề, tiêu chí, so sánh phương án, thiết kế, chế tạo, kiểm tra, sửa.
- Hầu hết số liệu hiện có đều đo trên phần mềm: tràn trang, nút thiếu tên, độ tương phản, thời gian đọc, âm lượng.

**Các lĩnh vực khác đã cân nhắc:**
- *Khoa học xã hội và hành vi:* chỉ hợp khi kết quả chính là nghiên cứu trên người. Kể cả sau buổi thử, sản phẩm vẫn là phần mềm, nên vẫn giữ Phần mềm hệ thống; số liệu buổi thử chỉ làm bằng chứng cho GT3.
- *Y sinh, sức khỏe:* không hợp. Dự án không chẩn đoán, không can thiệp y tế và cố ý không hỏi chẩn đoán.

Tên lĩnh vực có thể khác đôi chút giữa các năm. Khi nộp, đối chiếu với danh sách trong thông báo chính thức của năm học 2026–2027 và chọn mục gần nhất với “phần mềm / ứng dụng máy tính”.

## 2. Tự chấm hiện tại

Đây là ước lượng của mình, không phải thang điểm chính thức.

| Nhóm tiêu chí | Bây giờ | Khi có buổi thử thật | Còn thiếu gì |
|---|---|---|---|
| Vấn đề và mục tiêu | 8,5 | 9 | Đã rõ |
| Thiết kế và phương pháp | 8,5 | 9 | Đã có công cụ đo trong app; cần chạy thật |
| Chế tạo và kiểm tra | 7,5 | 9 | Kiểm tra kỹ thuật tốt; thiếu kiểm tra với người dùng thật |
| Tính sáng tạo | 7,5 | 8 | Nhấn vào ý “hỗ trợ ẩn trong app chung, gọi theo việc nó làm” |
| Khả năng ứng dụng | 8 | 9 | Có số liệu thật thì thuyết phục hơn |
| Trình bày | 7 | 8,5 | Poster và phần thuyết trình |

**Hiện khoảng 8/10.** Mình nói thẳng: không thể có 10/10 nếu chỉ sửa app và báo cáo. Phần quyết định là **bằng chứng từ học sinh thật**, và số liệu đó chỉ nhóm tự đi đo được. Mình không được, và không nên, điền số giả vào báo cáo. Nếu làm đủ mục 4 dưới đây, hồ sơ có thể lên khoảng 9/10. Phần còn lại phụ thuộc vào cách các em tự trình bày và trả lời giám khảo.

## 3. Những gì vừa làm thêm (25/11/2026, bản 1.6.14–1.6.16)

**Ứng dụng:**
- **Công cụ đo cho buổi thử:**
  - Sau mỗi đề, học sinh bấm “Dễ / Vừa / Khó” (nút to, có biểu tượng). Nút này chỉ hiện khi thầy cô đã nhập mã ẩn danh.
  - Trong Cài đặt › Hỗ trợ học tập › “Dành cho thầy cô” có bảng tổng hợp ngay trên máy. Bảng so sánh “Không hỗ trợ / Có hỗ trợ” theo: tỉ lệ câu đúng, thời gian mỗi câu, cảm nhận độ khó, số lần đọc bài.
  - Tệp CSV xuất ra có thêm cột cảm nhận.
- Câu hỏi tiếng Anh được đọc bằng giọng tiếng Anh, câu tiếng Việt bằng giọng tiếng Việt.
- Nút “Hỗ trợ học tập” trong menu “Thêm” trên điện thoại đã mở được (trước đó bị đóng ngay).
- Phím N đọc to câu hỏi khi làm bài bằng bàn phím (cùng với 1–4 hoặc A–D để chọn, Enter để sang câu).

**Báo cáo:**
- Bảng 11 được sửa theo đúng các chỉ số máy đo được: thay “mức hài lòng 1–5” (app không đo) bằng “cảm nhận độ khó 1–3”, thay “thời gian làm (phút)” bằng “thời gian mỗi câu (giây)”.
- Mục 3.4 mô tả công cụ đo; Bảng 6 thêm phiên bản mới.
- Thêm đoạn “Điểm mới” ở mục 4.3; gắn trích dẫn [1], [5], [6], [7] vào đúng chỗ trong bài.
- Nhật ký thêm 3 buổi làm việc. Báo cáo vẫn 15 trang.

## 4. Việc cần làm trước ngày thi (theo thứ tự ưu tiên)

### 4.1. Buổi thử với học sinh thật — việc tăng điểm nhiều nhất

1. **Chuẩn bị:**
   - Nhờ giáo viên phụ trách giáo dục hòa nhập giới thiệu 3–10 em.
   - Phát phiếu đồng ý (`PHIEU-DONG-Y-THAM-GIA.docx`) cho phụ huynh ký trước.
   - Mỗi em một mã: HS01, HS02…
2. **Trên máy thử:** vào Cài đặt › Hỗ trợ học tập › “Dành cho thầy cô”, nhập mã của em đang thử.
3. **Mỗi em làm 2 đề cùng độ khó, 10 câu mỗi đề:**
   - Một lần tắt hỗ trợ (bấm “Như bình thường”), một lần bật đúng mảng hỗ trợ em cần.
   - Đổi thứ tự giữa các em: em lẻ làm “tắt trước”, em chẵn làm “bật trước”.
   - Sau mỗi đề, em bấm “Dễ / Vừa / Khó”.
4. **Ghi tay thêm 2 thứ máy không đo được:** số lần em phải nhờ giúp, và một câu em tự nói về app.
5. **Sau buổi thử:**
   - Chụp bảng tổng hợp trong app và xuất CSV.
   - Điền Bảng 11 và ghi vào nhật ký.
   - Với ít em, chỉ mô tả (“4/5 em đúng nhiều hơn khi bật hỗ trợ”), không kết luận chắc chắn.

### 4.2. Các việc còn lại

1. **Tự thử với trình đọc màn hình** TalkBack (Android) khoảng 15 phút, ghi kết quả vào nhật ký.
2. **Ký xác nhận** của người hướng dẫn vào nhật ký và phiếu khai báo AI.
3. **Poster** theo mẫu cuộc thi. Nội dung gồm:
   - vấn đề và 4 giả thuyết;
   - sơ đồ 5 mảng hỗ trợ;
   - chuỗi giọng đọc 3 lớp;
   - Bảng 8 và Bảng 11;
   - ảnh 3 tính năng;
   - bài học từ các thất bại.
4. **Trình diễn 3 phút:**
   - Bật “Nhìn thay nghe”, làm 1 câu và thấy khung đúng/sai.
   - Phóng chữ 200%.
   - Bật “Đọc to tự động”.
   - Mở “Gõ thay nói”.
   - Mở bảng tổng hợp số liệu.

   Mang điện thoại đã cài app và một máy tính. Thử trước ở nơi không có mạng.
5. **Luyện trả lời các câu hỏi dễ gặp:**
   - “Phần nào em tự làm, phần nào AI làm?”
   - “Sao em biết nó giúp được bạn khuyết tật?” (trả lời bằng Bảng 11)
   - “Nếu dịch vụ giọng đọc bị chặn thì sao?”
   - “Khác gì cài đặt trợ năng của điện thoại?”
   - “Vì sao không làm app riêng?”
6. **Kiểm tra hồ sơ:**
   - Báo cáo không có tên học sinh, tên trường, logo, ảnh khuôn mặt hay đường link.
   - Báo cáo không quá 15 trang; bản tóm tắt không quá 300 từ.
   - Có 3 bản ẩn danh và 1 bản ghi đủ thông tin.
   - Hạn nộp 16/12/2026.

## 5. Bản 1.6.17 (25/11/2026): bổ sung sau khi tra cứu thêm

**Nguồn đã tra:**
- W3C, *Making Content Usable for People with Cognitive and Learning Disabilities* (COGA).
- CAST, *UDL Guidelines 3.0*.
- WCAG 2.2, tiêu chí 3.3.8 (đăng nhập không bắt nhớ).
- Hiệp hội Dyslexia Anh (BDA), hướng dẫn trình bày.
- Hướng dẫn hỗ trợ học sinh ADHD của NSW (Úc) và New Zealand.
- Nghị định 28/2012/NĐ-CP (6 dạng tật).

| Bổ sung | Dựa trên | Mảng |
|---|---|---|
| Dòng “khi nào thì chọn” dưới mỗi mảng | COGA: mục đích của từng phần phải rõ | Tất cả |
| Hỏi “Em cần hỗ trợ khi học?” ngay trên màn đăng nhập | COGA, UDL: bỏ rào cản trước khi vào học | Tất cả |
| Thước đọc | Tính năng “Line Focus” của Immersive Reader; bằng chứng mới ở mức “có cơ sở” | Đọc, hiểu |
| Nền dịu mắt (màu kem) | BDA: chữ tối trên nền sáng nhưng không trắng | Đọc, hiểu |
| Nhắc nghỉ giải lao sau 20 phút | Hướng dẫn ADHD: chia nhỏ việc, nghỉ ngắn | Tập trung, cảm giác |

**Ghi chú:**
- Màn đăng nhập chỉ dùng Google và chế độ Khách, không có mật khẩu, nên đã đạt WCAG 3.3.8.
- Báo đúng/sai luôn có cả ✓/✗ và chữ, không chỉ dựa vào màu, nên bạn mù màu vẫn dùng được (khoảng 4–8% học sinh nam, tùy nghiên cứu).

**Phần chơi (không phải hỗ trợ):**
- Mỗi cấp cần nhiều XP hơn cấp trước: 150, 225, 300… XP. Trước đây cứ 100 XP là lên 1 cấp, nên một đề đúng hết đã lên 2 cấp.
- Có 23 huy chương, chia 3 bậc đồng, bạc, vàng.

## 6. Bản 1.6.18: chải chuốt

- **Cài đặt chi tiết:** 12 công tắc được chia theo mảng (Nghe, nói; Nhìn; Đọc, hiểu; Tập trung, cảm giác), khớp với các nút lớn ở phía trên.
- **Huy chương “Cú Đêm”** (thưởng học 22:00–05:00) được đổi thành **“Chim Sớm”** (học 5:00–7:59). Không nên thưởng cho học sinh 11–15 tuổi vì thức khuya.

## 7. Bản 1.6.19: trợ lý ngoại tuyến, giao diện sáng hơn

**Trợ lý ngoại tuyến** (nút “Ngoại tuyến” cạnh micro trong Trợ lý AI; tự dùng khi mất mạng hoặc AI trên mạng lỗi):
- Đây **không phải** một mô hình AI lớn chạy trong máy. Mô hình như vậy nặng vài GB, máy Android cũ không chạy nổi. Trợ lý gồm các bộ giải và một bộ tìm kiếm trên dữ liệu có sẵn trong app.
- Trả lời được:
  - phép tính (vd: `12*(3+4)`);
  - phương trình bậc nhất, bậc hai (vd: `x^2 - 5x + 6 = 0`);
  - khối lượng mol và thông tin nguyên tố (vd: `H2SO4`, `nguyên tố Fe`);
  - nghĩa từ tiếng Anh (vd: `apple là gì`);
  - công thức, định lý, đoạn bài học có trong app (vd: `định lý Pythagore`).
- Câu ngoài dữ liệu (vd: “thủ đô nước Pháp”): trợ lý nói thật là chưa trả lời được khi không có mạng, không bịa.
- Thử 21 câu: đúng 18; 3 câu không trả lời được, đều báo rõ.

**Giao diện:**
- Thanh bên trái và thanh trên cùng chuyển sang nền sáng. Bật chế độ tối thì vẫn tối như cũ.
- Sửa lỗi nút đang chọn ở thanh trên có chữ tối trên nền xanh. Nguyên nhân: một dòng CSS mà trình duyệt không hiểu.
- Bỏ các dòng mô tả dưới tên công cụ, tên trò chơi và ở đầu các trang, để nhóm tự giới thiệu khi thuyết trình.

**Gợi ý trình diễn:** tắt Wi-Fi, mở Trợ lý AI, hỏi `x^2 - 5x + 6 = 0` rồi hỏi `định lý Pythagore`.

## 8. Bản 1.6.20: trợ lý ngoại tuyến biết kiến thức SGK, rà ngân hàng câu hỏi

**Ngân hàng câu hỏi ngoại tuyến (250 câu):**
- Có 10 câu trùng y hệt và 11 câu trùng ý (cùng hỏi một điều). Đã thay cả 21 câu bằng câu mới; giờ không còn câu trùng.
- Đã đọc lại đáp án và lời giải của cả 250 câu; không thấy câu sai. Phần kiểm tra này do mình (AI) làm, nên vẫn cần giáo viên bộ môn xem lại.

**Trợ lý ngoại tuyến:**
- Thêm `src/data/thcsKnowledge.ts`: 180 mục kiến thức ngắn theo SGK THCS (chương trình 2018). Gồm Toán 52, KHTN 60, Lịch sử 20, Địa lí 9, Ngữ văn 17, Tiếng Anh 12, Tin học 6, GDCD 4.
- Tìm kiếm phân biệt được chữ có dấu: hỏi về “thận” không còn ra “thần kinh”.
- Kết quả thử:
  - bộ 80 câu dùng để chỉnh: đúng 80;
  - 20 câu mới chưa dùng để chỉnh: lần đầu đúng 14, sau khi sửa nguyên nhân chung đúng 18;
  - 10 câu ngoài học tập (giá vàng, ca sĩ…): từ chối cả 10, không bịa.
- Chạy lại bài thử: `npm run check:localmind`.
- So với LocalMind trên App Store: LocalMind chạy một mô hình ngôn ngữ trong máy, nặng hàng trăm MB đến vài GB. SmartStudy dùng kiến thức viết sẵn, nên app nhẹ, chạy được trên máy cũ và không bịa. Đổi lại, trợ lý chỉ trả lời được những gì có trong dữ liệu.

**Giao diện:** khung Trợ lý AI chuyển sang nền sáng (bong bóng trắng, chữ tối); thanh tiêu đề vẫn giữ màu theo chủ đề.
