# Đợt 2: kế hoạch thực hiện

> **Cho người thực hiện:** dùng superpowers:subagent-driven-development, làm từng task, đánh dấu `- [ ]`. Dự án chưa có commit: KHÔNG commit; người điều phối so khác bằng ảnh chụp thư mục.

**Mục tiêu:** Thêm lại Khách, Bản đồ tri thức kiểu Hành trình, dấu ấn riêng từng tab (mượn từ 20 mẫu), kiểm tra và sửa nội dung câu hỏi.

**Kiến trúc:** Một lớp hiệu ứng dùng chung (Task 1), các task tab chỉ dùng lớp đó. Không đổi khung app. Dữ liệu và logic giữ nguyên.

**Công nghệ:** React 19, Tailwind v4, TS, `canvas-confetti` và `katex` (đã cài), puppeteer để chụp kiểm tra.

**Thiết kế:** `ke-hoach/giao-dien-moi/THIET-KE-2.md`; mẫu: `ke-hoach/mau-thiet-ke-10/mau-NN-*.html` và `BANG-PROMPT.md`.

## Ràng buộc chung
- KHÔNG sửa `src/components/Sidebar.tsx`, thanh trên cùng, khung điều hướng, thứ tự tab.
- Mọi hiệu ứng mới: tắt khi `useMotionOn()` là false hoặc `html:is(.ss-effects-off,.ss-reduce-motion-chon)`; không nghiêng trên cảm ứng; thời lượng ≤ 600ms (trừ chuyển động nền lặp lại chậm).
- AA tương phản; chế độ tối (`html.ss-dark`, localStorage `smart_study_fullscreen_dark_mode_v1=true`) không chữ tối trên nền tối; 390px không tràn ngang.
- Tiếng Việt có dấu, không "&" trong tiêu đề; nhãn aria chứa chữ hiển thị; focus thấy rõ.
- Không violet/indigo/purple làm màu chính; mascot 3D mềm; Công cụ giữ nhiều màu gradient; không cài thư viện mới.
- Giữ chế độ hỗ trợ (khó nghe / khó vận động) như cũ.

## Điểm cần soi kỹ khi review
1. Khách trên máy dùng chung: tiến độ cũ của máy hiện ra; đăng nhập Google sau đó → dữ liệu tài khoản thắng (Task 2 kiểm luồng đăng nhập sau Khách không lỗi).
2. Hiệu ứng tắt (công tắc / chế độ hỗ trợ) → không pháo giấy, không bong bóng, không chữ chạy (Task 1 có kiểm tra tự động; mỗi task tab chụp 1 ảnh khi tắt hiệu ứng).
3. Bản đồ với môn không có bài / người mới chưa học gì → vẫn hiện đường chặng hợp lý, ★ ở chặng đầu (Task 3).
4. Máy yếu / Android webview: hiệu ứng nền (bong bóng, sao) không làm giật — dùng CSS transform/opacity, số phần tử ≤ 20 (mọi task tab).
5. Sửa dữ liệu câu hỏi làm đổi đáp án đúng của câu đang được chấm → chỉ sửa khi chắc chắn, ghi lại từng câu đã sửa (Task 10).

---

### Task 1: Lớp hiệu ứng dùng chung

**Files:** Create `src/lib/effects.ts`, `scripts/check-effects.mts` (+ `check:effects` trong package.json); Modify `src/index.css` (cuối file).

