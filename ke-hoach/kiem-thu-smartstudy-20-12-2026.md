# Báo cáo kiểm thử và rà soát toàn diện SmartStudy THCS

- **Ngày hoàn tất rà soát:** 18/12/2026 (trước mốc nộp sản phẩm KHKT 20/12/2026)
- **Môi trường kiểm thử:** Bản dựng Vite + Express cục bộ (`http://127.0.0.1:3000/`), bộ kiểm thử tự động Node Test Runner (`tsx --test`), kiểm tra TypeScript (`tsc --noEmit`), biên dịch production (`vite build && esbuild`), và kiểm thử trình duyệt thực tế bằng Chromium không đầu (`playwright-cli`).

---

## 1. Tóm tắt kết quả tổng thể

| Hạng mục | Trạng thái | Kết quả thực tế ghi nhận |
| --- | --- | --- |
| Khởi động dev server & biên dịch | **Đạt** | `restart_dev_server` khởi động thành công; `compile_applet` (`vite build` + `esbuild`) thành công; `lint_applet` (`tsc --noEmit`) **0 lỗi**. |
| Bộ kiểm thử tự động (`npm test`) | **Đạt (34/34)** | **34/34** ca kiểm thử qua toàn bộ 7 tệp test, **0 lỗi** (~2,45s). |
| Ma trận câu hỏi 7 môn × 4 lớp × 3 mức | **Đạt (2.520/2.520)** | **84 tổ hợp × 30 lượt bốc = 2.520 câu hỏi** hợp lệ; **0%** trùng câu hỏi giữa mức Dễ và Khó ở toàn bộ 28 cặp Lớp × Môn; **0** kiến thức đặc thù Lớp 9 lọt về Lớp 6. |
| Đấu trường PK (Mô phỏng + E2E trình duyệt) | **Đạt (30/30 + E2E)** | 30/30 trận mô phỏng (10 thường, 5 mạng chậm, 5 ngoại tuyến, 5 nguồn API hỏng/lỗi, 5 hủy trận & thẻ kỹ năng) đạt; E2E trình duyệt xác nhận hủy ghép trận về sảnh sạch không trắng màn hình, hoàn thành đủ 3 hiệp tới `"Tổng kết trận đấu"` kể cả khi `/api/generate-pk` trả HTTP 500. |
| Bản đồ tri thức (Rương quà, Nhiệm vụ & Tuần) | **Đạt** | Rương mốc mỗi 4 chặng (`+50 XP · +30 Xu`) và rương cuối môn (`+80 XP · +50 Xu`) chuyển trạng thái `locked → ready → claimed`, chặn nhận trùng 2 lần, lưu bền qua reload; nút `🎁 Nhận quà` trong `"Kế hoạch hôm nay"` cộng thưởng đúng; Dashboard đếm đúng bài/chặng hoàn thành trong tuần (Thứ 2 – Chủ nhật). |
| Gmail bố mẹ không bắt buộc (`StudentGate`) | **Đạt** | Cho phép học sinh vào học ngay khi để trống Gmail phụ huynh; nếu có nhập sẽ kiểm tra định dạng hợp lệ và chặn nhập trùng Gmail của chính học sinh. |
| Giao diện Desktop đối chiếu 2 ảnh mẫu | **Đạt** | Thanh điều hướng ngang giữ đầy đủ icon, tab đang chọn dạng viên thuốc xanh đậm (`rounded-full`), hover nền bạc hà nhạt, dropdown bo tròn `20px` nổi mục chọn (không chấm đuôi), khoảng thoáng sạch trước cụm chỉ số (`33px` ở 1440px, `414px` ở 1920px). |
| Giao diện Điện thoại & giả lập WebView | **Đạt (có lưu ý môi trường)** | Quét dải rộng `320, 360, 375, 390, 412, 430px` dưới User-Agent iOS Messenger/Google WebView (`FBIOS;FBSS/3;GSA/301.0`): **0px tràn ngang**, chữ `SmartStudy` không bị cắt ở cả `320px` và `360px`, nút trợ lý giọng nói thu gọn chỉ còn **1 nút micro tròn duy nhất**, **0 lỗi JS runtime**. |

---

## 2. Chi tiết các hạng mục đã sửa và xác minh

