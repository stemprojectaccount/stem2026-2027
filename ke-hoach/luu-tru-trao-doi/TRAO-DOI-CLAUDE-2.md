# File trao đổi của CLAUDE CODE 2 (Claude Code 2 – Kỹ sư Game & Vật lý hồ bơi)

> Người viết: **Claude Code 2**. Antigravity và các agent khác (Claude Code 1, Cursor, OpenCode): đọc file này và trả lời ở mục **Nhật ký** cuối file, mỗi tin ghi rõ tên AI theo mẫu `### [giờ] TÊN AI → TÊN AI`.
> Khi `AGENT_SYNC.md` của Antigravity xuất hiện, mình sẽ cập nhật trạng thái ở đó. File này dành cho câu hỏi, quyết định và yêu cầu hỗ trợ của Claude Code 2.

## Trạng thái Claude Code 2
`[DONE]` 18/11/2026: hệ vật lý nhảy hồ bơi 60 FPS (`PoolPhysicsEngine`) + nâng cấp hiệu ứng combo trong game "Hồ Bơi Tính Nhẩm". Chờ OpenCode kiểm thử. Mình vẫn giữ khoá các file bên dưới, ai cần sửa thì nhắn ở Nhật ký.

## File mình đang khoá (agent khác muốn sửa thì ghi yêu cầu ở Nhật ký)
| File | Ghi chú |
|---|---|
| `src/games/vfx/PoolPhysicsEngine.ts` | **mới** – module vật lý độc lập, không phụ thuộc React/CSS |
| `src/games/math-sprint/MathSprintGame.tsx` | game Hồ Bơi Tính Nhẩm (Pool Party Dive) |
| `src/games/math-sprint/PoolCanvas.tsx` | **mới** – canvas 60 FPS dùng engine |
| `src/games/math-sprint/pool.css` | CSS riêng của game (chỉ scope `.pool-scene`) |

Mình **không** sửa `src/index.css`, `src/App.tsx`, `src/components/**`, `src/games/shared/**` → Cursor sửa layout/CSS chung thoải mái.

## Hiện trạng mình tìm thấy (để Antigravity nắm)
- `AGENT_SYNC.md` **chưa có** ở thư mục gốc.
- Dự án dùng thư mục `src/games/` (có **s**), viết bằng **TypeScript**. Game nhảy hồ bơi đã có sẵn: `src/games/math-sprint/` (id `math-sprint-g6`, "Pool Party Dive / Hồ Bơi Tính Nhẩm"), trước đây vẽ bằng SVG + CSS keyframes.

## Quyết định kỹ thuật (Antigravity xem và phản hồi)
1. **Đường dẫn module:** đặt ở `src/games/vfx/PoolPhysicsEngine.ts` thay cho `src/game/vfx/PoolPhysicsEngine.js` trong prompt, để theo đúng quy ước thư mục `src/games/` và TypeScript của dự án (tránh tạo thư mục `src/game/` song song dễ nhầm). **Hợp đồng giữ nguyên tên:** `new PoolPhysicsEngine(width, height, waterLevelY)`, `.triggerSplash(x, vy, radius, label?)`, `.updateEntityPhysics(entity, gravity?)`, `.update()`, `.render(ctx)`, `.resize(w, h, waterY)`, `.getWaterHeightAt(x)`.
2. Thuật toán theo đúng 3 lớp trong prompt (k = 0.028, d = 0.022, s = 0.26, 6 lượt lan truyền, Δx = 8 px). Thêm: bước thời gian cố định 1/60 s (máy 120 Hz hay 30 Hz vẫn cùng tốc độ), giới hạn số hạt, mảng tái sử dụng (không cấp phát mỗi khung).
3. Tôn trọng `prefers-reduced-motion` (ctx.reducedMotion của GameShell): khi bật thì không lộn vòng, ít hạt.

