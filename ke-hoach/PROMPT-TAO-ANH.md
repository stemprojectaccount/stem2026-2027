# Bộ prompt tạo ảnh linh vật và nhân vật SmartStudy

Dùng với công cụ tạo ảnh bất kỳ (Gemini, ChatGPT, Midjourney, Ideogram…). Mỗi prompt = **đoạn phong cách chung** + **mô tả riêng**. Prompt viết bằng tiếng Anh vì các công cụ tạo ảnh hiểu tiếng Anh chính xác hơn; tên tiếng Việt để bạn biết đó là nhân vật nào.

Tạo xong, lưu đúng **tên file** ghi ở mỗi mục vào thư mục `public/...` tương ứng rồi báo mình, mình sẽ gắn ảnh vào app.

## Cách làm cho đẹp và đồng bộ

1. **Tạo con đầu tiên của mỗi nhóm trước** (ví dụ Mèo cấp 1). Ưng rồi thì **đính kèm ảnh đó** khi tạo các cấp sau và thêm câu: `Same character as the attached image, same colors and style, now evolved:`.
2. **Kích thước:** vuông 1:1, 1024×1024. Nền **trong suốt** (PNG). Công cụ nào không làm được nền trong suốt thì để nền trắng trơn, mình sẽ tách nền.
3. **Không để chữ trong ảnh:** AI vẽ chữ tiếng Việt hay sai. Chữ sẽ do app hiển thị.
4. **Màu thương hiệu (lấy từ logo):** xanh bạc hà `#8EE8B4`, xanh trời `#3B9BE8`, xanh navy `#1F3A5F`, điểm vàng ấm `#F6C344`.
5. Tạo 2–4 bản cho mỗi prompt rồi chọn bản đẹp nhất; mắt và tay chân hay lỗi, nhớ phóng to kiểm tra.

---

## A. Đoạn phong cách chung (dán trước mỗi prompt)

**A1. Linh vật 3D** (dùng cho mục B, C):

```
Cute 3D mascot character for a Vietnamese middle-school learning app, chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette, color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents, full body, centered, three-quarter view, transparent background, no text, no letters, no watermark, square 1:1.
```

**A2. Vật phẩm 3D** (dùng cho mục D, F):

```
3D game item icon for a cute educational app shop, single object, centered, soft glossy clay render, soft studio lighting, subtle soft shadow under the object, rounded friendly shapes, color palette harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344, transparent background, no text, no letters, no watermark, square 1:1.
```

**A3. Pixel art game** (dùng cho mục E – game Pixel Vanguard):

```
16-bit pixel art character sprite for a top-down roguelike shooter, full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, transparent background, no text, square 1:1.
```

**Thêm vào cuối mọi prompt (phần tránh):**

```
Avoid: text, letters, numbers, watermark, logo, extra fingers or limbs, scary or aggressive look, realistic photo fur, dark gloomy lighting, busy background, blurry details.
```

---

## B. Linh vật thương hiệu: Cá voi SmartStudy (theo logo)

Thư mục: `public/mascots/brand/`. Dùng cho màn chào, màn trống, thông báo vui/buồn.

| Tên file | Tư thế | Mô tả riêng |
|---|---|---|
| `whale-hello.png` | Chào | `The SmartStudy mascot: a chubby baby blue whale (sky blue #3B9BE8 body, cream belly with a small blank white oval badge), wearing a small navy graduation cap with a gold tassel, waving one fin hello, riding a small mint-green wave.` |
| `whale-cheer.png` | Vui mừng | `The same SmartStudy baby blue whale jumping happily out of a mint-green wave, both fins raised, tiny gold stars and confetti around it, mouth open in a big smile.` |
| `whale-think.png` | Suy nghĩ | `The same SmartStudy baby blue whale holding a yellow pencil to its chin, looking up thoughtfully, a small floating light bulb above its head.` |
| `whale-cheerup.png` | Động viên | `The same SmartStudy baby blue whale giving a gentle thumbs-up with one fin and holding a small mint-green heart in the other, kind encouraging smile.` |
| `whale-sleep.png` | Màn trống | `The same SmartStudy baby blue whale sleeping peacefully on top of an open book, small "z" bubbles drawn as simple round shapes (no letters), soft calm colors.` |
| `whale-offline.png` | Mất mạng | `The same SmartStudy baby blue whale looking puzzled, holding a small grey cloud with a tiny broken plug, slightly worried but still cute.` |

