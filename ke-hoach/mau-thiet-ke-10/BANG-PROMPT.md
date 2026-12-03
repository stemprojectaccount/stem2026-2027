# Bảng prompt đổi giao diện SmartStudy

Dùng để chép vào bất kỳ AI lập trình nào nhằm đổi giao diện app SmartStudy theo một trong 20 mẫu (xem ảnh và bản thử trong `index.html`), hoặc trộn ưu điểm của nhiều mẫu.

## 1. Cách dùng

1. Chọn mẫu: mở index.html, bấm bộ lọc “Gọn gàng” hoặc “Nhiều hiệu ứng”, mở thử từng mẫu ở cả máy tính và điện thoại (thu nhỏ cửa sổ). Ở mẫu 11–20 bấm nút “Hiệu ứng: Bật/Tắt” để xem bản tắt hiệu ứng.
2. Chép prompt: bấm “Sao chép prompt” ở mẫu muốn dùng. Nút này chép CẢ khối Bối cảnh dự án, bạn chỉ cần dán vào AI (Claude, ChatGPT, Gemini, Copilot...). Nếu dùng file BANG-PROMPT.md thì nhớ dán thêm khối Bối cảnh dự án ở mục 2.
3. Làm từng phần: nên bảo AI làm Bước 1 + Bước 2 trước (token + Trang chủ), xem kết quả, rồi mới nói “làm tiếp Bước 3”. Muốn làm một tab riêng thì viết: “Chỉ làm tab Từ điển (src/features/dictionary/DictionaryPage.tsx) theo mẫu 15, không động vào file khác.”
4. Bắt AI kiểm tra: thêm câu “Sau khi sửa, chạy npx tsc --noEmit -p . và chụp màn hình ở 1400px và 390px (sáng và tối), gửi ảnh cho tôi trước khi làm tiếp.” Nếu AI không chụp được ảnh thì tự mở app (npm run dev) để xem.
5. Nếu AI làm hỏng: bảo nó “Hoàn tác thay đổi ở file X, giữ nguyên tính năng như trước” hoặc dùng bản sao lưu. Trước khi bắt đầu nên sao lưu thư mục src/.
6. Kiểm tra cuối: bật chế độ Hỗ trợ và tắt “Hiệu ứng chuyển động” trong app để chắc mọi thứ vẫn dùng được; thử trên điện thoại thật.

## 2. Bối cảnh dự án (dán kèm mọi prompt)

```text
BỐI CẢNH DỰ ÁN (đọc kỹ trước khi sửa)
- App: SmartStudy, ứng dụng học tập cho học sinh THCS (lớp 6–9) Việt Nam. Toàn bộ chữ hiển thị là tiếng Việt có dấu.
- Công nghệ: React 19 + Vite + Tailwind CSS v4 + TypeScript. Không thêm thư viện giao diện hay thư viện hiệu ứng mới nếu không thật cần.
- File chính:
  - src/App.tsx: khung app (thanh bên, thanh trên cùng, chuyển tab). File RẤT LỚN (~340 KB): tìm đúng đoạn cần sửa rồi sửa từng đoạn, không viết lại cả file, không đọc cả file một lần.
  - src/components/Dashboard.tsx: Trang chủ.
  - src/components/FullScreenAuthPortal.tsx: màn đăng nhập.
  - src/components/QuizArena.tsx (Luyện đề), src/components/GameHub.tsx (Trò chơi), src/components/Profile.tsx (Hồ sơ), src/features/dictionary/DictionaryPage.tsx (Từ điển), src/features/tools/ToolsHub.tsx (Công cụ).
  - src/index.css: biến màu (token) và các lớp tiện ích dùng chung.
- Đồ dùng chung có sẵn, hãy dùng lại thay vì tự viết mới: lớp .ss-card (thẻ), .ss-press (hiệu ứng nhấn), component TiltCard (thẻ nghiêng), hook useMotionOn() trong src/lib/motionPref.ts (cho biết người dùng có bật hiệu ứng hay không).
- Quy tắc bắt buộc:
  1. Giữ nguyên MỌI tính năng, hàm xử lý (onClick, state, gọi API), dữ liệu và câu chữ. Chỉ đổi giao diện.
  2. KHÔNG đổi cấu trúc thanh bên, thanh trên cùng và điều hướng (vị trí, thứ tự, số mục) trừ khi tôi yêu cầu. Chỉ đổi màu, bo góc, bóng, chữ của chúng.
  3. Giữ chế độ Hỗ trợ (accessibility/support mode) cho học sinh khiếm thính và khó khăn vận động: nút to, chữ rõ, không phụ thuộc âm thanh, không bắt kéo thả chính xác.
  4. Mọi chuyển động phải tắt được: tôn trọng cài đặt "Hiệu ứng chuyển động" của app (useMotionOn()) VÀ prefers-reduced-motion. Khi tắt, nội dung vẫn hiện đầy đủ, không ẩn gì sau hiệu ứng.
  5. Độ tương phản chữ đạt chuẩn AA (≥ 4.5:1 với chữ thường, ≥ 3:1 với chữ to). Chữ trên nền trắng dùng #0f766e chứ không dùng #0d9488.
  6. Không dùng pixel art. Linh vật (cá voi Sami) giữ phong cách 3D mềm.
  7. Không dùng tím/chàm (violet, indigo, purple) làm màu chính.
  8. Trang Công cụ (ToolsHub) phải giữ nhiều màu sắc như hiện tại, không làm phẳng thành một màu.
  9. Kiểm tra ở chiều rộng 1400px (máy tính) và 390px (điện thoại): không tràn ngang, không chữ bị che. Chế độ tối (dark mode) vẫn đọc rõ.
  10. Làm xong mỗi bước thì chạy "npx tsc --noEmit -p ." để chắc không lỗi kiểu, rồi báo lại cho tôi đã sửa file nào.
```

## 3. 20 mẫu thiết kế

### Mẫu 01 · Bento gọn gàng

![Mẫu 01](thumb-01.png)

- **File xem thử:** `mau-01-bento.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Lưới ô kiểu bento, thanh bên trái, nền trắng và bạc hà, màu teal hiện tại của SmartStudy. An toàn, rõ ràng, dễ làm nhất.
- **Bảng màu:** Teal chữ/menu `#0f766e`, Nút chính `#0d9488`, Teal đậm `#134e4a`, Vàng nhấn `#fbbf24`, Nền bạc hà `#f0fdfa`, Viền `#ccfbf1`, Viền 2 `#b2ebe2`, Chữ `#12302d`, Chữ phụ `#46615e`, Thẻ `#ffffff`
- **Chữ:** Be Vietnam Pro (400–800) cho cả tiêu đề và nội dung.
- **Bố cục:** Thanh bên trái cố định; vùng chính là lưới bento nhiều ô kích thước khác nhau: ô lớn cho bài đang học + lời chào, hàng 4 ô chỉ số, ô môn học, ô kế hoạch, ô xếp hạng. Khoảng cách đều 16–20px.
- **Thành phần:** Thẻ: nền trắng, viền 1px #ccfbf1, bo 18–20px, bóng rất nhẹ. Nút chính: nền #0f766e chữ trắng, bo 12px; nút phụ: viền teal. Chip: nền #f0fdfa chữ #0f766e. Thanh tiến độ: cao 8px, bo tròn, nền #ccfbf1, phần đã xong #0d9488. Điều hướng: mục đang chọn nền teal nhạt, chữ teal đậm.
- **Chuyển động:** Gần như không có chuyển động: chỉ hover nâng thẻ 2px trong 0.2s. Tắt bằng prefers-reduced-motion / useMotionOn().

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 01 “Bento gọn gàng” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-01-bento.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 01
- Phong cách: Lưới ô kiểu bento, thanh bên trái, nền trắng và bạc hà, màu teal hiện tại của SmartStudy. An toàn, rõ ràng, dễ làm nhất.
- Bảng màu (hex): Teal chữ/menu #0f766e; Nút chính #0d9488; Teal đậm #134e4a; Vàng nhấn #fbbf24; Nền bạc hà #f0fdfa; Viền #ccfbf1; Viền 2 #b2ebe2; Chữ #12302d; Chữ phụ #46615e; Thẻ #ffffff.
- Chữ: Be Vietnam Pro (400–800) cho cả tiêu đề và nội dung.
- Bố cục: Thanh bên trái cố định; vùng chính là lưới bento nhiều ô kích thước khác nhau: ô lớn cho bài đang học + lời chào, hàng 4 ô chỉ số, ô môn học, ô kế hoạch, ô xếp hạng. Khoảng cách đều 16–20px.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: nền trắng, viền 1px #ccfbf1, bo 18–20px, bóng rất nhẹ. Nút chính: nền #0f766e chữ trắng, bo 12px; nút phụ: viền teal. Chip: nền #f0fdfa chữ #0f766e. Thanh tiến độ: cao 8px, bo tròn, nền #ccfbf1, phần đã xong #0d9488. Điều hướng: mục đang chọn nền teal nhạt, chữ teal đậm.
- Chuyển động: Gần như không có chuyển động: chỉ hover nâng thẻ 2px trong 0.2s. Tắt bằng prefers-reduced-motion / useMotionOn().

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 01. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 01. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 01. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 01, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 02 · Đất sét 3D

![Mẫu 02](thumb-02.png)

