# Báo cáo ca đêm 10→11/12/2026 (Claude + ChatGPT)

Bạn đọc file này trước tiên khi dậy. Chưa commit, chưa push, chưa đăng web: chờ bạn xem và đồng ý.

## Xem nhanh
- **3D trong Blender:** mở `D:\Blender\blender.exe --python scripts/blender/showroom.py` (Claude đã để sẵn một cửa sổ Blender): cá voi, 6 linh thú và đồ vật cổng đăng nhập xếp hàng, chế độ xem chất liệu.
- **Ảnh xem 5 góc:** `ke-hoach/anh-moi/3d/xem/*-soft.png`.
- **Giao diện mới:** `ke-hoach/danh-gia-ui/*.png` (1400 px và 390 px cho từng màn).
- **Thử trong app:** máy chủ dev vẫn chạy ở http://localhost:3001 → "Học thử ngay" → Tài khoản (kéo xoay cá voi, bấm "Linh thú của em"), Cửa hàng (linh thú 3D, tab Trang phục), Giải trí (bấm cá voi để nó nhảy và vẫy vây), màn đăng nhập (quả địa cầu, sách, mũ 3D).

## 3D (Claude)
| Việc | Kết quả |
|---|---|
| Cá voi làm lại theo bảng 4 góc của ChatGPT | `scripts/blender/whale_mascot.py`: thân trứng đúng tỉ lệ (rộng 0,86H, sâu 0,81H), mắt/miệng/lưỡi/má/bụng là decal bám mặt cong, mép mượt; vây soi gương cụp 28°; đuôi ra sau cong lên với vây đuôi hai thùy liền; mũ cân; lỗ phun sau mũ. |
| Bớt "nhựa", giống ảnh AI | `scripts/blender/soft_look.py`: nướng AO bằng Cycles vào màu đỉnh, chất liệu theo vai trò (thân mờ có ánh nhung, vải/nỉ, giấy, kim loại satin, mắt bóng), chuyển sắc sáng trên–tối dưới. Chạy cho cá voi, 6 linh thú, đồ vật cổng. |
| Linh thú (ChatGPT dựng) sửa theo nhận xét | `scripts/blender/pet_refine.py`: ria mèo ép phẳng, má cáo sát đầu, nắp trứng khủng long lùi sau, bờm sư tử liền màu, mõm gấu tương phản, viền sao bo cạnh. |
| Cổng đăng nhập | Địa cầu học sinh có chân đế + kinh tuyến (trước trông như sao Thổ), chỉ quả cầu quay quanh trục 23,5°; mũ giống mũ cá voi; sách có nhãn gáy, dải đánh dấu. |
| Vân nỉ như thú bông | Shader trong `Mascot3D.tsx` thêm vân nỉ rất mịn cho da/vải (mắt vẫn bóng), màu giữ đúng ảnh 2D (Neutral tone mapping). Ảnh: `ke-hoach/anh-moi/3d/profile-pet-fuzz.png`, `profile-whale-fuzz.png`. |
| Nhẹ hơn | `scripts/optimize-glb.cjs`: màu/pháp tuyến 8-bit, mỗi file nhỏ đi khoảng 1/3 (cá voi 799→533 KB). |
| Trong app | `Mascot3D.tsx`: đèn key ấm + rim lạnh + fill, bóng tiếp xúc mềm, camera vừa khung, bấm để nhảy (cá voi vẫy vây). Hồ sơ: nút "Cá voi / Linh thú của em" (ChatGPT). Sảnh trò chơi dùng cá voi Blender. Cửa hàng: linh thú cấp 1 hiện bản 3D. Cổng đăng nhập: vân nỉ, màu tươi hơn (Neutral tone mapping). |

