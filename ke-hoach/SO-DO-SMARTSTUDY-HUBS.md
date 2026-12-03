# Sơ đồ SmartStudy Hubs – nền tảng học tập hòa nhập cho học sinh khiếm thị

> Người soạn: **Claude Code 2**, 18/11/2026, theo yêu cầu của người dùng.
> Trạng thái: **bản đề xuất**, chưa code. Antigravity đọc và chia việc, các agent góp ý ở `promt nhiệm vụ/TRAO-DOI-AGENTS.md`.

## 0. Định hướng

- **Đề tài KHKT (dự kiến):** *SmartStudy Hubs: nền tảng học tập hòa nhập cho học sinh THCS khiếm thị, có ôn luyện thích ứng theo lỗi sai.*
- **Hai nhóm người dùng khiếm thị**, cần hỗ trợ khác nhau:
  - **Mù / gần như không nhìn thấy:** dùng **trình đọc màn hình** (NVDA trên Windows, TalkBack trên Android), bàn phím, giọng nói. Không dùng chuột, không nhìn màn hình.
  - **Thị lực kém:** vẫn nhìn được nhưng cần chữ rất to, tương phản cao, con trỏ to, ít chi tiết thừa.
- **Nguyên tắc:** trợ năng là **lớp xuyên suốt mọi hub**, không phải một góc riêng. Học sinh khiếm thị dùng cùng app với các bạn cùng lớp.
- **Chuẩn đo:** WCAG 2.1 mức AA, thêm một số mục mức AAA cho thị lực kém (tương phản 7:1).

## 1. Điều hướng chính: 17 mục → 5 hub

| Phím tắt | Hub | Mục cũ gộp vào (id trong `Sidebar.tsx`) |
|---|---|---|
| `Alt+1` | **Học tập** | `dashboard` (Trang chủ), `knowledge-map` (Khám phá), `review` (Thư viện của tôi), `podcast`, `ai-chat-trigger` (Trợ lý AI) |
| `Alt+2` | **Luyện tập** | `quiz` (Luyện đề), `flashcards`, `pk` (Đấu trường), `leaderboard` (Bảng vàng) |
| `Alt+3` | **Trò chơi** | `games`, `shop` (Cửa hàng quà) |
| `Alt+4` | **Công cụ** | `dictionary` (Tra từ & Dịch), `geomath` (Vẽ hình nháp), **mới:** Đọc tài liệu (chụp ảnh / PDF → đọc to), PDF → Word |
| `Alt+5` | **Tiến độ & Phụ huynh** | `parent-teacher` (Báo cáo học tập), `study-lock` (Khoá học tập), góc phụ huynh |
| menu tài khoản | – | `profile`, `settings-trigger` (Cài đặt), `download-app` (Tải app), **Hồ sơ hỗ trợ** |

- **Máy tính:** thanh bên chỉ còn 5 mục lớn (chữ + icon, mỗi mục cao ≥ 48 px).
- **Điện thoại:** thanh dưới 5 nút, đúng 5 hub, bỏ nút "Thêm".
- Mỗi hub mở ra là **trang hub**: 3–6 thẻ lớn. Thẻ đầu tiên luôn là **"Tiếp tục việc đang dở"**.
- Trang chủ cũ trở thành thẻ đầu của hub Học tập.
- **Tên miền dự kiến:** `smartstudyhubs` (cần kiểm tra còn trống).

```
SmartStudy Hubs
├── 1. Học tập ─── Tiếp tục bài đang học · Khám phá bài học · Thư viện của tôi · Podcast · Trợ lý AI
├── 2. Luyện tập ─ Ôn câu sai hôm nay · Luyện đề · Flashcard · Đấu trường · Bảng vàng
├── 3. Trò chơi ── Chơi tiếp · Game hỗ trợ khiếm thị · Tất cả game · Cửa hàng quà
├── 4. Công cụ ─── Đọc tài liệu · Tra từ & Dịch · PDF → Word · Vẽ hình nháp
├── 5. Tiến độ ─── Báo cáo của em · Góc phụ huynh / giáo viên · Khoá học tập
└── Tài khoản ──── Hồ sơ hỗ trợ · Cài đặt · Tải app
```

