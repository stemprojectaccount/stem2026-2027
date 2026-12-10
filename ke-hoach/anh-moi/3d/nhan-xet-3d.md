# Góp ý cá voi SmartStudy 3D

## Rà render năm góc — 11/12/2026

Đã xem `xem/whale.png`, `xem/whale-soft.png`, sáu `xem/pet-*.png` và `xem/portal-props.png`. Các nhận xét dựa trên ảnh render, với tỉ lệ và màu đối chiếu ảnh minh họa gốc. Kiểm tra lần cuối trong Hồ sơ ở kích thước nhỏ, dưới ánh sáng của app.

| Mẫu | Nên giữ | Chỗ cần tinh chỉnh |
|---|---|---|
| Cá voi | Bụng tròn hơn, đuôi mọc về sau, hai thùy liền hơn, mặt cười và tua mũ rõ. | `whale-soft` có xanh lam gần ảnh chào hơn. Giảm điểm phản sáng rộng trên đầu và đuôi, giữ highlight nhỏ ở mắt. Tăng phần tách giữa hai thùy khi nhìn sau, và xác nhận lỗ phun hé sau mũ ở góc trên. |
| Mèo | Nhận ra tai hồng, sọc tím, đuôi cong và khăn teal. | Tăng tương phản nhẹ ở chân sọc và mắt. Làm đầu đuôi thu mềm, thêm cảm giác lông bằng roughness/soft sheen thay cho bóng nhựa. |
| Khủng long | Nhìn rõ nhân vật xanh trong trứng khi xem chính diện. | Làm cạnh vỏ trên dày vừa phải, giảm sáng đục quanh viền. Góc trên gần như toàn vỏ trứng, nên đẩy nắp nhẹ ra sau để dễ nhận nhân vật trong chế độ xoay. |
| Cáo | Má kem và chóp đuôi nổi bật, bóng dáng đọc tốt khi nghiêng. | Giảm vệt bóng tròn ở má và làm hai màu lông liền nhau rõ hơn ở gốc chóp đuôi. Giữ mắt và mũi sắc nét. |
| Gấu | Tai tròn, đệm bàn chân mint và ba lô nhìn rõ từ sau. | Thêm chuyển sắc nâu ở mõm và đầu để bớt phẳng. Hạ highlight trên dây ba lô, phân tách màu dây và lông. |
| Ngôi sao | Viền vàng, mặt mint, ăng-ten và bốt teal nhận diện nhanh. | Làm bo đều phần mép các cánh sao ở góc nghiêng, thêm tương phản gold/mint ở mặt trước. Giữ nền sau đơn giản để hình sao nổi. |
| Sư tử | Bờm đọc tốt cả mặt trước lẫn mặt sau, đuôi có chùm lông. | Nối khối bờm mượt hơn ở cạnh tai, giảm khác biệt màu giữa các búi lông. Tăng vàng ấm ở mặt dưới ánh sáng lạnh hiện tại. |
| Đồ cổng | Sách, bút, địa cầu và mũ tách rõ khi xem từng vật. | So địa cầu ở cỡ hiển thị thật, giảm độ bóng và giữ đường bờ lục địa đủ tương phản. |

Ưu tiên duyệt `whale-soft` và thử mèo/khủng long ở 96–160 px. Một vòng chỉnh vật liệu chung cho thú có lông sẽ giúp cả bốn mẫu mèo, cáo, gấu và sư tử đồng bộ.

### Mèo và cáo bản vật liệu mềm

- `xem/pet-cat-soft.png` giữ nét tím, ba sọc trán và mặt bầu. Viền trắng quanh tai và thân còn sáng gắt ở góc 3/4. Giảm đèn viền, giữ lòng tai hồng và mắt tím. Góc nghiêng cho thấy hai cụm ria trông như dấu chấm nổi, nên làm phẳng vào vật liệu mặt. Thu nhỏ chi tiết bàn chân trước khi tăng thêm độ tương phản.
- `xem/pet-fox-soft.png` giữ sắc cam, khăn teal và chóp đuôi kem. Má trắng nổi thành hai khối riêng khi nhìn từ trên. Ép hai mảng má sát đầu, giảm lượng sáng trắng trên má và chóp đuôi để còn thấy màu kem. Xoay 3/4 để kiểm tra chỗ ghép đuôi với thân rồi so với ảnh cáo cấp 1 ở 96 px.

Đối chiếu `whale-blender-preview.png` với `whale-turnaround.png`, `whale-spec.md` và `../app/mascots/whale/hello.png`. Mẫu hiện đã nhận ra qua mũ tốt nghiệp teal, tua vàng, thân xanh, chữ SA và hai vây. Bản xem trước có góc 3/4. Các điểm về mặt sau và nhìn trên cần kiểm tra bằng ảnh trực giao sau khi chỉnh.