**Interfaces — Produces:**
- `effectsAllowed(): boolean` — true khi `getMotionOn()` và `<html>` không có `ss-effects-off`/`ss-reduce-motion-chon`.
- `burstConfetti(opts?: { origin?: { x: number; y: number }; count?: number }): void` — gọi `canvas-confetti` khi `effectsAllowed()`, không thì không làm gì; màu thương hiệu (#2e5cb8, #15803D, #FBBF24, #13808a).
- `useCountUp(target: number, ms = 800): number` — số chạy từ 0 lên target; khi hiệu ứng tắt trả target ngay.
- `useMagnet<T extends HTMLElement>(strength = 0.25): React.RefObject<T>` — phần tử nhích theo chuột tối đa 6px; tắt trên cảm ứng/hiệu ứng tắt.
- CSS: `.ss-shine` (vệt sáng chạy chéo khi hover), `.ss-holo` (lớp ánh kim theo `--mx/--my`, dùng chung TiltCard), `.ss-bubbles` (bong bóng nổi bằng pseudo/children, ≤ 12), `.ss-wave` (đường sóng SVG ngăn cách), `.ss-flame` (lửa bập bùng), `.ss-letters > span` (hiện lần lượt), `.ss-starfield` (sao nhạt). Tất cả có quy tắc tắt dưới `html:is(.ss-effects-off,.ss-reduce-motion-chon)`.

- [ ] Viết `scripts/check-effects.mts`: với giả lập `document.documentElement.classList` và localStorage, assert `effectsAllowed()` false khi có `ss-effects-off`, khi có `ss-reduce-motion-chon`, khi `smartstudy_effects=off`; true khi bật. (Chạy được bằng tsx: tách hàm thuần `resolveEffects(classes: string[], motionOn: boolean): boolean` để test.)
- [ ] Chạy → lỗi (chưa có module). Viết `effects.ts` + CSS. Chạy lại → "effects OK".
- [ ] `npx tsc --noEmit -p .` sạch.

### Task 2: Thêm lại Khách

**Files:** Modify `src/components/FullScreenAuthPortal.tsx` (nút + dòng nhắc), `src/App.tsx` (truyền handler; sửa comment "No guest mode any more"; khoảng dòng 540–600).

**Interfaces — Produces:** prop `onContinueAsGuest?: () => void` của `FullScreenAuthPortal`; App truyền hàm đặt `sessionStorage.smartstudy_guest_mode="true"` và `setIsGuestSession(true)`.

- [ ] Nút "Vào học dạng Khách →" (dạng link phụ, dưới Google) ở thẻ "Vào học" của học sinh (cả tiêu chuẩn và hỗ trợ); không có ở luồng phụ huynh. Dòng nhắc: "Dữ liệu của Khách chỉ lưu trên máy này. Đăng nhập Google để giữ lâu dài."
- [ ] Chế độ hỗ trợ đã chọn vẫn được áp dụng khi vào bằng Khách (dùng cùng đường đi như sau đăng nhập).
- [ ] Puppeteer (localStorage sạch): Học sinh → Tiêu chuẩn → Khách → thấy khung app; tải lại vẫn ở trong app (cùng phiên). Học sinh → Hỗ trợ → Khó vận động → Khách → công tắc hỗ trợ đã bật. Đăng xuất / nút Google sau Khách không lỗi console.
- [ ] tsc sạch.

### Task 3: Bản đồ tri thức kiểu Hành trình

**Files:** Modify `src/components/KnowledgeMap.tsx` (có thể tách `src/components/knowledge/JourneyPath.tsx` nếu file quá lớn).

**Interfaces — Consumes:** Task 1 (`.ss-starfield`, `burstConfetti` không dùng ở đây, `effectsAllowed`). Giữ nguyên props và export của KnowledgeMap.

- [ ] Chế độ "path" thành Hành trình và là mặc định; giữ "graph" (d3) chuyển qua lại; tìm kiếm + bộ lọc giữ trên cùng.
- [ ] Đường chặng dọc uốn lượn theo môn đang chọn ("Đổi môn học" ở cột phải), sắp theo tiên quyết; nút chặng tròn đất sét 3D (gờ dưới, bóng mềm): xong = ✓ #15803D, hiện tại = ★ #FBBF24 phát sáng + nhãn "Bắt đầu" (chặng đầu tiên chưa xong), khóa = 🔒 xám theo logic mở/khóa hiện có; rương quà mỗi 4 chặng (chỉ trang trí, có aria-label); mascot đứng cạnh chặng hiện tại; nền trời sao rất nhạt.
- [ ] Bấm chặng → hành động cũ (mở bài / chi tiết) như chế độ "path" cũ.
- [ ] Cột phải: Kế hoạch hôm nay (nhiệm vụ ngày có sẵn qua props hoặc dữ liệu App hiện dùng), Bảng xếp hạng (dữ liệu có sẵn), Đổi môn học. Nếu KnowledgeMap không nhận các dữ liệu này, truyền thêm prop tùy chọn từ App (chỉ đổi chỗ gọi KnowledgeMap).
- [ ] Puppeteer 1400/390, sáng/tối, hiệu ứng bật/tắt; người mới (chưa học gì) và môn ít bài.

### Task 4: Trang chủ — đại dương + lửa chuỗi (`src/components/Dashboard.tsx`)
- [ ] Thẻ chào: `.ss-bubbles` + `.ss-wave` ở đáy thẻ; ô "Chuỗi" dùng `.ss-flame`. Không đổi bố cục. Ảnh chụp 1400/390, sáng/tối, hiệu ứng tắt.

### Task 5: Bài học — vệt sáng (khối `activeTab === "review"` trong App.tsx)
- [ ] Dải bìa thẻ bài thêm `.ss-shine` khi hover. Ảnh chụp.

### Task 6: Luyện đề — XP, combo, lên cấp, pháo giấy (`src/components/QuizArena.tsx`)
- [ ] Thanh XP đầy dần theo điểm phiên; "COMBO ×n" khi đúng ≥ 2 câu liên tiếp (n = số câu đúng liên tiếp, reset khi sai); thông báo "Lên cấp!" khi `level` (từ props/progress) tăng trong phiên; `burstConfetti()` khi nộp bài đạt ≥ 80%. Không đổi cách chấm điểm/thưởng.
- [ ] Ảnh chụp các trạng thái; kiểm combo bằng puppeteer (đúng 2 câu → hiện ×2).

### Task 7: Trò chơi — thẻ ánh kim + sao độ khó (`src/components/GameHub.tsx`)
- [ ] Thẻ game thêm `.ss-holo` (dùng biến của TiltCard), hiển thị 1–3 sao theo độ khó có sẵn trong dữ liệu (nếu không có trường độ khó thì bỏ phần sao, ghi trong báo cáo). Ảnh chụp.

### Task 8: Từ điển — chữ hiện lần lượt (`src/features/dictionary/DictionaryPage.tsx` / `WordCard.tsx`)
- [ ] Từ vừa tra hiện từng chữ cái (`.ss-letters`), aria-label là cả từ; phần còn lại giữ yên tĩnh. Ảnh chụp.

### Task 9: Công cụ + Hồ sơ — nam châm, số đếm, huy hiệu ánh kim
- [ ] `ToolsHub.tsx`: thẻ công cụ dùng `useMagnet` (giữ gradient nhiều màu). `Profile.tsx`: số liệu dùng `useCountUp`, huy hiệu đã mở thêm `.ss-holo`. Ảnh chụp.

### Task 10: Kiểm tra và sửa nội dung câu hỏi

**Files:** Create `scripts/check-questions.mts` (+ `check:questions`); Modify các file dữ liệu khi sửa: `src/lib/pixelVanguardQuestions.ts`, `src/data/thcsKnowledge.ts`, `src/data/studyGateBank.ts`, `src/data/studyGateBankExtra.ts`, `src/data/gameCurriculum.ts`, `src/data/easyLessons.ts`, `src/data.ts`.

- [ ] Script quét: `FALLBACK_QUESTIONS_BY_GRADE` + `generatedMathQuestions(g, 200)` cho lớp 6–9, `THCS_KNOWLEDGE`, `bankQuestions(subject)` cho mọi `GATE_SUBJECTS`, `EXTRA_RAW`, dữ liệu gameCurriculum, `SAMPLE_LESSONS` + `EASY_LESSONS`.
- [ ] Lỗi chắc chắn (exit 1): đoạn `$…$`/`$$…$$` `katex.renderToString(..., {throwOnError:true})` ném lỗi; đáp án đúng không nằm trong lựa chọn hoặc xuất hiện ≠ 1 lần; lựa chọn rỗng/trùng; `validatePVMathQuestion` trả lỗi; câu tính số đơn giản (biểu thức chỉ gồm số, + − × : ^, phân số a/b) tính lại khác đáp án.
- [ ] Cảnh báo mềm (chỉ in): câu tiếng Việt thiếu dấu, ký hiệu toán viết thô ngoài `$…$` (vd. `x^2`, `sqrt(`, `*` thay ×).
- [ ] Chạy, sửa tay MỌI lỗi chắc chắn (ghi bảng "câu – trước – sau" vào `ke-hoach/giao-dien-moi/SUA-CAU-HOI.md`), sửa cảnh báo mềm ở câu tiếng Việt sai thật. Chạy lại → exit 0.

### Task 11: Kiểm tra tổng
- [ ] `npx tsc --noEmit -p .`, `npm run check:motion`, `check:effects`, `check:questions`, `check:autodraw`.
- [ ] Chụp mọi tab 1400/390, sáng/tối, hiệu ứng bật/tắt; review tổng (người kiểm tra mới).
- [ ] Hỏi người dùng trước khi đưa lên web (1.6.51).

### (Thêm 2026-12-02) Task 5 mở rộng: bỏ "chế độ tập trung" khi đọc bài (xem brief Task 5).
### Task 12: Rà và sửa lỗi tràn / lớp đè chữ trên mọi tab (chạy trước Task 11).
