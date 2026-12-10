# Kế hoạch làm đêm 10→11/12/2026 (bạn học sinh ngủ, dậy lúc 5h)

Claude là "người sở hữu số 2" của dự án: tự quyết, tự đánh giá, tự sửa. Phối hợp ChatGPT qua `AGENTS-TRAO-DOI.md` (mục "Đợt giao việc 2", có khóa file).
Không commit, push hay publish khi bạn đang ngủ (việc đưa ra ngoài chờ bạn duyệt lúc dậy).

## Chia việc
- **ChatGPT**: đánh giá toàn bộ giao diện (điểm mạnh/nhược điểm, điểm /10) → sửa code thiết kế lại từng màn (Dashboard, Thư viện, Trò chơi, Cửa hàng, Hồ sơ…), chữ to, bớt "kiểu AI"; tìm lỗi đăng nhập Google, ghi vào Hỏi đáp; nhận xét ảnh 3D.
- **Claude**: 3D bớt "nhựa", giống ảnh AI của ChatGPT (cá voi, 6 linh thú, đồ vật cổng đăng nhập); ánh sáng và bóng mềm trong app; sửa `src/firebase.ts` theo ghi chú lỗi đăng nhập; duyệt các màn ChatGPT sửa (tsc + ảnh chụp 390/1400) và sửa lỗi lọt.

## Tiến độ (Claude cập nhật)
| Việc | Trạng thái |
|---|---|
| Gửi việc đêm cho ChatGPT | xong 00:05; ChatGPT làm 34 phút rồi hết hạn mức tới 03:34. Sau đó Claude mất quyền toàn màn hình (hết hạn sau khi Claude chạm giới hạn ~02:00, thẻ xin lại không ai bấm) nên không dán được việc mới; việc của ChatGPT ghi sẵn trong AGENTS-TRAO-DOI.md |
| Đồ vật cổng đăng nhập v2 (địa cầu có chân đế, mũ như cá voi, sách có gáy) | xong; chỉ quả cầu quay quanh trục 23,5° |
| Tìm hiểu cách làm 3D giống ảnh AI (sheen, AO, ánh sáng mềm) | xong |
| Áp dụng: AO nướng vào màu đỉnh, chất liệu sheen, bóng tiếp xúc trong Mascot3D/PortalScene3D | xong (`soft_look.py`, Mascot3D đèn key/rim/fill + bóng) |
| Linh thú 3D: render, sửa theo nhận xét | xong vòng 2 (`pet_refine.py`); chờ ChatGPT duyệt |
| Duyệt giao diện ChatGPT sửa, sửa lỗi lọt | xong đợt 1: chữ <13px đã vá ở 6 màn; Hộp công cụ làm lại; cá voi Blender ở sảnh; pet 3D ở Cửa hàng. Đợt 2 khi ChatGPT quay lại 03:38 |
| Sửa lỗi đăng nhập Google theo ghi chú | xong (không tự chuyển trang khi tự đóng popup; hướng dẫn theo thiết bị) |
| 3D thêm: vân nỉ shader, Neutral tone mapping, nén GLB 8-bit | xong |
| Tìm hiểu giọng nói | xong bản đề xuất `ke-hoach/nghien-cuu-giong-noi.md` |
| Bỏ số liệu giả (lượt làm bài, bài đã xong, huy hiệu, podcast) | xong 03:30 |
| Bảng xếp hạng, Học bài (nhãn), Hộp công cụ | xong |
| Kiểm tra cuối: tsc, check:*, build, chụp 20 màn 360/390/1400 | xong: tsc, 5 bộ check:*, build đạt; 60 ảnh 0 tràn ngang, chữ <13px chỉ còn nhãn lớp 12px trên gáy sách (cố ý) |
| Trả phiên về Opus bình thường (xhigh, tắt chế độ nhanh) | xong 03:55 |

## Khi được gọi lại (cron)
Đọc file này và cuối `AGENTS-TRAO-DOI.md`, xem ChatGPT đang làm gì (chụp cửa sổ ChatGPT), làm tiếp việc "đang làm"/"chưa" đầu tiên, cập nhật bảng.
