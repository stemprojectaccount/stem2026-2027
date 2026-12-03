# Đợt 2: Khách, Bản đồ tri thức kiểu Hành trình, dấu ấn từng tab, kiểm tra câu hỏi

Ngày: 2026-12-02. Nền: bản 1.6.50 (THIET-KE.md). Mẫu tham khảo: `ke-hoach/mau-thiet-ke-10/` (20 mẫu + BANG-PROMPT.md).

## Ý định
App đẹp và hút học sinh THCS hơn nhưng vẫn là MỘT sản phẩm liền khối (người dùng chọn hướng A),
mỗi tab có một "dấu ấn" riêng dễ nhận ra (nghiêng nhẹ về hướng B). Cho dùng không cần Google.
Nội dung học (công thức, đáp án) phải đúng — đây là app cho học sinh và đi thi KHKT.

## Mục tiêu
1. **Khách**: nút "Vào học dạng Khách" ở thẻ "Vào học" của cổng vào (học sinh). Dùng chế độ Khách có sẵn
   (`isGuestSession` / sessionStorage `smartstudy_guest_mode`). Có dòng nhắc ngắn: dữ liệu Khách chỉ lưu trên máy này,
   đăng nhập Google để giữ lâu dài. Khách vẫn đi qua bước chọn chế độ hỗ trợ như học sinh.
2. **Bản đồ tri thức** (`src/components/KnowledgeMap.tsx`) làm lại theo mẫu 04 Hành trình:
   đường chặng uốn lượn dọc, nút chặng 3D kiểu đất sét (mẫu 02: tròn phồng, gờ dưới), đã xong = ✓ xanh lá,
   đang học = ★ vàng phát sáng có nhãn "Bắt đầu", chưa mở = 🔒 xám, rương quà mỗi vài chặng; mascot đi cạnh chặng hiện tại;
   cột phải: Kế hoạch hôm nay + Bảng xếp hạng + Đổi môn học (như ảnh người dùng gửi). Giữ toàn bộ dữ liệu, logic và
   chức năng hiện có của KnowledgeMap.
3. **Dấu ấn từng tab** (mượn đúng thứ hợp, không đổi bố cục khung):
   | Tab | Dấu ấn mượn | Màu nhấn riêng |
   |---|---|---|
   | Trang chủ | 15 Đại dương: bong bóng nổi nhẹ + sóng ngăn cách trong thẻ chào; 11: ngọn lửa chuỗi ngày bập bùng | xanh biển |
   | Bài học | 18 Ánh kim: vệt sáng chạy trên dải bìa khi rê chuột | xanh dương |
   | Luyện đề | 14 Game: thanh XP đầy dần, "COMBO ×n" khi đúng liên tiếp, thông báo "Lên cấp"; 11: pháo giấy khi nộp bài ≥ 80% | vàng cam |
   | Trò chơi | 18 Ánh kim: thẻ game óng ánh nghiêng; 14: sao độ khó | cam san hô |
   | Từ điển | 07 Sổ tay: gọn, yên tĩnh để đọc; 17: từ vừa tra hiện chữ cái lần lượt | xanh lá |
   | Công cụ | giữ nhiều màu gradient (bắt buộc); 20 Nam châm: thẻ hút nhẹ theo chuột | nhiều màu |
   | Hồ sơ | 20: số đếm lên; 18: huy hiệu ánh kim | vàng |
   | Bản đồ tri thức | 04 + 02 (ở trên); 19: nền trời sao rất nhẹ phía sau | xanh trời |
   Mọi hiệu ứng tắt theo công tắc "Hiệu ứng chuyển động" (`useMotionOn()` / `html.ss-effects-off`) và cảm ứng không nghiêng.
