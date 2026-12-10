# Cá voi SmartStudy — tham chiếu dựng Blender

Nguồn tạo hình là `../app/mascots/whale/hello.png`. Bảng nhìn trước, nhìn nghiêng, nhìn sau và nhìn trên dùng tư thế nghỉ đối xứng để dựng mô hình. Vây giơ chào, sóng và giọt nước trong ảnh gốc thuộc tư thế chào. Tỉ lệ dưới đây là thông số đề xuất từ ảnh minh họa. Góc sau, góc trên và lỗ phun được suy ra.

## Màu vật liệu

| Phần | Màu sRGB đề xuất | Chi tiết |
|---|---|---|
| Đầu và thân | `#1AADFB` | Xanh lam, vùng sáng có thể lên `#30BFFB` |
| Mảng bụng | `#A3E3E8` | Xanh băng, lên `#D0F9FB` ở vùng sáng |
| Vây và đuôi | `#0180DB` | Mặt dưới vây `#A3E3E8` |
| Mũ tốt nghiệp | `#07656B` | Băng mũ `#0EADAB`, tua vàng `#FCCF20` |
| Chữ SA | `#048C82` | Chữ đậm hơi nghiêng, bám theo mặt cong của bụng |
| Mắt | `#081C39` | Viền trắng ngà và hai điểm bắt sáng |
| Miệng | `#681C2A` | Lưỡi hồng `#F47B8A` |
| Lỗ phun | `#075C83` | Hốc nhỏ, viền bo mềm |

## Tỉ lệ và vị trí

Quy ước H là chiều cao khối đầu–thân, từ đỉnh sọ dưới mũ đến đáy bụng. X là trái–phải, Y là trước–sau, Z hướng lên. Mọi cặp đối xứng qua mặt phẳng giữa thân. Các điểm theo chiều dọc được đo từ đỉnh sọ xuống.

| Bộ phận | Tỉ lệ / vị trí |
|---|---|
| Đầu và thân | Đầu 0,46 H, phần thân 0,54 H. Nối liền thành một khối trứng mềm. Rộng nhất 0,86 H, sâu 0,81 H. |
| Đuôi | Nhô 0,60 H về sau, đo từ mặt sau thân đến đầu đuôi trên hình nghiêng. Cuống mọc gần đáy, cong lên. Sải hai thùy khoảng 0,52 H, có khe giữa. |
| Vây ngực | Gốc vây ở khoảng 0,60 H từ đỉnh. Mỗi vây dài khoảng 0,34 H, bè tròn và thu nhọn nhẹ ở đầu. Tách vây khỏi thân trong rig để vẫy chào. |
| Mắt | Tâm hai mắt ở 0,31 H từ đỉnh và lệch trái/phải khoảng 0,16 H so với trục giữa. Lòng mắt cao khoảng 0,15 H, bám vòng cong mặt. |
| Miệng | Tâm miệng ngay giữa ở 0,44 H từ đỉnh, rộng 0,23 H. Hai khóe nhấc nhẹ, lòng miệng bo tròn. |
| Bụng và chữ SA | Mảng bụng bắt đầu khoảng 0,50 H. Đặt tâm chữ ở 0,74 H, ngang khoảng 0,38 H, hơi nghiêng phải. |
| Lỗ phun | Trên trục giữa, hơi lùi về sau so với đỉnh sọ dưới mép sau mũ. Để lỗ phun hé nhìn được từ trên. Bề rộng khoảng 0,07 H, dài 0,04 H. |
| Mũ | Bề ngang khoảng 0,80 H, chóp phẳng vuông bo góc. Tua vàng rủ xuống mép trái theo hình nhìn trước. |

Kiểm tra khối chính ở bốn góc trực giao trước khi gắn tua mũ, chữ, vây và đuôi vào rig.