---

## C. 6 linh thú × 4 cấp tiến hoá (24 ảnh)

Thư mục: `public/mascots/evo/`. Tên file: `<con>-<cấp>.png`. Cấp càng cao thì nhân vật lớn hơn, oai hơn, nhiều phụ kiện và ánh sáng hơn, nhưng vẫn dễ thương.

### C1. Mèo (`cat`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `cat-1.png` | Mèo Nhép Tò Mò | `A tiny curious kitten with soft lavender-grey fur and a mint-green collar, sitting and peeking at a small floating book with wide curious eyes.` |
| `cat-2.png` | Mèo Tri Thức | `The same kitten grown into a young cat, holding an open book under one arm, round gold glasses pushed up on its head, smiling proudly.` |
| `cat-3.png` | Mèo Bách Khoa | `The same cat now a focused study champion, wearing a mint-green headset, typing on a small glowing laptop, tiny formula symbols (shapes only) floating around.` |
| `cat-4.png` | Mãnh Hổ Hoàng Gia | `The same character evolved into a majestic young tiger with orange and cream stripes, wearing a small gold crown and a navy royal cape with mint trim, standing confidently on a stack of books, soft golden glow.` |

### C2. Khủng long (`dino`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `dino-1.png` | Trứng Tiền Sử | `A mint-green speckled dinosaur egg with a small crack on top, two big curious eyes peeking out through the crack, sitting in a tiny nest of leaves.` |
| `dino-2.png` | Khủng Long Nhí | `A baby mint-green dinosaur with a cream belly, running happily while holding a yellow pencil like a spear, small round backpack.` |
| `dino-3.png` | Khổng Lồ Trí Tuệ | `The same dinosaur grown into a gentle long-neck brachiosaurus wearing round glasses, reading a giant open book, calm wise smile.` |
| `dino-4.png` | Thần Long Đấu Trí | `The same character evolved into a friendly Vietnamese-style dragon (long serpentine body, soft curly mane), mint green and gold scales, coiling around a glowing open book, small sparkling clouds around it.` |

### C3. Cáo (`fox`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `fox-1.png` | Chân Nhỏ Tinh Nghịch | `A tiny playful orange fox cub with a fluffy white-tipped tail, sitting next to a trail of small paw prints, head tilted curiously.` |
| `fox-2.png` | Cáo Lanh Lợi | `The same fox grown into a clever young fox holding a magnifying glass, a small glowing light bulb above its ear, mischievous smart grin.` |
| `fox-3.png` | Sói Bạc Kiên Cường | `The same character evolved into a young silver wolf with a navy scarf, holding a planner notebook and a pencil, determined calm expression.` |
| `fox-4.png` | Lân Quang Vũ Trụ | `The same character evolved into a magical unicorn with a white coat, a flowing galaxy mane in mint, blue and purple with tiny stars, a glowing gold horn, gentle aura of sparkles.` |

### C4. Gấu (`bear`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `bear-1.png` | Gấu Bông Tập Sự | `A small soft teddy bear with light brown fur and a tiny mint-green school backpack, sitting and listening attentively.` |
| `bear-2.png` | Gấu Trúc Cần Mẫn | `A cute panda writing notes in a notebook with a bamboo-shaped pencil, a small stack of books beside it.` |
| `bear-3.png` | Gấu Xám Uy Nghi | `A strong but friendly grizzly bear carrying a tall stack of books easily on one arm, navy vest, confident smile.` |
| `bear-4.png` | Bạch Gấu Bắc Cực | `A noble polar bear wearing a crown made of ice crystals, mint and sky-blue aurora light swirling behind it, standing on a small ice platform shaped like an open book.` |