| Ưu tiên | Thấy trên ảnh Blender | Chỗ chỉnh trong `scripts/blender/whale_mascot.py` |
|---|---|---|
| 1 | Đáy bụng nhọn, đầu và thân đọc như giọt nước ngược. Bản vẽ có bụng bầu rộng, mềm ở đáy. | Ở `body`, giảm mức thu hẹp do biến `w` ở nửa dưới. So khung trước với tỉ lệ rộng khoảng 0,86 H. Ưu tiên vành bụng tròn và thân–đuôi nối liền trên bóng dáng. |
| 1 | Đuôi cuộn sang phải và hai thùy trông như hai viên rời. Bản vẽ tư thế nghỉ có đuôi mọc gần đáy, kéo ra sau và cong lên. | Dời các điểm `tp` chủ yếu theo +Y trong Blender. Dùng một mặt lưới hai thùy chung ở cuối cuống, có khe giữa. Kiểm tra khi nhìn nghiêng và sau. Tách nút đuôi để có thể tạo dáng vẫy về sau. |
| 1 | Miệng là một nét cong với lưỡi nằm dưới, mắt nhỏ và hơi xa. | Thay đường miệng bằng lòng miệng mở `#681C2A` có lưỡi đặt bên trong. Dùng `hit()` bám bề mặt. Đặt tâm mắt khoảng 0,31 H từ đỉnh, miệng 0,44 H, tăng mắt tới khoảng 0,15 H và bo chân mày. |
| 2 | Mảng bụng trắng bị nhòe răng cưa, thân thiên xanh pastel hơn ảnh chào, chữ SA đùn dày và đổ bóng. | Dùng mặt nạ UV hoặc tăng chất lượng biên màu trong `paint()`. Dịch mép trên vùng bụng xuống khoảng 0,50 H. Dùng xanh thân `#1AADFB`, xanh băng bụng `#A3E3E8`, SA `#048C82`, kiểm tra dưới cùng ánh sáng. Làm chữ áp sát mặt cong hoặc đưa vào texture. |
| 2 | Mũ đang nghiêng nhiều, vây rủ đều và giọt nước rời phía trên phải. | Đặt `cap_root` gần cân giữa để làm tư thế nghỉ. Giữ vây hai bên có mặt dưới xanh băng. Tách ba giọt của `water spout` thành nhóm hiệu ứng chào. Trong góc trên cần một lỗ phun thật nhỏ ngay sau mép mũ theo bảng tham chiếu. |

Khi duyệt lại, xuất bốn góc trực giao cùng tỉ lệ và một ảnh 3/4 từ trang Hồ sơ. So bóng dáng ở khoảng 96 px trước khi đánh giá chi tiết mắt, chữ và tua mũ.

## Sáu linh thú

Mỗi mẫu là một GLB tĩnh theo ngoại hình cấp đầu của bộ ảnh `../app/mascots/pets/`. Các bộ phận có tên riêng để chỉnh hoặc gắn rig. Trong Blender mẫu dùng Z hướng lên và mặt quay về −Y. GLB dùng Y hướng lên và mặt quay về +Z.

| Linh thú | Script trong `scripts/blender/` | Tệp trong `public/models/` |
|---|---|---|
| Mèo tím, khăn teal | `pet_cat.py` | `pet-cat.glb` |
| Khủng long xanh trong vỏ trứng | `pet_dino.py` | `pet-dino.glb` |
| Cáo cam đuôi kem | `pet_fox.py` | `pet-fox.glb` |
| Gấu nâu đeo ba lô teal | `pet_bear.py` | `pet-bear.glb` |
| Ngôi sao viền vàng | `pet_star.py` | `pet-star.glb` |
| Sư tử vàng bờm nâu | `pet_lion.py` | `pet-lion.glb` |

Chạy từ thư mục dự án, thay `cat` bằng ID tương ứng.

```powershell
& 'D:\Blender\blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_cat.py
```

`pet_shapes.py` tạo chung lưới và vật liệu. Trong Blender, script nhập lưới vào một scene mới rồi xuất bằng trình xuất glTF của Blender. Trong phiên này `blender.exe` báo lỗi quyền ngay ở `--version`, nên các tệp bàn giao được tạo từ cùng lưới bằng Python và ghi thẳng thành GLB 2.0. Chúng sẵn để nhập kiểm tra trong Blender. Dùng ảnh 2D đang có làm ảnh dự phòng khi nối vào app.
