# Cài plugin và skill cho Claude Code

Gửi Claude: người dùng muốn máy/tài khoản này có đúng bộ plugin và skill như máy cũ.
Hãy chạy lần lượt các lệnh dưới đây trong terminal (PowerShell hoặc Git Bash), chạy xong lệnh nào thì xem kết quả lệnh đó rồi mới sang lệnh sau.
Lệnh nào lỗi thì báo lại cho người dùng kèm thông báo lỗi, không tự đổi sang nguồn khác.
Xong hết thì làm bước "Kiểm tra" ở cuối và nhắc người dùng khởi động lại Claude Code.

Yêu cầu: đã có lệnh `claude` (Claude Code), `node`/`npx`, và `git`.

## 1. Plugin (3 cái)

Mỗi plugin: thêm nguồn (marketplace) trước, rồi cài.

**ponytail**: chế độ "lập trình viên lười", viết ít code nhất mà vẫn đủ; có `/ponytail-review`, `/ponytail-audit`.
```bash
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail
```

**superpowers**: bộ quy trình làm việc (brainstorm, lập kế hoạch, debug có hệ thống, TDD…).
```bash
claude plugin marketplace add anthropics/claude-plugins-official
claude plugin install superpowers@claude-plugins-official
```

**tutor**: gia sư dạy học từng bước.
```bash
claude plugin marketplace add JEFF7712/rupans-ai-plugins
claude plugin install tutor@rupans-ai-plugins
```

Nếu đang ở trong cửa sổ `claude` thì có thể gõ dạng ngắn: `/plugin marketplace add <nguồn>` rồi `/plugin install <tên>@<marketplace>`.

## 2. Skill cá nhân (dùng cho mọi dự án, cài vào `~/.claude/skills`)

**learn-x**: học một chủ đề mới bằng cách được hỏi gợi mở.
```bash
npx skills add dimayip/learn-x -g -a claude-code
```

**socrates**: dạy kiểu Socrates, chỉ hỏi không đưa đáp án (gõ "socratic" để bật).
```bash
npx skills add RoundTable02/socrates-skill -g -a claude-code
```
Nếu lệnh trên lỗi, cài bằng git thay thế:
```bash
git clone https://github.com/RoundTable02/socrates-skill.git ~/.claude/skills/socrates
```

## 3. Skill riêng của dự án SmartStudy (chỉ làm khi đang mở thư mục dự án SmartStudy)

**ui-ux-pro-max**: hỗ trợ thiết kế giao diện, chọn phông, bảng màu. Chạy trong thư mục gốc của dự án:
```bash
npx claude-code-templates@latest --skill creative-design/ui-ux-pro-max
```
Skill này chạy script Python. Trên máy Windows của người dùng, Python chỉ gọi được bằng `py` (không phải `python`/`python3`).

## 4. Kiểm tra

- File `~/.claude/plugins/installed_plugins.json` có đủ 3 dòng: `ponytail@ponytail`, `superpowers@claude-plugins-official`, `tutor@rupans-ai-plugins`.
- Thư mục `~/.claude/skills/` có `learn-x` và `socrates`.
- (Nếu làm bước 3) thư mục dự án có `.claude/skills/ui-ux-pro-max/`.

Sau đó khởi động lại Claude Code để plugin và skill được nạp.

## Ghi chú

- Phiên bản trên máy cũ (21/11/2026): ponytail 5.3.3, superpowers 7.0.2, tutor 2.1.0. Cài mới sẽ lấy bản mới nhất.
- Các skill `vercel:*` và `anthropic-skills:*` có sẵn theo app/tài khoản Claude, không cần cài.
- ponytail, tutor, learn-x, socrates, ui-ux-pro-max là của bên thứ ba trên GitHub.
