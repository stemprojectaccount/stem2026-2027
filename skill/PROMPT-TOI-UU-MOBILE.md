Lệnh: adapt + harden cho điện thoại (Android là chính). Đọc kỹ SKILL.md (đặc biệt phần layout, states, QA gate) trước khi sửa.

PHẠM VI
- Chỉ sửa giao diện và hành vi hiển thị trên màn hình hẹp (≤ 768px) và trên thiết bị cảm ứng.
- GIỮ NGUYÊN: mọi tính năng, dữ liệu, nội dung chữ, màu thương hiệu, font, logic điểm/XP/xu, và giao diện desktop (≥ 1024px) phải giữ nguyên từng chi tiết.
- Không thêm tính năng mới, không thêm thư viện mới. Dùng đúng stack và token CSS đang có.

LỖI ĐÃ THẤY KHI TEST (khung rộng ~519px)
1. Thanh điều hướng dọc bên trái (~228px) vẫn hiện ở màn hẹp, chiếm gần nửa màn hình; tên mục bị cắt ("Thư viện củ...").
2. Thanh công cụ phía trên có 8 nút xếp một hàng và bị tràn ngang: nút "SmartStudy" bị cắt ở mép phải. Phần lớn là nút chỉ có icon, phải rê chuột mới hiện tooltip; trên điện thoại không rê chuột được.
3. Hiệu ứng "nổi hiện khi di chuột" làm tối toàn trang. Trên màn cảm ứng, trạng thái hover bị kẹt nên trang cứ tối mờ và tooltip vẫn đọng lại sau khi chạm.
4. Tooltip hiện phím tắt (ALT+1, ALT+M...), không có ý nghĩa trên điện thoại.
5. Popup "Tiện ích": có vùng cuộn lồng trong vùng cuộn, thanh cuộn ngang ở phần vũ khí, chip chữ rất nhỏ, khó chạm.
6. Popup đăng nhập: header chật, "SMARTSTUDY AI" xuống dòng, nút "Vào học dạng Khách" bị gãy thành 3 dòng, nội dung phía sau lộ qua.
7. Thẻ "Nhiệm Vụ Hôm Nay" và thẻ bài học trong Thư viện có khoảng trống lớn vô nghĩa. Danh sách nhiệm vụ lúc hiện lúc ẩn tuỳ trạng thái hover.
8. Bộ lọc trong Thư viện (Mức độ, Khối lớp, Trạng thái) chiếm gần hết màn hình đầu, có 3 hàng chip.
9. Chữ phụ quá nhỏ (nhãn ngày T2–CN, "Học gần nhất", chip độ khó) dưới 14px. Tiêu đề breadcrumb bị cắt ("Lộ t...").
10. Link có ?lessonId=... vẫn mở Trang chủ chứ không mở đúng bài học.

YÊU CẦU (R)
R1. Ở ≤ 768px: ẩn thanh bên trái và thay bằng thanh tab dưới đáy, tối đa 5 mục có icon + chữ: Trang chủ, Bài học, Luyện tập, Trò chơi, Thêm. Mục "Thêm" mở một bottom sheet chứa các mục còn lại. Thanh dưới đáy tôn trọng safe-area (env(safe-area-inset-bottom)).
R2. Thanh trên cùng ở ≤ 768px chỉ giữ logo/tiêu đề trang + tối đa 2 nút cần nhất. Các nút còn lại chuyển vào "Thêm". Tuyệt đối không có cuộn ngang ở 320px.
R3. Mọi hiệu ứng hover, spotlight làm tối và tooltip chỉ chạy trong @media (hover: hover) and (pointer: fine). Trên cảm ứng: không làm tối trang, không tooltip, không hiện phím tắt ALT. Nút chỉ có icon phải có aria-label.
R4. Popup và menu trên điện thoại hiện dạng bottom sheet toàn chiều rộng, cao tối đa 85dvh, chỉ một vùng cuộn, nút đóng ≥ 44px, khoá cuộn nền khi mở và đóng được bằng nút Back của Android (history state).
R5. Popup đăng nhập: header một hàng gọn, các nút không gãy chữ, nền phía sau che đặc (không lộ nội dung).
R6. Bỏ khoảng trống thừa trong thẻ. Chiều cao thẻ theo nội dung. Danh sách nhiệm vụ luôn hiện, không phụ thuộc hover.
R7. Bộ lọc Thư viện trên điện thoại: một hàng chip cuộn ngang có snap, hoặc gom vào nút "Bộ lọc" mở bottom sheet. Kết quả bài học phải thấy được ngay màn hình đầu.
R8. Chữ thân ≥ 16px, không chữ nào < 14px, tiêu đề không bị cắt (cho xuống dòng). Mọi vùng chạm ≥ 44×44px, cách nhau ≥ 8px.
R9. Layout một cột ở ≤ 600px, padding ngang 16px. Dùng 100dvh có fallback 100vh, không dùng 100vw. Ảnh/biểu đồ co theo chiều rộng. Biểu đồ không tràn ngang.
R10. Mở link có ?lessonId=... thì vào thẳng bài học đó; không tìm thấy bài thì báo nhẹ và về Thư viện.
R11. Hiệu năng cho máy Android yếu: tắt blur/backdrop-filter và animation nặng khi màn hẹp hoặc prefers-reduced-motion; không animation chạy lặp vô hạn ở nơi học sinh đang đọc.
R12. Thêm <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"> và theme-color nếu chưa có. Ô nhập có font ≥ 16px để Android/iOS không tự phóng to.

KIỂM TRA TRƯỚC KHI GỬI
- Tự kiểm ở 360×640, 390×844, 412×915 (Android phổ biến), 768×1024 và 1366×768.
- Đi qua: Trang chủ, Thư viện, mở một bài học, popup Tiện ích, popup đăng nhập, Flashcard, Trò chơi. Thử bằng chạm và bằng bàn phím.
- Không có cuộn ngang ở bất kỳ màn nào từ 320px. Desktop ≥ 1024px giữ nguyên như cũ.

TRẢ LỜI THEO MẪU
Phạm vi / Giữ nguyên → tối đa 8 gạch đầu dòng thay đổi → code đầy đủ của từng file đã sửa (không dùng "...") → bảng KIỂM TRA YÊU CẦU R1–R12 (xong / một phần / chưa, nằm ở file nào).