- **File xem thử:** `mau-02-dat-set-3d.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Khối phồng mềm như đất sét (claymorphism), nút lún xuống khi nhấn, hợp với cá voi 3D.
- **Bảng màu:** Nền `#e6f7f3`, Chữ `#134e4a`, Chữ phụ `#3f5f5b`, Teal `#0f766e`, Teal sáng (gradient nút) `#2dd4bf`, Vàng `#fbbf24`, Thẻ bài `#fff7dc`
- **Chữ:** Baloo 2 (600–800) cho tiêu đề và số; Nunito (500–800) cho nội dung.
- **Bố cục:** Thanh điều hướng dạng viên thuốc nổi ở trên; ô chào lớn với cá voi bên phải; hàng 4 chỉ số tròn; môn học bên trái, kế hoạch + xếp hạng bên phải.
- **Thành phần:** Thẻ: bo 32px, bóng ngoài 12px 14px 30px + bóng trong sáng/tối tạo độ phồng. Nút chính: gradient #2dd4bf→#0f766e, bóng trong đáy rgba(0,0,0,.18), nhấn thì translateY(1px) scale(.97). Chỉ số: quả cầu tròn có bóng trong. Thanh tiến độ: rãnh lõm (bóng trong) cao 18px. Môn học: ô màu pastel bo 26px.
- **Chuyển động:** Cá voi nhấp nhô (bob 4s ease-in-out). Hover nâng 3px, nhấn lún. Tắt: bỏ animation và transition.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 02 “Đất sét 3D” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-02-dat-set-3d.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 02
- Phong cách: Khối phồng mềm như đất sét (claymorphism), nút lún xuống khi nhấn, hợp với cá voi 3D.
- Bảng màu (hex): Nền #e6f7f3; Chữ #134e4a; Chữ phụ #3f5f5b; Teal #0f766e; Teal sáng (gradient nút) #2dd4bf; Vàng #fbbf24; Thẻ bài #fff7dc.
- Chữ: Baloo 2 (600–800) cho tiêu đề và số; Nunito (500–800) cho nội dung.
- Bố cục: Thanh điều hướng dạng viên thuốc nổi ở trên; ô chào lớn với cá voi bên phải; hàng 4 chỉ số tròn; môn học bên trái, kế hoạch + xếp hạng bên phải.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: bo 32px, bóng ngoài 12px 14px 30px + bóng trong sáng/tối tạo độ phồng. Nút chính: gradient #2dd4bf→#0f766e, bóng trong đáy rgba(0,0,0,.18), nhấn thì translateY(1px) scale(.97). Chỉ số: quả cầu tròn có bóng trong. Thanh tiến độ: rãnh lõm (bóng trong) cao 18px. Môn học: ô màu pastel bo 26px.
- Chuyển động: Cá voi nhấp nhô (bob 4s ease-in-out). Hover nâng 3px, nhấn lún. Tắt: bỏ animation và transition.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 02. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 02. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 02. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 02, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 03 · Kính mờ

![Mẫu 03](thumb-03.png)