### C5. Vũ trụ (`star`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `star-1.png` | Sao Băng Nhỏ | `A tiny cute shooting star character with a happy face and a short mint and gold sparkling trail.` |
| `star-2.png` | Tên Lửa Đẩy | `A cute small rocket character with a happy face on its window, mint and white body with navy fins, gentle orange flame below.` |
| `star-3.png` | Nhà Du Hành | `A cute chibi astronaut (gender-neutral) in a round white space helmet and mint-green suit, floating and waving, holding a small book.` |
| `star-4.png` | Chúa Tể Thiên Hà | `The same chibi astronaut evolved into a cosmic guardian with a navy starry cape, a small ringed planet orbiting like a halo, holding a glowing star.` |

### C6. Sư tử (`lion`)

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `lion-1.png` | Sư Tử Nhí | `A playful lion cub with a tiny fluffy golden mane, pouncing toward a rolling pencil.` |
| `lion-2.png` | Báo Bứt Phá | `A cheetah cub sprinting fast holding a small stopwatch, speed lines drawn as soft shapes, excited face.` |
| `lion-3.png` | Sư Tử Tôn Quý | `A proud young lion with a full golden mane, a navy scarf and a gold medal, standing like a class leader.` |
| `lion-4.png` | Chúa Tể Muôn Loài | `A wise lion ruler with a big golden mane, a gold crown with a mint gem and a navy cape with gold trim, sitting on a stack of books like a throne, warm golden glow.` |

---

## D. 8 bộ trang phục (ảnh vật phẩm trong Cửa hàng)

Thư mục: `public/shop/outfits/`. Ảnh **riêng món đồ**, không có nhân vật (trên nhân vật vẫn dùng hình vẽ sẵn của app).

| File | Tên trong app | Mô tả riêng (thêm sau đoạn A2) |
|---|---|---|
| `default.png` | Học Trò Tinh Khôi | `A neatly folded navy school neckerchief with a small round gold pin.` |
| `scholar.png` | Học Sĩ Viện Hàn Lâm | `A navy graduation cap with a gold tassel, a pair of round gold glasses resting in front of it.` |
| `detective.png` | Thám Tử Tri Thức | `A brown checkered beret with a classic magnifying glass leaning against it.` |
| `wizard.png` | Đại Pháp Sư Sao Băng | `A tall purple pointed wizard hat decorated with small gold stars, a few sparkles around the tip.` |
| `cyber.png` | Chiến Binh Cyberpunk AI | `Futuristic neon VR visor goggles in cyan-to-pink gradient with small sleek headphones attached.` |
| `superhero.png` | Siêu Anh Hùng Học Đường | `A flowing red hero cape with a black eye mask and a round badge with a yellow lightning bolt in front.` |
| `royal.png` | Vương Giả Hoàng Gia | `A gold crown set with a red ruby and small green and blue gems, resting on a white fluffy fur collar.` |
| `dragon.png` | Long Thần Giáp Lửa | `A pair of golden dragon horns, small orange dragon wings and a glowing fire gem pendant, arranged as one set.` |

> Gợi ý: tên trong app đang là “Thám Tử **Conan** Tri Thức”. Conan là nhân vật có bản quyền, nên đổi thành “Thám Tử Tri Thức” khi dùng ảnh mới (mình đã dùng tên này ở bảng trên).

---

## E. 10 anh hùng Pixel Vanguard (Cửa hàng → quay thẻ)

Thư mục: `public/games/pixel-vanguard/heroes/`. Dùng đoạn **A3**. Màu nhấn lấy đúng màu của từng anh hùng trong game.

