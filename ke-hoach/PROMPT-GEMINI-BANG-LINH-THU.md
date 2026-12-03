# Prompt Gemini – Bảng linh thú tiến hoá (phong cách logo 3D)

Mỗi dòng tiến hoá là **một con duy nhất lớn dần**: giữ nguyên màu lông, màu mắt, khăn và ghim ở cả 4 cấp. Mỗi cấp chỉ to hơn và thêm đồ, **không đổi sang loài khác**.

## Làm theo 2 bước cho mỗi con (quan trọng)

1. **Bước 1 – tạo cấp 1 riêng:** đính kèm **ảnh logo app** (`public/logo-mark.png`), dán prompt *Bước 1*. Tạo đến khi ưng ý.
2. **Bước 2 – tạo cả tấm 4 cấp:** trong **cùng cuộc trò chuyện**, đính kèm **ảnh cấp 1 vừa ưng** rồi dán prompt *Bước 2*. Gemini sẽ lấy đúng con đó để vẽ 3 cấp sau.
3. Nếu một cấp vẫn bị đổi loài, nhắn tiếp: `Stage N must be the same animal as stage 1, keep its colors, eyes and scarf. Regenerate only that stage.`
4. Tên tiếng Việt bị sai dấu thì nhắn: `Fix the name labels, spell them exactly: …`. Vẫn sai thì `Remove all text labels.`
5. Lưu ảnh tấm 4 cấp vào `public/mascots/sheets/` đúng tên file rồi báo mình.

> 3 cấp đã được **đổi tên cho khớp với hình** (vì tên cũ là con khác loài): *Sói Bạc Kiên Cường → Cáo Bạc Kiên Cường*, *Gấu Trúc Cần Mẫn → Gấu Nhỏ Cần Mẫn*, *Báo Swift Bứt Phá → Sư Tử Bứt Phá*. Tên trong app đã được đổi theo (src/lib/avatarEvolution.ts).

---

## 1. Mèo

Dấu nhận diện cố định: *lavender-grey fur with a white muzzle and white chest, big round amber eyes, a small pink nose, a curled tail with a white tip, and a mint-green scarf with a small gold star pin.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A tiny curious kitten (the youngest stage), peeking at a small floating storybook with wide eyes. Identity marks that must be clearly visible: lavender-grey fur with a white muzzle and white chest, big round amber eyes, a small pink nose, a curled tail with a white tip, and a mint-green scarf with a small gold star pin. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `cat-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: lavender-grey fur with a white muzzle and white chest, big round amber eyes, a small pink nose, a curled tail with a white tip, and a mint-green scarf with a small gold star pin. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Tiny kitten, wide curious eyes, the scarf tied like a small collar. Item: a small open storybook. Name: "Mèo Nhép Tò Mò".
2) Young cat smiling proudly, a book under one arm, round gold glasses pushed up on its head. Item: round gold glasses. Name: "Mèo Tri Thức".
3) Teen cat, focused, wearing a mint-green headset, typing on a laptop. Item: a small glowing laptop. Name: "Mèo Bách Khoa".
4) Adult regal cat (still the same lavender-grey cat, not a real tiger) with faint gold tiger-like stripes now appearing on its fur, a small gold crown and a navy royal cape with mint trim. Item: a gold crown with a mint gem. Name: "Mãnh Hổ Hoàng Gia".
```

---

## 2. Khủng long

Dấu nhận diện cố định: *mint-green skin with darker teal round spots on the back, a cream belly, big round amber eyes, small rounded back plates, and a gold star-shaped mark on the forehead.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A round mint-green egg covered with the same darker teal spots and the gold star mark, with a small crack on top and two big amber eyes peeking out through the crack, sitting in a tiny nest of leaves. Identity marks that must be clearly visible: mint-green skin with darker teal round spots on the back, a cream belly, big round amber eyes, small rounded back plates, and a gold star-shaped mark on the forehead. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `dino-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: mint-green skin with darker teal round spots on the back, a cream belly, big round amber eyes, small rounded back plates, and a gold star-shaped mark on the forehead. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) A mint-green egg with the teal spots and the gold star mark, a crack on top and two amber eyes peeking out. Item: a small nest of green leaves. Name: "Trứng Tiền Sử".
2) The baby dinosaur that hatched from that egg, a piece of the eggshell still on its head, running happily. Item: a yellow pencil. Name: "Khủng Long Nhí".
3) The same dinosaur grown bigger with a longer neck and tail (same head shape and spots), wearing round glasses. Item: a giant open book. Name: "Khổng Lồ Trí Tuệ".
4) The same dinosaur at full power: it keeps its face, spots and star mark but now has small mint wings, a soft curly golden mane and gold whiskers, like a friendly dragon. Item: a glowing pearl. Name: "Thần Long Đấu Trí".
```

