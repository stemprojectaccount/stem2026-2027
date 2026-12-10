# Kế hoạch hoàn thiện SmartStudy (bắt đầu 2026-12-10)

Người dùng giao toàn quyền: rà toàn app, làm lại hình ảnh và giao diện trò chơi, 3D, hiệu ứng chuyển cảnh, giọng nói; xong thì build, commit, publish. Claude điều phối và code; ChatGPT (mức "Chuyên sâu") làm ảnh, đánh giá, tìm hiểu trên mạng. Hai bên chạy song song, trao đổi qua `AGENTS-TRAO-DOI.md`.

Quy tắc ảnh (người dùng chốt):
- Nhân vật, đồ vật NGOÀI trò chơi: tả thực mềm, nền trong suốt.
- Trò chơi đang dùng pixel (Pixel Vanguard, Ink Siege): giữ pixel 2D kiểu Minecraft, vẽ bằng code.
- Trò còn lại: vẽ lại đẹp (tả thực mềm), không chữ trong ảnh (app tự ghép tên).
- Khi hạn mức ChatGPT còn ~20%: hạ mức suy nghĩ để làm tiếp, đỡ tốn.

## Trạng thái

| # | Việc | Ai | Trạng thái |
|---|---|---|---|
| 1 | Thư viện 56 bài (HK1 + HK2, 7 môn × lớp 6–9) | Claude (dữ liệu ChatGPT) | Xong, chưa phát hành |
| 2 | Ảnh đại diện 10 anh hùng Pixel Vanguard (pixel 2D) | ChatGPT thiết kế, Claude gắn | Xong, chưa phát hành |
| 3 | Đánh giá 10 trò chơi (điểm hấp dẫn, lỗi, giữ/làm lại/ẩn) | ChatGPT → `ke-hoach/danh-gia-game/danh-gia-chatgpt.md` | Đang làm |
| 4 | Màn chuẩn bị chung của trò chơi (GameShell): banner lớn có ảnh, 2 cột, "Cách chơi" dạng bước | Claude | Xong code, chờ ảnh `public/game-art/<trò>/hero.webp` |
| 5 | Ảnh nhân vật ngoài trò chơi (cá voi, thú cưng, trang phục, vật phẩm) | ChatGPT → `ke-hoach/anh-moi/app/...` | Đang làm |
| 6 | Ảnh bìa 10 trò (không chữ; pixel cho 2 trò pixel) | ChatGPT → `ke-hoach/anh-moi/covers/` | Chờ |
| 7 | Ảnh nhân vật trong trò (không pixel) | ChatGPT → `ke-hoach/anh-moi/games/<trò>/` | Chờ |
| 8 | Gắn ảnh: chuyển webp, ghép tên lên thẻ bìa, banner trò | Claude | Chờ ảnh |
| 9 | Sửa giao diện từng trò theo đánh giá; ẩn bớt trò kém hấp dẫn | Claude | Chờ mục 3 |
| 10 | 3D bằng Blender (D:\Blender, 5.3.1): làm mịn thân, vây, đuôi, mũ cá voi, xuất GLB cùng tên bộ phận để giữ hoạt ảnh; mô hình sách cho tủ sách 3D | Claude | Đã cài Blender |
| 11 | Hiệu ứng chuyển cảnh (motion): tham khảo web đẹp | ChatGPT → `ke-hoach/motion-tham-khao.md`, Claude code | Chờ |
| 12 | Kiểm tra toàn bộ: tsc, check:*, puppeteer 360/390/1400, build web + desktop | Claude | Sau 8–11 |
| 13 | Commit/push 2 repo GitHub, đăng AI Studio | Claude | Sau 12 |
| 14 | Giọng nói: tìm hiểu kỹ nhận dạng và đọc tiếng Việt tự nhiên, thiết kế lại | ChatGPT tìm hiểu + Claude build | Sau 13 |
| 15 | Khi Claude gần hết lượt: ChatGPT tiếp tục tìm hiểu nâng cấp AI, sản phẩm KHKT tương tự, test toàn app, rà nội dung sách | ChatGPT | Dự phòng |

## Tiến độ 2026-12-10 (Claude, trước khi hết hạn mức)
- Xong: English Pop (tên Việt, màu teal→vàng, chữ độ khó rõ, dòng "không cần camera"); Sử Ca (2 cột + hộp giải thích xúc xắc); Pixel Vanguard (nút phụ trắng viền teal).
- Xong: ảnh ChatGPT → WebP (cá voi, trang phục, thú cưng, vật phẩm; 7 bìa game không chữ; art Pirate + Tower vẽ trong game). Converter có alphaCut=32 để xóa viền lốm đốm. Ảnh cũ sao lưu: ke-hoach/sao-luu-mascots-cu, ke-hoach/sao-luu-bia-game-cu.
- Xong: Blender `scripts/blender/portal_props.py` → `public/models/portal-props.glb` (449 KB), PortalScene3D tải GLB, lỗi thì giữ hình cũ.
- Còn: chụp lại sảnh game kiểm tra lớp tên bìa mới; icon trang phục (*-icon.webp) vẫn là bản cũ; bìa su-ca/tower-defense/dragon-kingdom chờ ChatGPT; đọc motion-tham-khao.md; kiểm tra cuối + commit/push 2 repo + AI Studio; dự án giọng nói.
