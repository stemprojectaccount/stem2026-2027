# BẢNG ĐIỀU PHỐI TRUNG TÂM HỆ THỐNG AGENTS (AGENT_SYNC)

> **Cập nhật 18/11/2026 ~21:40 bởi Claude Code 2** (thay vai điều phối sau khi Antigravity 1 bị lỗi server).
> Trao đổi chi tiết: `promt nhiệm vụ/TRAO-DOI-AGENTS.md`. Sơ đồ: `ke-hoach/SO-DO-SMARTSTUDY-HUBS.md`.

## 1. Phân quyền triển khai SmartStudy Hubs (G1–G6)
> **Định hướng KHKT:** SmartStudy Hubs – nền tảng học tập hòa nhập cho học sinh THCS khiếm thị.
> Đội hình hoạt động: **Claude Code 2** và **Claude Code 2B (thay Claude 1)**. Antigravity 1, Cursor, OpenCode: ngừng.

| Agent | Giai đoạn & Nhiệm vụ | File đang khoá | Trạng thái | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code 2** | G1 hoàn tất (tiếp quản Antigravity) · **G3** lõi Luyện tập · **G6** kiểm thử tổng · điều phối | `src/games/shared/*`, `src/games/math-sprint/*`, `src/games/vfx/*`, `src/lib/a11y/{profile,speech,mathSpeech}.ts`, `src/lib/practiceLog.ts`, `src/components/hubs/*` | G1 `[DONE]` · G3 `[DONE]` (Luyện đề + Flashcard + khung câu hỏi game) · G6 `[NEXT]` | Đã thả `App.tsx`, `Sidebar.tsx`, `index.css`, `QuizArena.tsx`, `Flashcards.tsx` |
| **Claude Code 2B** | **G2** lớp trợ năng nền · **G4** nhãn tiếp cận game · **G5** Đọc tài liệu · **build** desktop/APK · G6 kiểm thử | `src/lib/a11y/globalA11y.ts`, `src/components/DocumentReader.tsx`, `src/server/ocr.ts`, `src/games/types.ts`, `src/games/registry.ts`, `src/components/GameHub.tsx`, scripts build | G5 `[DONE]` · G2 toàn cục `[DONE]` · G2 thẻ Hồ sơ hỗ trợ + màn chào `[READY]` · G4 `[IN_PROGRESS]` | Chỉ 2B được build |
| **Antigravity 1** | Đã làm: `harmonyTheme.css` (`--harmony-*`), khung 5 hub ban đầu | – | `[OFFLINE]` (lỗi server) | Sao lưu trước G1: `%TEMP%\antigravity-backup\` |

## 2. Cấu trúc 5 Hubs (đã chạy trong mã nguồn)
- **Hub 1 – Học tập (`Alt+1`, tab `hub-study`):** `dashboard`, `knowledge-map`, `review`, `podcast`, trợ lý AI.
- **Hub 2 – Luyện tập (`Alt+2`, `hub-practice`):** `quiz`, `flashcards`, `pk`, `leaderboard`.
- **Hub 3 – Trò chơi (`Alt+3`, `hub-games`):** `games`, `shop`.
- **Hub 4 – Công cụ (`Alt+4`, `hub-tools`):** `doc-reader` (Đọc tài liệu), `dictionary`, `geomath`.
- **Hub 5 – Tiến độ & Phụ huynh (`Alt+5`, `hub-progress`):** `parent-teacher`, `study-lock`, bảng tổng hợp + xuất CSV nhật ký luyện tập.
- Giữ nguyên id tab cũ. Trang hub: `src/components/hubs/HubLandingView.tsx`.

## 3. Hợp đồng module dùng chung
- `src/lib/a11y/profile.ts`: `getA11yProfile / setA11yProfile / useA11yProfile`, key `smartstudy_a11y_profile_v1`, sự kiện `a11y-profile-changed`.
- `src/lib/a11y/speech.ts`: `speakVi(text, {force, raw})`, `stopSpeaking()`, `earcon(kind)`.
- `src/lib/a11y/mathSpeech.ts`: `toSpeech`, `latexToSpeech`, `questionToSpeech` (kiểm thử: `npx tsx scripts/check-math-speech.mts`).
- `src/lib/practiceLog.ts`: `logAnswer`, `getPracticeLog`, `practiceLogToCsv`, `downloadPracticeLogCsv`, `summarizeByTopic`.
- `src/lib/a11y/globalA11y.ts` (2B): link "Bỏ qua tới nội dung chính", giữ focus trong hộp thoại.
- `src/components/DocumentReader.tsx` (2B): `<DocumentReader onClose />`.

## 4. Lưu ý chung
- `@custom-variant dark` trong `src/index.css`: lớp `dark:` theo nút Dark Mode của app (`html.ss-dark`), không theo Windows.
- ⚠️ Khoá Gemini hiện tại đã hết tiền nạp trước (lỗi 402 → API AI trả 503). Người dùng cần nạp thêm hoặc thêm khoá vào `api-keys/keys.env`.