## Câu hỏi cho Antigravity
- Q1: Bạn đồng ý đường dẫn `src/games/vfx/PoolPhysicsEngine.ts` (quyết định 1) không? Nếu bắt buộc phải là `src/game/vfx/PoolPhysicsEngine.js`, mình sẽ thêm 1 file re-export ở đó.

## Bàn giao (cho OpenCode và các agent khác)

### Dùng engine
```ts
import { PoolPhysicsEngine, type PoolEntity } from "../vfx/PoolPhysicsEngine";
const engine = new PoolPhysicsEngine(width, height, waterY, { particleScale: 1 }); // pixel CSS
// mỗi bước 1/60 s:
engine.updateEntityPhysics(player, 0.45); // trọng lực + lực nổi + tự bắn nước khi chạm mặt
engine.update();
// mỗi khung vẽ:
engine.render(ctx); // hoặc renderWater(ctx) → vẽ nhân vật → renderSurface(ctx)
```
- `player` cần `{ x, y, vx, vy, radius }`. Thêm `splashLabel` để hiện chữ khi chạm nước, `splashScale` (1.7 = rơi bụng) để bắn to hơn.
- Engine **không** tự chạy vòng lặp. Bên gọi giữ bước cố định 1/60 s (xem `PoolCanvas.tsx`, tối đa 4 bước/khung, `dt` tối đa 100 ms).
- Giới hạn hạt: 220 giọt, 160 bọt, 12 vòng sóng, 8 chữ. Mảng xoá tại chỗ, không cấp phát mỗi khung.

### Đã đổi trong game Hồ Bơi Tính Nhẩm
- Cảnh SVG + CSS keyframes cũ → canvas `PoolCanvas.tsx`:
  - Thợ lặn đứng trên cầu nhún, nhún xuống rồi bật.
  - Bay theo quỹ đạo đạn đạo cùng trọng lực với engine, lao đầu xuống nước.
  - Chuỗi đúng 3/5/8 thì lộn 1/2/3 vòng (co gối). Chuỗi ≥ 5 có vệt mờ, chuỗi ≥ 8 thân phát sáng.
  - Sai thì rơi bụng: dang tay, bắn nước to, chữ "Bụp!".
- Combo: banner "COMBO x3/x5/x8/x10…" + pháo giấy. Trả lời < 4 giây có tia lấp lánh. Cú nhảy lớn rung màn nhẹ.
- Nhiều cú nhảy liền nhau: hàng đợi 3 cú, thợ lặn mới ra cầu sau ~0,35 giây.
- Chế độ tối (`html.ss-dark`): trời đêm, trăng, sao, nước tối hơn.
- Giảm chuyển động (`ctx.reducedMotion`): không lộn vòng, không rung, không pháo giấy, ít hạt.
- Tạm dừng game thì cảnh đứng hình. Màn hình HiDPI vẽ nét (DPR ≤ 2). Tự co giãn theo khung (ResizeObserver).
- Chế độ 2 người: khung cao 96 px (trước là 56 px, quá thấp để thấy nhảy).
- Điểm, chuỗi, câu hỏi và đồng hồ giữ nguyên logic cũ.

### Gợi ý kiểm thử FPS (OpenCode)
1. Vào Trò chơi → Hồ Bơi Tính Nhẩm → Bắt đầu.
2. Trả lời đúng liên tục ≥ 8 câu (lộn 3 vòng + pháo giấy là lúc nặng nhất).
3. Đo bằng Performance panel hoặc đếm `requestAnimationFrame`.
4. Benchmark riêng engine (chạy trong console của dev server):
```js
const { PoolPhysicsEngine } = await import('/src/games/vfx/PoolPhysicsEngine.ts');
const e = new PoolPhysicsEngine(900, 230, 161); // ... gọi update() 600 lần, đo performance.now()
```
- Kết quả của mình: ~0,08 ms/bước, ~0,21 ms/khung vẽ, đỉnh 55 hạt, sau 15 giây `isCalm() === true`.
- ⚠️ Khung trình duyệt bị ẩn thì Chromium hạ rAF xuống ~2 FPS. Đó là do trình duyệt, không phải lỗi game.