---

## 3. Cáo

Dấu nhận diện cố định: *orange fur with a cream chest, a fluffy tail with a white tip, big emerald-green eyes, and a mint-green bandana with a small gold leaf pin.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A tiny playful orange fox cub sitting next to a trail of small paw prints, head tilted curiously. Identity marks that must be clearly visible: orange fur with a cream chest, a fluffy tail with a white tip, big emerald-green eyes, and a mint-green bandana with a small gold leaf pin. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `fox-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: orange fur with a cream chest, a fluffy tail with a white tip, big emerald-green eyes, and a mint-green bandana with a small gold leaf pin. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Tiny fox cub, playful, head tilted. Item: a round badge with a paw print. Name: "Chân Nhỏ Tinh Nghịch".
2) Young fox with a clever grin, holding up its find. Item: a magnifying glass. Name: "Cáo Lanh Lợi".
3) Older fox, calm and determined, its orange fur now with shining silver tips, holding a planner (still a fox, not a wolf). Item: a planner notebook with a pencil. Name: "Cáo Bạc Kiên Cường".
4) Adult celestial fox (still the same fox): its tail glows with a mint, blue and purple galaxy pattern with tiny stars and a small glowing gold horn appears on its forehead. Item: a glowing star crystal. Name: "Lân Quang Vũ Trụ".
```

---

## 4. Gấu

Dấu nhận diện cố định: *round ears with mint-green inner ears, a cream muzzle, big dark-brown friendly eyes, a gold star patch on the chest, and a mint-green backpack strap.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A tiny soft brown bear cub sitting and listening attentively, wearing a tiny mint-green school backpack. Identity marks that must be clearly visible: round ears with mint-green inner ears, a cream muzzle, big dark-brown friendly eyes, a gold star patch on the chest, and a mint-green backpack strap. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `bear-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: round ears with mint-green inner ears, a cream muzzle, big dark-brown friendly eyes, a gold star patch on the chest, and a mint-green backpack strap. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Tiny soft brown bear cub, listening attentively. Item: a tiny mint-green school backpack. Name: "Gấu Bông Tập Sự".
2) Young brown bear taking notes in a notebook. Item: a bamboo-shaped pencil. Name: "Gấu Nhỏ Cần Mẫn".
3) Bigger strong bear with deeper grizzly-brown fur, wearing a navy vest, carrying books easily. Item: a tall stack of books. Name: "Gấu Xám Uy Nghi".
4) The same bear at full power: its fur has turned snowy white with a soft mint aurora glow around it, wearing a crown of ice crystals (same ears, same star patch). Item: a crown made of ice crystals. Name: "Bạch Gấu Bắc Cực".
```

---

## 5. Vũ trụ

Dấu nhận diện cố định: *a small five-pointed star-shaped head in mint and gold, big round sky-blue eyes, rosy cheeks, and a tiny gold antenna-like sparkle on top.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A tiny cute shooting star buddy with a happy face and a short mint and gold sparkling trail. Identity marks that must be clearly visible: a small five-pointed star-shaped head in mint and gold, big round sky-blue eyes, rosy cheeks, and a tiny gold antenna-like sparkle on top. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `star-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: a small five-pointed star-shaped head in mint and gold, big round sky-blue eyes, rosy cheeks, and a tiny gold antenna-like sparkle on top. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) The tiny star buddy flying with a short sparkling trail. Item: a small glowing star shard. Name: "Sao Băng Nhỏ".
2) The same star buddy riding inside a small mint-and-white rocket, its star face visible through the round window. Item: a small fuel booster canister. Name: "Tên Lửa Đẩy".
3) The same star buddy now with a small body in a mint-green astronaut suit, its star-shaped head inside a round clear bubble helmet, waving. Item: a round clear space helmet. Name: "Nhà Du Hành".
4) The same star buddy at full power: bigger, a navy starry cape, a small ringed planet orbiting above its head like a halo. Item: a small ringed planet orb. Name: "Chúa Tể Thiên Hà".
```

---

## 6. Sư tử

Dấu nhận diện cố định: *golden fur with a cream muzzle, big warm amber eyes, a tail with a fluffy orange tuft, and a mint-green scarf with a small gold paw pin.*