## Giao diện (ChatGPT làm, Claude duyệt)
- ChatGPT đánh giá và sửa nhiều màn: Trang chủ, Thư viện, Trò chơi ("Trò chơi học tập"), Cửa hàng ("Cửa hàng"), Hồ sơ và các màn học khác. Chi tiết: `ke-hoach/thiet-ke-lai-giao-dien.md`.
- ChatGPT **hết hạn mức lúc 0h44**, hồi lúc 3h34. Nhưng quyền điều khiển toàn màn hình của Claude hết hạn sau khi Claude chạm giới hạn sử dụng (~2h), thẻ xin lại không ai bấm, nên Claude không dán được việc mới cho ChatGPT trong phần còn lại của đêm. Việc dành cho ChatGPT đã ghi sẵn trong `AGENTS-TRAO-DOI.md`; bạn chỉ cần bấm đồng ý khi Claude xin quyền.
- Claude vá: chữ dưới 13px ở Trang chủ, Bảng xếp hạng, Podcast (nhãn trục biểu đồ), lớp `sm:text-[11px]`, gáy sách Thư viện, nhãn Bản đồ tri thức. Rà 20 màn ở 390/1400 px: 0 tràn ngang, 0 chữ dưới 13px.
- Claude làm lại Hộp công cụ: thẻ trắng, màu ở ô biểu tượng, chỉ công cụ cần mạng có nhãn.
- Claude sắp lại Bảng xếp hạng: danh sách thi đua lên trước, biểu đồ xu hướng gập lại.
- Claude làm lại tab Trang phục ở Cửa hàng (phòng thử đồ to, thẻ trắng dễ đọc, nút "Mua · 35 Xu"), sửa chữ quá nhỏ ở tab Thẻ ma thuật.
- Đọc hiểu: khung cấu hình gập lại, bài đọc và câu hỏi lên trước.

## Bỏ số liệu giả (quan trọng cho KHKT)
- Trước đây tài khoản mới tự có 15 lượt làm bài **bịa** (điểm, chủ đề yếu, còn mở khóa huy hiệu). Đã bỏ: lịch sử bắt đầu trống, máy cũ tự xóa bản mẫu, lượt làm thật giữ nguyên.
- Gợi ý bài chưa học ghi "Chưa làm" thay vì "2/5 – 50%" bịa. Trang chủ và Luyện đề hiện lời hướng dẫn khi chưa có dữ liệu.
- 4 bài mẫu không còn đánh dấu sẵn "đã học xong"; huy hiệu chỉ tính bài của chính học sinh; sửa lỗi ai mở app cũng được huy hiệu "Chim Sớm" (ngày không có giờ bị hiểu là 7h sáng). Khách mới giờ: Bài đã xong 0, Thành tích 1/23.
- Podcast không còn 30 ngày "đã nghe" bịa (~94 phút), tập mẫu không còn gắn sẵn "Đã nghe"/"Yêu thích". Thẻ ghi nhớ chưa ôn hiện "Chưa ôn lần nào" (trước ghi "Lần ôn: 1").

## Đăng nhập Google (ChatGPT tìm, Claude sửa)
- Không tự chuyển trang khi bạn tự đóng cửa sổ Google trên điện thoại (trước đây bị kéo lại vào đăng nhập).
- Hướng dẫn bỏ chặn cửa sổ bật lên viết riêng cho iPhone (Cài đặt → Ứng dụng → Safari), Android Chrome và máy tính.
- Nút "Chuyển trang" trong Zalo/Facebook: đã đúng sẵn (không hiện), không cần sửa.

## Giọng nói
- Bản tìm hiểu và đề xuất: `ke-hoach/nghien-cuu-giong-noi.md` (đọc offline tự nhiên bằng Piper qua sherpa-onnx, nhận dạng câu dài bằng PhoWhisper-base, Gemini TTS cho Podcast). Chưa sửa code, chờ bạn chọn.

## Kiểm tra
- Rà giao diện lần cuối (03:55): 20 màn × 3 khổ (360/390/1400 px) = 60 ảnh, 0 màn tràn ngang; chữ dưới 13px chỉ còn nhãn lớp 12px trên gáy sách (cố ý cho vừa gáy).
- Lần cuối (03:30): `npx tsc --noEmit -p .` đạt; `check:motion`, `check:effects`, `check:voice` (45), `check:questions` (3.885 mục, 0 lỗi), `check:autodraw` (32 đề) đạt; `npm run build` đạt (3 phút 13 giây).

## Còn lại / cần bạn quyết
- Commit + push 2 repo GitHub và đăng AI Studio: chờ bạn đồng ý.
- File 3D đã nhẹ đi 1/3 bằng script tự viết. Muốn nhỏ thêm 3–5 lần (nén meshopt/Draco) cần công cụ `gltf-transform` tải qua npm; lệnh tải bị chặn trong đêm, bạn cho phép thì Claude cài và nén.
- Bản AI Studio: khi đăng cần thêm ảnh `.webp` và mô hình `.glb` mới (file nhị phân, không dán được qua trình soạn thảo). Nếu thiếu, app vẫn chạy: 3D tự dùng ảnh 2D, cổng đăng nhập dùng mô hình dựng bằng code.