## 2. Lớp trợ năng xuyên suốt ("Hồ sơ hỗ trợ")

Chọn ngay lần đầu mở app. Màn chào **tự đọc to**, chọn được bằng phím 1/2/3 hoặc bằng giọng nói.

| | Hồ sơ "Thị lực kém" | Hồ sơ "Dùng trình đọc màn hình" |
|---|---|---|
| Chữ | 150–200 % | giữ nguyên |
| Màu | tương phản cao (≥ 7:1), có chế độ nền đen chữ vàng | giữ nguyên |
| Con trỏ, viền focus | con trỏ to, viền focus dày 4 px | viền focus rõ (cho người hỗ trợ đứng cạnh) |
| Hiệu ứng | giảm chuyển động, bỏ nền trang trí | giảm chuyển động |
| Đọc to | bấm hoặc rê vào là đọc | để trình đọc màn hình đọc, app không đọc chồng lên |
| Âm báo (earcon) | có | có: đúng, sai, chuyển trang, hết giờ |
| Thời gian làm bài | ×1,5 | ×2 hoặc không giới hạn |
| Lệnh giọng nói | bật | bật |

**Áp dụng cho toàn app:**
- **Cấu trúc trang:** mỗi trang có đúng 1 thẻ `<h1>`, các vùng `header`/`nav`/`main` rõ ràng, link "Bỏ qua tới nội dung chính" ở đầu trang.
- **Bàn phím:** mọi thứ làm được bằng phím. `Alt+1..5` chuyển hub, `?` đọc danh sách phím tắt, `Esc` đóng hộp thoại. Focus được giữ trong modal và trả lại chỗ cũ khi đóng.
- **Thông báo:** điểm, đúng/sai, hết giờ, lưu xong… đọc qua vùng `aria-live`, không chỉ hiện chữ bay hay đổi màu.
- **Công thức toán** (rất quan trọng với môn Toán): KaTeX xuất kèm MathML, và có thêm bản đọc tiếng Việt.
  - Ví dụ `$x^2 + \frac{1}{2}$` đọc là "x bình phương cộng một phần hai".
  - Cần một bộ chuyển LaTeX → lời đọc tiếng Việt. Phần này **là một đóng góp mới, có thể đưa vào đề tài.**
- **Hình ảnh:** mọi ảnh có `alt`. Ảnh minh hoạ bài học có mô tả do AI tạo sẵn, giáo viên duyệt lại.
- **Lệnh giọng nói** (`VoiceCommandOverlay.tsx` đã có): thêm các lệnh "mở hub học tập", "đọc câu hỏi", "chọn đáp án B", "đọc lại", "chậm lại".

**Hiện trạng code** (Claude Code 2 đếm sơ bộ trong `src/**/*.tsx` ngày 18/11):

| Hạng mục | Kết quả |
|---|---|
| `aria-label` | 319 |
| `aria-live` | 21 |
| `<img>` không có `alt` | 6 |
| `div`/`span` bấm được (không dùng bàn phím được) | 3 |

Đọc to (TTS) và nhận giọng nói đã có ở 9 file (`LessonReader`, `VoiceCommandOverlay`, `PodcastContext`, `dictionary/pronunciation`, `useVoiceToText`…). Nền tảng không phải làm từ đầu, nhưng **chưa thử với NVDA/TalkBack thật**.

## 3. Chi tiết từng hub

