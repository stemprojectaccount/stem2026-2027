# Kế hoạch: đổi chỗ nút đăng nhập + gắn FreeLLMAPI (30/11/2026)

Đọc `CLAUDE.md` trước. Trả lời bằng tiếng Việt. Chỉ dùng tông teal, không dùng violet/indigo/purple.

## Đã xong, đang chạy live trên smartstudy-thcs.ai.studio (không làm lại)
- Mở khoá bằng khuôn mặt (≥70%, chạy được khi thiếu sáng, hiện mẹo thay cho %, chào bằng tên đầy đủ + "bạn").
- Đánh thức bằng giọng nói: chỉ "SmartStudy ơi".
- Hộp thư phụ huynh (`src/components/ParentTeacherPortal.tsx`), màn chọn vai trò, nối TTS/ASR của VoiceStudio.
- FreeLLMAPI là phương án dự phòng cuối trong `src/server/aiPool.ts` (đọc `FREELLMAPI_URL`, `FREELLMAPI_KEY`, `FREELLMAPI_MODEL`).

## Việc 1: đổi chỗ nút Google và nút khuôn mặt/PIN
File: `src/components/FullScreenAuthPortal.tsx`.

Yêu cầu của người dùng:
- **Lần đầu** mở app/web trên máy này: nút "Đăng nhập bằng Google" chiếm chỗ nút lớn chính (chỗ của "Đăng nhập bằng khuôn mặt").
- **Từ lần thứ 2**, hoặc khi đã từng đăng nhập Google trên web này: nút khuôn mặt (hoặc PIN) trở lại chỗ chính, còn Google lùi xuống thành link phụ.

Hiện trạng trong file:
- `via = mode === "support" && need ? need : "standard"` (khoảng dòng 175).
- `via === "standard"` hiện nút Google trắng lớn (khoảng dòng 495–514).
- `via === "hearing"` hiện nút PIN lớn (`setPinOpen(true)`, khoảng dòng 516–526).
- `via === "motor"` hiện nút khuôn mặt lớn (`setFaceOpen(true)`, khoảng dòng 528–538), và có thêm gợi ý Mic "Hoặc nói “đăng nhập”" (khoảng dòng 540–545).
- `via !== "standard"` hiện link Google phụ "Lần đầu dùng? Tạo tài khoản với Google" (khoảng dòng 547–557).

Cách sửa (diff nhỏ nhất):
1. Đổi import thành `import React, { useEffect, useState } from "react";`
2. Đặt cạnh `MODE_KEY` (khoảng dòng 23): `const SEEN_KEY = "smartstudy_login_seen_v1";`
3. Sau dòng khai báo `via`, thêm:
   ```tsx
   // lần đầu trên máy này: Google lên trước (phải có tài khoản đã); lần sau khuôn mặt/PIN trở lại chỗ chính
   const [googleUsed] = useState(() => { try { return !!localStorage.getItem(SEEN_KEY); } catch { return false; } });
   useEffect(() => { try { localStorage.setItem(SEEN_KEY, "1"); } catch {} }, []);
   ```
   Thêm `localStorage.setItem(SEEN_KEY, "1")` sau khi `handleGoogleLogin` đăng nhập thành công (bọc try/catch như trên).
4. Đổi điều kiện hiển thị:
   - Nút Google lớn: `via === "standard" || !googleUsed`
   - Nút PIN lớn: `via === "hearing" && googleUsed`
   - Nút khuôn mặt lớn: `via === "motor" && googleUsed`
   - Gợi ý giọng nói: thêm `&& googleUsed`
   - Link Google phụ: `via !== "standard" && googleUsed`
5. Thêm link phụ mới khi `via !== "standard" && !googleUsed`:
   - Dùng đúng class gạch chân của link Google phụ.
   - `onClick`: `via === "motor"` thì `setFaceOpen(true)`, ngược lại `setPinOpen(true)`.
   - Icon `ScanFace` hoặc `KeyRound` cỡ `h-4 w-4`.
   - Chữ: "Đã có tài khoản? Đăng nhập bằng khuôn mặt" hoặc "Đã có tài khoản? Đăng nhập bằng mã PIN".
6. Sửa lại comment ngay trên khối nút (khoảng dòng 492–494) cho đúng quy tắc mới.

Kiểm tra:
- Chạy `npx tsc --noEmit -p .`.
- Dùng puppeteer headless (xem "Testing tips" trong CLAUDE.md, script để trong scratchpad, đuôi `.mts`), ở 1400×900 và 390×844:
  - Chế độ motor, chưa có `smartstudy_login_seen_v1`: Google là nút lớn, có link "Đã có tài khoản? …".
  - Chế độ motor, đã có key: khuôn mặt là nút lớn, Google là link phụ.
  - Làm tương tự với chế độ hearing (PIN).
- **Không** đổi kích thước viewport trong browser pane của người dùng.

## Việc 2: gắn key FreeLLMAPI vào app và vào Claude
FreeLLMAPI chạy ở http://127.0.0.1:31415 (OpenAI-compatible `/v1`). Người dùng cho phép tự tạo key; họ sẽ tự sửa lại sau khi xuất bản.

1. Mở http://127.0.0.1:31415 trong browser pane built-in. Bật MCP trong dashboard (trước khi bật, `/mcp` trả về 403) và tạo một API key.
2. Thêm MCP vào Claude:
   ```bash
   claude mcp add --scope user --transport http freellmapi http://127.0.0.1:31415/mcp --header "Authorization: Bearer <KEY>"
   ```
   Sau đó chạy `claude mcp list` để kiểm tra.
3. Cho app dùng key: **chỉ append** 3 dòng `FREELLMAPI_URL=http://127.0.0.1:31415/v1`, `FREELLMAPI_KEY=<KEY>`, `FREELLMAPI_MODEL=...` vào `api-keys/keys.env` (dùng `>>`). **Không** đọc, in hay copy file đó.
4. Restart dev server ("smartstudy-dev", cổng 3001).
5. **Không** in key ra chat hay log.

## Việc 3: link API test (đang chờ người dùng gửi)
Khi người dùng gửi link: gắn vào chuỗi fallback trong `src/server/aiPool.ts`, theo đúng cách FreeLLMAPI đang được gắn (đọc từ env, có key thì để trong `api-keys/keys.env`). Người dùng sẽ tự ẩn sau.

## Việc 4: VoiceStudio (đang chờ người dùng báo)
Phần code đã nối vào `:3900`. Khi người dùng báo đã cài xong, thêm MCP voicestudio, rồi thử TTS/ASR thật.

## Việc 5: deploy
1. Chạy `npm run export:web`.
2. Commit và push lên repo GitHub. Commit message kết thúc bằng `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
3. Cập nhật Google AI Studio theo memory `aistudio-sync`:
   - Sửa trong Monaco editor đang hiện, mỗi lần gọi 3–4 file (script bị timeout sau 45 giây).
   - Save, chờ thấy "Edited N files", rồi Republish.
   - Kiểm tra chunk JS trên trang live.
   - Được phép tạm emulate 1280px, nhưng phải reset lại sau.
4. **Không** build Android/Windows nếu chưa được yêu cầu.

## Cấm
- Đọc, in hay copy `api-keys.env`, `api-keys/`, `firebase-admin-key.json`.
- Đọc các thư mục nháp và thư mục sinh tự động liệt kê trong CLAUDE.md.
- Xoá build cũ khi chưa hỏi (người dùng luôn chọn "Giữ lại").

## Chưa kiểm chứng
Camera thật, mic thật, VoiceStudio thật, MCP của FreeLLMAPI.