**Bước 1 – cấp 1 riêng** (lưu tạm, không cần đặt tên):

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Create a square 1:1 image of a single character for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. A playful lion cub with a tiny fluffy orange mane, pouncing toward a rolling pencil. Identity marks that must be clearly visible: golden fur with a cream muzzle, big warm amber eyes, a tail with a fluffy orange tuft, and a mint-green scarf with a small gold paw pin. Full body, front three-quarter view, centered, soft shadow under it. Cute and friendly, not scary, no weapons, no other text, no watermark.
```

**Bước 2 – cả tấm 4 cấp** (đính kèm ảnh cấp 1), tên file `lion-sheet.png`:

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is stage 1 of this character: copy its exact face, colors and accessories. Create a wide 16:9 evolution sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Four stages stand side by side in one row from left (youngest) to right (strongest), evenly spaced, full body, front three-quarter view, a soft shadow under each, small sparkles around them. This is ONE single character shown at four ages, like a classic creature-collecting game evolution line. It must stay the SAME species and the SAME individual in all four stages. Keep these identity marks identical in every stage: golden fur with a cream muzzle, big warm amber eyes, a tail with a fluffy orange tuft, and a mint-green scarf with a small gold paw pin. Only these things change from left to right: the body gets bigger and older (stage 1 about 55% of the height of stage 4, stage 2 about 70%, stage 3 about 85%), the pose becomes more confident, and new accessories and a soft glow are added. Never turn it into a different animal. Directly under each stage show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Playful lion cub with a tiny fluffy mane. Item: a yellow pencil. Name: "Sư Tử Nhí".
2) The same lion, a little older, sprinting fast with an excited face, its mane growing (still a lion, not a cheetah). Item: a small stopwatch. Name: "Sư Tử Bứt Phá".
3) Young proud lion with a full orange mane, standing like a class leader. Item: a gold medal. Name: "Sư Tử Tôn Quý".
4) Adult wise lion ruler with a big mane, a gold crown with a mint gem and a navy cape with gold trim. Item: a royal scepter with a mint gem. Name: "Chúa Tể Muôn Loài".
```

---

## 7. Tổng hợp 6 linh thú cấp cao nhất

Đính kèm **6 ảnh tấm tiến hoá** đã làm ở trên (hoặc ít nhất ảnh cấp 4 của mỗi con). Tên file `pets-final-sheet.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached images show six evolution lines: use the exact stage-4 design of each one (same colors, eyes, scarves and accessories). Create a wide 16:9 sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Six characters stand side by side in one row, evenly spaced, full body, front three-quarter view, a soft shadow under each. Directly under each show its signature item as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Adult regal cat (still the same lavender-grey cat, not a real tiger) with faint gold tiger-like stripes now appearing on its fur, a small gold crown and a navy royal cape with mint trim. Item: a gold crown with a mint gem. Name: "Mãnh Hổ Hoàng Gia".
2) The same dinosaur at full power: it keeps its face, spots and star mark but now has small mint wings, a soft curly golden mane and gold whiskers, like a friendly dragon. Item: a glowing pearl. Name: "Thần Long Đấu Trí".
3) Adult celestial fox (still the same fox): its tail glows with a mint, blue and purple galaxy pattern with tiny stars and a small glowing gold horn appears on its forehead. Item: a glowing star crystal. Name: "Lân Quang Vũ Trụ".
4) The same bear at full power: its fur has turned snowy white with a soft mint aurora glow around it, wearing a crown of ice crystals (same ears, same star patch). Item: a crown made of ice crystals. Name: "Bạch Gấu Bắc Cực".
5) The same star buddy at full power: bigger, a navy starry cape, a small ringed planet orbiting above its head like a halo. Item: a small ringed planet orb. Name: "Chúa Tể Thiên Hà".
6) Adult wise lion ruler with a big mane, a gold crown with a mint gem and a navy cape with gold trim. Item: a royal scepter with a mint gem. Name: "Chúa Tể Muôn Loài".
```

---

## 8. Trang phục (phần 1)

Đính kèm **ảnh Mèo cấp 2** (Mèo Tri Thức). Tên file `outfits-sheet-1.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is the pet that must appear in every slot: copy its exact face, fur colors and scarf. Create a wide 16:9 outfit sheet for a cute middle-school learning app shop. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. The SAME young cat appears four times side by side in one row, evenly spaced, full body, front three-quarter view, a soft shadow under each, each time wearing a different outfit. Identity marks that must stay identical in all four: lavender-grey fur with a white muzzle and white chest, big round amber eyes, a small pink nose, a curled tail with a white tip, and a mint-green scarf with a small gold star pin. Directly under each cat show the outfit item by itself as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, no weapons, no other text, no watermark.
1) The cat wearing a navy school neckerchief with a small gold pin. Item: the folded navy neckerchief. Name: "Học Trò Tinh Khôi".
2) The cat wearing a navy graduation cap with a gold tassel and round gold glasses. Item: the graduation cap with glasses. Name: "Học Sĩ Viện Hàn Lâm".
3) The cat wearing a brown checkered beret and a brown coat collar. Item: a magnifying glass. Name: "Thám Tử Tri Thức".
4) The cat wearing a tall purple pointed wizard hat with gold stars. Item: the wizard hat. Name: "Đại Pháp Sư Sao Băng".
```