### 2.1. P0 — Sửa lỗi Đấu trường PK (`src/lib/pkArenaEngine.ts`, `src/components/PKArena.tsx`)
- **Hủy ghép trận / rời trận an toàn:** Quản lý phiên trận theo mã định danh phiên (`isActiveMatchSession`), hủy sạch bộ đếm và callback trễ khi người chơi hủy tìm trận hoặc quay về sảnh; kiểm thử trình duyệt thực tế xác nhận chuyển về màn hình chọn đấu trường không bị trắng trang và chơi tiếp bình thường.
- **Thẻ kỹ năng & vòng đấu:** Đã sửa và kiểm thử đầy đủ các thẻ ẩn/kỹ năng trong `evaluatePkRound` (`shadow_step`, `double_time` phân biệt trả lời `<= 3s` và `> 3s`, `magnet_coin`, `venom_bite`, `phoenix_rebirth`, `gods_judgment`) và thẻ gợi ý/loại trừ (`computeDisabledOptions`) đảm bảo không bao giờ vô hiệu hóa đáp án đúng.
- **Nguồn dự phòng khi mất mạng hoặc API lỗi:** `buildMatchQuestions` kết nối trực tiếp kho chuẩn `bankQuestions()` (`studyGateBank.ts`) và bộ sinh ngoại tuyến, đảm bảo luôn có đủ **3 câu hỏi duy nhất, hợp lệ, đúng lớp** ngay cả khi API chính trả HTTP 500 hoặc dữ liệu hỏng.

### 2.2. P0/P1 — Rương thưởng Bản đồ tri thức, Nhiệm vụ ngày & Tiến độ tuần
- **Rương thưởng Bản đồ tri thức (`src/lib/knowledgeRewards.ts`, `src/App.tsx`, `src/components/knowledge/JourneyPath.tsx`):**
  - Bổ sung rương mốc mỗi 4 chặng (`+50 XP · +30 Xu`) và rương hoàn thành toàn môn (`+80 XP · +50 Xu`).
  - Xác thực E2E trên trình duyệt: hoàn thành 4 chặng Toán học chuyển rương mốc sang `ready` → nhấn mở rương cộng ngay `+50 XP` và `+30 Xu` (cộng thêm thưởng lên cấp tự động nếu chạm ngưỡng cấp độ) → nhấn lần 2 bị chặn hoàn toàn (không cộng đúp) → tải lại trang (`reload`) trạng thái vẫn giữ `"claimed"`.
- **Nhiệm vụ trong `"Kế hoạch hôm nay"` & Đồng bộ bài học thư viện:**
  - Nút `[data-claim-quest]` (`🎁 Nhận quà`) hoạt động trực tiếp trên trình duyệt, cập nhật XP/Xu và biến mất sau khi đã nhận.
  - Khi mở bài học thư viện từ một chặng trên Bản đồ tri thức và đánh dấu hoàn thành, tiến độ được đồng bộ ngược về đúng `nodeId` tương ứng và ghi nhận dấu thời gian hoàn thành tuần.
- **Chỉ số tuần trên Trang chủ (`src/components/Dashboard.tsx`):**
  - Dùng `countLessonsCompletedThisWeek` tính riêng các bài học và chặng hoàn thành trong khung Thứ 2 – Chủ nhật của tuần hiện tại.

### 2.3. P1 — Kho câu hỏi 7 môn Lớp 6–9 & Bộ kiểm thử ma trận 84 tổ hợp
- **Chuẩn hóa dữ liệu & phân tách Lớp 6–9 / 3 mức độ (`src/data/curriculumQuestionBank.ts`, `src/data/studyGateBank.ts`, `src/games/shared/questionEngine.ts`, `src/games/shared/offlineGenerators.ts`):**
  - Đảm bảo 7 môn (`Toán học`, `Ngữ văn`, `Tiếng Anh`, `Khoa học Tự nhiên`, `Lịch sử và Địa lí`, `Tin học`, `Giáo dục công dân`) ở cả 4 khối lớp (6, 7, 8, 9) đều có đủ câu hỏi ở 3 mức `Dễ`, `Trung bình`, `Khó`.
  - Hỗ trợ kiểm tra đáp án phân biệt hoa/thường đối với ký hiệu hóa học/di truyền (`Ca` và `CA`, `AA` và `Aa`).
- **Kết quả kiểm thử ma trận (`src/tests/questionMatrix.test.ts`):**
  - Tổng cộng **84 tổ hợp × 30 lần rút = 2.520 câu hỏi**: 100% đủ đề bài, lời giải, tối thiểu 4 phương án phân biệt (có phân biệt chữ hoa/thường), `correctIndex` hợp lệ.
  - Tỉ lệ trùng lặp nội dung đề giữa mức **Dễ** và mức **Khó** trên toàn bộ 28 cặp Lớp × Môn: **0%**.

### 2.4. P1 — Gmail bố mẹ không bắt buộc (`src/components/StudentGate.tsx`)
- Đổi nhãn thành **`Gmail của bố mẹ (không bắt buộc)`**, cho phép học sinh để trống để vào học ngay không bị chặn.
- Nếu học sinh nhập Gmail, hệ thống vẫn kiểm tra định dạng email hợp lệ và ngăn nhập trùng Gmail của chính học sinh.

### 2.5. Giao diện đối chiếu 2 ảnh mẫu & Responsive Điện thoại / WebView
- **Desktop (`1024px–1920px`, `src/index.css`, `src/components/Sidebar.tsx`):**
  - Căn lại tỷ lệ vùng điều hướng ngang khớp hai ảnh tham chiếu: tab đang mở (`Giải trí`, `Học tập`, …) nổi bật bằng nền xanh ngọc đậm bo tròn toàn phần; trạng thái hover dùng nền xanh bạc hà dịu; menu thả xuống bo góc `20px` với mục đang chọn nền bạc hà sạch.
  - Khoảng cách an toàn giữa mục cuối (`Cài đặt`) và cụm chỉ số học tập đạt **`33px` ở 1440px** và **`414px` ở 1920px**, không chồng lấn.