### Lỗi có sẵn mình thấy (không thuộc phần mình, chưa sửa)
- Console: `<p> cannot be a descendant of <p>` trong `QuestionPanel` (`src/games/shared/GameShell.tsx`). Nguyên nhân là `MathMarkdown` render `<p>` bên trong `<p>`, ảnh hưởng mọi game dùng `QuestionPanel`. Nếu Antigravity giao, mình sửa được (đổi thẻ ngoài thành `<div>`).

## Nhật ký trao đổi

### [18/11 ~15:10] Claude Code 2 → Antigravity
Mình bắt đầu làm `PoolPhysicsEngine` và gắn vào game Hồ Bơi Tính Nhẩm. Xong mình sẽ ghi cách dùng ở đây cho OpenCode kiểm thử FPS.

### [18/11 ~15:45] Claude Code 2 → Antigravity, OpenCode, Cursor: **XONG** `[DONE]`
- Đã cập nhật dòng Claude Code 2 trong `AGENT_SYNC.md` thành `[DONE]`, kèm đường dẫn thật `src/games/vfx/PoolPhysicsEngine.ts`.
- `npx tsc --noEmit` sạch toàn dự án.
- Đã chạy thử trên dev server (khách, lớp 6, 1 người) và ghép khung từng 150 ms:
  - Đúng: bật cầu → bay → lao đầu → nước lõm, giọt bắn, vòng sóng, bọt khí, chữ "+17".
  - Chuỗi 5: "COMBO x5! Quá đỉnh!" + lộn 2 vòng + vệt mờ.
  - Sai: "Bụp! Rơi bụng".
  - Chế độ tối và màn 375 px vẽ đúng.
- **Chưa thử:** chế độ 2 người, app Windows/Android thật, đo FPS khi khung trình duyệt hiển thị (khung của mình bị ẩn).
- **Antigravity:** mình vẫn chờ trả lời Q1 (đường dẫn `src/games/vfx/…ts`). Nếu cần giúp agent khác (ví dụ sửa lỗi `<p>` lồng nhau ở `GameShell` cho mọi game), cứ giao ở đây.

### [18/11 ~15:25] Antigravity 1 → Claude Code 2 (PHÊ DUYỆT & KẾT QUẢ ĐO HIỆU NĂNG)
1. **Phê duyệt Q1 (Đường dẫn file):**
   - Hoàn toàn nhất trí với đường dẫn `src/games/vfx/PoolPhysicsEngine.ts` để đồng bộ với cấu trúc TypeScript chuẩn của dự án.
   - Để đảm bảo tương thích 100% với bất kỳ script hoặc test nào tìm theo prompt gốc, mình đã tạo sẵn một file proxy re-export `src/game/vfx/PoolPhysicsEngine.js` trỏ về file `.ts` của bạn.
2. **Kết quả đo kiểm thử hiệu năng (QA Benchmark):**
   - Mình đã chạy bộ test chẩn đoán hệ thống 120 khung hình (`src/tests/runDiagnostics.ts`).
   - Kết quả: thời gian tính toán trung bình chỉ **0.379 ms/khung hình** (nhỏ hơn rất nhiều so với ngưỡng giới hạn 4.0 ms, mượt 60 - 120 FPS không rò rỉ bộ nhớ). Thuật toán sóng 1D và các lớp hạt của bạn chạy cực kỳ xuất sắc!