---

## 9. Trang phục (phần 2)

Đính kèm **ảnh Mèo cấp 2** (Mèo Tri Thức). Tên file `outfits-sheet-2.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The attached image is the pet that must appear in every slot: copy its exact face, fur colors and scarf. Create a wide 16:9 outfit sheet for a cute middle-school learning app shop. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. The SAME young cat appears four times side by side in one row, evenly spaced, full body, front three-quarter view, a soft shadow under each, each time wearing a different outfit. Identity marks that must stay identical in all four: lavender-grey fur with a white muzzle and white chest, big round amber eyes, a small pink nose, a curled tail with a white tip, and a mint-green scarf with a small gold star pin. Directly under each cat show the outfit item by itself as a separate small glossy 3D icon. Under each item write the name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, no weapons, no other text, no watermark.
1) The cat wearing neon VR visor goggles in a cyan-to-pink gradient with small headphones. Item: the VR visor. Name: "Chiến Binh Cyberpunk AI".
2) The cat wearing a flowing red hero cape, a black eye mask and a lightning badge. Item: the red cape with the lightning badge. Name: "Siêu Anh Hùng Học Đường".
3) The cat wearing a gold crown with a ruby and a white fur collar. Item: the gold crown. Name: "Vương Giả Hoàng Gia".
4) The cat wearing golden dragon horns and small orange dragon wings. Item: a glowing fire gem pendant. Name: "Long Thần Giáp Lửa".
```

---

## 10. Vật phẩm trong Cửa hàng

Đính kèm ảnh logo app. Tên file `items-sheet.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Show items only, no characters. Create a wide 16:9 item sheet for a cute middle-school learning app shop. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Five items in one row, evenly spaced, each drawn large as a glossy 3D icon with a soft shadow and a soft glow. Under each item write its name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. No other text, no watermark.
1) A round golden chocolate-chip cookie with a bite taken out. Name: "Bánh Quy".
2) A big swirl lollipop in pink, mint and white. Name: "Kẹo Mút".
3) A round wooden shield with an iron rim and a mint leaf emblem. Name: "Khiên Gỗ".
4) A round glass potion bottle with glowing purple liquid. Name: "Thuốc Phép".
5) A shiny gold crown with a red ruby. Name: "Vương Miện".
```

---

## 11. Gói thẻ trong Cửa hàng

Đính kèm ảnh logo app. Tên file `packs-sheet.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. Show items only, no characters. Create a wide 16:9 sheet of six trading card booster packs for a cute middle-school learning app shop. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. Six sealed booster packs in one row, evenly spaced, all with exactly the same shape and the same simple star emblem, drawn as glossy 3D icons with a soft shadow; only the foil color changes, getting rarer and more glowing from left to right. Under each pack write its name in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. No other text, no watermark.
1) Bronze foil. Name: "Gói Thẻ Đồng".
2) Dark iron-grey foil. Name: "Gói Thẻ Sắt".
3) Bright silver foil. Name: "Gói Thẻ Bạc".
4) Gold foil with a golden glow. Name: "Gói Thẻ Vàng".
5) Icy diamond-blue crystal foil. Name: "Gói Thẻ Kim Cương".
6) Holographic rainbow foil with glowing edges. Name: "Gói Thẻ Bảy Màu".
```

---

## 12. Cá voi SmartStudy (linh vật thương hiệu)

Đính kèm ảnh logo app: cá voi phải giống hệt cá voi trong logo. Tên file `whale-sheet.png`.

```text
Use the attached image as the reference for style: cute glossy 3D soft-clay render, chibi proportions with big heads, big sparkling friendly eyes, smooth rounded shapes, soft studio lighting with a gentle rim light, like a modern app icon mascot. Do not use pixel art. The whale in the attached logo is the character: copy its exact face, colors, graduation cap and belly badge. Create a wide 16:9 sheet for a cute middle-school learning app. Soft mint-green gradient background (#8EE8B4 fading to #E3FAEE) with faint white sparkles, like the app logo background. The SAME whale appears four times side by side in one row, evenly spaced, in four different poses, a soft shadow under each. Directly under each pose show a related item as a separate small glossy 3D icon. Under each item write the label in clean bold rounded sans-serif text in deep navy #1F3A5F, spelled exactly as given. Cute and friendly, not scary, no weapons, no other text, no watermark.
1) Waving one fin hello on a small mint-green wave. Item: a mint-green wave. Label: "Xin chào".
2) Jumping happily with both fins up, confetti around. Item: a gold trophy. Label: "Tuyệt vời".
3) Holding a pencil to its chin, thinking. Item: a glowing light bulb. Label: "Suy nghĩ".
4) Sleeping on an open book. Item: a small moon. Label: "Nghỉ ngơi".
```