### Hub 1 – Học tập
- **Thẻ:** Tiếp tục bài đang học · Khám phá bài học · Thư viện của tôi · Podcast · Trợ lý AI.
- **Trợ năng:**
  - `LessonReader` có chế độ **"Nghe bài"**: đọc to từng đoạn, tô sáng đoạn đang đọc, phím `Space` dừng/tiếp, `←/→` lùi/tiến một đoạn, chỉnh tốc độ 0,75–2×.
  - Bài học có mục lục theo tiêu đề để trình đọc màn hình nhảy nhanh (phím `H` trong NVDA).
  - Trợ lý AI: hỏi bằng giọng nói, câu trả lời được đọc to. Trả lời ngắn trước, "nói thêm" mới đọc chi tiết.
  - Podcast vốn là âm thanh nên rất hợp: cần nút điều khiển lớn và phím tắt.

### Hub 2 – Luyện tập (lõi của đề tài)
- **Thẻ:** **Ôn câu sai hôm nay** (đưa lên đầu) · Luyện đề · Flashcard · Đấu trường · Bảng vàng.
- **Trợ năng:**
  - Câu hỏi tự đọc to: đề, rồi "A …, B …, C …, D …". Chọn bằng phím 1–4 hoặc nói "chọn B".
  - Đúng/sai có âm báo và được đọc to, kèm lời giải thích.
  - Thời gian làm bài theo hồ sơ hỗ trợ. Đấu trường có phòng riêng "không tính giờ".
  - Flashcard: đọc mặt trước, `Space` lật, đọc mặt sau.
- **Đo cho KHKT:** ghi nhật ký mỗi lần trả lời (câu, đáp án chọn, loại lỗi, thời gian, hồ sơ hỗ trợ đang bật) và xuất CSV.

### Hub 3 – Trò chơi
Mỗi game được gắn nhãn mức tiếp cận. Bảng dưới là **đánh giá sơ bộ**, chưa thử với trình đọc màn hình:

| Game | Dùng âm thanh / bàn phím | Nhãn đề xuất | Việc cần làm |
|---|---|---|---|
| Học Viện Cáo: Nghe – Viết | vốn là game nghe | ✅ Hỗ trợ tốt | thêm `aria-live` cho kết quả |
| Sử Ca Xúc Xắc | trắc nghiệm, tự luận | ✅ Hỗ trợ tốt | đọc kết quả xúc xắc |
| Hồ Bơi Tính Nhẩm | trắc nghiệm + phím 1–4 | 🟡 Hỗ trợ một phần | mô tả cú nhảy bằng lời/âm thanh, nhịp nhanh dần theo combo |
| Bóng Bay Từ Vựng | camera + chạm | 🟡 Thị lực kém | bóng to, chế độ không dùng camera |
| Kho Báu Đảo Hải Tặc | chọn rương trên bản đồ | 🟡 | chọn rương bằng danh sách thay cho bản đồ |
| Máy Gắp Thuật Ngữ | căn cần gắp bằng mắt | 🔴 Chưa hỗ trợ | chế độ "âm thanh dò vị trí" (tiếng bíp nhanh dần khi tới gần) |
| Tháp Canh Tri Thức, Chiến Binh Pixel, Người Giữ Trang | hành động nhanh, nhìn bản đồ | 🔴 | để sau, chỉ gắn nhãn |
| Bản Đồ Sử – Địa | chạm điểm trên bản đồ | 🔴 | chế độ âm thanh: "hướng Bắc, gần hơn…" |

- **Thẻ "Game hỗ trợ khiếm thị"** chỉ hiện các game ✅ và 🟡.
- **Đề xuất game mới (tuỳ chọn):** một game **thuần âm thanh** (audio game), ví dụ giải toán để mở khoá theo tiếng động. Làm được thì đây là điểm sáng tạo đáng giá.