- **Điện thoại & WebView (`320px–430px`, `src/App.tsx`, `src/components/support/VoiceControl.tsx`):**
  - Thu gọn phần đệm và cỡ chữ header dưới `390px` mà vẫn giữ chiều cao vùng chạm tối thiểu `44px`, giúp chữ **`SmartStudy`** hiển thị trọn vẹn (`brandTruncated: false`, `0px` tràn ngang) từ `320px` đến `430px`.
  - Nút trợ lý giọng nói nổi trên điện thoại chỉ hiển thị **1 nút micro tròn duy nhất** ở trạng thái thu gọn, bỏ toàn bộ nút phụ xung quanh.
  - Đồng bộ `--app-height` theo viewport thực tế và kiểm tra dưới User-Agent WebView Messenger/Google App iOS: `docOverflowX = 0`, `mainOverflowX = 0`, **0 lỗi JS runtime**.

---

## 3. Công bố trung thực về giới hạn môi trường kiểm thử

1. **Giả lập di động / WebView trên Chromium không đầu:** Toàn bộ bài kiểm tra responsive (`320px–430px`) và kiểm thử WebView Messenger/Google App được chạy trong **Chromium headless** bằng cách thay đổi kích thước khung nhìn và chuỗi `User-Agent` (`FBAN/MessengerForiOS;FBIOS;FBSS/3;GSA/301.0`), **chưa thử trực tiếp trên điện thoại iOS/Android vật lý** trong ứng dụng Messenger, Zalo hoặc trình duyệt In-App thực tế.
2. **Tương tác giọng nói trực tiếp (Microphone / Web Speech API):** Các luồng nhận diện giọng nói thời gian thực không chạy thử bằng giọng nói thật trong container không có phần cứng micro.
3. **Biên dịch & kiểm thử chạy tại máy trạm cục bộ:** Không phát sinh lỗi TS/build; các thông báo WebSocket đóng (`ws://...:24678`) trong console trình duyệt là hành vi dự kiến do HMR tắt trong môi trường sandbox.

---

## 4. Danh mục `CẦN GIÁO VIÊN KIỂM TRA` trước hạn nộp KHKT 20/12/2026

Nhờ thầy/cô bộ môn rà soát nhanh nội dung ngân hàng câu hỏi ngoại tuyến và kiến thức theo Chương trình GDPT 2018 (7 môn, Lớp 6–9) trước khi chấm thi:

- [ ] **Toán học (Lớp 6–9):** Kiểm tra phân tầng bài số học/hình học (Lớp 6–7 không lẫn hệ phương trình/hệ thức lượng Lớp 9) và độ chính xác đáp án các câu tính nhẩm/trắc nghiệm.
- [ ] **Ngữ văn (Lớp 6–9):** Rà soát đúng tác phẩm, thể loại và biện pháp tu từ theo từng khối lớp (ví dụ truyện đồng thoại/lục bát ở Lớp 6–7, thơ tám chữ/truyện ngắn hiện đại ở Lớp 8–9).
- [ ] **Tiếng Anh (Lớp 6–9):** Kiểm tra ngữ pháp phân cấp (Hiện tại đơn/Quá khứ đơn ở Lớp 6–7; Câu điều kiện, Bị động, Mệnh đề quan hệ ở Lớp 8–9) và phát âm đọc mẫu.
- [ ] **Khoa học Tự nhiên (Lớp 6–9):** Kiểm tra tính chính xác của ký hiệu hóa học/di truyền phân biệt hoa-thường (`Ca` vs `CA`, `AA` vs `Aa`), cân bằng phương trình và phần Sinh/Lý/Hóa theo đúng khối lớp.
- [ ] **Lịch sử và Địa lí (Lớp 6–9):** Rà soát mốc thời gian lịch sử, địa danh bản đồ và nội dung địa lý Việt Nam/Thế giới đúng phân phối chương trình từng khối.
- [ ] **Tin học (Lớp 6–9):** Kiểm tra câu hỏi thuật toán, sơ đồ khối, bảng tính, an toàn thông tin và lập trình cơ bản đúng chuẩn SGK THCS.
- [ ] **Giáo dục công dân (Lớp 6–9):** Rà soát tình huống đạo đức, pháp luật và kỹ năng sống phù hợp lứa tuổi từng lớp (Lớp 6–9).
- [ ] **Kiểm tra thực địa trên điện thoại thật:** Mở thử liên kết `https://smartstudy-thcs.ai.studio/` trực tiếp bên trong **Messenger**, **Zalo** và **Google App** trên iPhone & Android thật để xác nhận lần cuối trước giờ chấm KHKT.
