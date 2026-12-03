# Tài khoản phụ huynh – hướng dẫn bật và dùng (bản 1.3.2)

## 1. BẮT BUỘC làm 1 lần: cập nhật quy tắc Firestore
Tính năng kết nối phụ huynh lưu dữ liệu trên Firestore. Quy tắc cũ chặn mọi thứ ngoài `users/`, nên phải dán quy tắc mới:

1. Mở https://console.firebase.google.com → chọn dự án **gen-lang-client-0917774163**.
2. **Firestore Database** → ở ô chọn database phía trên, chọn database
   `ai-studio-smartstudytrlhct-4b2ba2c8-27e7-41c5-9d9e-c99af9304842` (không phải `(default)`).
3. Tab **Rules** → xoá hết → dán toàn bộ nội dung file `firestore.rules` trong thư mục dự án → **Publish**.

Chưa làm bước này thì app báo: *"Máy chủ chưa cho phép tính năng kết nối phụ huynh…"*. Các tính năng khác (khoá game, giới hạn giờ học, nhắc mạng xã hội) vẫn chạy trên máy, không cần mạng.

## 2. Cách dùng
**Lần đầu mở app trên máy của con (Windows/Android):** hiện màn "Chào mừng" bắt phụ huynh thiết lập:
- đặt mã PIN phụ huynh (4–8 số),
- giới hạn học trên app: mỗi lượt 30 phút rồi nghỉ 10 phút, tối đa 2 giờ/ngày,
- game: tối đa 3 giờ (180 phút)/ngày, quá thì khoá game đến hôm sau,
- mạng xã hội (TikTok, Messenger, YouTube…): không khoá, dùng liên tục quá 4 giờ thì nhắc nghỉ và báo phụ huynh.

Nếu đó là máy của phụ huynh: bấm *"Đây là máy của phụ huynh"* → đăng nhập Google → chọn **Phụ huynh**. Màn thiết lập chỉ biến mất khi đã đăng nhập đúng tài khoản phụ huynh, nên học sinh không bấm nút này để bỏ qua được.

**Chọn vai trò:** đăng nhập Google xong, app hỏi *"Bạn dùng SmartStudy với tư cách: Học sinh / Phụ huynh"* (hỏi 1 lần cho mỗi tài khoản, lưu trên máy chủ).
- **Phụ huynh**: app chỉ còn màn hình theo dõi con (không có bài học, luyện đề, game…). Nút *Đổi vai trò* và *Đăng xuất* ở góc trên.
- **Học sinh**: đầy đủ tính năng học tập.
- Trên máy đã được phụ huynh thiết lập PIN, muốn chuyển sang vai trò Phụ huynh phải nhập PIN. Nếu tài khoản của con đã kết nối mà đổi sang vai trò phụ huynh, phụ huynh nhận cảnh báo.

**Kết nối bằng Gmail (cách chính):**
1. Phụ huynh → **Thêm tài khoản của con** → nhập Gmail của con → **Gửi lời mời**.
2. Con mở SmartStudy bằng Gmail đó (vai trò Học sinh) → hiện thông báo *"… muốn kết nối với tài khoản của bạn"* kèm danh sách phụ huynh sẽ xem/điều khiển được → **Đồng ý** hoặc **Từ chối**.
3. Con đồng ý → phụ huynh nhận thông báo *"… đã đồng ý kết nối"*, con hiện trong bảng điều khiển. Con từ chối → phụ huynh cũng được báo.
4. Mọi máy con đăng nhập bằng Gmail đó (điện thoại + máy tính…) đều gửi báo cáo riêng; bảng của phụ huynh cộng dồn tất cả và liệt kê từng thiết bị.

**Kết nối bằng mã 6 số (khi con không dùng Gmail):**
1. Máy của con: **Khoá học tập → Kết nối tài khoản phụ huynh → Tạo mã kết nối** (cần PIN) → hiện mã 6 số (hết hạn 15 phút).
2. Máy của phụ huynh: "Con không có Gmail? Kết nối bằng mã 6 số" → nhập mã.

Phụ huynh xem: giờ học trên SmartStudy, giờ game, giờ mạng xã hội, ứng dụng dùng nhiều nhất, biểu đồ 7 ngày, danh sách cảnh báo; và đổi giới hạn → máy con áp dụng trong khoảng 3 phút (khi có mạng).

## 3. Giới hạn đã biết
- Báo cáo chỉ gửi khi máy của con đang mở SmartStudy (hoặc chạy nền ở khay hệ thống trên Windows) và có mạng.
- Mã 6 số hết hạn sau 15 phút và chỉ dùng được 1 lần.
- Trên trình duyệt web (không phải app cài đặt), nếu chưa đặt PIN phụ huynh thì đổi vai trò không cần PIN; phụ huynh vẫn nhận cảnh báo nếu tài khoản con đã kết nối.
- Mỗi con lưu báo cáo của tối đa 5 thiết bị gần nhất.