- **File xem thử:** `mau-03-kinh-mo.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Các tấm kính mờ (glassmorphism) nổi trên nền gradient xanh ngọc, xanh trời và vàng chuyển động chậm.
- **Bảng màu:** Chữ `#0b3b37`, Chữ phụ `#2f5753`, Kính `rgba(255,255,255,.58)`, Viền kính `rgba(255,255,255,.75)`, Nền xanh ngọc `#2dd4bf`, Nền trời `#38bdf8`, Nền vàng `#fde047`
- **Chữ:** Lexend (300–700).
- **Bố cục:** Nền gradient toàn màn hình; các tấm kính xếp lưới 2 cột: lời chào + bài đang học, chỉ số, môn học, kế hoạch, xếp hạng.
- **Thành phần:** Thẻ: nền rgba(255,255,255,.58), backdrop-filter: blur(18px), viền 1px trắng 75%, bo 24px. Nút: viên thuốc bo 999px, nút chính teal đậm chữ trắng. Chip và thanh tiến độ bo tròn hoàn toàn. Lưu ý chữ phải đậm màu (#0b3b37) để đủ tương phản trên kính.
- **Chuyển động:** Các mảng màu nền trôi rất chậm (drift 18s, mờ 70px, alternate). Tắt: nền đứng yên.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 03 “Kính mờ” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-03-kinh-mo.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 03
- Phong cách: Các tấm kính mờ (glassmorphism) nổi trên nền gradient xanh ngọc, xanh trời và vàng chuyển động chậm.
- Bảng màu (hex): Chữ #0b3b37; Chữ phụ #2f5753; Kính rgba(255,255,255,.58); Viền kính rgba(255,255,255,.75); Nền xanh ngọc #2dd4bf; Nền trời #38bdf8; Nền vàng #fde047.
- Chữ: Lexend (300–700).
- Bố cục: Nền gradient toàn màn hình; các tấm kính xếp lưới 2 cột: lời chào + bài đang học, chỉ số, môn học, kế hoạch, xếp hạng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: nền rgba(255,255,255,.58), backdrop-filter: blur(18px), viền 1px trắng 75%, bo 24px. Nút: viên thuốc bo 999px, nút chính teal đậm chữ trắng. Chip và thanh tiến độ bo tròn hoàn toàn. Lưu ý chữ phải đậm màu (#0b3b37) để đủ tương phản trên kính.
- Chuyển động: Các mảng màu nền trôi rất chậm (drift 18s, mờ 70px, alternate). Tắt: nền đứng yên.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 03. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 03. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 03. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 03, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 04 · Hành trình

![Mẫu 04](thumb-04.png)

- **File xem thử:** `mau-04-hanh-trinh.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Bài học là các chặng trên một con đường, có rương quà giữa đường, kiểu Duolingo. Rất “game”.
- **Bảng màu:** Chữ `#1f2d2b`, Chữ phụ `#4b5d5a`, Viền `#dbe7e4`, Teal `#0d9488`, Teal đậm (bóng nút) `#0b6b63`, Vàng `#fbbf24`, Vàng đậm `#c98a06`
- **Chữ:** Baloo 2 (600–800) tiêu đề; Nunito (600–900) nội dung.
- **Bố cục:** Cột giữa là con đường uốn lượn với các nút chặng tròn (đã xong / đang học / khóa), rương quà giữa đường; cột phải là chỉ số, kế hoạch, xếp hạng.
- **Thành phần:** Nút chặng: tròn 64–72px, có bóng đặc phía dưới (0 6px 0 màu đậm). Nút chính: nền teal, bóng đặc #0b6b63, nhấn thì lún. Thẻ: trắng, viền 2px #dbe7e4, bo 18px. Thanh tiến độ dày 14px bo tròn.
- **Chuyển động:** Bong bóng lời nhắn cạnh chặng hiện tại nhảy nhẹ (hop). Tắt: đứng yên.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 04 “Hành trình” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-04-hanh-trinh.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 04
- Phong cách: Bài học là các chặng trên một con đường, có rương quà giữa đường, kiểu Duolingo. Rất “game”.
- Bảng màu (hex): Chữ #1f2d2b; Chữ phụ #4b5d5a; Viền #dbe7e4; Teal #0d9488; Teal đậm (bóng nút) #0b6b63; Vàng #fbbf24; Vàng đậm #c98a06.
- Chữ: Baloo 2 (600–800) tiêu đề; Nunito (600–900) nội dung.
- Bố cục: Cột giữa là con đường uốn lượn với các nút chặng tròn (đã xong / đang học / khóa), rương quà giữa đường; cột phải là chỉ số, kế hoạch, xếp hạng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Nút chặng: tròn 64–72px, có bóng đặc phía dưới (0 6px 0 màu đậm). Nút chính: nền teal, bóng đặc #0b6b63, nhấn thì lún. Thẻ: trắng, viền 2px #dbe7e4, bo 18px. Thanh tiến độ dày 14px bo tròn.
- Chuyển động: Bong bóng lời nhắn cạnh chặng hiện tại nhảy nhẹ (hop). Tắt: đứng yên.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 04. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 04. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 04. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 04, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 05 · Tạp chí

![Mẫu 05](thumb-05.png)

- **File xem thử:** `mau-05-tap-chi.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Trình bày như trang báo: chữ có chân lớn, đường kẻ cột, chữ cái đầu to. Sang trọng, khác biệt.
- **Bảng màu:** Giấy `#faf7f0`, Mực `#171614`, Chữ phụ `#55524c`, Đường kẻ `#1f1e1b`, Teal `#0f5e57`, Vàng mù tạt `#e8b931`
- **Chữ:** Playfair Display (600–800, có nghiêng) cho tiêu đề; Inter (400–700) cho nội dung.
- **Bố cục:** Đầu trang kiểu tên báo; lưới cột ngăn bằng đường kẻ đen mảnh; bài đang học là “bài báo chính” với chữ cái đầu lớn; chỉ số và xếp hạng là các cột tin nhỏ.
- **Thành phần:** Gần như không bo góc (0–4px), không bóng; phân tách bằng đường kẻ 1px. Nút: chữ in hoa nhỏ, viền đen, nút chính nền mực chữ giấy. Chip: chữ nghiêng nhỏ.
- **Chuyển động:** Không có chuyển động, chỉ gạch chân khi hover.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 05 “Tạp chí” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-05-tap-chi.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 05
- Phong cách: Trình bày như trang báo: chữ có chân lớn, đường kẻ cột, chữ cái đầu to. Sang trọng, khác biệt.
- Bảng màu (hex): Giấy #faf7f0; Mực #171614; Chữ phụ #55524c; Đường kẻ #1f1e1b; Teal #0f5e57; Vàng mù tạt #e8b931.
- Chữ: Playfair Display (600–800, có nghiêng) cho tiêu đề; Inter (400–700) cho nội dung.
- Bố cục: Đầu trang kiểu tên báo; lưới cột ngăn bằng đường kẻ đen mảnh; bài đang học là “bài báo chính” với chữ cái đầu lớn; chỉ số và xếp hạng là các cột tin nhỏ.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Gần như không bo góc (0–4px), không bóng; phân tách bằng đường kẻ 1px. Nút: chữ in hoa nhỏ, viền đen, nút chính nền mực chữ giấy. Chip: chữ nghiêng nhỏ.
- Chuyển động: Không có chuyển động, chỉ gạch chân khi hover.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 05. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 05. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 05. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 05, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 06 · Học đêm

![Mẫu 06](thumb-06.png)

- **File xem thử:** `mau-06-hoc-dem.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Chế độ tối dịu mắt, ánh xanh ngọc phát sáng nhẹ, vòng tiến độ và đồng hồ tập trung 25 phút.
- **Bảng màu:** Nền `#06161a`, Tấm `#0c252b`, Tấm 2 `#10313a`, Viền `#1d4650`, Chữ `#e6fffb`, Chữ phụ `#9cc4bf`, Xanh ngọc sáng `#5eead4`, Xanh chanh `#bef264`, Vàng `#fcd34d`
- **Chữ:** Space Grotesk (400–700).
- **Bố cục:** Thanh bên tối; vùng chính có vòng tiến độ lớn, đồng hồ Pomodoro 25 phút, lưới môn học, kế hoạch và xếp hạng ở cột phải.
- **Thành phần:** Thẻ: nền #0c252b, viền 1px #1d4650, bo 14–18px. Nút chính: nền #5eead4 chữ tối. Thanh/vòng tiến độ: màu #5eead4 có box-shadow phát sáng. Chip: viền sáng mờ.
- **Chuyển động:** Nền có các chấm sao nhỏ nhấp nháy nhẹ (tw). Tắt: sao đứng yên.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 06 “Học đêm” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-06-hoc-dem.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 06
- Phong cách: Chế độ tối dịu mắt, ánh xanh ngọc phát sáng nhẹ, vòng tiến độ và đồng hồ tập trung 25 phút.
- Bảng màu (hex): Nền #06161a; Tấm #0c252b; Tấm 2 #10313a; Viền #1d4650; Chữ #e6fffb; Chữ phụ #9cc4bf; Xanh ngọc sáng #5eead4; Xanh chanh #bef264; Vàng #fcd34d.
- Chữ: Space Grotesk (400–700).
- Bố cục: Thanh bên tối; vùng chính có vòng tiến độ lớn, đồng hồ Pomodoro 25 phút, lưới môn học, kế hoạch và xếp hạng ở cột phải.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: nền #0c252b, viền 1px #1d4650, bo 14–18px. Nút chính: nền #5eead4 chữ tối. Thanh/vòng tiến độ: màu #5eead4 có box-shadow phát sáng. Chip: viền sáng mờ.
- Chuyển động: Nền có các chấm sao nhỏ nhấp nháy nhẹ (tw). Tắt: sao đứng yên.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 06. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 06. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 06. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 06, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 07 · Sổ tay tối giản

![Mẫu 07](thumb-07.png)

- **File xem thử:** `mau-07-so-tay.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Giống Notion: trang trắng, ảnh bìa, thuộc tính, khối ghi chú, danh sách việc và bảng. Tập trung vào chữ.
- **Bảng màu:** Chữ `#2f3437`, Chữ phụ `#62676b`, Chữ mờ `#8b9094`, Đường kẻ `#e9e9e7`, Thanh bên `#f7f7f5`, Hover `#efefed`, Teal `#0f766e`, Nền teal nhạt `#e7f5f2`, Nền vàng nhạt `#fbf3db`
- **Chữ:** Inter (400–700).
- **Bố cục:** Thanh bên xám nhạt dạng cây trang; trang chính có ảnh bìa mỏng, biểu tượng trang, tiêu đề lớn, dòng thuộc tính, khối ghi chú (callout), danh sách việc có ô tích, bảng môn học.
- **Thành phần:** Bo góc nhỏ 4–6px, không bóng. Nút: chữ, nền xám nhạt khi hover. Callout nền #e7f5f2. Bảng có đường kẻ #e9e9e7.
- **Chuyển động:** Không có chuyển động.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 07 “Sổ tay tối giản” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-07-so-tay.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 07
- Phong cách: Giống Notion: trang trắng, ảnh bìa, thuộc tính, khối ghi chú, danh sách việc và bảng. Tập trung vào chữ.
- Bảng màu (hex): Chữ #2f3437; Chữ phụ #62676b; Chữ mờ #8b9094; Đường kẻ #e9e9e7; Thanh bên #f7f7f5; Hover #efefed; Teal #0f766e; Nền teal nhạt #e7f5f2; Nền vàng nhạt #fbf3db.
- Chữ: Inter (400–700).
- Bố cục: Thanh bên xám nhạt dạng cây trang; trang chính có ảnh bìa mỏng, biểu tượng trang, tiêu đề lớn, dòng thuộc tính, khối ghi chú (callout), danh sách việc có ô tích, bảng môn học.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Bo góc nhỏ 4–6px, không bóng. Nút: chữ, nền xám nhạt khi hover. Callout nền #e7f5f2. Bảng có đường kẻ #e9e9e7.
- Chuyển động: Không có chuyển động.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 07. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 07. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 07. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 07, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 08 · Thẻ xếp chồng

![Mẫu 08](thumb-08.png)

- **File xem thử:** `mau-08-the-xep-chong.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Thiết kế cho điện thoại trước: chồng thẻ bài học, môn học cuộn ngang, thanh điều hướng ở đáy.
- **Bảng màu:** Chữ `#123f3b`, Chữ phụ `#456b67`, Teal `#0f766e`, Vàng `#fcd34d`, Trời `#bae6fd`, Bạc hà `#ccfbf1`, Nền `#f6fbf9`
- **Chữ:** Quicksand (500–700).
- **Bố cục:** Một cột hẹp ở giữa: chồng 3 thẻ bài học lệch nhau, hàng môn học cuộn ngang, chỉ số dạng chip, kế hoạch, xếp hạng. Trên máy tính căn giữa như khung điện thoại rộng.
- **Thành phần:** Thẻ bo 22–28px, màu pastel, thẻ sau thu nhỏ và lệch xuống. Nút viên thuốc. Chip bo 999px.
- **Chuyển động:** Ít chuyển động; vuốt thẻ (nếu làm) phải có nút thay thế cho học sinh khó vận động.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 08 “Thẻ xếp chồng” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-08-the-xep-chong.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 08
- Phong cách: Thiết kế cho điện thoại trước: chồng thẻ bài học, môn học cuộn ngang, thanh điều hướng ở đáy.
- Bảng màu (hex): Chữ #123f3b; Chữ phụ #456b67; Teal #0f766e; Vàng #fcd34d; Trời #bae6fd; Bạc hà #ccfbf1; Nền #f6fbf9.
- Chữ: Quicksand (500–700).
- Bố cục: Một cột hẹp ở giữa: chồng 3 thẻ bài học lệch nhau, hàng môn học cuộn ngang, chỉ số dạng chip, kế hoạch, xếp hạng. Trên máy tính căn giữa như khung điện thoại rộng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ bo 22–28px, màu pastel, thẻ sau thu nhỏ và lệch xuống. Nút viên thuốc. Chip bo 999px.
- Chuyển động: Ít chuyển động; vuốt thẻ (nếu làm) phải có nút thay thế cho học sinh khó vận động.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 08. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 08. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 08. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 08, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 09 · Bảng số liệu

![Mẫu 09](thumb-09.png)

- **File xem thử:** `mau-09-bang-so-lieu.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Bảng điều khiển có biểu đồ cột số phút học mỗi ngày, biểu đồ tròn theo môn và chỉ số tăng trưởng.
- **Bảng màu:** Chữ `#0f2a33`, Chữ phụ `#4f6670`, Viền `#e1ebee`, Nền `#f2f7f8`, Teal đậm `#134e4a`, Teal `#0d9488`, Trời `#0284c7`, Hổ phách `#f59e0b`
- **Chữ:** Montserrat (500–800).
- **Bố cục:** Thanh bên tối teal đậm; hàng thẻ KPI có mũi tên tăng/giảm; biểu đồ cột 7 ngày, biểu đồ tròn theo môn; bảng kế hoạch và xếp hạng.
- **Thành phần:** Thẻ trắng viền #e1ebee bo 10–14px. Số liệu to đậm. Biểu đồ dùng màu teal/trời/hổ phách. Nút nhỏ gọn bo 8px.
- **Chuyển động:** Không có chuyển động (có thể cho cột biểu đồ mọc lên 0.6s khi bật hiệu ứng).

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 09 “Bảng số liệu” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-09-bang-so-lieu.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 09
- Phong cách: Bảng điều khiển có biểu đồ cột số phút học mỗi ngày, biểu đồ tròn theo môn và chỉ số tăng trưởng.
- Bảng màu (hex): Chữ #0f2a33; Chữ phụ #4f6670; Viền #e1ebee; Nền #f2f7f8; Teal đậm #134e4a; Teal #0d9488; Trời #0284c7; Hổ phách #f59e0b.
- Chữ: Montserrat (500–800).
- Bố cục: Thanh bên tối teal đậm; hàng thẻ KPI có mũi tên tăng/giảm; biểu đồ cột 7 ngày, biểu đồ tròn theo môn; bảng kế hoạch và xếp hạng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ trắng viền #e1ebee bo 10–14px. Số liệu to đậm. Biểu đồ dùng màu teal/trời/hổ phách. Nút nhỏ gọn bo 8px.
- Chuyển động: Không có chuyển động (có thể cho cột biểu đồ mọc lên 0.6s khi bật hiệu ứng).

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 09. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 09. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 09. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 09, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 10 · Sách truyện

![Mẫu 10](thumb-10.png)

- **File xem thử:** `mau-10-truyen-tranh.html`
- **Nhóm:** Gọn gàng
- **Phong cách:** Cuốn sách mở trên giấy cũ: chữ viết tay, băng dính, tem tròn, giấy kẻ dòng và ruy băng xếp hạng.
- **Bảng màu:** Giấy `#fbf5e6`, Giấy 2 `#f6ecd3`, Mực nâu `#3a2e1f`, Chữ phụ `#5f4f3a`, Teal `#0f6b63`, Teal nhạt `#bfe6de`, Vàng `#f6c445`, Vàng nhạt `#fbe3a0`, Hồng đất `#f4b9a0`
- **Chữ:** Patrick Hand cho tiêu đề viết tay (kiểm tra kỹ dấu tiếng Việt, nếu thiếu dấu thì thay bằng Mali); Lora (500–700) cho nội dung.
- **Bố cục:** Hai trang sách mở: trang trái lời chào + bài đang học, trang phải kế hoạch trên giấy kẻ dòng; tem tròn cho chỉ số; ruy băng cho xếp hạng.
- **Thành phần:** Viền nét đứt, băng dính bán trong suốt, tem bo tròn lượn sóng. Nút như nhãn giấy. Bo góc nhỏ, bóng giấy mềm.
- **Chuyển động:** Không có chuyển động.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 10 “Sách truyện” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-10-truyen-tranh.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 10
- Phong cách: Cuốn sách mở trên giấy cũ: chữ viết tay, băng dính, tem tròn, giấy kẻ dòng và ruy băng xếp hạng.
- Bảng màu (hex): Giấy #fbf5e6; Giấy 2 #f6ecd3; Mực nâu #3a2e1f; Chữ phụ #5f4f3a; Teal #0f6b63; Teal nhạt #bfe6de; Vàng #f6c445; Vàng nhạt #fbe3a0; Hồng đất #f4b9a0.
- Chữ: Patrick Hand cho tiêu đề viết tay (kiểm tra kỹ dấu tiếng Việt, nếu thiếu dấu thì thay bằng Mali); Lora (500–700) cho nội dung.
- Bố cục: Hai trang sách mở: trang trái lời chào + bài đang học, trang phải kế hoạch trên giấy kẻ dòng; tem tròn cho chỉ số; ruy băng cho xếp hạng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Viền nét đứt, băng dính bán trong suốt, tem bo tròn lượn sóng. Nút như nhãn giấy. Bo góc nhỏ, bóng giấy mềm.
- Chuyển động: Không có chuyển động.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 10. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 10. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 10. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 10, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 11 · Pháo giấy thưởng

![Mẫu 11](thumb-11.png)

- **File xem thử:** `mau-11-phao-giay.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Vui, rực rỡ, thưởng ngay khi học: bấm “Học tiếp” là pháo giấy nổ tung, hiện thẻ “+30 XP”, ngọn lửa chuỗi ngày bập bùng, tích xong việc cũng có pháo nhỏ.
- **Bảng màu:** Chữ/teal đậm `#134e4a`, Chữ phụ `#3d5c58`, Teal `#0f766e`, Nút phụ `#0d9488`, Vàng `#fbbf24`, Vàng nhạt `#fef3c7`, Cam lửa `#fb923c`, Cam đậm (số chuỗi) `#c2410c`, Nền bạc hà `#f0fdfa`, Viền `#ccfbf1`
- **Chữ:** Baloo 2 (600–800) tiêu đề, số; Quicksand (500–700) nội dung.
- **Bố cục:** Ô chào rộng 3 cột: trái là lời chào + thẻ bài viền nét đứt, giữa là ngọn lửa chuỗi 12 ngày + 7 chấm ngày trong tuần, phải là cá voi vui mừng. Dưới: 4 chỉ số, môn học (2/3) + kế hoạch và xếp hạng bục 1-2-3 (1/3).
- **Thành phần:** Thẻ: trắng, viền 2px #ccfbf1, bo 28px, bóng teal mềm. Nút chính: nền #0f766e, bóng đặc 0 6px 0 #134e4a, nhấn thì lún 4px; có vòng sáng vàng tỏa ra. Việc trong kế hoạch là nút bấm được (aria-pressed). Chip XP nền #fef3c7 chữ #713f12. Thanh tiến độ: sọc chéo teal chạy. Bục xếp hạng có vương miện.
- **Chuyển động:** Pháo giấy vẽ bằng canvas (khoảng 140 mảnh, rơi theo trọng lực, ~2.5s) khi bấm Học tiếp và khi tích việc; thẻ thưởng bật vào bằng cubic-bezier(.3,1.6,.5,1) 0.45s, tự ẩn sau 2.2s; ngọn lửa SVG 3 lớp lay 0.6–1.1s; cá voi nhảy mỗi 2.6s; nút chính phát vòng sáng 2.2s; chữ “+15 XP” bay lên 1s. Tắt: không tạo pháo, không chạy keyframes; thẻ thưởng vẫn hiện (không động) để học sinh vẫn biết đã được cộng XP.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 11 “Pháo giấy thưởng” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-11-phao-giay.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 11
- Phong cách: Vui, rực rỡ, thưởng ngay khi học: bấm “Học tiếp” là pháo giấy nổ tung, hiện thẻ “+30 XP”, ngọn lửa chuỗi ngày bập bùng, tích xong việc cũng có pháo nhỏ.
- Bảng màu (hex): Chữ/teal đậm #134e4a; Chữ phụ #3d5c58; Teal #0f766e; Nút phụ #0d9488; Vàng #fbbf24; Vàng nhạt #fef3c7; Cam lửa #fb923c; Cam đậm (số chuỗi) #c2410c; Nền bạc hà #f0fdfa; Viền #ccfbf1.
- Chữ: Baloo 2 (600–800) tiêu đề, số; Quicksand (500–700) nội dung.
- Bố cục: Ô chào rộng 3 cột: trái là lời chào + thẻ bài viền nét đứt, giữa là ngọn lửa chuỗi 12 ngày + 7 chấm ngày trong tuần, phải là cá voi vui mừng. Dưới: 4 chỉ số, môn học (2/3) + kế hoạch và xếp hạng bục 1-2-3 (1/3).
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: trắng, viền 2px #ccfbf1, bo 28px, bóng teal mềm. Nút chính: nền #0f766e, bóng đặc 0 6px 0 #134e4a, nhấn thì lún 4px; có vòng sáng vàng tỏa ra. Việc trong kế hoạch là nút bấm được (aria-pressed). Chip XP nền #fef3c7 chữ #713f12. Thanh tiến độ: sọc chéo teal chạy. Bục xếp hạng có vương miện.
- Chuyển động: Pháo giấy vẽ bằng canvas (khoảng 140 mảnh, rơi theo trọng lực, ~2.5s) khi bấm Học tiếp và khi tích việc; thẻ thưởng bật vào bằng cubic-bezier(.3,1.6,.5,1) 0.45s, tự ẩn sau 2.2s; ngọn lửa SVG 3 lớp lay 0.6–1.1s; cá voi nhảy mỗi 2.6s; nút chính phát vòng sáng 2.2s; chữ “+15 XP” bay lên 1s. Tắt: không tạo pháo, không chạy keyframes; thẻ thưởng vẫn hiện (không động) để học sinh vẫn biết đã được cộng XP.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 11. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 11. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 11. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 11, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 12 · Chiều sâu 3D

![Mẫu 12](thumb-12.png)

- **File xem thử:** `mau-12-chieu-sau-3d.html`
- **Nhóm:** Gọn gàng · Nhiều hiệu ứng
- **Phong cách:** Sân khấu 3D: các lớp nghiêng nhẹ theo chuột, cá voi bay phía trước ô chào, khối cầu và vòng tròn 3D trôi ở các độ sâu khác nhau phía sau.
- **Bảng màu:** Chữ `#0c3a44`, Chữ phụ `#3b5f66`, Teal `#0f766e`, Xanh biển `#0e7490`, Xanh trời đậm `#0369a1`, Vàng `#fbbf24`, Nền trên `#d9f4ff`, Nền dưới `#effcf8`, Viền `#cdeef0`
- **Chữ:** Lexend (400–800).
- **Bố cục:** Ô chào là khối gradient teal→xanh biển (chữ trắng) với cá voi lớn bên phải nổi ra trước (translateZ) và 2 nhãn nổi “🔥 12 ngày”, “⭐ +30 XP hôm nay”. Dưới: 4 chỉ số, môn học + cột phải kế hoạch và bục xếp hạng có cột cao thấp nổi khác nhau.
- **Thành phần:** Thẻ: trắng bo 26px, bóng sâu 0 30px 50px -30px. Phần tử con nổi lên bằng translateZ(20–40px), cha có transform-style: preserve-3d và perspective 1400px. Nút chính: vàng #fbbf24 chữ #3b2a00. Nhãn nổi: trắng bo 14px bóng đậm. Ô môn học khi hover nổi lên translateZ(40px) rotateX(8deg).
- **Chuyển động:** Cả sân khấu xoay tối đa rotateX 3° và rotateY 4° theo vị trí chuột (transition 0.25s ease-out); khi không có chuột (điện thoại) thì lắc nhẹ tự động theo hàm sin; khối nền dịch theo chuột với hệ số độ sâu khác nhau; cá voi lơ lửng 5s. Tắt: transform về none, nền đứng yên. Có thể dùng component TiltCard có sẵn cho từng thẻ.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 12 “Chiều sâu 3D” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-12-chieu-sau-3d.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 12
- Phong cách: Sân khấu 3D: các lớp nghiêng nhẹ theo chuột, cá voi bay phía trước ô chào, khối cầu và vòng tròn 3D trôi ở các độ sâu khác nhau phía sau.
- Bảng màu (hex): Chữ #0c3a44; Chữ phụ #3b5f66; Teal #0f766e; Xanh biển #0e7490; Xanh trời đậm #0369a1; Vàng #fbbf24; Nền trên #d9f4ff; Nền dưới #effcf8; Viền #cdeef0.
- Chữ: Lexend (400–800).
- Bố cục: Ô chào là khối gradient teal→xanh biển (chữ trắng) với cá voi lớn bên phải nổi ra trước (translateZ) và 2 nhãn nổi “🔥 12 ngày”, “⭐ +30 XP hôm nay”. Dưới: 4 chỉ số, môn học + cột phải kế hoạch và bục xếp hạng có cột cao thấp nổi khác nhau.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: trắng bo 26px, bóng sâu 0 30px 50px -30px. Phần tử con nổi lên bằng translateZ(20–40px), cha có transform-style: preserve-3d và perspective 1400px. Nút chính: vàng #fbbf24 chữ #3b2a00. Nhãn nổi: trắng bo 14px bóng đậm. Ô môn học khi hover nổi lên translateZ(40px) rotateX(8deg).
- Chuyển động: Cả sân khấu xoay tối đa rotateX 3° và rotateY 4° theo vị trí chuột (transition 0.25s ease-out); khi không có chuột (điện thoại) thì lắc nhẹ tự động theo hàm sin; khối nền dịch theo chuột với hệ số độ sâu khác nhau; cá voi lơ lửng 5s. Tắt: transform về none, nền đứng yên. Có thể dùng component TiltCard có sẵn cho từng thẻ.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 12. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 12. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 12. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 12, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 13 · Cực quang

![Mẫu 13](thumb-13.png)

- **File xem thử:** `mau-13-cuc-quang.html`
- **Nhóm:** Gọn gàng · Nhiều hiệu ứng
- **Phong cách:** Nền tối với dải cực quang xanh ngọc, xanh lá, xanh trời, vàng trôi chậm; thẻ kính tối có viền phát sáng chạy vòng quanh.
- **Bảng màu:** Nền `#03191b`, Tấm `rgba(6,38,40,.72)`, Chữ `#ecfffb`, Chữ phụ `#a9d9d0`, Xanh ngọc `#2dd4bf`, Xanh lá `#4ade80`, Xanh trời `#38bdf8`, Vàng `#fde047`, Chanh (gradient) `#bef264`
- **Chữ:** Be Vietnam Pro (400–800).
- **Bố cục:** Giống bố cục hiện tại (ô chào rộng + cá voi, 4 chỉ số, môn học 2/3, kế hoạch + xếp hạng dạng danh sách 1/3) nhưng trên nền tối.
- **Thành phần:** Thẻ: nền rgba(6,38,40,.72) + backdrop-filter blur(16px), bo 24px, viền 1.5px là conic-gradient (dùng mask để chỉ hiện ở viền). Chữ “Minh Anh!” là gradient chữ chạy. Nút chính: gradient #5eead4→#bef264 chữ #032b28, có quầng sáng. Chỉ số: số có text-shadow cùng màu biểu tượng. Môn học: ô kính mờ, hover phát sáng theo màu môn.
- **Chuyển động:** 4 mảng cực quang mờ 70px trôi/biến dạng 16–26s alternate; viền thẻ xoay màu 6s (dùng @property --a kiểu <angle>); chữ gradient chạy 5s; cá voi lơ lửng 6s. Tắt: tất cả đứng yên, viền giữ màu tĩnh. Ở chế độ sáng của app, chỉ dùng mẫu này cho dark mode hoặc làm nền ô chào.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 13 “Cực quang” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-13-cuc-quang.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 13
- Phong cách: Nền tối với dải cực quang xanh ngọc, xanh lá, xanh trời, vàng trôi chậm; thẻ kính tối có viền phát sáng chạy vòng quanh.
- Bảng màu (hex): Nền #03191b; Tấm rgba(6,38,40,.72); Chữ #ecfffb; Chữ phụ #a9d9d0; Xanh ngọc #2dd4bf; Xanh lá #4ade80; Xanh trời #38bdf8; Vàng #fde047; Chanh (gradient) #bef264.
- Chữ: Be Vietnam Pro (400–800).
- Bố cục: Giống bố cục hiện tại (ô chào rộng + cá voi, 4 chỉ số, môn học 2/3, kế hoạch + xếp hạng dạng danh sách 1/3) nhưng trên nền tối.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: nền rgba(6,38,40,.72) + backdrop-filter blur(16px), bo 24px, viền 1.5px là conic-gradient (dùng mask để chỉ hiện ở viền). Chữ “Minh Anh!” là gradient chữ chạy. Nút chính: gradient #5eead4→#bef264 chữ #032b28, có quầng sáng. Chỉ số: số có text-shadow cùng màu biểu tượng. Môn học: ô kính mờ, hover phát sáng theo màu môn.
- Chuyển động: 4 mảng cực quang mờ 70px trôi/biến dạng 16–26s alternate; viền thẻ xoay màu 6s (dùng @property --a kiểu <angle>); chữ gradient chạy 5s; cá voi lơ lửng 6s. Tắt: tất cả đứng yên, viền giữ màu tĩnh. Ở chế độ sáng của app, chỉ dùng mẫu này cho dark mode hoặc làm nền ô chào.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 13. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 13. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 13. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 13, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 14 · Màn hình trò chơi

![Mẫu 14](thumb-14.png)

- **File xem thử:** `mau-14-tro-choi-hud.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Như giao diện game di động hiện đại (không pixel): thanh HUD trên cùng có huy hiệu cấp lục giác và thanh XP, khung viền dày, bóng đặc, bấm Học tiếp hiện COMBO và LÊN CẤP.
- **Bảng màu:** Teal đậm HUD `#0b3b45`, Viền/bóng `#052a31`, Chữ `#0b2f3a`, Chữ phụ `#3b5961`, Teal `#0f766e`, Xanh biển `#0e7490`, Vàng `#fbbf24`, Chanh XP `#84cc16`, Nền sọc 1 `#dff4fb`, Nền sọc 2 `#d3eff8`
- **Chữ:** Chakra Petch (600–700) cho số, tiêu đề, nút; Be Vietnam Pro (500–800) cho nội dung.
- **Bố cục:** Thanh HUD tối trên cùng: logo, lục giác “8”, thanh XP 2.450/4.000, chip 🔥 và 🪙, nút hiệu ứng. Dưới: 3 cột (điều hướng dạng nút khối bên trái, giữa là thẻ “Nhiệm vụ chính” + “Chọn màn chơi · Môn học” có sao, phải là kế hoạch + xếp hạng). Lưu ý: trong app thật KHÔNG đổi vị trí điều hướng, chỉ lấy kiểu nút khối.
- **Thành phần:** Khung: trắng, viền 3px #0b3b45, bo 20px, bóng đặc 0 6px 0 #0b3b45. Nút: viền 3px #052a31, bóng đặc 0 5px 0, nhấn lún 4px. Thanh tiến độ bài: 8 ô vuông, ô hiện tại nhấp nháy. Môn học có 1–3 sao. Việc đã xong nền #ecfccb. Huy hiệu cấp: clip-path lục giác.
- **Chuyển động:** Thanh XP đầy dần 1.2s cubic-bezier(.2,.9,.3,1) khi mở trang, có vệt sáng quét 2.4s; cá voi nảy 1.8s; bấm Học tiếp: chip “COMBO x3” bật ra (cubic-bezier(.3,1.8,.5,1) 0.35s), XP đầy, hộp “LÊN CẤP!” phóng to giữa màn hình 0.5s rồi ẩn. Tắt: thanh XP hiện ngay giá trị cuối, hộp lên cấp hiện tĩnh 2s.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 14 “Màn hình trò chơi” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-14-tro-choi-hud.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 14
- Phong cách: Như giao diện game di động hiện đại (không pixel): thanh HUD trên cùng có huy hiệu cấp lục giác và thanh XP, khung viền dày, bóng đặc, bấm Học tiếp hiện COMBO và LÊN CẤP.
- Bảng màu (hex): Teal đậm HUD #0b3b45; Viền/bóng #052a31; Chữ #0b2f3a; Chữ phụ #3b5961; Teal #0f766e; Xanh biển #0e7490; Vàng #fbbf24; Chanh XP #84cc16; Nền sọc 1 #dff4fb; Nền sọc 2 #d3eff8.
- Chữ: Chakra Petch (600–700) cho số, tiêu đề, nút; Be Vietnam Pro (500–800) cho nội dung.
- Bố cục: Thanh HUD tối trên cùng: logo, lục giác “8”, thanh XP 2.450/4.000, chip 🔥 và 🪙, nút hiệu ứng. Dưới: 3 cột (điều hướng dạng nút khối bên trái, giữa là thẻ “Nhiệm vụ chính” + “Chọn màn chơi · Môn học” có sao, phải là kế hoạch + xếp hạng). Lưu ý: trong app thật KHÔNG đổi vị trí điều hướng, chỉ lấy kiểu nút khối.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Khung: trắng, viền 3px #0b3b45, bo 20px, bóng đặc 0 6px 0 #0b3b45. Nút: viền 3px #052a31, bóng đặc 0 5px 0, nhấn lún 4px. Thanh tiến độ bài: 8 ô vuông, ô hiện tại nhấp nháy. Môn học có 1–3 sao. Việc đã xong nền #ecfccb. Huy hiệu cấp: clip-path lục giác.
- Chuyển động: Thanh XP đầy dần 1.2s cubic-bezier(.2,.9,.3,1) khi mở trang, có vệt sáng quét 2.4s; cá voi nảy 1.8s; bấm Học tiếp: chip “COMBO x3” bật ra (cubic-bezier(.3,1.8,.5,1) 0.35s), XP đầy, hộp “LÊN CẤP!” phóng to giữa màn hình 0.5s rồi ẩn. Tắt: thanh XP hiện ngay giá trị cuối, hộp lên cấp hiện tĩnh 2s.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 14. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 14. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 14. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 14, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 15 · Đại dương

![Mẫu 15](thumb-15.png)

- **File xem thử:** `mau-15-dai-duong.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Lặn xuống biển cùng cá voi Sami: nền chuyển từ mặt nước sáng xuống đáy sâu, bong bóng bay lên, sóng chạy, rong biển đung đưa, môn học là giọt nước mềm.
- **Bảng màu:** Chữ `#0b3d4f`, Chữ phụ `#33606d`, Biển `#0e7490`, Biển sâu `#0b4f6c`, Đáy `#083344`, Teal `#0f766e`, Vàng `#fbbf24`, Bọt `#ecfeff`, Mặt nước `#e0f9ff`, Giữa `#7fd8e6`
- **Chữ:** Nunito (600–900) tiêu đề; Quicksand (500–700) nội dung.
- **Bố cục:** Ô chào không khung, lời chào chữ to + thẻ bài trắng, cá voi bơi bên phải. Dải sóng SVG ngăn cách. 4 chỉ số dạng viên thuốc có “ngọc trai”. Môn học + kế hoạch. Cuối trang là vùng biển sâu (nền #083344, chữ sáng) chứa bảng xếp hạng.
- **Thành phần:** Thẻ “bong bóng”: trắng 92%, bo 34px, bóng xanh đậm mềm. Nút: viên thuốc bo 999px, chính là gradient #0e7490→#0b4f6c chữ trắng. Thanh tiến độ: có gợn sóng chạy bên trong. Môn học: hình giọt nước border-radius không đều, hover đổi hình. Việc trong kế hoạch là viên thuốc nền #ecfeff.
- **Chuyển động:** ~22 bong bóng bay lên 8–18s lặp lại (CSS, vị trí ngẫu nhiên); sóng SVG chạy ngang 7s và 11s ngược chiều; tia sáng mặt nước trôi 12s; rong biển lắc ±6° 4s; cá voi bơi lên xuống + xoay ±3° 5s; ô môn học đung đưa 6s lệch pha. Tắt: ẩn bong bóng, mọi thứ đứng yên.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 15 “Đại dương” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-15-dai-duong.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 15
- Phong cách: Lặn xuống biển cùng cá voi Sami: nền chuyển từ mặt nước sáng xuống đáy sâu, bong bóng bay lên, sóng chạy, rong biển đung đưa, môn học là giọt nước mềm.
- Bảng màu (hex): Chữ #0b3d4f; Chữ phụ #33606d; Biển #0e7490; Biển sâu #0b4f6c; Đáy #083344; Teal #0f766e; Vàng #fbbf24; Bọt #ecfeff; Mặt nước #e0f9ff; Giữa #7fd8e6.
- Chữ: Nunito (600–900) tiêu đề; Quicksand (500–700) nội dung.
- Bố cục: Ô chào không khung, lời chào chữ to + thẻ bài trắng, cá voi bơi bên phải. Dải sóng SVG ngăn cách. 4 chỉ số dạng viên thuốc có “ngọc trai”. Môn học + kế hoạch. Cuối trang là vùng biển sâu (nền #083344, chữ sáng) chứa bảng xếp hạng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ “bong bóng”: trắng 92%, bo 34px, bóng xanh đậm mềm. Nút: viên thuốc bo 999px, chính là gradient #0e7490→#0b4f6c chữ trắng. Thanh tiến độ: có gợn sóng chạy bên trong. Môn học: hình giọt nước border-radius không đều, hover đổi hình. Việc trong kế hoạch là viên thuốc nền #ecfeff.
- Chuyển động: ~22 bong bóng bay lên 8–18s lặp lại (CSS, vị trí ngẫu nhiên); sóng SVG chạy ngang 7s và 11s ngược chiều; tia sáng mặt nước trôi 12s; rong biển lắc ±6° 4s; cá voi bơi lên xuống + xoay ±3° 5s; ô môn học đung đưa 6s lệch pha. Tắt: ẩn bong bóng, mọi thứ đứng yên.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 15. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 15. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 15. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 15, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 16 · Sổ dán hình

![Mẫu 16](thumb-16.png)

- **File xem thử:** `mau-16-so-dan-hinh.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Cuốn sổ dán hình: mọi khối là hình dán viền trắng dày, hơi nghiêng, có băng dính và góc bóc; rê chuột thì hình bật lò xo thẳng lại, bấm thì nảy.
- **Bảng màu:** Chữ `#1f3b37`, Chữ phụ `#4a5f5b`, Teal `#0f766e`, Vàng `#fbbf24`, Giấy `#fffbf0`, Chấm giấy `#e9dfc6`, Giấy ghi chú `#fef9c3`, Băng dính `rgba(253,230,138,.75)`
- **Chữ:** Mali (500–700, chữ tay có dấu tiếng Việt) cho tiêu đề và số; Nunito (600–800) nội dung.
- **Bố cục:** Nền giấy chấm bi. Ô chào là hình dán lớn có băng dính, bên phải là 2 hình dán cá voi tròn + huy hiệu “Chăm chỉ!”. 4 chỉ số là hình dán màu nghiêng ±2°. Môn học là lưới hình dán. Kế hoạch là tờ giấy ghi chú vàng kẻ nét đứt; xếp hạng là 3 huy hiệu tròn.
- **Thành phần:** Hình dán: nền màu, viền 6px trắng, outline 1.5px rgba(0,0,0,.08), bo 22px, bóng giấy 0 14px 22px -12px rgba(60,40,0,.35); góc bóc bằng ::after gradient. Tiêu đề khu vực là nhãn trắng nghiêng -1.5°. Nút chính: teal bóng đặc 0 5px 0 #134e4a. Tiến độ: 8 chấm tròn (xong/đang học/chưa).
- **Chuyển động:** Lò xo tắt dần (spring) bằng requestAnimationFrame cho mỗi hình dán: hover → góc về 0° và phóng 1.07, rời chuột → về góc nghiêng gốc, bấm → bẹp rồi nảy. Mở trang: các hình “dập” xuống từ 0.6 lên 1. Độ cứng ~0.12, hãm ~0.18. Tắt: hình đứng yên ở góc nghiêng gốc.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 16 “Sổ dán hình” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-16-so-dan-hinh.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 16
- Phong cách: Cuốn sổ dán hình: mọi khối là hình dán viền trắng dày, hơi nghiêng, có băng dính và góc bóc; rê chuột thì hình bật lò xo thẳng lại, bấm thì nảy.
- Bảng màu (hex): Chữ #1f3b37; Chữ phụ #4a5f5b; Teal #0f766e; Vàng #fbbf24; Giấy #fffbf0; Chấm giấy #e9dfc6; Giấy ghi chú #fef9c3; Băng dính rgba(253,230,138,.75).
- Chữ: Mali (500–700, chữ tay có dấu tiếng Việt) cho tiêu đề và số; Nunito (600–800) nội dung.
- Bố cục: Nền giấy chấm bi. Ô chào là hình dán lớn có băng dính, bên phải là 2 hình dán cá voi tròn + huy hiệu “Chăm chỉ!”. 4 chỉ số là hình dán màu nghiêng ±2°. Môn học là lưới hình dán. Kế hoạch là tờ giấy ghi chú vàng kẻ nét đứt; xếp hạng là 3 huy hiệu tròn.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Hình dán: nền màu, viền 6px trắng, outline 1.5px rgba(0,0,0,.08), bo 22px, bóng giấy 0 14px 22px -12px rgba(60,40,0,.35); góc bóc bằng ::after gradient. Tiêu đề khu vực là nhãn trắng nghiêng -1.5°. Nút chính: teal bóng đặc 0 5px 0 #134e4a. Tiến độ: 8 chấm tròn (xong/đang học/chưa).
- Chuyển động: Lò xo tắt dần (spring) bằng requestAnimationFrame cho mỗi hình dán: hover → góc về 0° và phóng 1.07, rời chuột → về góc nghiêng gốc, bấm → bẹp rồi nảy. Mở trang: các hình “dập” xuống từ 0.6 lên 1. Độ cứng ~0.12, hãm ~0.18. Tắt: hình đứng yên ở góc nghiêng gốc.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 16. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 16. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 16. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 16, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 17 · Chữ chuyển động

![Mẫu 17](thumb-17.png)

- **File xem thử:** `mau-17-chu-chuyen-dong.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Chữ là nhân vật chính: lời chào cỡ cực lớn với từng chữ cái bật lên, hai băng chữ tên môn học chạy ngược chiều, số liệu cỡ to, đường kẻ đen đậm.
- **Bảng màu:** Mực `#0b2e2b`, Chữ phụ `#3e5652`, Teal `#0f766e`, Vàng `#fbbf24`, Kem `#fffbeb`, Chanh nhạt `#d9f99d`, Cam đậm (số chuỗi) `#c2410c`, Vàng đậm (số xu) `#a16207`
- **Chữ:** Bricolage Grotesque (500–800), chữ tiêu đề rất to clamp(44px, 7.4vw, 108px), letter-spacing -0.045em.
- **Bố cục:** Thanh trên có gạch chân đen. Hero: dòng nhỏ in hoa “Thứ Hai · Ngày thứ 12 liên tiếp” + lời chào khổng lồ, cá voi bên phải. Hai băng chạy (băng đen và băng vàng nghiêng -1.2°) là danh sách môn học (bấm được). Dưới: thẻ bài với số “3/8” mờ khổng lồ làm nền, lưới 4 chỉ số kẻ ô, kế hoạch đánh số 01–04, xếp hạng số to.
- **Thành phần:** Viền 2px #0b2e2b, bo 28px hoặc 999px cho nút. Nút: chữ cuộn lên khi hover (hai dòng chữ trong khung cao 1.2em), dịch -3px và bóng vàng 4px 4px 0. Thanh tiến độ viền đen. Chip XP nền chanh nhạt.
- **Chuyển động:** Tách lời chào thành từng chữ cái (giữ aria-label cho trình đọc màn hình): mỗi chữ trồi lên + xoay từ 12°, trễ 35ms/chữ, 0.7s cubic-bezier(.2,1.4,.4,1); mỗi 5s chạy lại một làn sóng nhảy; băng chữ chạy 26s và 32s ngược chiều; thanh tiến độ mọc từ 0 trong 1.4s. Tắt: chữ đứng yên, băng chữ đứng yên (vẫn đọc và bấm được).

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 17 “Chữ chuyển động” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-17-chu-chuyen-dong.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 17
- Phong cách: Chữ là nhân vật chính: lời chào cỡ cực lớn với từng chữ cái bật lên, hai băng chữ tên môn học chạy ngược chiều, số liệu cỡ to, đường kẻ đen đậm.
- Bảng màu (hex): Mực #0b2e2b; Chữ phụ #3e5652; Teal #0f766e; Vàng #fbbf24; Kem #fffbeb; Chanh nhạt #d9f99d; Cam đậm (số chuỗi) #c2410c; Vàng đậm (số xu) #a16207.
- Chữ: Bricolage Grotesque (500–800), chữ tiêu đề rất to clamp(44px, 7.4vw, 108px), letter-spacing -0.045em.
- Bố cục: Thanh trên có gạch chân đen. Hero: dòng nhỏ in hoa “Thứ Hai · Ngày thứ 12 liên tiếp” + lời chào khổng lồ, cá voi bên phải. Hai băng chạy (băng đen và băng vàng nghiêng -1.2°) là danh sách môn học (bấm được). Dưới: thẻ bài với số “3/8” mờ khổng lồ làm nền, lưới 4 chỉ số kẻ ô, kế hoạch đánh số 01–04, xếp hạng số to.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Viền 2px #0b2e2b, bo 28px hoặc 999px cho nút. Nút: chữ cuộn lên khi hover (hai dòng chữ trong khung cao 1.2em), dịch -3px và bóng vàng 4px 4px 0. Thanh tiến độ viền đen. Chip XP nền chanh nhạt.
- Chuyển động: Tách lời chào thành từng chữ cái (giữ aria-label cho trình đọc màn hình): mỗi chữ trồi lên + xoay từ 12°, trễ 35ms/chữ, 0.7s cubic-bezier(.2,1.4,.4,1); mỗi 5s chạy lại một làn sóng nhảy; băng chữ chạy 26s và 32s ngược chiều; thanh tiến độ mọc từ 0 trong 1.4s. Tắt: chữ đứng yên, băng chữ đứng yên (vẫn đọc và bấm được).

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 17. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 17. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 17. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 17, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 18 · Thẻ ánh kim

![Mẫu 18](thumb-18.png)

- **File xem thử:** `mau-18-the-ao-anh.html`
- **Nhóm:** Gọn gàng · Nhiều hiệu ứng
- **Phong cách:** Thẻ bài sưu tầm: nền trắng sạch, viền và lớp phủ ánh kim cầu vồng nhẹ (xanh ngọc, trời, vàng, chút hồng), vệt sáng chạy theo con trỏ, thẻ nghiêng theo chuột.
- **Bảng màu:** Chữ `#10302d`, Chữ phụ `#425b58`, Teal `#0f766e`, Vàng `#fbbf24`, Ánh kim 1 `#a7f3d0`, Ánh kim 2 `#99f6e4`, Ánh kim 3 `#bae6fd`, Ánh kim 4 `#fef08a`, Ánh kim 5 (điểm nhấn, ít) `#fbcfe8`, Nền `#f5fbfa`
- **Chữ:** Montserrat (500–900), tiêu đề 900 letter-spacing -0.03em.
- **Bố cục:** Ô chào là một thẻ lớn: trái là lời chào + “thẻ hiếm” bài đang học (vòng tiến độ 3/8 + nhãn THẺ HIẾM), phải là “chân dung” cá voi trong khung gradient bạc hà với nhãn “Sami · Cấp 8”. Dưới: 4 thẻ chỉ số có biểu tượng nền ánh kim, môn học, kế hoạch, xếp hạng là 3 thẻ mini.
- **Thành phần:** Thẻ: trắng bo 24px, viền 2px ánh kim (linear-gradient 115° qua 8 màu, mask chỉ hiện viền), lớp ::after ánh kim mix-blend multiply độ mờ 0.25–0.8, lớp glare radial trắng theo con trỏ. Nút chính: nền #10302d chữ trắng, vệt sáng quét 3s. Mục điều hướng đang chọn nền ánh kim chạy.
- **Chuyển động:** Theo con trỏ: --rx/--ry nghiêng tối đa 3° (thẻ to) hoặc 9° (thẻ nhỏ), --px/--py dịch ánh kim và glare; rời chuột về 0 trong 0.4s. Không có chuột: ánh kim trôi chậm theo sin. Có thể dùng TiltCard có sẵn rồi thêm lớp ánh kim. Tắt: thẻ phẳng, ánh kim đứng yên ở giữa.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 18 “Thẻ ánh kim” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-18-the-ao-anh.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 18
- Phong cách: Thẻ bài sưu tầm: nền trắng sạch, viền và lớp phủ ánh kim cầu vồng nhẹ (xanh ngọc, trời, vàng, chút hồng), vệt sáng chạy theo con trỏ, thẻ nghiêng theo chuột.
- Bảng màu (hex): Chữ #10302d; Chữ phụ #425b58; Teal #0f766e; Vàng #fbbf24; Ánh kim 1 #a7f3d0; Ánh kim 2 #99f6e4; Ánh kim 3 #bae6fd; Ánh kim 4 #fef08a; Ánh kim 5 (điểm nhấn, ít) #fbcfe8; Nền #f5fbfa.
- Chữ: Montserrat (500–900), tiêu đề 900 letter-spacing -0.03em.
- Bố cục: Ô chào là một thẻ lớn: trái là lời chào + “thẻ hiếm” bài đang học (vòng tiến độ 3/8 + nhãn THẺ HIẾM), phải là “chân dung” cá voi trong khung gradient bạc hà với nhãn “Sami · Cấp 8”. Dưới: 4 thẻ chỉ số có biểu tượng nền ánh kim, môn học, kế hoạch, xếp hạng là 3 thẻ mini.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: trắng bo 24px, viền 2px ánh kim (linear-gradient 115° qua 8 màu, mask chỉ hiện viền), lớp ::after ánh kim mix-blend multiply độ mờ 0.25–0.8, lớp glare radial trắng theo con trỏ. Nút chính: nền #10302d chữ trắng, vệt sáng quét 3s. Mục điều hướng đang chọn nền ánh kim chạy.
- Chuyển động: Theo con trỏ: --rx/--ry nghiêng tối đa 3° (thẻ to) hoặc 9° (thẻ nhỏ), --px/--py dịch ánh kim và glare; rời chuột về 0 trong 0.4s. Không có chuột: ánh kim trôi chậm theo sin. Có thể dùng TiltCard có sẵn rồi thêm lớp ánh kim. Tắt: thẻ phẳng, ánh kim đứng yên ở giữa.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 18. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 18. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 18. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 18, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 19 · Quỹ đạo vũ trụ

![Mẫu 19](thumb-19.png)

- **File xem thử:** `mau-19-quy-dao.html`
- **Nhóm:** Nhiều hiệu ứng
- **Phong cách:** Vũ trụ học tập: cá voi là hành tinh ở giữa, 6 môn học là hành tinh bay quanh 2 quỹ đạo, trời sao lấp lánh, thỉnh thoảng có sao băng.
- **Bảng màu:** Nền `#061821`, Tấm `#0b2733`, Viền `#1b4a59`, Chữ `#eafcff`, Chữ phụ `#a3cbd6`, Xanh ngọc `#2dd4bf`, Vàng `#fde047`, Trời `#7dd3fc`
- **Chữ:** Exo 2 (500–800).
- **Bố cục:** 3 cột: trái là lời chào + bài đang học (thanh “nhiên liệu”) + 4 chỉ số; giữa là hệ hành tinh vuông (cá voi trong quả cầu phát sáng, quỹ đạo trong có Toán/Ngữ văn/Tiếng Anh, quỹ đạo ngoài có KHTN/Lịch sử và Địa lí/Tin học); phải là kế hoạch + xếp hạng. Điện thoại: hệ hành tinh lên trên cùng.
- **Thành phần:** Tấm: rgba(11,39,51,.82), viền 1px #1b4a59, bo 22px. Hành tinh: quả cầu radial-gradient có điểm sáng và bóng trong, quầng sáng cùng màu; nhãn tên nền tối bo 8px. Quỹ đạo: viền nét đứt xanh trời 35%. Nút chính: vàng #fde047 chữ #2b2200 có vòng xung “phóng tàu”.
- **Chuyển động:** Hành tinh quay bằng cách animate một biến góc đăng ký @property --t (<angle>, inherits) từ 0 đến 360deg: quỹ đạo ngoài 60s, trong 40s ngược chiều; vị trí = rotate(a+t) translate(R) rotate(-(a+t)) nên nhãn luôn thẳng. Bán kính dùng đơn vị cqw (container-type: inline-size). Trời sao vẽ canvas, nhấp nháy, sao băng ngẫu nhiên. Tắt: hành tinh đứng yên ở vị trí gốc, sao không nhấp nháy.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 19 “Quỹ đạo vũ trụ” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-19-quy-dao.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 19
- Phong cách: Vũ trụ học tập: cá voi là hành tinh ở giữa, 6 môn học là hành tinh bay quanh 2 quỹ đạo, trời sao lấp lánh, thỉnh thoảng có sao băng.
- Bảng màu (hex): Nền #061821; Tấm #0b2733; Viền #1b4a59; Chữ #eafcff; Chữ phụ #a3cbd6; Xanh ngọc #2dd4bf; Vàng #fde047; Trời #7dd3fc.
- Chữ: Exo 2 (500–800).
- Bố cục: 3 cột: trái là lời chào + bài đang học (thanh “nhiên liệu”) + 4 chỉ số; giữa là hệ hành tinh vuông (cá voi trong quả cầu phát sáng, quỹ đạo trong có Toán/Ngữ văn/Tiếng Anh, quỹ đạo ngoài có KHTN/Lịch sử và Địa lí/Tin học); phải là kế hoạch + xếp hạng. Điện thoại: hệ hành tinh lên trên cùng.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Tấm: rgba(11,39,51,.82), viền 1px #1b4a59, bo 22px. Hành tinh: quả cầu radial-gradient có điểm sáng và bóng trong, quầng sáng cùng màu; nhãn tên nền tối bo 8px. Quỹ đạo: viền nét đứt xanh trời 35%. Nút chính: vàng #fde047 chữ #2b2200 có vòng xung “phóng tàu”.
- Chuyển động: Hành tinh quay bằng cách animate một biến góc đăng ký @property --t (<angle>, inherits) từ 0 đến 360deg: quỹ đạo ngoài 60s, trong 40s ngược chiều; vị trí = rotate(a+t) translate(R) rotate(-(a+t)) nên nhãn luôn thẳng. Bán kính dùng đơn vị cqw (container-type: inline-size). Trời sao vẽ canvas, nhấp nháy, sao băng ngẫu nhiên. Tắt: hành tinh đứng yên ở vị trí gốc, sao không nhấp nháy.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 19. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 19. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 19. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 19, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Mẫu 20 · Nam châm và cuộn hiện

![Mẫu 20](thumb-20.png)

- **File xem thử:** `mau-20-nam-cham.html`
- **Nhóm:** Gọn gàng · Nhiều hiệu ứng
- **Phong cách:** Trang trắng sạch kiểu trang giới thiệu sản phẩm: nút và ô môn học hút theo con trỏ như nam châm, các khối hiện dần khi cuộn, con số đếm lên, vòng tiến độ.
- **Bảng màu:** Chữ `#0f2f2c`, Chữ phụ `#466360`, Teal `#0f766e`, Nút phụ `#0d9488`, Teal đậm `#134e4a`, Vàng `#fbbf24`, Bạc hà `#f0fdfa`, Viền `#d5efe9`
- **Chữ:** Plus Jakarta Sans (500–800), tiêu đề 54px letter-spacing -0.035em.
- **Bố cục:** Thanh trên dính (sticky) mờ. Hero 2 cột: trái là nhãn “Đang trong chuỗi 12 ngày” có chấm xanh nhấp nháy, lời chào lớn, câu phụ, thẻ bài có vòng tiến độ SVG 38%, 2 nút to; phải là cá voi trên khối tròn bạc hà biến hình + 2 nhãn nổi. Hàng 4 chỉ số lớn kẻ ô. “Môn học của bạn” 6 ô một hàng. Kế hoạch + xếp hạng dạng thanh ngang.
- **Thành phần:** Thẻ: trắng viền 1px #d5efe9 bo 22–24px, bóng rất nhẹ. Nút: bo 16px, cao 52px, chính nền #0f766e có bóng màu teal. Gạch chân điều hướng mọc từ giữa khi hover. Xếp hạng: thanh ngang có độ dài theo XP.
- **Chuyển động:** Nam châm: trong bán kính 90px quanh nút, nút dịch về phía con trỏ 25–30% khoảng cách, chữ bên trong dịch thêm 40% (transition 0.35s cubic-bezier(.2,1.4,.4,1)); không áp dụng cho cảm ứng. Cuộn hiện: IntersectionObserver ngưỡng 0.15, mờ→rõ + trượt 28px trong 0.7s, trễ so le 0.06s. Đếm số 1.4s ease-out (định dạng 2.450 kiểu vi-VN). Thanh xếp hạng mọc 1.2s. Tắt: mọi khối hiện ngay, số hiện giá trị cuối, nút không dịch.

Prompt (dán khối Bối cảnh dự án ở mục 2 vào cùng):

```text
Hãy đổi giao diện app SmartStudy theo MẪU 20 “Nam châm và cuộn hiện” (bản xem thử: ke-hoach/mau-thiet-ke-10/mau-20-nam-cham.html, mở file này để xem tận mắt nếu bạn đọc được file).
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

THIẾT KẾ MẪU 20
- Phong cách: Trang trắng sạch kiểu trang giới thiệu sản phẩm: nút và ô môn học hút theo con trỏ như nam châm, các khối hiện dần khi cuộn, con số đếm lên, vòng tiến độ.
- Bảng màu (hex): Chữ #0f2f2c; Chữ phụ #466360; Teal #0f766e; Nút phụ #0d9488; Teal đậm #134e4a; Vàng #fbbf24; Bạc hà #f0fdfa; Viền #d5efe9.
- Chữ: Plus Jakarta Sans (500–800), tiêu đề 54px letter-spacing -0.035em.
- Bố cục: Thanh trên dính (sticky) mờ. Hero 2 cột: trái là nhãn “Đang trong chuỗi 12 ngày” có chấm xanh nhấp nháy, lời chào lớn, câu phụ, thẻ bài có vòng tiến độ SVG 38%, 2 nút to; phải là cá voi trên khối tròn bạc hà biến hình + 2 nhãn nổi. Hàng 4 chỉ số lớn kẻ ô. “Môn học của bạn” 6 ô một hàng. Kế hoạch + xếp hạng dạng thanh ngang.
- Thành phần (thẻ, nút, chip, tiến độ, điều hướng): Thẻ: trắng viền 1px #d5efe9 bo 22–24px, bóng rất nhẹ. Nút: bo 16px, cao 52px, chính nền #0f766e có bóng màu teal. Gạch chân điều hướng mọc từ giữa khi hover. Xếp hạng: thanh ngang có độ dài theo XP.
- Chuyển động: Nam châm: trong bán kính 90px quanh nút, nút dịch về phía con trỏ 25–30% khoảng cách, chữ bên trong dịch thêm 40% (transition 0.35s cubic-bezier(.2,1.4,.4,1)); không áp dụng cho cảm ứng. Cuộn hiện: IntersectionObserver ngưỡng 0.15, mờ→rõ + trượt 28px trong 0.7s, trễ so le 0.06s. Đếm số 1.4s ease-out (định dạng 2.450 kiểu vi-VN). Thanh xếp hạng mọc 1.2s. Tắt: mọi khối hiện ngay, số hiện giá trị cuối, nút không dịch.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu 20. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu 20. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu 20. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu 20, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

## 4. Prompt trộn

Mẫu chung (thay [X], [Y], [Z], [W], [V] bằng số mẫu):

```text
Hãy đổi giao diện app SmartStudy bằng cách TRỘN các mẫu thiết kế trong thư mục ke-hoach/mau-thiet-ke-10/.
Dùng khối BỐI CẢNH DỰ ÁN đi kèm và tuân thủ mọi quy tắc trong đó.

TRỘN NHƯ SAU
- BỐ CỤC lấy theo mẫu [X] (file mau-[X]-....html): vị trí các khối trên Trang chủ, tỉ lệ cột.
- MÀU lấy theo mẫu [Y]: toàn bộ bảng màu hex của mẫu đó, kể cả màu nền, chữ, viền, nút.
- HIỆU ỨNG lấy theo mẫu [Z]: chỉ những chuyển động được mô tả ở mẫu đó.
- CHỮ (phông) lấy theo mẫu [W].
- (Tùy chọn) THÀNH PHẦN (kiểu thẻ, nút, chip) lấy theo mẫu [V].
Nếu hai phần mâu thuẫn (ví dụ màu tối của mẫu Y trên bố cục sáng của mẫu X) thì ưu tiên ĐỌC RÕ và báo cho tôi cách bạn đã xử lý.

Trước khi sửa, hãy viết lại cho tôi một bảng ngắn: token màu, phông, bo góc, bóng, danh sách hiệu ứng sẽ dùng. Chờ tôi đồng ý rồi mới làm.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu đã trộn. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu đã trộn. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu đã trộn. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu đã trộn, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Ví dụ trộn 1: Gọn gàng nhưng vẫn vui

```text
Hãy đổi giao diện app SmartStudy bằng cách TRỘN các mẫu trong ke-hoach/mau-thiet-ke-10/. Dùng khối BỐI CẢNH DỰ ÁN đi kèm.
Mục tiêu: Gọn gàng nhưng vẫn vui.
BỐ CỤC mẫu 01 (Bento), MÀU mẫu 01, HIỆU ỨNG mẫu 11 (chỉ pháo giấy khi bấm Học tiếp và khi tích việc, bỏ ngọn lửa động), CHỮ mẫu 11 (Baloo 2 + Quicksand).
Trước khi sửa, viết lại cho tôi bảng token (màu, phông, bo góc, bóng) và danh sách hiệu ứng sẽ dùng, chờ tôi đồng ý.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu đã trộn. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu đã trộn. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu đã trộn. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu đã trộn, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Ví dụ trộn 2: Đậm chất game cho học sinh thích chơi

```text
Hãy đổi giao diện app SmartStudy bằng cách TRỘN các mẫu trong ke-hoach/mau-thiet-ke-10/. Dùng khối BỐI CẢNH DỰ ÁN đi kèm.
Mục tiêu: Đậm chất game cho học sinh thích chơi.
BỐ CỤC mẫu 14 (HUD trò chơi, nhưng giữ nguyên thanh bên hiện tại của app), MÀU mẫu 15 (Đại dương), HIỆU ỨNG mẫu 14 (thanh XP đầy, COMBO, LÊN CẤP) + bong bóng của mẫu 15 chỉ ở ô chào, CHỮ mẫu 14 (Chakra Petch + Be Vietnam Pro).
Trước khi sửa, viết lại cho tôi bảng token (màu, phông, bo góc, bóng) và danh sách hiệu ứng sẽ dùng, chờ tôi đồng ý.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu đã trộn. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu đã trộn. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu đã trộn. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu đã trộn, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

### Ví dụ trộn 3: Hiện đại, hợp trình chiếu ở hội thi

```text
Hãy đổi giao diện app SmartStudy bằng cách TRỘN các mẫu trong ke-hoach/mau-thiet-ke-10/. Dùng khối BỐI CẢNH DỰ ÁN đi kèm.
Mục tiêu: Hiện đại, hợp trình chiếu ở hội thi.
BỐ CỤC mẫu 20 (hero 2 cột, chỉ số kẻ ô), MÀU mẫu 13 cho chế độ tối và mẫu 20 cho chế độ sáng, HIỆU ỨNG mẫu 18 (thẻ ánh kim nghiêng theo chuột, dùng TiltCard) + đếm số của mẫu 20, CHỮ mẫu 18 (Montserrat).
Trước khi sửa, viết lại cho tôi bảng token (màu, phông, bo góc, bóng) và danh sách hiệu ứng sẽ dùng, chờ tôi đồng ý.

CÁCH LÀM (từng bước, xong bước nào báo bước đó):
Bước 1. Token: thêm/đổi biến màu, phông chữ, bo góc, bóng trong src/index.css theo bảng trên (nạp phông từ Google Fonts có bộ chữ vietnamese). Cập nhật .ss-card, .ss-press và nút chính cho đúng kiểu mẫu đã trộn. Chưa sửa component nào.
Bước 2. Trang chủ (src/components/Dashboard.tsx): áp dụng bố cục và thành phần của mẫu đã trộn. Giữ đủ: lời chào, thẻ bài đang học (nút "Học tiếp", "Luyện tập"), 4 chỉ số (chuỗi, XP, xu, cấp), lưới môn học, kế hoạch hôm nay, bảng xếp hạng lớp.
Bước 3. Khung app (src/App.tsx): chỉ đổi màu và kiểu dáng của thanh bên, thanh trên cùng và nút điều hướng cho hợp mẫu đã trộn. Không di chuyển, không thêm bớt mục.
Bước 4. Lần lượt từng tab, mỗi tab một lần: Đăng nhập (FullScreenAuthPortal.tsx) → Luyện đề (QuizArena.tsx) → Trò chơi (GameHub.tsx) → Từ điển (DictionaryPage.tsx) → Công cụ (ToolsHub.tsx, giữ nhiều màu) → Hồ sơ (Profile.tsx).
Bước 5. Hiệu ứng: thêm các chuyển động của mẫu đã trộn, bọc trong điều kiện useMotionOn() và @media (prefers-reduced-motion: reduce). Kiểm tra lại khi tắt hiệu ứng.
Bước 6. Kiểm tra: chạy app, chụp màn hình Trang chủ ở 1400px và 390px (cả sáng và tối), xem có tràn ngang, chữ mờ hay nút bị che không, sửa rồi gửi ảnh cho tôi xem.
```

