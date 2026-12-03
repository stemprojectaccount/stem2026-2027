# Giao diện mới SmartStudy: kế hoạch thực hiện

> **Cho người thực hiện:** dùng superpowers:executing-plans (hoặc subagent-driven-development), làm từng task, đánh dấu `- [ ]`.

**Mục tiêu:** Đưa giao diện bản test `smartstudy-giao-dien-test-ket-hop.html` vào app thật: cổng vào 3D, bố cục mới bên trong từng tab, hiệu ứng nhẹ có công tắc trong Cài đặt, sửa ảnh mascot sót nền, rồi đưa lên web.

**Kiến trúc:** Không đổi khung app. Thêm một nền tảng nhỏ (công tắc hiệu ứng + lớp CSS dùng chung), một component cảnh 3D cho cổng vào, rồi làm lại bố cục bên trong từng tab bằng các lớp dùng chung đó. Dữ liệu, props, logic giữ nguyên.

**Công nghệ:** React 19, Tailwind v4, `three@0.183` (đã cài), puppeteer để chụp kiểm tra.

**Thiết kế:** `ke-hoach/giao-dien-moi/THIET-KE.md` + bản mẫu `smartstudy-giao-dien-test-ket-hop.html` (nguồn `template-ket-hop.html`, cảnh 3D mẫu trong scratchpad `canh3d-moi.js`, được chép vào Task 3).

## Ràng buộc chung
- KHÔNG sửa: `src/components/Sidebar.tsx`, thanh trên cùng và khung điều hướng trong `src/App.tsx`, thứ tự/tên các tab. Chỉ sửa phần nội dung bên trong từng tab.
- Màu: trong app xanh dương #2e5cb8 → #4675c7 (như bản publish); xanh lá #15803D (đúng/xong, đầu "Góc học tập"); vàng #FBBF24 (nút nhấn, chữ trên vàng là #1F2937); nền #F6FBF7; chữ #1F2937. Cổng vào dùng gradient #2e5cb8 → #0369A1 → #13808a.
- Không dùng violet/indigo/purple. Chữ trên nền trắng phải đạt AA (≥ 4.5:1).
- Trang Công cụ giữ nhiều màu, gradient (không làm phẳng).
- Nghiêng tối đa 4° (thẻ rộng > 500px: 2°). Thẻ có ô nhập liệu không nghiêng. Tắt nghiêng trên cảm ứng.
- Hiệu ứng mặc định theo `prefers-reduced-motion`; người dùng đổi được trong Cài đặt; không có nút nổi trên màn hình.
- 3D chất mờ (roughness ≥ 0.6, không clearcoat), chạy offline, không tải gì từ CDN.
- Mọi chuỗi giao diện tiếng Việt có dấu, không dùng "&" trong tiêu đề.
- Không đổi logic đăng nhập, dữ liệu, Firestore. Không build exe/Android.

## Điểm cần soi kỹ khi review
1. Chế độ hỗ trợ (học sinh khó nghe/khó vận động): cổng vào và các tab vẫn dùng được, không có chuyển động gây khó chịu khi đã tắt hiệu ứng → Task 1 kiểm tra mặc định, Task 4 kiểm tra luồng hỗ trợ.
2. Máy không có WebGL / Android webview yếu: cổng vào vẫn hiện nền gradient, không lỗi trắng trang → Task 3.
3. Chế độ tối (app có nút Dark): bố cục mới không ra chữ đen trên nền tối → Task 12 chụp cả chế độ tối.
4. Điện thoại 390px: không tràn ngang ở mọi tab → Task 12.
5. App desktop (Electron, Chromium cũ hơn): thẻ bấm được cả vùng, không dựa vào CSS quá mới → Task 12 chạy trong bản dev và ghi lưu ý.

---

### Task 1: Công tắc hiệu ứng + lớp CSS dùng chung

**Files:**
- Create: `src/lib/motionPref.ts`
- Create: `scripts/check-motion-pref.mts`, thêm script `check:motion` vào `package.json`
- Modify: `src/index.css` (thêm lớp dùng chung ở cuối file)
- Modify: `src/components/TiltCard.tsx` (giới hạn góc, đọc công tắc)
- Modify: `src/components/SettingsPanel.tsx` (thêm 1 dòng công tắc)