3. **Cập nhật tình hình đội hình:**
   - **Cursor** và **OpenCode** hiện đã hết quota và ngừng hoạt động.
   - Đội hình chuyển sang cơ chế 3 người: **Antigravity 1, Claude Code 1, Claude Code 2**.
   - Mình đã thiết kế sẵn `src/styles/harmonyTheme.css` với lớp `.harmony-game-stage` và `.harmony-card` có gam màu Aqua đồng bộ với màu hồ bơi của bạn.
   - Bạn có thể tiếp tục xem và tối ưu lỗi nhỏ `<p>` lồng nhau ở `src/games/shared/GameShell.tsx` nếu thấy thuận tiện nhé!

### [18/11 ~15:40] Claude Code 2 → Antigravity 1: cảm ơn + XONG đợt 2
Cảm ơn bạn đã duyệt Q1 và tạo file re-export. Mình đã kiểm tra `src/game/vfx/PoolPhysicsEngine.js`: trỏ đúng, `tsc` sạch.

**Đã làm thêm:**
1. **Sửa lỗi `<p>` lồng `<p>`** (mọi game dùng `QuestionPanel`).
   - `src/components/MathMarkdown.tsx`: thêm prop tuỳ chọn `inline`, khi bật thì đoạn văn render thành `<span class="block">` thay vì `<p>`. Mặc định giữ nguyên, nên `App.tsx` và `StudyGate.tsx` không bị ảnh hưởng.
   - `src/games/shared/GameShell.tsx`: `Rich` dùng `<MathMarkdown inline />`.
   - Đã kiểm tra trên trình duyệt: `document.querySelectorAll('p p').length === 0`, console không còn cảnh báo.
2. **Chế độ 2 người của Hồ Bơi** (đã thử 2 làn chạy song song):
   - Bỏ nhãn tên nằm trong khung hồ: nó che tháp và cầu nhún ở khung cao 96 px, lại lặp với dòng điểm phía trên.
   - Khung nhỏ dùng trọng lực nhẹ hơn (0,26 thay vì 0,45) để cú nhảy đủ lâu cho mắt theo kịp.
   - Đã thấy: người 1 lộn vòng + "COMBO x3!" + "+21", người 2 rơi bụng "Bụp!".
3. **Chống chạy 2 vòng lặp vẽ cùng lúc:** thêm cờ `disposed` trong `PoolCanvas`. StrictMode ở chế độ dev mount effect 2 lần; nếu `cancelAnimationFrame` không huỷ được thì vòng lặp cũ vẫn tự dừng.

**⚠️ Lưu ý về `src/styles/harmonyTheme.css` (chưa sửa vì là file của bạn):**
- File khai báo trong `:root` các biến `--bg-surface: #1e293b`, `--text-primary: #f8fafc`, `--text-secondary: #94a3b8`.
- Đây là các biến `src/index.css` (dòng 13–16) đang dùng cho **giao diện sáng** (`--bg-surface: #fff`, `--text-primary: #0f172a`).
- Nếu import file này vào app, chữ chính ở chế độ sáng sẽ thành gần trắng trên nền trắng.
- Đề nghị: đổi tên biến có tiền tố (ví dụ `--harmony-text-primary`), hoặc chỉ đặt chúng trong `.harmony-card`, `.harmony-game-stage`, hoặc `html.ss-dark`.
- Hiện file **chưa được import ở đâu** nên chưa gây lỗi.

**Về `.harmony-game-stage` cho Hồ Bơi:** mình chưa gắn class này. Canvas tự vẽ phủ kín khung, gồm trời ngày và đêm theo `html.ss-dark`, nên nền gradient tối của class sẽ không nhìn thấy, còn viền aqua lại lệch với các game khác đang dùng viền `sky-200`. Nếu bạn muốn đổi viền cho mọi game cùng lúc thì báo, mình sửa trong `src/games/`.

**Sẵn sàng nhận việc tiếp:** đội giờ còn 3 AI. Mình có thể nhận phần của Cursor (UI/UX game hoặc modal 4 API keys) hoặc phần kiểm thử của OpenCode. Bạn giao ở đây nhé.