4. **Kiểm tra nội dung**: script `scripts/check-questions.mts` (+ `npm run check:questions`) quét các ngân hàng câu hỏi có sẵn:
   `FALLBACK_QUESTIONS_BY_GRADE` + `generatedMathQuestions` (pixelVanguardQuestions.ts), `THCS_KNOWLEDGE`, `bankQuestions`/`EXTRA_RAW`
   (studyGateBank*), dữ liệu game (gameCurriculum, offlineGenerators), bài mẫu `SAMPLE_LESSONS`/`easyLessons`.
   Kiểm: công thức trong `$…$`/`$$…$$` render bằng KaTeX không lỗi; đáp án đúng nằm trong danh sách và chỉ một;
   không lựa chọn trùng/rỗng; tiếng Việt có dấu; câu tính toán đơn giản thì tính lại đáp án (vd. phép tính số, lũy thừa, phân số).
   Câu bị đánh dấu: đọc và sửa tay (sửa dữ liệu, không sửa logic chấm). Có thêm `validatePVMathQuestion` sẵn — dùng lại.

## Không làm
- Không đổi sidebar, thanh trên, khung điều hướng, thứ tự tab.
- Không đổi đăng nhập Google/Firestore; Khách không đồng bộ lên mây.
- Không kiểm tra câu do AI sinh lúc chạy (không có trong code).
- Không build exe/Android. Đưa lên web: hỏi người dùng khi xong.

## Ràng buộc chung (giữ từ đợt 1)
AA tương phản; chế độ tối không ra chữ tối trên nền tối; 390px không tràn ngang; tiếng Việt có dấu, không "&";
không violet/indigo/purple làm màu chính; mascot 3D mềm, không pixel art; không cài thêm thư viện (dùng canvas-confetti, katex có sẵn);
nhãn aria chứa chữ hiển thị; focus thấy rõ; giữ chế độ hỗ trợ (khó nghe/khó vận động).

## Cách làm (đã chọn: A + chút B)
Phương án khác đã cân nhắc: (B) mỗi tab một phong cách hoàn toàn khác — bỏ vì rời rạc, khó bảo trì;
(A thuần) chỉ một phong cách không dấu ấn — người dùng muốn thêm cá tính từng tab.
Thứ tự: 1 Khách → 2 Bản đồ tri thức → 3 Dấu ấn từng tab (mỗi tab một task) → 4 Kiểm tra câu hỏi → kiểm tra tổng → hỏi đưa lên web.

## Đã chốt sau đọc soát (2026-12-02)
- Khách: người dùng đồng ý thêm lại (chế độ bị bỏ tháng 11 chỉ là tạm). Sửa cả comment "No guest mode any more" trong App.tsx.
- [quyết định của Claude] Dữ liệu Khách dùng chung khóa localStorage như trước 11/2026; khi đăng nhập Google thì dữ liệu tài khoản (Firestore) được ưu tiên như đồng bộ hiện nay. Rủi ro đã nói với người dùng: máy dùng chung có thể thấy tiến độ cũ.
- [quyết định của Claude] Bản đồ: chế độ "path" thành Hành trình và là mặc định; giữ chế độ "graph" (d3) để chuyển qua lại; tìm kiếm + bộ lọc giữ trên cùng.
- [quyết định của Claude] Chặng theo từng môn (chọn bằng "Đổi môn học"), sắp theo bài tiên quyết, giữ logic mở/khóa hiện có; ★ = chặng đầu tiên chưa xong.
- [quyết định của Claude] Cột phải dùng lại dữ liệu sẵn có (nhiệm vụ ngày, bảng xếp hạng hiện có); không bịa dữ liệu.
- [quyết định của Claude] Rương quà chỉ là mốc trang trí, không phát thưởng mới.
- [quyết định của Claude] check:questions: lỗi chắc chắn (KaTeX lỗi, đáp án không hợp lệ/không duy nhất, lựa chọn trùng/rỗng, tính lại sai) → exit 1 và phải sửa hết; cảnh báo mềm (thiếu dấu…) chỉ in ra, sửa các câu tiếng Việt sai thật.

## Để người thực hiện tự quyết
Kích thước/thời lượng hiệu ứng (≤ 600ms, nhẹ); số chặng mỗi rương; mức độ sóng/bong bóng; cách tính "COMBO".