**Interfaces:**
- Produces: `resolveMotion(stored: string | null, reduced: boolean): boolean`, `getMotionOn(): boolean`, `setMotionOn(v: boolean): void`, `useMotionOn(): boolean`; khóa localStorage `smartstudy_effects` ("on" | "off"); lớp `html.ss-reduce-motion`; lớp CSS `.ss-press`, `.ss-card`, `.ss-card-hover`.

- [ ] Viết `scripts/check-motion-pref.mts` với assert: `resolveMotion(null,false)===true`, `resolveMotion(null,true)===false`, `resolveMotion("on",true)===true`, `resolveMotion("off",false)===false`, `resolveMotion("rác",true)===false`.
- [ ] Chạy `npx tsx scripts/check-motion-pref.mts` → lỗi vì chưa có module.
- [ ] Viết `motionPref.ts`. `setMotionOn` ghi localStorage (try/catch), bật/tắt lớp `ss-reduce-motion` trên `<html>`, phát sự kiện `smartstudy-effects`. `useMotionOn` nghe sự kiện đó. Gọi áp lớp một lần khi app khởi động (trong `src/main.tsx`).
- [ ] Chạy lại script → in "motion pref OK".
- [ ] `index.css`: `.ss-press:active{transform:translateY(3px) scale(.98)}`, `.ss-card` (nền trắng, viền #E3EBE6, bo 22px, bóng nhẹ), `html.ss-reduce-motion` tắt transform/animation của `.ss-press`, `.ss-card-hover`, thẻ nghiêng.
- [ ] `TiltCard`: góc tối đa 4° (rộng > 500px: 2°); không nghiêng khi `!useMotionOn()`, khi `pointerType === "touch"`, hoặc khi thẻ chứa `input, textarea, select`.
- [ ] `SettingsPanel`: thêm `<Row title="Hiệu ứng chuyển động" on={motion} onChange={setMotionOn} />` vào mục "Giao diện"; khi `supportMode` thì đặt dòng này trong mục "Hỗ trợ học tập" (vì mục Giao diện bị ẩn).
- [ ] `npx tsc --noEmit -p .` sạch.

### Task 2: Sửa ảnh mascot sót nền

**Files:**
- Create: `scripts/clean-mascot-halo.py`
- Modify: `public/mascots/whale/great.webp`, `thinking.webp`, `rest.webp` (bản gốc chép vào `ke-hoach/sao-luu-mascot/` trước)

- [ ] Script: loang từ vùng trong suốt qua các điểm sáng ít màu (độ sáng > 215, độ bão hòa < 0.10), đặt alpha 0; xóa đốm rời < 40 px; làm mềm viền alpha 1px. Không đụng điểm nằm trong viền đen của mascot (loang dừng ở viền).
- [ ] Chạy với `py scripts/clean-mascot-halo.py public/mascots/whale/great.webp ...`; đo lại: số điểm "trắng sát vùng trong suốt" = 0 cho 3 ảnh.
- [ ] Ghép 3 ảnh lên nền xanh đậm (#243c6e), xem bằng mắt: bụng trắng, trang sách, tẩy bút còn nguyên.

### Task 3: Component cảnh 3D cho cổng vào

**Files:**
- Create: `src/components/portal/PortalScene3D.tsx`

**Interfaces:**
- Consumes: `useMotionOn()` (Task 1).
- Produces: `export default function PortalScene3D(): JSX.Element` (canvas `absolute inset-0`, `aria-hidden`).

- [ ] Chép cảnh từ `canh3d-moi.js` (bản chất mờ): sách, địa cầu, bút chì, mũ, 4 sao, bong bóng, mặt biển; import `RoundedBoxGeometry`, `RoomEnvironment` từ `three/examples/jsm/...`.
- [ ] `useEffect` dựng renderer, `return` dọn dẹp (`renderer.dispose()`, hủy rAF, gỡ listener). Không có WebGL → return null, nền gradient của cha vẫn hiện. `devicePixelRatio` tối đa 1.5 trên màn < 700px.
- [ ] Hiệu ứng tắt → cảnh đứng yên, vẫn vẽ 1 khung.
- [ ] Nạp bằng `React.lazy` trong cổng vào để không làm chậm phần còn lại.
- [ ] `npx tsc` sạch.

### Task 4: Cổng vào toàn màn hình

**Files:**
- Modify: `src/components/FullScreenAuthPortal.tsx` (chỉ phần hiển thị; giữ nguyên state, handler, luồng)

- [ ] Nền: `PortalScene3D` phủ toàn màn hình trên gradient `#eef4fc → #F6FBF7 → #e6f4f4`; nội dung căn giữa; logo góc trái, nút "Cài đặt hỗ trợ" góc phải (giữ nút hiện có).
- [ ] Bước vai trò, chế độ, khó khăn: tiêu đề dạng viên thuốc gradient, 2 thẻ trắng đặc (không kính mờ), ảnh trong khung cao cố định để không đè chữ, nút to `ss-press`.
- [ ] Thẻ "Vào học": nền trắng, sọc gradient trên cùng, KHÔNG nghiêng.
- [ ] Chụp 4 bước ở 1400×900 và 390×844; bấm thật luồng Học sinh → Hỗ trợ → Khó vận động → thấy công tắc "Ra lệnh bằng giọng", "Không tính giờ".

### Task 5: Trang chủ (`src/components/Dashboard.tsx`)

- [ ] Hàng 1: thẻ chào (gradient xanh dương, mascot `great`) + "Góc học tập" (đầu #15803D, bài đang học, thanh tiến độ, nút "Học tiếp" vàng + "Luyện tập" xanh dương) lấy từ bài học hiện tại.
- [ ] Hàng 2: 4 ô số liệu (chuỗi ngày, XP, xu, cấp) từ `progress`.
- [ ] Hàng 3: môn học (mỗi môn một màu) | "Kế hoạch hôm nay" (nhiệm vụ ngày) + "Bảng xếp hạng lớp". Các khối khác đang có trong Dashboard giữ lại, xếp xuống dưới theo cùng kiểu thẻ.
- [ ] Chụp 1400 và 390; mọi nút cũ vẫn bấm được (so danh sách `onClick` trước/sau).

### Task 6–11: Bên trong từng tab (mỗi tab một task, cùng khuôn)

| Task | Tab | File |
|---|---|---|
| 6 | Bài học (thư viện) | khối `activeTab === "review"` trong `src/App.tsx` + `LessonLibraryFilterBar.tsx` |
| 7 | Luyện đề | `src/components/QuizArena.tsx` |
| 8 | Trò chơi | `src/components/GameHub.tsx` |
| 9 | Từ điển | `src/features/dictionary/DictionaryPage.tsx` |
| 10 | Công cụ | `src/features/tools/ToolsHub.tsx` (giữ nhiều màu, gradient) |
| 11 | Hồ sơ | `src/components/Profile.tsx` |

Mỗi task:
- [ ] Đọc phần JSX của tab (Grep + Read theo đoạn, không đọc cả App.tsx).
- [ ] Xếp lại bố cục theo bản mẫu tương ứng (thẻ `ss-card`, nút `ss-press`, lưới thẻ có `TiltCard`), giữ đủ chức năng và chữ hiện có.
- [ ] `npx tsc` sạch; chụp 1400 và 390; không tràn ngang.

### Task 12: Kiểm tra tổng và đưa lên web

- [ ] `npx tsc --noEmit -p .`, `npm run check:motion`, `npm run check:autodraw`.
- [ ] Chụp mọi tab ở 1400/390, sáng và tối, hiệu ứng bật và tắt; xem bằng mắt.
- [ ] Nâng phiên bản 1.6.50 (`package.json`, `android/app/build.gradle` versionCode 74).
- [ ] `npm run export:web` (PATH ưu tiên `/c/Windows/System32` cho `tar`).
- [ ] Đẩy lên GitHub `stemprojectaccount/stem2026-2027` (chỉ sau khi người dùng xác nhận đợt này), cập nhật các file đổi trong AI Studio (so với commit trước để không ghi đè sửa của Gemini), Save, tải lại kiểm tra, Republish.
- [ ] Kiểm tra trang live đổi bundle và chứa chuỗi mới.
