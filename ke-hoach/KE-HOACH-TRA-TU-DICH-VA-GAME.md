# KẾ HOẠCH CHI TIẾT: TÍNH NĂNG "TRA TỪ & DỊCH" + LÀM LẠI CÁC TRÒ CHƠI CŨ

> Dành cho SmartStudy (React 19 + Vite + Tailwind v4 + Express `server.ts`, app Windows Electron, app Android Capacitor 8).
> Soạn ngày 16/11/2026. Viết để bạn **làm từng bước sau giờ học**: mỗi bước có **mục tiêu, file cần sửa, prompt dán cho AI (Claude Code / Gemini), cách kiểm tra**.

---

## MỤC LỤC

0. [Cách dùng tài liệu này](#0-cách-dùng-tài-liệu-này)
1. [Hiện trạng: app đã có gì để tận dụng](#1-hiện-trạng-app-đã-có-gì-để-tận-dụng)
2. [Kết quả tìm hiểu trên mạng (tóm tắt có nguồn)](#2-kết-quả-tìm-hiểu-trên-mạng)
3. [Tính năng "Tra từ & Dịch" – thiết kế](#3-tính-năng-tra-từ--dịch--thiết-kế)
4. [Tính năng "Tra từ & Dịch" – các bước làm + prompt](#4-tra-từ--dịch--các-bước-làm--prompt)
5. [Đánh giá các trò chơi cũ](#5-đánh-giá-các-trò-chơi-cũ)
6. [Nguyên tắc thiết kế game học tập (rút ra từ nghiên cứu)](#6-nguyên-tắc-thiết-kế-game-học-tập)
7. [Làm lại 6 trò chơi – các bước làm + prompt](#7-làm-lại-6-trò-chơi--các-bước-làm--prompt)
8. [Thứ tự làm đề xuất & thời gian](#8-thứ-tự-làm-đề-xuất--thời-gian)
9. [Danh sách kiểm tra chung trước khi build](#9-danh-sách-kiểm-tra-chung)
10. [Rủi ro, pháp lý, an toàn cho học sinh](#10-rủi-ro-pháp-lý-an-toàn)
11. [Nguồn tham khảo](#11-nguồn-tham-khảo)

---

## 0. Cách dùng tài liệu này

1. Làm **theo thứ tự** các bước (mỗi bước ~1–3 giờ). Không nhảy cóc: bước sau dùng code bước trước.
2. Mỗi bước: mở Claude Code trong thư mục dự án → **dán nguyên khối "PROMPT"** → chờ làm xong → làm phần **"KIỂM TRA"**.
3. Khi AI hỏi lại, trả lời theo phần "Thiết kế" (mục 3, 6).
4. Sau mỗi bước chạy: `npx tsc --noEmit` (phải không có lỗi) và `npm run dev` để xem thử.
5. Xong cả một nhóm tính năng mới build: `npm run build:desktop`, `npm run build:android:release`, `npm run build:download-page`.
6. **Khoá API**: đã có thư mục `api-keys/` (xem `api-keys/HUONG-DAN.txt`), tự chuyển khoá khi hết hạn mức. Mọi tính năng AI mới **phải gọi qua `getAiClient()`** (file `src/server/aiPool.ts`), không tự tạo `GoogleGenAI`.

Quy ước chung cho mọi prompt (AI cần tuân theo):
- Giao diện tiếng Việt, nút ≥ 44px trên điện thoại, chữ ≥ 14px, có `aria-label`, chạy tốt ở bề rộng 360px và 1920px.
- Không đưa khoá API vào code phía trình duyệt. Gọi AI qua server (`/api/...`).
- Tính năng nặng thì `React.lazy` (tải khi mở).
- Không thêm thư viện lớn nếu không cần; ghi rõ lý do khi thêm.

---

## 1. Hiện trạng: app đã có gì để tận dụng

| Thứ đã có | Ở đâu | Dùng lại thế nào |
|---|---|---|
| Từ điển AI giải thích từ bôi đen trong bài học | `POST /api/ai-dictionary` (server.ts), gọi từ `src/components/LessonReader.tsx` (~dòng 1098) | Giữ nguyên cho "thuật ngữ trong bài"; tính năng mới thêm tra Anh–Việt đầy đủ |
| Đọc giọng nói tiếng Việt | `POST /api/podcast-tts` (server.ts) | Mở rộng thêm tiếng Anh (tham số `lang`) |
| Bộ khoá AI nhiều khoá + tự chuyển | `src/server/aiPool.ts`, `api-keys/keys.env` | Mọi gọi AI mới đi qua `getAiClient()` |
| Danh sách Unit Tiếng Anh Global Success 6–9 | `src/data/gameCurriculum.ts` (`ENGLISH_UNITS`) | Gắn nhãn "từ này thuộc Unit X lớp Y" |
| Chống lặp câu hỏi | `src/games/shared/questionMemory.ts`, `src/server/gameQuestions.ts` | Dùng cho game mới |
| Ngân hàng 120 câu Toán 6–9 | `src/lib/pixelVanguardQuestions.ts` (`FALLBACK_QUESTIONS_BY_GRADE`) | Câu hỏi offline cho game Toán |
| Ngân hàng câu hỏi 7 môn (offline) | `src/data/studyGateBank.ts` | Câu hỏi offline cho game đa môn |
| Flashcard | `src/components/Flashcards.tsx` | Sổ từ xuất sang Flashcard |
| Game English Pop (bóng bay từ vựng, camera) | `src/games/english-pop/` | Lấy từ trong **Sổ từ** để chơi |
| Chế độ game toàn màn hình | `src/lib/gameMode.ts` | Dùng cho game làm lại |
| Khung game, thưởng XP/Xu, kỷ lục | `src/games/types.ts` (`GameComponentProps`), `src/components/GameHub.tsx` | Dùng nguyên |

---

## 2. Kết quả tìm hiểu trên mạng

### 2.1 App dịch / từ điển đang làm được gì

**Google Dịch** (theo mô tả trên App Store và các bài hướng dẫn):
- Dịch văn bản gõ/dán; **dịch bằng camera** (chĩa camera để dịch ngay, hoặc chụp ảnh để dịch chính xác hơn).
- **Chế độ hội thoại**: hai người nói hai thứ tiếng, app dịch từng lượt.
- **Viết tay** trên màn hình.
- **Dịch ngoại tuyến** khi tải gói ngôn ngữ.
- **Gắn sao lưu** từ/câu đã dịch để xem lại; năm 2026 có thêm widget màn hình chính (camera, giọng nói, hội thoại, dịch clipboard).

**TFlat** (App Store, Sforum, Hoàng Hà Mobile):
- Khoảng 400.000 từ Anh–Việt, 150.000 từ Việt–Anh; **phát âm Anh–Anh và Anh–Mỹ**.
- Tra offline, dịch văn bản, **dịch chữ trong ảnh**, **tra bằng giọng nói**, đăng nhập để sao lưu từ đã lưu.
- **"Cửa sổ tra nhanh"**: tra từ ngay trong app/tài liệu khác mà không cần mở TFlat.
- Có **trò chơi học từ vựng** kèm chấm điểm, theo dõi tiến độ.

**Laban Dictionary**: miễn phí, không quảng cáo, offline (Anh–Việt, Việt–Anh, Anh–Anh); tiện ích trình duyệt **nhấp đúp/bôi đen để tra**; bản web có quản lý từ vựng.

**Oxford Learner's Dictionaries**:
- **Oxford 3000** (từ cốt lõi A1–B2) và **Oxford 5000** (thêm 2.000 từ B2–C1), gắn **cấp độ CEFR cho từng nghĩa**.
- Có **ghi chú collocation** (cụm từ hay đi cùng) trong từng mục từ.

→ **Rút ra cho SmartStudy:** học sinh cần (1) tra nhanh 1 từ có phiên âm IPA + nút đọc Anh–Mỹ/Anh–Anh, (2) dịch câu/đoạn, (3) tra bằng giọng nói và ảnh, (4) tra nhanh ngay trong bài học, (5) **lưu sổ từ rồi ôn lại bằng game/flashcard**. Điểm khác biệt nên có: **gắn từ với Unit trong sách Global Success**, cấp độ CEFR, ví dụ đơn giản hợp lứa tuổi, và **không quảng cáo**.

### 2.2 Nguồn dữ liệu / công nghệ

| Nhu cầu | Lựa chọn | Ghi chú từ nghiên cứu |
|---|---|---|
| Định nghĩa tiếng Anh + IPA + file phát âm | **Free Dictionary API** `https://api.dictionaryapi.dev/api/v2/entries/en/<từ>` | Miễn phí, không cần khoá; mảng `phonetics` có phiên âm và **link mp3 (đôi khi trống)**; dự án cộng đồng "best-effort" → **phải cache và có phương án dự phòng** |
| Nghĩa tiếng Việt, ví dụ, cụm từ | **AI qua `getAiClient()`** | Trả JSON có cấu trúc; cache lâu |
| Dịch câu/đoạn | **AI qua `getAiClient()`** | Dự phòng offline Android: **ML Kit on-device translation** (dùng chính mô hình offline của Google Dịch, gói ngôn ngữ tải về khi cần, ~30 MB/ngôn ngữ theo plugin Capawesome; cần kiểm tra danh sách có tiếng Việt) – để giai đoạn sau |
| Đọc từ tiếng Anh | 1) mp3 thật từ Free Dictionary API; 2) đọc trên máy; 3) server | **Web Speech API trong Android WebView không đáng tin** (ResponsiveVoice khuyên dùng TTS phía server) → trên Android dùng plugin **`@capacitor-community/text-to-speech`** (có bản cho Capacitor 8; Android 11+ phải khai báo `<queries>` dịch vụ TTS). Danh sách giọng có thể ghi `en_US` thay vì `en-US` → phải chuẩn hoá |
| Nói để tra / luyện phát âm | **`@capacitor-community/speech-recognition`** (Android, cần quyền RECORD_AUDIO); trên Windows/web dùng `webkitSpeechRecognition` của Chromium nếu có | Plugin chính thức **không chấm phát âm**; chấm điểm phát âm thật cần Azure Pronunciation Assessment (trả phí) → bản đầu chỉ so khớp chữ |
| Dịch chữ trong ảnh | **Tesseract.js** (chạy trong trình duyệt bằng WebAssembly, Web Worker) | Ảnh chụp điện thoại thô cho kết quả kém → **cần tiền xử lý** (cắt vùng, tăng tương phản, xám hoá); kiểm thử trên máy thật. Phương án nhẹ hơn: gửi ảnh cho AI đọc chữ (AI đa phương thức) |
| Ôn từ đã lưu | **ts-fsrs** (thuật toán FSRS v6, TypeScript) | `createEmptyCard()`, `fsrs()`, `scheduler.repeat(card, now)`; README mới yêu cầu Node ≥ 20 (chỉ ảnh hưởng lúc build) |

### 2.3 Thiết kế game học tập – nghiên cứu nói gì

- **Blooket**: cùng một bộ câu hỏi dùng cho **nhiều chế độ chơi** (Tower Defense, Gold Quest, Racing, Battle Royale…) → học sinh không chán.
- **Gimkit**: trả lời đúng được **tiền ảo để mua power-up** → thêm chiến thuật, không chỉ nhớ máy móc.
- **Kahoot**: thi đấu nhanh trực tiếp; có chế độ "bài tập về nhà" chơi lúc nào cũng được.
- Tổng hợp nghiên cứu (bài Nerdbot tóm tắt các meta-analysis): game học tập cho **hiệu quả học tập từ nhỏ đến vừa**, **tăng động lực rõ hơn**; hiệu quả phụ thuộc **cách tổ chức**; buổi ôn lẻ tẻ cho hiệu quả thấp nhất; hứng thú giảm dần sau đợt đầu nhưng vẫn hơn phiếu bài tập.
- **Truy xuất (retrieval practice) + phản hồi**: đưa câu hỏi vào lối chơi, phản hồi riêng tư giúp học sinh dám thử – sai.
- **Độ khó thích ứng**: có ý kiến trái chiều – tự hạ độ khó có thể **lấy mất quyền chọn của học sinh**; nên cho **chơi lại màn sau khi xem giải thích** thay vì tự động làm dễ đi.
- **Duolingo** (chuỗi ngày, liên đoàn, "tim"): tăng số người quay lại hằng ngày, nhưng bị phê bình vì khiến người học **chạy theo điểm thay vì học kỹ**, và có lo ngại đạo đức với trẻ em (thông báo dồn dập, hình ảnh gây áp lực).

→ **Rút ra**: dùng **1 bộ câu hỏi chung – nhiều kiểu chơi**; có **phần thưởng chiến thuật** vừa phải; **giải thích sau mỗi câu sai** và **ôn lại câu sai cuối ván**; ván ngắn 3–6 phút; **không** phạt nặng, không thông báo gây áp lực; điểm thưởng dựa trên **trả lời đúng**, không dựa trên số ván cày.

---

## 3. Tính năng "Tra từ & Dịch" – thiết kế

### 3.1 Tên và vị trí
- Tên mục: **"Tra từ & Dịch"** (biểu tượng `Languages`). Thêm vào menu trái (`src/components/Sidebar.tsx`), bảng "Thêm" trên điện thoại, và `TAB_METADATA_MAP` trong `src/App.tsx` (id tab: `dictionary`).
- Phím tắt máy tính: **Alt+D** mở tra từ.
- Nút nổi "Tra nhanh" trong màn đọc bài (`LessonReader`).

### 3.2 Phiên bản
| Bản | Gồm | Thời gian ước tính |
|---|---|---|
| **v1 (bắt buộc)** | Tra 1 từ Anh→Việt (IPA, đọc US/UK, nghĩa theo loại từ, ví dụ, cụm từ, đồng/trái nghĩa, CEFR, Unit sách); dịch câu/đoạn Anh⇄Việt; nút đọc; lịch sử; **Sổ từ** (gắn sao); bộ nhớ đệm | 3–4 buổi |
| **v2** | Tra bằng giọng nói; luyện phát âm (so khớp); ôn Sổ từ bằng FSRS; Sổ từ → Flashcard & English Pop; tra nhanh khi bôi đen/nhấp đúp mọi nơi | 3 buổi |
| **v3** | Dịch chữ trong ảnh/camera; từ điển offline mini (từ trong sách lớp 6–9); dịch offline Android (ML Kit) | 3–4 buổi |

### 3.3 Màn hình (bố cục)

**Máy tính (≥1024px):** 2 cột giống app dịch:
```
┌──────────────────────────── Tra từ & Dịch ────────────────────────────┐
│ [Tiếng Anh ▾]  ⇄  [Tiếng Việt ▾]          [Từ điển] [Dịch đoạn] [Sổ từ ⭐] │
├───────────────────────────────┬───────────────────────────────────────┤
│ Ô nhập (tối đa 2000 ký tự)    │ Kết quả                                │
│  🎤 Nói   📷 Ảnh   ✕ Xoá     │  (thẻ từ điển HOẶC bản dịch)          │
│  gợi ý từ khi gõ (autocomplete)│  🔊 US  🔊 UK  🐢 chậm   ⭐ Lưu   📋 Chép │
├───────────────────────────────┴───────────────────────────────────────┤
│ Lịch sử tra gần đây (chip bấm lại được)                                │
└────────────────────────────────────────────────────────────────────────┘
```
**Điện thoại:** xếp dọc; ô nhập trên, kết quả dưới; nút ⇄ đổi chiều; thanh nút 🎤 📷 ở cạnh dưới ô nhập (≥44px).

**Thẻ từ điển (khi nhập 1 từ hoặc cụm ≤ 3 từ):**
```
apple  /ˈæp.əl/  🔊US 🔊UK 🐢       [A1]  [Unit 3 – Lớp 6]   ⭐
───────────────────────────────────────
DANH TỪ
 1. quả táo
    • I eat an apple every day. → Tôi ăn một quả táo mỗi ngày. 🔊
 2. (Apple) hãng Apple (thương hiệu)
Cụm từ hay dùng: apple juice (nước táo), apple pie (bánh táo)
Đồng nghĩa: —   Trái nghĩa: —
Họ từ: apples (số nhiều)
Mẹo nhớ: "An apple a day keeps the doctor away."
```
**Kết quả dịch đoạn:** bản dịch + nút 🔊 đọc + "Giải thích ngắn" (1–3 ghi chú ngữ pháp/từ khó) + **bấm vào từng từ trong câu gốc để mở thẻ từ điển**.

**Sổ từ ⭐:** danh sách từ đã lưu (lọc: chưa thuộc / đang học / đã thuộc; theo Unit), nút **"Ôn ngay"** (FSRS – v2), **"Chơi với từ này"** (mở English Pop dùng Sổ từ – v2), **"Thêm vào Flashcard"**.

### 3.4 Kiến trúc kỹ thuật

```
Trình duyệt / app                                   Server (Express)
─────────────────                                   ────────────────
src/features/dictionary/
  DictionaryPage.tsx  ──fetch──►  POST /api/dict/lookup   { word }
  WordCard.tsx                       1. cache LRU (bộ nhớ) + file data/dict-cache.json
  TranslatePanel.tsx  ──fetch──►     2. Free Dictionary API (IPA, mp3, nghĩa EN)   [timeout 4s]
  WordBook.tsx                       3. AI (getAiClient) → nghĩa VI, ví dụ, cụm từ, CEFR  [JSON schema]
  pronunciation.ts                   4. gắn Unit từ gameCurriculum / wordlist
  dictStore.ts (IndexedDB)       POST /api/translate      { text, from, to }  → AI, cache
                                 GET  /api/dict/tts?text=&lang=en-US|en-GB&slow=1 → mp3
```
- **Client cache**: IndexedDB (`smartstudy-dict` store `entries`, `history`, `wordbook`) – tra lại từ cũ không cần mạng.
- **Đọc âm** (`pronunciation.ts`): thứ tự ưu tiên ① mp3 từ Free Dictionary API (giọng người thật), ② Android: `@capacitor-community/text-to-speech` (giọng máy, chạy offline nếu máy có gói giọng), Windows/web: `speechSynthesis` (chọn giọng `en-US`/`en-GB`, chuẩn hoá `en_US`), ③ server `/api/dict/tts`.
- **Giới hạn**: từ ≤ 60 ký tự; đoạn ≤ 2000 ký tự; client chờ 400ms sau khi ngừng gõ mới tra (debounce); server giới hạn 30 lượt/phút/IP.

**Kiểu dữ liệu (TypeScript):**
```ts
export interface DictSense { meaningVi: string; meaningEn?: string; examples: { en: string; vi: string }[]; cefr?: "A1"|"A2"|"B1"|"B2"|"C1"|"C2" }
export interface DictEntry {
  word: string;
  ipaUs?: string; ipaUk?: string;
  audioUs?: string; audioUk?: string;          // link mp3 nếu có
  partsOfSpeech: { pos: string; posVi: string; senses: DictSense[] }[];
  collocations: { en: string; vi: string }[];
  synonyms: string[]; antonyms: string[];
  wordFamily: string[];                          // apple → apples; happy → happiness, unhappy...
  memoryTip?: string;
  textbookUnits: { grade: string; unitId: string; label: string }[];  // từ gameCurriculum
  source: ("freedict"|"ai"|"offline")[];
  fetchedAt: number;
}
export interface TranslateResult { translation: string; detectedLang: "en"|"vi"|"other"; notes: string[]; alternatives?: string[] }
export interface WordBookItem { word: string; addedAt: number; entry: DictEntry; fsrs?: unknown /* Card của ts-fsrs */; status: "new"|"learning"|"known" }
```

### 3.5 Tiêu chí chất lượng
- Tra 1 từ phổ biến (apple, environment, go) **< 1,5 giây** lần đầu, **< 100ms** lần sau (cache).
- Mọi nghĩa tiếng Việt phải **đúng nghĩa trong ngữ cảnh học sinh THCS**, ví dụ câu ngắn ≤ 12 từ, không nội dung người lớn.
- Không có mạng: tra lại từ đã tra trước đó vẫn được; báo rõ "Đang ngoại tuyến".
- Hoạt động ở 360px (điện thoại nhỏ) và 1920px; đọc âm chạy được trong **APK Android** (kiểm tra máy thật).

---

## 4. "Tra từ & Dịch" – các bước làm + prompt

### BƯỚC D1 – API tra từ trên server
**Mục tiêu:** `POST /api/dict/lookup` trả `DictEntry` hoàn chỉnh, có cache.
**File:** tạo `src/server/dictionary.ts`, sửa `server.ts` (đăng ký route), tạo `src/features/dictionary/types.ts`.

**PROMPT:**
```
Bạn đang làm dự án SmartStudy (React + Vite + Express server.ts). Hãy tạo API tra từ Anh–Việt.

1. Tạo src/features/dictionary/types.ts với các interface DictSense, DictEntry, TranslateResult, WordBookItem
   đúng như mục 3.4 trong ke-hoach/KE-HOACH-TRA-TU-DICH-VA-GAME.md.
2. Tạo src/server/dictionary.ts, export registerDictionaryRoutes(app: Express, ai: AiClient) (AiClient lấy từ ./aiPool).
   Route POST /api/dict/lookup body { word: string }:
   - Chuẩn hoá: trim, lowercase, chỉ cho chữ cái tiếng Anh, dấu nháy, gạch nối, khoảng trắng; tối đa 60 ký tự, tối đa 3 từ.
     Sai → 400 với thông báo tiếng Việt.
   - Cache: Map LRU 2000 mục trong bộ nhớ + ghi file JSON ở thư mục dữ liệu (process.env.SMARTSTUDY_DATA_DIR || cwd)/data/dict-cache.json
     (ghi trễ 5 giây, gộp nhiều lần ghi). Cache hợp lệ 30 ngày.
   - Gọi https://api.dictionaryapi.dev/api/v2/entries/en/<word> (timeout 4 giây, fetch + AbortController).
     Lấy IPA và link mp3: link chứa "-us" là US, "-uk" là UK; lấy nghĩa tiếng Anh, loại từ, synonyms, antonyms.
     404 hoặc lỗi → bỏ qua, vẫn tiếp tục bằng AI.
   - Gọi ai.models.generateContent (model "gemini-3.8-flash", responseMimeType application/json, responseSchema đầy đủ,
     temperature 0.2) để có: các loại từ kèm posVi, từng nghĩa tiếng Việt (tối đa 4 nghĩa/loại từ, nghĩa thường gặp trước),
     mỗi nghĩa 1–2 ví dụ câu ngắn ≤ 12 từ hợp với học sinh THCS kèm bản dịch, cefr ước lượng,
     collocations (≤5, có nghĩa Việt), wordFamily (≤6), memoryTip (1 câu tiếng Việt), ipaUs/ipaUk nếu Free Dictionary không có.
     Đưa dữ liệu tiếng Anh lấy được ở bước trên vào prompt làm căn cứ. Yêu cầu: không bịa, nội dung phù hợp trẻ em.
   - Gắn textbookUnits: tra trong ENGLISH_UNITS (src/data/gameCurriculum.ts) – nếu từ/cụm xuất hiện trong nhãn chủ đề của Unit
     thì gắn; ngoài ra tạo file src/data/textbookWords.ts (để trống mảng, bước sau điền) với dạng { word, grade, unitId }[] và tra trong đó.
   - Trả { success: true, entry }. Lỗi AI và không có Free Dictionary → 503 { success:false, error: "Chưa tra được từ này, thử lại sau." }.
   - Giới hạn 30 yêu cầu/phút/IP (Map đơn giản theo req.ip).
3. Đăng ký trong server.ts ngay sau registerGameQuestionRoutes(app, ai).
4. Viết file kiểm thử tạm %TEMP%/dict-test.ts dùng AI giả (object có models.generateContent trả JSON mẫu) và fetch giả,
   kiểm tra: chuẩn hoá đầu vào, cache lần 2 không gọi AI, Free Dictionary lỗi vẫn trả kết quả, từ quá dài bị 400.
Chạy npx tsc --noEmit phải sạch.
```
**KIỂM TRA:** `npm run dev`, mở `http://localhost:3000`, trong DevTools Console chạy:
`fetch('/api/dict/lookup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({word:'environment'})}).then(r=>r.json()).then(console.log)` → có IPA, nghĩa "môi trường", ví dụ, Unit (nếu có).

### BƯỚC D2 – API dịch đoạn + đọc âm tiếng Anh
**PROMPT:**
```
Tiếp tục dự án SmartStudy. Trong src/server/dictionary.ts thêm:
1. POST /api/translate body { text, from: "auto"|"en"|"vi", to: "en"|"vi" }:
   - text tối đa 2000 ký tự; rỗng → 400.
   - Gọi getAiClient (qua tham số ai) với JSON schema { translation, detectedLang, notes: string[] (≤3 ghi chú ngữ pháp/từ khó bằng tiếng Việt, ngắn), alternatives: string[] (≤2 cách dịch khác nếu là câu ngắn) }.
     System: "Bạn là người dịch Anh–Việt cho học sinh THCS: dịch tự nhiên, đúng nghĩa, giữ xuống dòng, không thêm bớt ý."
   - Cache LRU 500 mục theo (from,to,text).
2. GET /api/dict/tts?text=&lang=en-US|en-GB&slow=0|1:
   - text ≤ 200 ký tự, chỉ ký tự tiếng Anh thông thường.
   - Dùng lại cơ chế của /api/podcast-tts trong server.ts nhưng với tl=en (en-GB dùng tld co.uk nếu được), trả audio/mpeg,
     cache 300 mục. Nếu lỗi thì dùng Gemini TTS (chỉ khoá gemini) như podcast-tts đang làm.
   - Header Cache-Control: public, max-age=604800.
Viết kiểm thử giả lập như bước D1. npx tsc --noEmit sạch.
```
**KIỂM TRA:** mở `http://localhost:3000/api/dict/tts?text=environment&lang=en-US` trên trình duyệt → nghe được.

### BƯỚC D3 – Màn hình "Tra từ & Dịch" (v1)
**PROMPT:**
```
Tiếp tục SmartStudy. Tạo giao diện tính năng "Tra từ & Dịch" (tab id "dictionary") theo mục 3.3 của
ke-hoach/KE-HOACH-TRA-TU-DICH-VA-GAME.md.

1. src/features/dictionary/dictStore.ts: lưu IndexedDB (không thêm thư viện; dùng API indexedDB gốc, có hàm bọc Promise):
   store "entries" (key word), "history" (≤100 mục gần nhất), "wordbook". Hàm: getEntry, putEntry, addHistory, listHistory,
   saveWord, removeWord, listWordbook. Nếu IndexedDB lỗi thì dùng localStorage.
2. src/features/dictionary/pronunciation.ts: speak(text, accent "us"|"uk", slow?):
   ưu tiên mp3 của entry (audioUs/audioUk) → nếu đang chạy Android (Capacitor.getPlatform()==="android") thì dùng
   @capacitor-community/text-to-speech (cài bản hợp Capacitor 8, lang "en-US"/"en-GB", rate 0.7 khi slow)
   → nếu có window.speechSynthesis thì chọn giọng có lang chuẩn hoá (thay "_" bằng "-") bắt đầu bằng en-US/en-GB
   → cuối cùng phát /api/dict/tts. Chỉ phát 1 âm thanh một lúc (dừng cái cũ).
   Android: thêm vào android/app/src/main/AndroidManifest.xml trong <queries>:
   <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
3. src/features/dictionary/WordCard.tsx: hiển thị DictEntry như mẫu (IPA US/UK, nút 🔊 US, 🔊 UK, 🐢 chậm, nhãn CEFR,
   nhãn Unit, loại từ, nghĩa đánh số, ví dụ có nút đọc, cụm từ, đồng/trái nghĩa, họ từ, mẹo nhớ, nút ⭐ lưu Sổ từ,
   nút 📋 chép). Bấm vào từ đồng nghĩa/cụm từ → tra từ đó.
4. src/features/dictionary/TranslatePanel.tsx: kết quả dịch đoạn + nút đọc + ghi chú + các cách dịch khác;
   câu gốc tiếng Anh tách thành từng từ bấm được (mở WordCard trong ngăn bên phải/ngăn dưới trên điện thoại).
5. src/features/dictionary/DictionaryPage.tsx (default export, React.lazy trong App.tsx):
   - Ô nhập có nút xoá, đếm ký tự, debounce 400ms; 1–3 từ tiếng Anh → tra từ điển; dài hơn → dịch đoạn.
   - Chọn chiều ngôn ngữ (Tự nhận diện / Anh / Việt) và nút ⇄.
   - Lịch sử tra (chip), tab "Sổ từ ⭐" (danh sách, xoá, lọc theo trạng thái).
   - Trạng thái: đang tải (khung xương), lỗi (thông báo + nút Thử lại), ngoại tuyến (dùng cache).
   - Bố cục 2 cột ≥1024px, xếp dọc trên điện thoại; nút ≥44px; aria-label đầy đủ.
6. Gắn tab: Sidebar.tsx (mục "Tra từ & Dịch", icon Languages, đặt sau "Flashcard"), TAB_METADATA_MAP trong App.tsx,
   render {activeTab === "dictionary" && <DictionaryPage />}. Phím tắt Alt+D mở tab.
7. Kiểm tra bằng puppeteer (node_modules/puppeteer) ở 390×844 (có touch) và 1280×800: tra "apple", dịch 1 câu,
   lưu sổ từ, tải lại trang thấy sổ từ còn; không có tràn ngang (scrollWidth == innerWidth).
npx tsc --noEmit và npx vite build phải thành công.
```
**KIỂM TRA:** tra `apple`, `environment`, `look after`; dịch đoạn 3 câu; bấm từng từ; lưu ⭐; tắt mạng → tra lại `apple` vẫn hiện.

### BƯỚC D4 – Điền danh sách từ trong sách (gắn Unit)
**PROMPT:**
```
Trong SmartStudy, điền src/data/textbookWords.ts: danh sách từ vựng trọng tâm theo từng Unit của Tiếng Anh Global Success
lớp 6–9 (id Unit dùng đúng ENGLISH_UNITS trong src/data/gameCurriculum.ts, ví dụ "e6-1"). Mỗi Unit 15–25 từ/cụm từ phổ biến
nhất của chủ đề đó. Đánh dấu ở đầu file: "CẦN GIÁO VIÊN KIỂM TRA – danh sách soạn theo chủ đề Unit, chưa đối chiếu sách in".
Viết script scripts/check-textbook-words.cjs báo từ trùng, từ có ký tự lạ, Unit thiếu.
Sau đó trong /api/dict/lookup gắn textbookUnits theo danh sách này (khớp không phân biệt hoa thường).
```
**KIỂM TRA:** chạy `node scripts/check-textbook-words.cjs` không báo lỗi; tra 1 từ trong Unit thấy nhãn "Unit x – Lớp y". **Nhờ giáo viên tiếng Anh duyệt danh sách.**

### BƯỚC D5 – Tra nhanh khi bôi đen / nhấp đúp (v2)
**PROMPT:**
```
SmartStudy: thêm "tra nhanh" toàn app.
- Tạo src/features/dictionary/QuickLookup.tsx: khi người dùng nhấp đúp vào 1 từ tiếng Anh hoặc bôi đen ≤3 từ tiếng Anh
  trong vùng có thuộc tính data-quick-lookup (bài học, flashcard, kết quả AI), hiện bong bóng nhỏ cạnh chữ:
  từ + IPA + nghĩa đầu tiên + nút 🔊 + ⭐ + "Xem đầy đủ" (mở tab dictionary với từ đó).
  Trên điện thoại hiện ngăn kéo dưới đáy thay cho bong bóng.
- Không can thiệp khi bôi đen trong ô nhập (input/textarea/contenteditable).
- Tắt/bật trong Cài đặt ("Tra nhanh khi bôi đen từ tiếng Anh", mặc định bật).
- Gắn data-quick-lookup vào LessonReader và Flashcards. Giữ nguyên tính năng /api/ai-dictionary hiện có cho thuật ngữ tiếng Việt.
Kiểm tra bằng puppeteer: nhấp đúp 1 từ trong bài mẫu "Present Simple" → bong bóng hiện, Esc đóng.
```

### BƯỚC D6 – Nói để tra + luyện phát âm (v2)
**PROMPT:**
```
SmartStudy: thêm nhập bằng giọng nói và luyện phát âm cho tab dictionary.
- Android: dùng @capacitor-community/speech-recognition (bản hợp Capacitor 8), xin quyền RECORD_AUDIO khi bấm 🎤 lần đầu,
  ngôn ngữ en-US hoặc vi-VN theo chiều dịch. Thêm quyền vào AndroidManifest.
- Windows/web: dùng window.SpeechRecognition || webkitSpeechRecognition nếu có; không có thì ẩn nút 🎤.
- Nút "Luyện phát âm" trong WordCard: bấm → nghe mẫu → học sinh nói → so sánh chuỗi nhận dạng với từ đích
  (chuẩn hoá chữ thường, bỏ dấu câu; khoảng cách Levenshtein) → hiện "Chuẩn!", "Gần đúng" hoặc "Thử lại"
  kèm từ máy nghe được. Ghi rõ dưới nút: "Máy kiểm tra máy có nghe ra đúng từ không, chưa chấm từng âm."
- Lưu số lần luyện vào wordbook item.
Test trên máy thật Android (ghi âm) và Windows.
```

### BƯỚC D7 – Ôn Sổ từ (FSRS) + nối với Flashcard & game (v2)
**PROMPT:**
```
SmartStudy: thêm ôn tập Sổ từ.
- Cài ts-fsrs. Mỗi WordBookItem có thẻ FSRS (createEmptyCard khi lưu).
- Màn "Ôn ngay": hiện từ (hoặc nghĩa), học sinh tự nhớ rồi bấm Lật; chấm 4 mức: Quên / Khó / Được / Dễ
  (Rating.Again/Hard/Good/Easy), cập nhật thẻ bằng scheduler.repeat; chỉ lấy từ đến hạn (due ≤ hôm nay), tối đa 20 từ/lượt.
- Huy hiệu số từ đến hạn trên mục "Tra từ & Dịch".
- Nút "Thêm vào Flashcard": tạo bộ thẻ trong Flashcards.tsx (xem kiểu Flashcard trong src/types.ts).
- English Pop (src/games/english-pop/EnglishPopGame.tsx): thêm lựa chọn chủ đề "Sổ từ của tôi" – lấy câu hỏi từ Sổ từ
  (nghĩa đúng + 3 nghĩa sai lấy từ các từ khác trong Sổ từ hoặc từ AI), cần ≥ 4 từ.
Kiểm tra: lưu 5 từ → ôn → ngày đến hạn thay đổi; English Pop chơi được với Sổ từ.
```

### BƯỚC D8 – Dịch chữ trong ảnh (v3)
**PROMPT:**
```
SmartStudy: thêm 📷 "Dịch chữ trong ảnh" vào tab dictionary.
- Chọn ảnh hoặc chụp (input type=file accept=image/* capture=environment).
- Cho người dùng kéo khung chọn vùng chữ (canvas), xoay ảnh 90°.
- Tiền xử lý trên canvas: thu nhỏ cạnh dài ≤ 1600px, xám hoá, tăng tương phản.
- Nhận dạng chữ: ưu tiên gửi ảnh vùng đã cắt (JPEG ≤ 400KB) lên POST /api/ocr dùng AI đa phương thức qua getAiClient
  (yêu cầu trả đúng chữ tiếng Anh nhìn thấy, giữ xuống dòng). Không có mạng/AI lỗi → dùng tesseract.js (lazy import,
  ngôn ngữ eng, chạy trong worker) nếu đã cài.
- Hiện chữ nhận được trong ô nhập để sửa, rồi dịch như bình thường.
- Chỉ xử lý ảnh khi người dùng bấm; không lưu ảnh lên server sau khi xử lý xong.
Test với 3 ảnh chụp trang sách tiếng Anh (thẳng, nghiêng, thiếu sáng).
```

### BƯỚC D9 – Ngoại tuyến (v3)
- Từ điển mini offline: script `scripts/build-offline-dict.cjs` tra trước toàn bộ `textbookWords.ts` qua `/api/dict/lookup`, lưu `public/dict/offline-core.json` (nén gzip). Client nạp khi không có mạng.
- Dịch offline Android: thử plugin **Capawesome ML Kit Translation** (`@capacitor-mlkit/translation`) – **kiểm tra danh sách ngôn ngữ có tiếng Việt trước**, tải gói khi người dùng bật "Dịch không cần mạng" (~30MB). Nếu không có tiếng Việt → bỏ.

---

## 5. Đánh giá các trò chơi cũ

Sảnh game hiện có **6 thẻ** nhưng chỉ dùng **3 trò thật**, mỗi trò dùng cho 2 thẻ:

| Thẻ trong sảnh | File thật | Vấn đề |
|---|---|---|
| Pool Party Dive (Đường Đua Toán Nhẩm) | `src/games/math-sprint/MathSprintGame.tsx` | Không có gì "hồ bơi"; thẻ ghi "2 đội" nhưng chỉ 1 người; câu hỏi sinh ngẫu nhiên kiểu **lớp 6 cho mọi lớp** (`generateGrade6MathQuestion`); 4 dạng xoay vòng theo `level % 4` chứ không tăng độ khó; đáp án nhiễu dễ đoán (đáp án ± vài đơn vị); phản hồi 0,28 giây – **không kịp xem đáp án đúng, không có giải thích**; không ôn câu sai |
| Kho Báu Đảo Hải Tặc | cùng file trên | Y hệt Pool Party – học sinh thấy 2 thẻ khác nhau nhưng cùng một trò |
| Lucky Claw (Gắp Thú Thuật Ngữ) | `src/games/word-match/WordMatchGame.tsx` | Không có máy gắp; chỉ **2 bộ cố định × 6 cặp = 12 cặp**, chơi vài lần là thuộc lòng vị trí; chỉ lớp 6; nút "tự động ghép" của chế độ test còn sót trong code; điểm hiển thị lúc thắng tính lại khác điểm lưu |
| Học Viện Cáo Thông Thái | cùng file trên | Y hệt Lucky Claw |
| Lucky Tower Defense (Tháp Canh Trí Nhớ) | `src/games/memory-matrix/MemoryMatrixGame.tsx` | **Không có kiến thức** – chỉ nhớ ô sáng; không có tháp phòng thủ |
| Thành Trì Rồng Lửa | cùng file trên | Thẻ ghi "Lịch sử & Địa lý" nhưng không có câu hỏi Lịch sử/Địa lý nào |

Các trò làm tốt hơn (giữ, chỉ tinh chỉnh): **Pixel Vanguard, Ink Siege** (có ngân hàng câu hỏi theo lớp), **English Pop, Sử Ca** (AI + chống lặp), **Vẽ hình nháp**.
`sandbox-template` là mẫu cho lập trình viên – giữ ẩn.

**Kết luận:** làm lại thành **6 trò riêng biệt**, cùng dùng **1 bộ máy câu hỏi chung** (mục 7, bước G0).

---

## 6. Nguyên tắc thiết kế game học tập

1. **Kiến thức là lối chơi**: trả lời đúng mới tiến lên / có tài nguyên; không để phần học là "cổng phụ" có thể bỏ qua.
2. **1 bộ câu hỏi – nhiều kiểu chơi** (như Blooket): mọi game lấy câu từ `questionEngine` theo **lớp + môn + chủ đề**, nguồn: ngân hàng có sẵn → AI chống lặp → Sổ từ.
3. **Phản hồi để học**: sai thì dừng **≥ 2 giây** hiện đáp án đúng + **giải thích 1–2 câu**; có nút "Hiểu rồi" để chơi tiếp.
4. **Ôn câu sai**: cuối ván có màn "Xem lại" liệt kê câu sai, và câu sai được đưa lại vào ván sau (sau 3–5 câu khác).
5. **Độ khó**: học sinh **tự chọn** Dễ / Vừa / Khó; trong ván tăng dần nhẹ; **không tự hạ** khi sai mà cho **chơi lại màn** sau khi xem giải thích.
6. **Chiến thuật vừa phải** (như Gimkit): xu trong ván mua 2–4 power-up đơn giản (thêm giờ, gợi ý loại 2 đáp án, khiên). Power-up **không thay được việc trả lời**.
7. **Ván ngắn 3–6 phút**, có nút Tạm dừng; dùng chế độ toàn màn hình ngang trên điện thoại (`src/lib/gameMode.ts`).
8. **Phần thưởng công bằng**: XP/Xu theo **số câu đúng** (có trần mỗi ván), không thưởng theo số ván cày; **không** hiển thị "tim" bị trừ gây áp lực, **không** thông báo dồn dập.
9. **Chơi 2 người trên 1 máy** (vì các thẻ ghi "2 đội"): chia đôi màn hình, mỗi bên câu hỏi riêng.
10. **Truy cập**: chữ ≥ 16px trong câu hỏi, màu không là tín hiệu duy nhất (thêm biểu tượng ✓/✗), hỗ trợ bàn phím (1–4 chọn đáp án), tôn trọng `prefers-reduced-motion`, âm thanh tắt được.
11. **Nguyên bản**: hình vẽ/tên/cơ chế tự thiết kế, không sao chép game thương mại cụ thể.

---

## 7. Làm lại 6 trò chơi – các bước làm + prompt

### BƯỚC G0 – Bộ máy chung: `questionEngine` + `GameShell`
**PROMPT:**
```
Dự án SmartStudy. Tạo nền tảng chung cho các game học tập:

1. src/games/shared/questionEngine.ts
   - Kiểu GameQuestion { id, subject, grade, topic, difficulty 1|2|3, prompt (hỗ trợ LaTeX $..$), options: string[4],
     correctIndex, explanation, source: "bank"|"ai"|"wordbook" }.
   - Hàm createQuestionSource({ grade, subject: "toan"|"tieng-anh"|"khtn"|"lich-su-dia-ly"|"ngu-van"|"tin-hoc"|"gdcd"|"wordbook",
     topicId?, difficulty }) trả object có next(): Promise<GameQuestion>, reportAnswer(q, correct), mistakes(): GameQuestion[].
   - Nguồn theo thứ tự: hàng đợi câu sai cần ôn (chèn lại sau 3–5 câu) → ngân hàng offline
     (Toán: FALLBACK_QUESTIONS_BY_GRADE trong src/lib/pixelVanguardQuestions.ts; môn khác: bankQuestions trong src/data/studyGateBank.ts)
     → AI qua POST /api/study-gate/questions (đã có, chống lặp với loadSeen/rememberSeen của src/games/shared/questionMemory.ts)
     → Sổ từ (sau khi có tính năng dictionary).
   - Tải trước 5 câu (prefetch) để không phải chờ.
2. src/games/shared/GameShell.tsx – khung dùng chung:
   - Màn bắt đầu: tên game, mô tả 1 câu, chọn Lớp (6–9, mặc định theo progress.grade), Môn/Chủ đề (nếu game cho phép),
     Độ khó (Dễ/Vừa/Khó), Chế độ 1 người / 2 người cùng máy, nút Bắt đầu, nút Hướng dẫn.
   - HUD: điểm, thời gian, nút Tạm dừng, nút Âm thanh; chế độ toàn màn hình dùng enterGameMode/exitGameMode (src/lib/gameMode.ts).
   - Hộp câu hỏi chuẩn QuestionPanel: 4 đáp án (phím 1–4), sai → hiện đáp án đúng + giải thích, nút "Hiểu rồi" (không tự chuyển < 2s).
   - Màn kết thúc: điểm, số câu đúng/tổng, độ chính xác, danh sách câu sai có giải thích, nút Chơi lại / Ôn câu sai.
   - Tính thưởng chung: xp = min(50, 4 × số câu đúng), coins = min(30, 2 × số câu đúng); chỉ thưởng khi đúng ≥ 3;
     gọi onAwardReward và onSaveHighScore (GameComponentProps trong src/games/types.ts).
   - Tôn trọng prefers-reduced-motion; nút ≥ 44px.
3. Viết test đơn vị bằng tsx cho questionEngine: không lặp câu trong 30 câu liên tiếp, câu sai quay lại sau 3–5 câu,
   ngân hàng hết thì gọi AI, AI lỗi vẫn có câu (lặp lại ngân hàng).
npx tsc --noEmit sạch.
```

### BƯỚC G1 – "Hồ Bơi Tính Nhẩm" (thay Pool Party Dive – Toán)
**Ý tưởng:** nhân vật nhảy cầu. Mỗi câu đúng = cú nhảy (đúng nhanh → cú lộn đẹp, nhiều điểm), sai → "bụp nước", hiện giải thích. 3 hồ = 3 mức (Nông/Vừa/Sâu). **Chế độ 2 đội**: chia đôi màn hình, mỗi bên 1 hồ, ai nhảy nhiều cú đẹp hơn trong 90 giây thắng.
**PROMPT:**
```
SmartStudy: làm lại src/games/math-sprint/MathSprintGame.tsx thành game "Hồ Bơi Tính Nhẩm" dùng GameShell và questionEngine (bước G0).
- Câu hỏi: môn Toán, đúng lớp người chơi chọn (6–9). Thêm bộ sinh câu tính nhẩm theo lớp trong
  src/games/math-sprint/mentalMath.ts: lớp 6 (số nguyên, lũy thừa, thứ tự phép tính, chia hết), lớp 7 (số hữu tỉ, lũy thừa của
  số hữu tỉ, tỉ lệ thức), lớp 8 (hằng đẳng thức, nhân đa thức đơn giản), lớp 9 (căn bậc hai, hệ số góc, giải pt bậc nhất).
  Đáp án nhiễu theo lỗi sai thường gặp (sai dấu, quên thứ tự phép tính, nhầm lũy thừa thành phép nhân) chứ không ± ngẫu nhiên.
  Mỗi câu có explanation 1–2 câu. Trộn 50% câu tính nhẩm sinh tự động + 50% câu từ ngân hàng/AI.
- Đồ hoạ: SVG/CSS tự vẽ (hồ, cầu nhảy, nhân vật tròn đơn giản), hoạt ảnh CSS transform; reduced-motion thì tắt hoạt ảnh.
- Điểm: đúng = 10 + thưởng tốc độ (≤ 5) + chuỗi (≤ 10); sai = 0 và hết chuỗi. Ván 90 giây.
- Chế độ 2 người: chia đôi màn hình (dọc trên điện thoại xoay ngang), bên trái phím 1–4, bên phải phím 7–0; chạm được.
- Cập nhật registry src/games/registry.ts: thẻ id "math-sprint-g6" đổi vietnameseTitle thành "Hồ Bơi Tính Nhẩm", subtitle mô tả mới.
Kiểm tra bằng puppeteer: chơi 1 ván 1 người và 1 ván 2 người ở 844×390; không lỗi console.
```

### BƯỚC G2 – "Kho Báu Đảo Hải Tặc" (Toán – chiến thuật)
**Ý tưởng:** bản đồ đảo 5×5 ô. Mỗi lượt chọn 1 rương: **rương gỗ** (câu Dễ, 10 vàng), **rương bạc** (Vừa, 25), **rương vàng** (Khó, 50). Sai thì rương "khoá" và mất lượt. Dùng vàng mua: 🧭 la bàn (loại 2 đáp án sai), ⏳ thêm 20 giây, 🛡️ khiên (sai không mất lượt 1 lần). Hết 12 lượt hoặc hết giờ thì kết thúc; mục tiêu đạt 300 vàng để "tìm ra kho báu".
**PROMPT:**
```
SmartStudy: tạo game mới src/games/pirate-treasure/PirateTreasureGame.tsx "Kho Báu Đảo Hải Tặc" (dùng GameShell + questionEngine).
- Bản đồ 5×5 ô (SVG tự vẽ: biển, đảo, rương 3 loại). Người chơi chọn rương → câu hỏi Toán đúng lớp với độ khó theo rương.
- Vàng, cửa hàng power-up 3 món (la bàn loại 2 đáp án sai, +20 giây, khiên) – giá 40/30/60 vàng, mỗi món tối đa 2 lần/ván.
- 12 lượt, đồng hồ 4 phút; mục tiêu 300 vàng; màn kết thúc dùng GameShell (ôn câu sai).
- Lưu cấu hình bản đồ để rương đã mở không mở lại.
- Đổi registry: thẻ "pirate-math-raid" trỏ component mới, sourcePath mới.
Kiểm tra puppeteer ở 390×844 và 1280×800.
```

### BƯỚC G3 – "Máy Gắp Thuật Ngữ" (thay Lucky Claw – đa môn)
**Ý tưởng:** máy gắp thú thật sự: cần gắp di chuyển trái/phải (nút ◀ ▶ hoặc kéo), bấm "Gắp" để lấy một viên nang. Mỗi viên nang chứa **một thuật ngữ**. Câu hỏi hiện **định nghĩa**, phải gắp đúng viên nang có thuật ngữ khớp. Gắp đúng nhận thú bông sưu tầm (bộ sưu tập lưu lại); gắp sai thì viên nang rơi lại và hiện giải thích.
**PROMPT:**
```
SmartStudy: làm lại src/games/word-match/WordMatchGame.tsx thành "Máy Gắp Thuật Ngữ".
- Nguồn cặp thuật ngữ–định nghĩa: tạo POST /api/game-terms trong src/server/gameQuestions.ts (dùng AI, chống lặp như game
  history) trả 8 cặp { term, definitionVi, subject, explanation } theo lớp + môn; ngân hàng offline src/games/word-match/termBank.ts
  có ≥ 15 cặp mỗi môn (Toán, KHTN, Ngữ văn, Lịch sử–Địa lí, Tiếng Anh) mỗi lớp 6–9 (đánh dấu "CẦN GIÁO VIÊN KIỂM TRA").
- Cơ chế: 6 viên nang trong máy (1 đúng + 5 nhiễu cùng môn), cần gắp di chuyển mượt (requestAnimationFrame), gắp có xác suất
  trượt nhỏ nếu canh lệch tâm > 30% (tạo kỹ năng), đúng → thú bông vào bộ sưu tập (localStorage, 12 loại thú tự vẽ SVG).
- 10 lượt/ván; xem lại cặp sai cuối ván.
- Bỏ hàm handleAutoSolveOnePair (đồ thử nghiệm sót lại).
- Registry: thẻ "word-match-g6" đổi tên tiếng Việt "Máy Gắp Thuật Ngữ".
```

### BƯỚC G4 – "Học Viện Cáo: Nghe – Viết Từ Vựng" (Tiếng Anh)
**Ý tưởng:** cáo giáo sư đọc một từ (dùng `pronunciation.ts` của bước D3); học sinh **gõ đúng chính tả** hoặc chọn từ đúng (Dễ: chọn 4 đáp án; Vừa: xếp chữ cái; Khó: gõ). Có nút nghe lại / nghe chậm. Từ lấy theo **Unit Global Success** hoặc **Sổ từ**. Mỗi từ đúng nhận "sao học bổng"; 10 từ = 1 cấp học viện.
**PROMPT:**
```
SmartStudy: tạo src/games/fox-academy/FoxAcademyGame.tsx "Học Viện Cáo: Nghe – Viết" (cần xong bước D3 – pronunciation.ts).
- Chọn nguồn: Unit trong sách (ENGLISH_UNITS + textbookWords) hoặc "Sổ từ của tôi".
- 3 mức: Dễ (nghe → chọn 1 trong 4 từ viết), Vừa (nghe → xếp các chữ cái đã xáo, có 2 chữ thừa), Khó (nghe → gõ từ).
- Nút 🔊 nghe lại (tối đa 3 lần), 🐢 nghe chậm; sau khi trả lời hiện IPA, nghĩa tiếng Việt, ví dụ (lấy từ /api/dict/lookup có cache).
- Chấm gõ: không phân biệt hoa thường; sai 1 chữ cái → "Gần đúng!" và cho sửa 1 lần.
- 10 từ/ván; từ sai tự thêm vào Sổ từ (trạng thái "đang học").
- Registry: thẻ "fox-word-quest" trỏ component mới.
```

### BƯỚC G5 – "Tháp Canh Tri Thức" (thay Lucky Tower Defense – đa môn, phòng thủ tháp nhẹ)
**Ý tưởng:** đường đi uốn lượn, quái "Lú Lẫn" tiến về thư viện. Trả lời đúng → nhận **năng lượng** để đặt/nâng tháp (3 loại: bắn nhanh, làm chậm, bắn lan). Mỗi đợt quái giữa các đợt có 3 câu hỏi; trong đợt có thể bấm "Trả lời thêm" để kiếm năng lượng. Giữ chút yếu tố trí nhớ: đợt quái "Tàng Hình" chỉ hiện 1,5 giây – nhớ vị trí để đặt tháp.
**PROMPT:**
```
SmartStudy: làm lại src/games/memory-matrix/MemoryMatrixGame.tsx thành "Tháp Canh Tri Thức" (tower defense nhẹ, canvas 2D).
- Bản đồ lưới 10×6, đường đi cố định, 8 ô đặt tháp; 3 loại tháp (nhanh / làm chậm / lan), nâng cấp 2 cấp.
- Năng lượng chỉ kiếm bằng trả lời đúng (QuestionPanel từ GameShell; môn do người chơi chọn); sai không trừ gì nhưng hiện giải thích.
- 6 đợt quái tăng dần; giữa các đợt 3 câu hỏi; trong đợt có nút "Trả lời thêm" (tạm dừng quái khi đang trả lời).
- Đợt 4 là quái tàng hình hiện 1,5 giây rồi ẩn (yếu tố trí nhớ cũ).
- Vòng lặp game bằng requestAnimationFrame, tạm dừng khi tab ẩn; 60fps trên điện thoại tầm trung (≤ 40 thực thể).
- Registry: thẻ "memory-matrix-g6" đổi tên "Tháp Canh Tri Thức".
```

### BƯỚC G6 – "Thành Trì Rồng Lửa: Bản Đồ Sử – Địa" (Lịch sử & Địa lí)
**Ý tưởng:** bản đồ Việt Nam/thế giới đơn giản (SVG tự vẽ, ranh giới phỏng chừng). Rồng giữ các "thành trì" là **địa danh/sự kiện**: hiện 1 câu hỏi (vd "Chiến thắng Bạch Đằng 938 diễn ra ở tỉnh nào ngày nay?"), học sinh **chạm đúng vị trí** trên bản đồ hoặc chọn đáp án. Đúng → cắm cờ, mở mảnh bản đồ mới. Chế độ "nhớ bản đồ": các địa danh sáng 2 giây rồi tắt, phải chạm lại đúng (giữ phần trí nhớ không gian của game cũ nhưng có kiến thức).
**PROMPT:**
```
SmartStudy: tạo src/games/history-map/HistoryMapGame.tsx "Thành Trì Rồng Lửa: Bản Đồ Sử – Địa" thay thẻ "dragon-castle-matrix".
- Dữ liệu src/games/history-map/places.ts: ≥ 40 địa danh/sự kiện (tên, toạ độ x,y trên SVG 0–100, lớp, chủ đề HISTORY_TOPICS,
  câu hỏi, giải thích) – đánh dấu "CẦN GIÁO VIÊN KIỂM TRA"; bản đồ SVG đơn giản tự vẽ (không chép bản đồ có bản quyền).
- 2 kiểu câu: chọn đáp án (QuestionPanel) và chạm bản đồ (đúng nếu cách điểm đích ≤ 6% bề rộng).
- Chế độ "Nhớ bản đồ": 5 điểm sáng 2 giây rồi tắt; chạm lại theo thứ tự được đọc tên.
- Câu hỏi bổ sung từ AI: dùng /api/game-questions game "history" (đã có, chống lặp).
- Registry: thẻ "dragon-castle-matrix" trỏ component mới, tags ["Lịch sử","Địa lí","Bản đồ"].
```

### BƯỚC G7 – Tinh chỉnh trò đang tốt
**PROMPT:**
```
SmartStudy: rà soát Pixel Vanguard (src/games/pixel-vanguard), Ink Siege (src/games/ink-siege), English Pop, Sử Ca:
1. Sau câu sai đều có giải thích ≥ 2 giây + màn ôn câu sai cuối ván (dùng component của GameShell nếu được).
2. Phần thưởng XP/Xu thống nhất công thức GameShell (có trần).
3. Kiểm tra toàn màn hình + xoay ngang trên điện thoại (gameMode.ts), nút ≥ 44px, không tràn.
4. Đo FPS bằng puppeteer (performance.now trong rAF 10 giây) ở 844×390; tối ưu nếu < 50fps.
Chỉ sửa những gì cần, báo cáo danh sách thay đổi.
```

### BƯỚC G8 – Sảnh game: lọc theo môn & "Chơi tiếp"
**PROMPT:**
```
SmartStudy GameHub (src/components/GameHub.tsx): thêm hàng "Chơi tiếp" (3 game chơi gần nhất, lưu localStorage),
bộ lọc theo môn (Toán, Tiếng Anh, Lịch sử–Địa lí, KHTN, Đa môn) thay cho thư mục cũ, nhãn "Mới" cho game làm lại,
và bỏ việc 2 thẻ trỏ cùng 1 component (mỗi thẻ 1 game riêng sau các bước G1–G6). Kiểm tra 390px và 1920px không tràn.
```

---

## 8. Thứ tự làm đề xuất & thời gian

| Tuần | Buổi (≈2–3 giờ) | Việc |
|---|---|---|
| 1 | 1 | D1 API tra từ |
| 1 | 2 | D2 dịch + đọc âm |
| 1 | 3–4 | D3 giao diện Tra từ & Dịch (v1) → **build thử APK + exe** |
| 2 | 5 | D4 danh sách từ trong sách (nhờ cô/thầy duyệt) |
| 2 | 6 | G0 bộ máy game chung |
| 2 | 7 | G1 Hồ Bơi Tính Nhẩm |
| 3 | 8 | G2 Kho Báu Đảo Hải Tặc |
| 3 | 9 | G3 Máy Gắp Thuật Ngữ |
| 3 | 10 | D5 tra nhanh + D7 Sổ từ/FSRS |
| 4 | 11 | G4 Học Viện Cáo (cần D3) |
| 4 | 12 | G5 Tháp Canh Tri Thức |
| 4 | 13 | G6 Bản Đồ Sử – Địa |
| 5 | 14 | D6 giọng nói/phát âm, G7, G8 |
| 5 | 15 | D8 ảnh, D9 offline (tuỳ chọn) → build bản phát hành |

Mẹo: sau mỗi buổi, ghi 2–3 dòng "đã xong / còn lỗi" ở cuối file này để buổi sau AI đọc lại.

---

## 9. Danh sách kiểm tra chung

Trước mỗi lần build:
- [ ] `npx tsc --noEmit` không lỗi.
- [ ] `npx vite build` thành công.
- [ ] Chạy `npm run dev`, thử ở **390×844** (điện thoại) và **1920×1080**: không tràn ngang, nút bấm được, chữ đọc rõ.
- [ ] Thử **không có mạng**: tính năng báo rõ, không treo, dữ liệu đã cache vẫn dùng được.
- [ ] Thử khi **AI hết khoá**: game vẫn chạy bằng ngân hàng câu hỏi offline.
- [ ] Kiểm tra `api-keys/keys.env` **không** nằm trong gói web (`npm run export:web` tự kiểm tra) và không lộ qua máy chủ.
- [ ] Android: cài APK thật, thử đọc âm, micro, camera, toàn màn hình game.
- [ ] Windows: chạy file .exe, thử thanh tiêu đề, khoá học tập vẫn hoạt động.

---

## 10. Rủi ro, pháp lý, an toàn

- **Free Dictionary API** là dự án cộng đồng "best-effort", có thể chậm/ngừng → luôn có cache + AI dự phòng. Dữ liệu có dấu hiệu nguồn Wiktionary (giấy phép CC BY-SA) → ghi **"Nguồn định nghĩa tiếng Anh: Free Dictionary API / Wiktionary (CC BY-SA)"** ở cuối thẻ từ.
- **Đọc âm qua `translate.googleapis.com/translate_tts`** (cách podcast-tts đang làm) là đường không chính thức, có thể bị chặn bất kỳ lúc nào và không nằm trong điều khoản dịch vụ công khai → chỉ là phương án cuối; ưu tiên mp3 từ điển và giọng đọc của máy.
- **AI có thể sai** nghĩa/ví dụ → hiển thị dòng nhỏ "Nghĩa do AI soạn, có thể chưa chính xác"; cho nút "Báo sai" (lưu lại để sửa); danh sách từ sách và ngân hàng câu hỏi phải **nhờ giáo viên kiểm tra**.
- **Nội dung cho trẻ em**: yêu cầu AI không tạo nội dung bạo lực/người lớn; lọc từ cấm cơ bản ở server cho ví dụ câu.
- **Quyền riêng tư**: ảnh (D8) và giọng nói (D6) chỉ xử lý khi học sinh bấm; không lưu trên server; giải thích rõ khi xin quyền camera/micro.
- **Không sao chép thương hiệu**: không dùng tên/logo/giao diện y hệt Google Dịch, TFlat, Laban, Blooket… Tên game, nhân vật, hình vẽ phải **tự thiết kế**.
- **Chi phí AI**: cache mạnh, giới hạn 30 yêu cầu/phút/IP; theo dõi log `[AI] ... chuyển sang khoá tiếp theo` để biết khoá nào sắp hết.
- **Chuỗi ngày/bảng xếp hạng**: dùng nhẹ nhàng, không thông báo gây áp lực (bài học từ phê bình Duolingo).

---

## 11. Nguồn tham khảo

App dịch / từ điển:
- Google Dịch trên App Store: https://apps.apple.com/au/app/id414706506
- Google Translate cho Android (tóm tắt tính năng): https://sourceforge.net/app/google-translate/android/
- Cập nhật widget Google Translate: https://www.techrepublic.com/article/news-google-translate-android-widgets-update/
- Hướng dẫn dùng Google Translate: https://www.digitaltrends.com/phones/how-to-use-google-translate-app/
- Mẹo Google Translate khi đi du lịch: https://chromeunboxed.com/tips-to-get-the-most-out-of-google-translate-when-traveling/
- TFlat trên App Store: https://apps.apple.com/cn/app/t%E1%BB%AB-%C4%91i%E1%BB%83n-anh-vi%E1%BB%87t-tflat/id591049834
- TFlat là gì (Sforum): https://cellphones.com.vn/sforum/tu-dien-tflat-la-gi-cach-tai-va-su-dung-tu-dien-cuc-don-gian
- TFlat cho máy tính (FPT Shop): https://fptshop.com.vn/tin-tuc/giai-tri/tu-dien-tflat-182022
- TFlat (Hoàng Hà Mobile): https://hoanghamobile.com/tin-tuc/?p=416678
- Laban Dictionary (App Store): https://apps.apple.com/app/id794224034
- Tiện ích Laban cho Chrome: https://chrome.google.com/webstore/detail/laban-dictionary-by-laban/kdoofkpcjhkbhedgkdbagobockcmeoeb
- Laban web: https://webcatalog.io/en/apps/laban-dictionary/mobile
- Oxford 3000/5000: https://www.oxfordlearnersdictionaries.com/about/wordlists/oxford3000-5000
- Oxford CEFR: https://www.oxfordlearnersdictionaries.com/about/wordlists/cefr
- Oxford Collocations: https://www.oxfordlearnersdictionaries.com/about/collocations/
- PEnglish (từ điển Anh–Việt có flashcard): https://apps.apple.com/us/app/-/id584332670

Công nghệ:
- Free Dictionary API: https://www.dictionaryapi.dev
- Free Dictionary API README: https://cdn.jsdelivr.net/gh/meetdeveloper/freedictionaryapi@master/README.md
- Web Speech API (MDN): https://developer.mozilla.org/Web/API/Web_Speech_API
- Hỗ trợ trình duyệt của TTS (ResponsiveVoice): https://docs.responsivevoice.org/guides/browser-support.md
- Giọng đọc khuyến nghị cho Web Speech: https://github.com/HadrienGardeur/web-speech-recommended-voices
- SpeechSynthesis trên các trình duyệt/HĐH (Readium): https://readium.org/speech/docs/WebSpeech.html
- Plugin Capacitor text-to-speech: https://npmjs.com/package/@capacitor-community/text-to-speech
- README text-to-speech v8: https://cdn.jsdelivr.net/npm/@capacitor-community/text-to-speech@8.0.0/README.md
- Plugin Capacitor speech-recognition: https://github.com/capacitor-community/speech-recognition
- Speech recognition + chấm phát âm Azure: https://github.com/luckyboykg/capacitor-azure-speech-recognition
- ML Kit dịch trên máy: https://developers.google.com/ml-kit/language/translation
- Plugin Capawesome ML Kit Translation: https://capawesome.io/plugins/mlkit/translation/
- Tesseract.js OCR trong trình duyệt: https://transloadit.com/devtips/integrating-ocr-in-the-browser-with-tesseract-js/
- OCR không tải file lên (Tesseract.js): https://dev.to/ubed_sheikh_21/how-i-built-a-browser-based-ocr-tool-that-never-uploads-your-files-using-tesseractjs-4c2p
- OCR tiếng Nhật trên web 2025 (giới hạn): https://lilting.ch/en/articles/ocr-web-2025
- ts-fsrs: https://github.com/open-spaced-repetition/ts-fsrs và tài liệu https://open-spaced-repetition.github.io/ts-fsrs

Game học tập:
- Blooket vs Gimkit vs Kahoot: https://triviamaker.com/blooket-vs-gimkit-vs-kahoot/
- Blooket vs Kahoot (Jotform): https://www.jotform.com/blog/blooket-vs-kahoot/
- So sánh 4 nền tảng (Teachfloor): https://www.teachfloor.com/blog/blooket-vs-gimkit-vs-kahoot--vs-quizizz
- Gameful Learning & Kahoot (Athens Journal of Education 2026): https://www.athensjournals.gr/education/2026-7052-AJE-Muchuweni-02.pdf
- Làm game học tập hiệu quả: https://medium.com/@katrinaschleisman/how-to-make-a-learning-game-that-works-89436d41d44
- Ranh giới mong manh của game-based learning (THE Journal): https://thejournal.com/articles/2020/08/04/the-fine-line-in-game-based-learning.aspx
- Game-based learning và kết quả bền vững (Age of Learning): https://www.ageoflearning.com/beyond-fun-how-game-based-learning-creates-durable-outcomes/
- Vì sao gamification của Duolingo hiệu quả và khi nào không: https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4
- Duolingo 50 triệu người dùng và phản ứng ngược: https://jtbdux-protocol.pages.dev/adoption-and-behavior/behavior-design-patterns/how-duolingo-engineered-50-million-daily-users-and-the-backlash-that-came-with-it

---

### Nhật ký làm việc (ghi sau mỗi buổi)
- 16/11 – XONG D1, D2, D3 (Tra từ & Dịch bản v1): API /api/dict/lookup, /api/translate, /api/dict/tts; giao diện tab "Tra từ & Dịch" (Alt+D), Sổ từ, lịch sử, lưu đệm offline, đọc âm (mp3 từ điển → giọng máy → server). Kiểm thử 14/14 API + giao diện điện thoại/máy tính. CÒN: khoá Gemini hết tiền (402) nên chưa có nghĩa tiếng Việt/dịch câu thật; chưa thử đọc âm trên Android thật. TIẾP THEO: D4 (danh sách từ theo Unit), rồi G0.
- 16/11 – XONG D4: src/data/textbookWords.ts 48/48 Unit, 864 từ (CẦN GIÁO VIÊN DUYỆT), script scripts/check-textbook-words.cjs; từ điển gắn nhãn Unit. XONG G0: src/games/shared/questionEngine.ts (14/14 test: không lặp, câu sai quay lại sau 3–5 câu, trộn AI/ngân hàng, tự quay vòng, Sổ từ) + src/games/shared/GameShell.tsx (màn bắt đầu, QuestionPanel, tạm dừng, kết quả + ôn câu sai, thưởng có trần, 2 người). API /api/study-gate/questions nhận thêm difficulty, topic. TIẾP THEO: G1 Hồ Bơi Tính Nhẩm.
- 16/11 – XONG G1 Hồ Bơi Tính Nhẩm: src/games/math-sprint/mentalMath.ts (14 dạng toán lớp 6–9, đáp án nhiễu theo lỗi sai thường gặp, 6000 câu thử không lỗi, 1512 câu tính lại đúng 100%), MathSprintGame.tsx dùng GameShell (1–2 người, 90 giây, cú nhảy theo tốc độ + chuỗi, đồng hồ dừng khi đọc giải thích ở chế độ 1 người), pool.css. Thẻ Kho Báu Đảo Hải Tặc tạm dùng LegacyMathSprintGame.tsx đến G2. TIẾP THEO: G2 Kho Báu Đảo Hải Tặc.
- 16/11 – XONG G2 Kho Báu Đảo Hải Tặc: src/games/pirate-treasure/PirateTreasureGame.tsx (bản đồ 5×5, rương gỗ/bạc/vàng = Dễ/Vừa/Khó, ô kho báu +100, 12 lượt, 4 phút – đồng hồ dừng khi đang trả lời, cửa hàng La bàn/Đồng hồ cát/Khiên, mục tiêu 300 vàng). QuestionPanel có thêm hiddenOptions. Đã xoá LegacyMathSprintGame. (Thư mục dự án đã đổi tên: smartstudy (khkt 2026-2027).) TIẾP THEO: G3 Máy Gắp Thuật Ngữ.
- 16/11 – XONG G3 Máy Gắp Thuật Ngữ: src/games/word-match/ClawMachineGame.tsx (cần gắp di chuyển bằng chạm/nút/phím, gắp lệch dễ tuột, 3 lượt gắp/câu, 10 câu/ván, sưu tầm 12 loại thú bông lưu trên máy) + termBank.ts (≈90 thuật ngữ 7 môn, CẦN GIÁO VIÊN KIỂM TRA). Câu hỏi: ngân hàng thuật ngữ + bộ máy chung (chỉ lấy câu có đáp án ngắn vừa viên nang). Không làm API /api/game-terms riêng vì bộ máy chung đã có AI chống lặp. Thẻ Học Viện Cáo vẫn dùng WordMatchGame cũ đến G4. TIẾP THEO: G4 Học Viện Cáo nghe – viết.
- 16/11 – XONG G4 Học Viện Cáo: src/games/fox-academy/FoxAcademyGame.tsx (Dễ: nghe chọn 1/4; Vừa: xếp chữ + 2 chữ thừa; Khó: gõ, sai 1 chữ được sửa 1 lần; nghe lại 3 lần + nghe chậm; từ theo Unit Global Success hoặc Sổ từ; sau mỗi từ hiện IPA/nghĩa/ví dụ từ Tra từ & Dịch; từ sai tự vào Sổ từ). GameShell có thêm extraSetup. Đã xoá WordMatchGame cũ. CỬA SỔ MÁY TÍNH: bỏ titleBarOverlay, chuyển sang cửa sổ không viền + 3 nút tự vẽ (src/components/DesktopWindowControls.tsx, src/lib/desktopTitleBar.ts): khớp màu thanh xanh, nút đóng đỏ khi rê, màn đăng nhập có dải 36px riêng. TIẾP THEO: G5 Tháp Canh Tri Thức.

- 16/11 – XONG G5 Tháp Canh Tri Thức: src/games/tower-defense/engine.ts (mô phỏng thuần, bản đồ 10×6, 8 ô xây, Tháp Cung/Băng/Pháo 3 cấp, quái thường/nhanh/bọc giáp/trùm, 6 đợt – đợt 4 sương mù, đợt 6 trùm Quên Bài; đã cân bằng bằng mô phỏng: không xây tháp là thua, 8 tháp cấp tối đa thắng cả mức Khó) + TowerDefenseGame.tsx (3 câu hỏi trước mỗi đợt, +40⚡ mỗi câu đúng, đúng liền 3 câu +10; nút 'Trả lời thêm' dừng trận để kiếm năng lượng; mọi môn + Sổ từ). Thay thẻ 'Tháp Canh Trí Nhớ' cũ (MemoryMatrixGame vẫn dùng cho thẻ Lâu Đài Rồng đến G6). SỬA CHUNG: bộ máy câu hỏi nay xáo thứ tự đáp án mọi câu (ngân hàng cũ để đáp án đúng chủ yếu ở A – bấm A được ~89%); câu có lựa chọn kiểu 'Tất cả các ý trên' giữ nguyên thứ tự. Đã build lại APK + exe. TIẾP THEO: G6 Bản Đồ Sử – Địa.
- 16/11 – XONG G6 Thành Trì Rồng Lửa: Bản Đồ Sử – Địa: src/games/history-map/places.ts (bản đồ Việt Nam tự vẽ phỏng chừng theo kinh/vĩ độ, có Hoàng Sa – Trường Sa, Phú Quốc, Côn Đảo; 47 địa danh, 57 gợi ý Lịch sử & Địa lí lớp 6–9, CẦN GIÁO VIÊN KIỂM TRA; tên địa danh theo di tích, tránh tên tỉnh vì sáp nhập 2025), VietnamMap.tsx (SVG), HistoryMapGame.tsx: chế độ Chinh phục (10 thành trì: chạm bản đồ / chọn tên địa danh; thành 4 và 8 là 'Câu hỏi của Rồng' từ ngân hàng Lịch sử & Địa lí, nơi câu sai quay lại để ôn) và Nhớ bản đồ (6 vòng, 3→5 địa danh sáng 2–3 giây rồi tắt, chạm lại theo tên được gọi). Đã xoá MemoryMatrixGame cũ (không còn thẻ nào dùng). TIẾP THEO: G7 Tinh chỉnh trò đang tốt.
- 16/11 – XONG G7 Tinh chỉnh 4 trò cũ: (1) Thưởng thống nhất src/games/shared/rewards.ts (từ 3 câu đúng: 4 XP + 2 Xu mỗi câu, trần 50 XP / 30 Xu mỗi ván – GameShell, Pixel Vanguard, Người Giữ Trang, English Pop, Sử Ca cùng dùng; bỏ thưởng cuối lượt cũ không trần; Người Giữ Trang trước đây ghi thống kê giả 1/1 nay ghi đúng). (2) Sai thì khoá nút 'Đọc giải thích…' 2 giây (PV, Ink, Sử Ca; English Pop vốn tự dừng 3,2 giây); ôn câu sai cuối ván: thêm cho Ink, English Pop, Sử Ca (PV đã có). (3) Nút ≥ 44 px trong PV, Ink, đầu trang game của GameHub; màn kết thúc English Pop và tổng kết Sử Ca cuộn được trên màn ngang. (4) Hiệu năng 844×390: PV ~90 fps, Ink ~88 fps; English Pop 29→48 fps (dò bàn tay tối đa 15 lần/giây, chỉ khi có khung camera mới – trước đây dò mọi khung hình, đọc GPU ~850 ms/giây); Sử Ca không tốn CPU (giới hạn là trình duyệt test không có GPU). (5) Sử Ca chạy được khi AI hết hạn mức: src/games/su-ca/offlineBank.ts (câu trắc nghiệm Lịch sử từ dữ liệu Bản Đồ Sử – Địa + ngân hàng có sẵn, ưu tiên đúng lớp) và dòng báo 'AI đang tạm nghỉ'. TIẾP THEO: G8 Sảnh game.
- 16/11 – XONG G8 Sảnh game (src/components/GameHub.tsx): hàng 'Chơi tiếp' (3 trò chơi gần nhất, lưu smartstudy_recent_games_v1); bộ lọc theo môn Tất cả/Toán/Tiếng Anh/Lịch sử – Địa lí/KHTN/Đa môn thay cho 5 thư mục cũ (registry thêm subjectGroups; game có ≥ 3 môn = Đa môn; bộ lọc được nhớ sau khi mở lại); nhãn 'Mới' chỉ cho 6 trò làm lại G1–G6; bỏ nhãn góc ảnh bìa bị gắn sai ('MỚI' trên trò cũ) và biển chữ 'LUCKY TOWER DEFENSE' cũ; nút lọc/tìm kiếm/Chơi ngay ≥ 44 px. Mỗi thẻ đã trỏ tới 1 trò riêng (10 thẻ, 10 trò). Kiểm thử 390px và 1920px: không tràn ngang. HOÀN THÀNH TOÀN BỘ PHẦN GAME (G0–G8). CÒN LẠI: D5–D9 (Tra từ & Dịch).
- 17/11 – XONG D5 Tra nhanh: src/features/dictionary/QuickLookup.tsx (nhấp đúp 1 từ tiếng Anh hoặc bôi đen ≤ 3 từ trong vùng data-quick-lookup → bong bóng cạnh chữ, điện thoại là ngăn kéo dưới đáy: từ, IPA, loại từ, nghĩa đầu, 🔊, ⭐ Sổ từ, 'Xem đầy đủ' mở tab Tra từ đúng từ đó; Esc/chạm ngoài để đóng; không chạy trong ô nhập), quickLookupPrefs.ts, QuickLookupSetting.tsx (Cài đặt → 'Tra nhanh khi bôi đen từ tiếng Anh', mặc định bật). Gắn vào bài học (LessonReader), Flashcard, kết quả tìm kiếm AI, câu trả lời của Trợ lý AI. Bong bóng 'AI giải nghĩa' cũ trong bài học nhường từ tiếng Anh ngắn cho Tra nhanh, vẫn dùng cho thuật ngữ tiếng Việt. LỖI CŨ PHÁT HIỆN: #app_root có select-none nên trước đây KHÔNG bôi đen được chữ trong bài học (cả tính năng AI giải nghĩa cũ không dùng được) – nay vùng đọc có data-quick-lookup cho phép bôi đen; nhấp đúp tìm từ ngay tại con trỏ nên tra được cả trên thẻ flashcard (là nút bấm). Kiểm thử puppeteer bài 'Hiện Tại Đơn & Hiện Tại Tiếp Diễn' 1280px và 390px: 'usually' hiện bong bóng/ngăn kéo, Esc đóng, từ tiếng Việt không bật, 'Xem đầy đủ' mở Tra từ với 'present', tắt công tắc thì không hiện. TIẾP THEO: D6 Nói để tra + luyện phát âm.
- 17/11 – NGHĨA TIẾNG VIỆT KHÔNG CẦN AI: từ điển offline Anh⇄Việt từ Wiktionary (CC BY-SA, kaikki.org) – scripts/build-offline-dict.cjs tạo public/dict/en/*.dat (112 519 từ Anh, nghĩa Việt + IPA) và public/dict/vi/*.dat (80 356 từ Việt → từ Anh), nén gzip 4,8 MB, tải theo chữ cái đầu; lọc từ thô tục; chuẩn hoá dấu (khóa/khoá). src/features/dictionary/offlineDict.ts: tra từ tiếng Anh luôn có nghĩa tiếng Việt (AI hết tiền → dùng Wiktionary, định nghĩa Anh–Anh chuyển xuống mục 'Giải nghĩa tiếng Anh'); máy chủ lỗi/mất mạng vẫn tra được; gõ từ tiếng Việt (vd 'môi trường', 'con chó') → thẻ Việt → Anh (ViEnCard), bấm từ Anh để mở thẻ đầy đủ; tự nhận diện: chữ có dấu tiếng Việt → dịch sang Anh. Dịch câu khi AI hết tiền: bản dịch máy MyMemory (ghi rõ nguồn). Sổ từ cũ và câu hỏi game từ Sổ từ cũng có nghĩa Việt. Sửa IPA bị cụt từ Free Dictionary ('/-mɪnt/'). Google Translate không dùng được (chặn truy vấn tự động).
- 17/11 – XONG D6 Nói để tra + luyện phát âm: src/features/dictionary/speechInput.ts (Android: @capacitor-community/speech-recognition 7.0.1, xin quyền micro lần đầu, quyền RECORD_AUDIO tự gộp từ plugin; web: Web Speech API; bản Windows (Electron) không có dịch vụ nhận giọng nên ẩn nút), nút 🎤 'Nói tiếng Anh/Việt' trong ô tra (theo chiều dịch), PronunciationPractice.tsx trong thẻ từ: nghe mẫu → nói → 'Chuẩn!' (máy đoán đúng ngay), 'Gần đúng' (sai ≤ 34% ký tự Levenshtein hoặc đúng ở lựa chọn phụ), 'Thử lại' + 'Máy nghe được: …', ghi chú 'Máy kiểm tra máy có nghe ra đúng từ không, chưa chấm từng âm.'; lưu practiceCount/practiceGood vào Sổ từ. Kiểm thử: 9/9 test chấm điểm; giao diện với bộ nhận giọng giả lập (390px/1280px). CHƯA thử micro trên điện thoại Android thật. TIẾP THEO: D7 Ôn Sổ từ (FSRS).
- 17/11 – XONG D7 Ôn Sổ từ (FSRS): ts-fsrs 4.7.1 (bản 6 cần Node ≥ 24) – src/features/dictionary/review.ts (thẻ FSRS cho mỗi từ, từ chưa ôn = đến hạn ngay; dueWords ≤ 20 từ/lượt, đến hạn trong hôm nay; rateWord cập nhật thẻ + trạng thái 'Đã thuộc' khi khoảng ôn ≥ 21 ngày), WordReview.tsx (màn 'Ôn ngay': hỏi xuôi 'nghĩa của từ?' hoặc ngược 'từ nào có nghĩa…', tự nhớ → Lật thẻ (Space) → Quên/Khó/Được/Dễ (phím 1–4) kèm khoảng ôn dự kiến; từ quên quay lại cuối lượt), dải 'N từ đến hạn' + nút 'Ôn ngay' + ngày ôn lại trên từng từ trong Sổ từ, huy hiệu số từ cần ôn ở mục Tra từ & Dịch (thanh bên) và trên tab Sổ từ; 'Thêm vào Flashcard' (flashcardBridge.ts → bộ 'Sổ từ của tôi' trong Flashcard, không thêm trùng); English Pop có chủ đề '⭐ Sổ từ của tôi' (wordbookVocab.ts: nghĩa đúng + 3 nghĩa của từ khác, từ đến hạn hỏi trước, cần ≥ 4 từ). Kiểm thử: lưu 5 từ → ôn 6 thẻ → ngày ôn đổi (vd river Dễ → 2/12), huy hiệu, thêm Flashcard 2 lần (lần 2 không trùng), câu hỏi English Pop từ Sổ từ. Từ điển offline: bỏ chú thích kiểu '[từ thế kỷ IX]'. TIẾP THEO: D8 Dịch chữ trong ảnh.
- 17/11 – SỬA LẶP CÂU HỎI TRONG TRÒ CHƠI: nguyên nhân là AI hết tiền nên các game chỉ còn ngân hàng nhỏ (Toán 30, các môn khác 8–12 câu/lớp, English Pop 8 câu). Thêm src/games/shared/offlineGenerators.ts: Toán sinh vô hạn bằng bộ tính nhẩm; Tiếng Anh từ 864 từ Global Success + từ điển offline (Anh→Việt và Việt→Anh); Lịch sử – Địa lí từ 57 gợi ý địa danh; các môn khác từ cặp thuật ngữ (hai chiều). questionEngine tự trộn câu sinh ra vào ngân hàng (generate mặc định bật). studyGateBankExtra.ts: thêm 65 câu KHTN, Ngữ văn, Tin học, GDCD (CẦN GIÁO VIÊN KIỂM TRA). English Pop khi AI lỗi dùng từ của Unit đã chọn (thay 8 câu cố định). Pixel Vanguard/Người Giữ Trang: xáo Fisher–Yates + trộn câu tính nhẩm tự sinh. Đo với AI tắt (100 câu liên tiếp): Toán 93–99 câu khác nhau, Tiếng Anh 93–96, Lịch sử–Địa lí 54–72, KHTN 59, Ngữ văn 50, Tin học 47, GDCD 39; đáp án đúng chia đều A/B/C/D; English Pop 50/50 từ khác nhau.
- 17/11 – XONG D8 Dịch chữ trong ảnh: nút 📷 Ảnh trong Tra từ & Dịch → ImageTranslate.tsx (Chụp ảnh capture=environment / Chọn ảnh, Xoay 90°, kéo khung chọn vùng chữ), imageOcr.ts (cắt, thu nhỏ cạnh dài ≤ 1600 px, xám hoá + kéo giãn tương phản 2–98%, JPEG ≤ 400 KB; AI qua POST /api/ocr (src/server/ocr.ts, đăng ký trước express.json, ảnh không lưu) → lỗi thì tesseract.js 7 trên máy (eng / vie / eng+vie theo ngôn ngữ nguồn; bộ nhận dạng và dữ liệu tải từ CDN lần đầu rồi được trình duyệt lưu lại, không đóng gói để app khỏi nặng thêm ~15 MB)); chữ hiện trong ô để sửa rồi 'Dịch đoạn này'. Kiểm thử 3 ảnh trang sách tạo bằng canvas (thẳng, nghiêng 4°, thiếu sáng): đọc đúng 2–3 giây/ảnh (ảnh nghiêng sai vài dấu câu), dịch ra tiếng Việt. CHƯA thử ảnh chụp thật bằng điện thoại. TIẾP THEO: D9.
- 17/11 – XONG D9 Ngoại tuyến: (1) Từ điển lõi cho từ trong sách: scripts/build-offline-core.ts tra trước 742 từ Global Success qua Free Dictionary API → public/dict/core.dat (572 từ có dữ liệu, 96 KB gzip: định nghĩa Anh–Anh, ví dụ, IPA, link ghi âm, đồng nghĩa); khi mất mạng/máy chủ lỗi, thẻ từ offline có đủ nghĩa Việt (Wiktionary) + giải nghĩa Anh + IPA + nhãn Unit. Dòng báo ngoại tuyến mới: 'vẫn tra được hơn 110.000 từ Anh ⇄ Việt có sẵn trong máy'. (2) Dịch không cần mạng trên Android: @capacitor-mlkit/translation 8.2.2 (có tiếng Việt) – src/features/dictionary/offlineTranslate.ts + OfflineTranslateCard.tsx (chỉ hiện trên app Android: 'Tải gói dịch' ~60 MB Anh + Việt / 'Tắt & xoá gói'); thứ tự dịch câu: AI → ML Kit (nếu đã bật) → MyMemory; mất mạng → ML Kit. Kiểm thử trình duyệt ngoại tuyến hoàn toàn: tra 'environment', 'neighbour', 'học sinh' được; dịch câu báo cần mạng hoặc bật gói. CHƯA thử ML Kit trên điện thoại thật. HOÀN THÀNH KẾ HOẠCH D1–D9 và G0–G8.
- 17/11 – ML Kit làm APK tăng 24,5 → 84,7 MB (thư viện dịch ~15 MB mỗi loại chip). Theo lựa chọn của chủ dự án: chỉ giữ chip ARM (android/app/build.gradle: ndk abiFilters armeabi-v7a, arm64-v8a) → APK 51,7 MB, AAB 34,9 MB; máy ảo x86/Chromebook x86 không cài được.
- 17/11 – KHOÁ CHẶT (Device Owner + ghim màn hình) cho Khoá học tập: StudyDeviceAdminReceiver.java + res/xml/device_admin.xml (DeviceAdminReceiver, phụ huynh tự đặt Device Owner QUA ADB trên máy mới/khôi phục gốc: 'adb shell dpm set-device-owner vn.smartstudy.app/.StudyDeviceAdminReceiver', gỡ bằng remove-active-admin). StudyLockPlugin thêm: kioskStatus (deviceOwner/pinning/uninstallBlocked/adbCommand), startStudyPin/stopStudyPin (Activity.startLockTask – Device Owner thì setLockTaskPackages để không thoát bằng cử chỉ), setUninstallBlocked (chỉ Device Owner, cần PIN phụ huynh). Thiết lập autoPin (mặc định bật) trong StudyLockPrefs. StudyGate.tsx: mở cổng học (chế độ Android unlock) thì tự ghim màn hình, học xong/nhập đúng PIN/đóng cổng thì bỏ ghim. StudyLockSettings: thẻ 'Khoá chặt: ghim màn hình học' (bật/tắt ghim, trạng thái Device Owner, chặn gỡ cài đặt khi là Device Owner, hướng dẫn ADB + nút chép lệnh, ghi chú chỉ dùng cho máy phụ huynh/nhà trường quản lý). KHÔNG làm phần lách antivirus / khống chế app khác (mã độc) – đã từ chối, chỉ dùng cơ chế quản lý thiết bị hợp lệ của Android. Build APK thành công (biên dịch Java OK, chỉ cảnh báo isInLockTaskMode cũ). CHƯA thử ghim màn hình / Device Owner trên máy Android thật. exe: chờ đóng SmartStudy để build lại cho đồng bộ bản web.
- 18/11 – XONG Tài khoản phụ huynh + báo cáo + mạng xã hội + giới hạn dùng app (v1.3.1): NATIVE Android – SocialDetector.java (TikTok/YouTube/Messenger/Facebook/Zalo…: KHÔNG khoá cứng, chỉ cảnh báo nhẹ khi dùng liên tục quá ngưỡng, mặc định 240p, có nút 'Tiếp tục dùng'), ghi lại cảnh báo để báo cáo; game mặc định khoá khi quá 180p/ngày; StudyLockPlugin.getReport (học/game/MXH hôm nay + 7 ngày + top app + cảnh báo gần nhất), parentEmail, socialWarnMinutes. WEB (chạy mọi nền tảng) – src/lib/parentControls.ts (Giới hạn dùng SmartStudy: mỗi lượt 30p rồi nghỉ 10p, tối đa 2h/ngày; màn nghỉ giải lao + màn 'hôm nay học đủ rồi', phụ huynh nhập PIN +30p; nhắc nhẹ khi tắt giới hạn), src/lib/familyLink.ts + StudentParentCards.tsx (KẾT NỐI TÀI KHOẢN PHỤ HUYNH qua đám mây bằng mã 6 số hoặc Gmail, ParentLinkCard + AppLimitCard), AppUsageReminder.tsx, ReportModal gửi báo cáo qua email (mailto). Thẻ trong Khoá học tập: Kết nối phụ huynh, Mạng xã hội, Tài khoản phụ huynh (email), Báo cáo hoạt động, Giới hạn dùng SmartStudy, Khoá chặt. Kiểm thử web: thẻ hiển thị đủ, màn nghỉ 30p + hết giờ 2h + đồng hồ đếm + nút phụ huynh +30p chạy đúng, không lỗi. CHƯA thử trên Android thật: báo cáo native, cảnh báo MXH, kết nối đám mây (cần Google/Firebase của app). Build APK 51,7 MB / AAB 34,9 MB / exe 86,4 MB.