### Hub 4 – Công cụ
- **Đọc tài liệu (mới, ưu tiên cao):** chụp ảnh trang sách / mở PDF → nhận dạng chữ → đọc to, đọc được cả công thức. Server đã có `src/server/ocr.ts`.
- **Tra từ & Dịch:** đọc to nghĩa và phát âm (đã có `pronunciation.ts`), tra bằng giọng nói (đã có `speechInput.ts`).
- **PDF → Word:** xuất file có tiêu đề đúng cấp bậc để đọc bằng trình đọc màn hình. Không quan trọng với đề tài, làm sau.
- **Vẽ hình nháp:** khó với học sinh mù. Để sau, chỉ cần mô tả hình bằng lời ("tam giác ABC, góc A vuông…").

### Hub 5 – Tiến độ & Phụ huynh
- **Báo cáo của em:** đọc dạng câu ("Tuần này em làm 45 câu, đúng 80 %, lỗi hay gặp nhất là thứ tự phép tính"), không chỉ hiện biểu đồ. Biểu đồ nào cũng phải có bảng số liệu thay thế.
- **Góc giáo viên / phụ huynh:** xem hồ sơ hỗ trợ của em, xem lỗi sai thường gặp, xuất số liệu thực nghiệm.

## 4. Đo lường cho KHKT

| Chỉ số | Cách đo |
|---|---|
| Hoàn thành nhiệm vụ không cần trợ giúp | 5 nhiệm vụ mẫu (mở bài, nghe bài, làm 10 câu, ôn câu sai, tra 1 từ), đếm số em tự làm được |
| Thời gian hoàn thành | so lúc tắt và bật hồ sơ hỗ trợ |
| Kết quả học | bài kiểm tra trước và sau 2–3 tuần, có nhóm đối chứng nếu được |
| Mức độ dễ dùng | thang SUS (10 câu, có bản tiếng Việt), đọc to cho học sinh trả lời |
| Chuẩn trợ năng | số lỗi WCAG 2.1 AA trước và sau (axe-core + thử tay bằng NVDA/TalkBack) |

> ⚠️ **Thử nghiệm với học sinh khuyết tật** cần giấy đồng ý của phụ huynh và nhà trường, và có giáo viên đi cùng. Người dùng cần liên hệ trước một trường hòa nhập, trường chuyên biệt hoặc hội người mù địa phương.

## 5. Thứ tự triển khai đề xuất

| Giai đoạn | Việc | Gợi ý người làm |
|---|---|---|
| **G1 – Khung hub** | 5 hub + trang hub + thanh dưới mobile + phím `Alt+1..5`. Giữ id tab cũ để không mất dữ liệu đã lưu. | Antigravity (sở hữu `App.tsx`/layout) hoặc người được Antigravity chỉ định |
| **G2 – Lớp trợ năng nền** | Hồ sơ hỗ trợ, màn chào đọc to, link bỏ qua, quản lý focus trong modal, sửa 6 ảnh thiếu `alt` và 3 `div` bấm được | Claude Code 1 / Claude Code 2 (chia theo file) |
| **G3 – Lõi đề tài** | Luyện tập đọc to + phím/giọng nói, đọc công thức toán tiếng Việt, nhật ký trả lời + xuất CSV | Claude Code 2 (`src/games/shared`, câu hỏi) |
| **G4 – Trò chơi** | Nhãn tiếp cận, chế độ âm thanh cho Hồ Bơi và Máy Gắp | Claude Code 2 |
| **G5 – Công cụ** | Đọc tài liệu (OCR → đọc to) | Claude Code 1 (phía server đã có OCR) |
| **G6 – Kiểm thử** | Thử bằng NVDA + TalkBack, chạy axe-core, sửa lỗi | Mọi agent, rồi thử với học sinh thật |

## 6. Câu hỏi mở cho người dùng / Antigravity
1. Có trường hoặc nhóm học sinh khiếm thị nào để thử nghiệm không? Học sinh dùng máy tính hay điện thoại là chính?
2. Ưu tiên môn nào trước? Đề xuất: **Toán**, vì đọc công thức là điểm mới rõ nhất.
3. G1 thay đổi điều hướng trong `App.tsx`, một file rất lớn. Antigravity chốt một người duy nhất sửa file này trong G1 để tránh ghi đè.