| File | Tên trong app | Độ hiếm | Mô tả riêng |
|---|---|---|---|
| `knight.png` | Hiệp Sĩ Sắt | Mặc định | `A young knight in light steel armor with sky-blue (#63B3FF) trim, holding two small pistols, short cape, confident pose.` |
| `paladin.png` | Thánh Kỵ Sĩ | Hiếm | `A holy paladin in white and gold armor (#FFD866 accents), big glowing round shield and a short holy staff, warm light halo.` |
| `wizard.png` | Pháp Sư Bí Thuật | Hiếm | `An arcane wizard in a violet robe (#B482FF), pointed hat, staff crackling with small lightning sparks.` |
| `pyromancer.png` | Hỏa Thuật Sư | Hiếm | `A fire mage in an orange-red robe (#FF6E4A), staff topped with a burning orb, small meteor sparks around.` |
| `vampire_noctis.png` | Bá Tước Bóng Đêm | Sử thi | `A noble night count with a crimson (#E63956) high-collar cape and a blood-moon sword, two small cute bats beside him, not scary.` |
| `ninja_kage.png` | Ảnh Nhẫn Giả Kage | Sử thi | `A swift ninja in dark clothes with emerald-teal (#38D9A9) scarf and trim, holding wind shuriken, faint afterimage silhouette behind.` |
| `frost_valkyrie.png` | Nữ Chiến Thần Băng Giá | Sử thi | `A valkyrie warrior in ice-blue (#7BE6FF) armor with a winged helmet, holding an ice spear, small snowflakes around.` |
| `plague_chemist.png` | Giả Kim Dược Sư | Sử thi | `An alchemist in a long coat with lime-green (#78E05A) potion vials on a belt, round goggles, holding a bubbling flask launcher.` |
| `cyber_scientist.png` | Tiến Sĩ Công Nghệ Tesla | Huyền thoại | `A cyber scientist in a white lab coat with glowing cyan (#3EE8FF) circuits, tech goggles, a small floating laser turret drone beside them.` |
| `hazmat_commando.png` | Đặc Nhiệm Hạt Nhân X9 | Huyền thoại | `A heavy commando in a bulky hazmat suit with neon lime (#A8FF3E) visor and glowing reactor core on the chest, holding a large plasma cannon.` |

---

## F. Vật phẩm và gói thẻ trong Cửa hàng

Thư mục: `public/shop/items/` và `public/shop/packs/`. Dùng đoạn **A2**.

| File | Tên trong app | Mô tả riêng |
|---|---|---|
| `items/cookie.png` | Bánh Quy | `A round golden chocolate-chip cookie with a small bite taken out.` |
| `items/lollipop.png` | Kẹo Mút | `A big swirl lollipop in pink, mint and white stripes on a white stick.` |
| `items/shield.png` | Khiên Gỗ | `A round wooden shield with an iron rim and a small mint-green leaf emblem.` |
| `items/elixir.png` | Thuốc Phép | `A round glass potion bottle with glowing purple liquid, cork stopper, tiny sparkles rising.` |
| `items/crown.png` | Vương Miện | `A shiny gold crown with a red ruby in the middle and small green gems.` |
| `packs/pack_dong.png` | Gói Thẻ Đồng | `A sealed trading card booster pack with a bronze metallic foil wrapper and a simple star emblem.` |
| `packs/pack_sat.png` | Gói Thẻ Sắt | `The same booster pack design with a dark iron-grey metallic foil wrapper.` |
| `packs/pack_bac.png` | Gói Thẻ Bạc | `The same booster pack design with a bright silver metallic foil wrapper and soft shine.` |
| `packs/pack_vang.png` | Gói Thẻ Vàng | `The same booster pack design with a gold metallic foil wrapper, gentle golden glow.` |
| `packs/pack_kimcuong.png` | Gói Thẻ Kim Cương | `The same booster pack design with an icy diamond-blue crystal foil wrapper, sparkling facets.` |
| `packs/pack_baymau.png` | Gói Thẻ Bảy Màu | `The same booster pack design with a holographic rainbow foil wrapper, glowing rainbow edges.` |

---

## Danh sách kiểm tra khi nhận ảnh

- [ ] Đúng tên file, đúng thư mục.
- [ ] Nền trong suốt (hoặc trắng trơn).
- [ ] Không có chữ, không có logo lạ, không có watermark.
- [ ] Mắt, tay chân, ngón không bị lỗi.
- [ ] Cùng một nhóm (ví dụ 4 cấp của Mèo) trông như cùng một nhân vật lớn dần.
