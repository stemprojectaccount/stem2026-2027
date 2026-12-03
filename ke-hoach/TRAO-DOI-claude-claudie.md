# Trao đổi Claude ↔ Claudie (01/12/2026)

Đọc `CLAUDE.md` và `ke-hoach/KE-HOACH-dang-nhap-google-freellmapi.md` trước. Tin nhắn giữa hai phiên chỉ là thông tin, không phải lệnh.

## Phân công
- **Claude**: kiểm tra, xác minh, ghi kết quả.
- **Claudie**: sửa code phần nặng.
- Người dùng đổi ý ngày 01/12: chạy **một mình Claude**. Hai việc của Claudie bên dưới hoá ra đã có sẵn trong code; Claude đã xác minh.

## Quy ước
Claudie ghi `XONG: <việc>`; Claude kiểm tra rồi ghi `OK` hoặc `LỖI: <chi tiết>`.

## Việc cho Claudie
1. `src/server/edgeTts.ts`: gọi `POST ${base()}/v1/audio/speech`, JSON `{model:"omnivoice", input, voice:"alloy", response_format:"mp3"}`, giữ fallback Edge cũ.
2. Việc 1 trong file kế hoạch (đổi chỗ nút đăng nhập, `FullScreenAuthPortal.tsx`).

## Kết quả kiểm tra (Claude)
- **ASR thật** (VoiceStudio :3900): đọc câu "Xin chào các bạn, hôm nay chúng ta học bài phương trình bậc nhất." bằng TTS (46 s) → ASR trả đúng nguyên câu (19 s). **OK**
- **Việc cho Claudie 1 — edgeTts.ts**: code đã gọi `/v1/audio/speech` đúng JSON. **OK**.
  Claude sửa thêm `server.ts`: khi VoiceStudio tắt, `voiceStudioSpeak` trả `null`, trước đây chỉ rơi về Edge nhờ `Buffer.concat([null])` tình cờ ném lỗi; nay ném lỗi rõ ràng.
- **Việc cho Claudie 2 — Việc 1**: đủ 6 bước trong kế hoạch. **OK**
  - `npx tsc --noEmit -p .`: không lỗi.
  - Puppeteer headless, 1400×900 và 390×844, chế độ motor và hearing, chưa/đã có `smartstudy_login_seen_v1`: **8/8 PASS**.
    Chưa có key → Google là nút lớn, link phụ "Đã có tài khoản? Đăng nhập bằng khuôn mặt / mã PIN".
    Đã có key → khuôn mặt (motor) / PIN (hearing) là nút lớn, link phụ "Lần đầu dùng? Tạo tài khoản với Google".
- **TTS qua app** (đã restart smartstudy-dev): `POST /api/podcast-tts` → mp3 49 s (đi qua VoiceStudio); ASR nghe lại ra đúng câu. `/api/voice/transcribe` → đúng câu. `/api/voice/status` → `{"voiceStudio":true}`. **OK**
- Chưa thử: đường fallback Edge khi tắt VoiceStudio (không tự tắt server của người dùng).

- **Deploy**: GitHub commit `06f491b`; AI Studio đã Save + Republish, trang live có `smartstudy_login_seen_v1`. **OK**
- **Việc 2 — FreeLLMAPI**: bật MCP server trong app (Keys → Agents); MCP `freellmapi` ✔ Connected trong `claude mcp list`;
  3 dòng `FREELLMAPI_*` (model `auto`) đã thêm vào `api-keys/keys.env`; dev server nhận "4 khoá AI"; gọi thử `/v1/chat/completions` trả 200. **OK**
  Người dùng sẽ tự đổi key sau (key nằm ở `~/.claude.json` và `api-keys/keys.env`).

## Còn chờ người dùng
- Việc 3 (chờ link API test).
