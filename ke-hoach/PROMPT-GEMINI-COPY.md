# Prompt copy thẳng vào Gemini

Mỗi khung bên dưới là **một prompt hoàn chỉnh**: bấm nút copy ở góc khung (hoặc bôi đen cả khung), dán vào Gemini, gửi. Không cần ghép gì thêm.

- **Mỗi ảnh một cuộc trò chuyện mới** cho đỡ lẫn, trừ khi cần giữ cùng nhân vật (xem ghi chú từng nhóm).
- **Giữ cùng nhân vật qua các cấp:** đính kèm ảnh cấp trước vào Gemini cùng với prompt.
- **Gemini không làm nền trong suốt**, nên prompt dùng nền trắng trơn; mình sẽ tách nền khi gắn vào app.
- Tải ảnh về, đổi tên đúng **Tên file**, bỏ vào đúng **Thư mục** rồi báo mình.
- Ảnh lỗi (thừa ngón, có chữ…) thì nhắn tiếp cho Gemini: `Regenerate, fix the hands and remove all text.`

---

## A. Cá voi SmartStudy (linh vật theo logo)

Thư mục: `public/mascots/brand/`

> Tạo ảnh số 1 trước. Các ảnh sau: đính kèm ảnh số 1 vào Gemini để cá voi giống nhau.

### 1. Chào – `whale-hello.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the SmartStudy mascot, a chubby baby blue whale (sky blue #3B9BE8 body, cream belly with a small blank white oval badge), wearing a small navy graduation cap with a gold tassel, waving one fin hello, riding a small mint-green wave. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 2. Vui mừng – `whale-cheer.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same SmartStudy baby blue whale (sky blue body, cream belly, small navy graduation cap) jumping happily out of a mint-green wave, both fins raised, tiny gold stars and confetti around it, mouth open in a big smile. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 3. Suy nghĩ – `whale-think.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same SmartStudy baby blue whale (sky blue body, cream belly, small navy graduation cap) holding a yellow pencil to its chin, looking up thoughtfully, a small floating light bulb above its head. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 4. Động viên – `whale-cheerup.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same SmartStudy baby blue whale (sky blue body, cream belly, small navy graduation cap) giving a gentle thumbs-up with one fin and holding a small mint-green heart in the other, kind encouraging smile. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 5. Ngủ (màn trống) – `whale-sleep.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same SmartStudy baby blue whale (sky blue body, cream belly, small navy graduation cap) sleeping peacefully on top of an open book, a few small round sleep bubbles above it, soft calm colors. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 6. Mất mạng – `whale-offline.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same SmartStudy baby blue whale (sky blue body, cream belly, small navy graduation cap) looking puzzled, holding a small grey cloud with a tiny unplugged cable, slightly worried but still cute. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## B. Mèo – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Tạo cấp 1 trước. Cấp 2–4: đính kèm ảnh cấp 1 (hoặc cấp ngay trước) để nhân vật lớn dần mà vẫn giống.

### 7. Mèo Nhép Tò Mò – `cat-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a tiny curious kitten with soft lavender-grey fur and a mint-green collar, sitting and peeking at a small floating book with wide curious eyes. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 8. Mèo Tri Thức – `cat-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same lavender-grey kitten grown into a young cat with a mint-green collar, holding an open book under one arm, round gold glasses pushed up on its head, smiling proudly. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 9. Mèo Bách Khoa – `cat-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same lavender-grey cat now a focused study champion, wearing a mint-green headset, typing on a small glowing laptop, a few simple floating math shapes around it. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 10. Mãnh Hổ Hoàng Gia – `cat-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the cat evolved into a majestic young tiger with orange and cream stripes, wearing a small gold crown and a navy royal cape with mint trim, standing confidently on a stack of books, soft golden glow. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## C. Khủng long – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Tạo cấp 1 trước, các cấp sau đính kèm ảnh cấp trước.

### 11. Trứng Tiền Sử – `dino-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a mint-green speckled dinosaur egg with a small crack on top, two big curious eyes peeking out through the crack, sitting in a tiny nest of leaves. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 12. Khủng Long Nhí – `dino-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a baby mint-green dinosaur with a cream belly, running happily while holding a yellow pencil, wearing a small round backpack. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 13. Khổng Lồ Trí Tuệ – `dino-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same mint-green dinosaur grown into a gentle long-neck brachiosaurus wearing round glasses, reading a giant open book, calm wise smile. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 14. Thần Long Đấu Trí – `dino-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the dinosaur evolved into a friendly Vietnamese-style dragon with a long serpentine body and a soft curly mane, mint green and gold scales, coiling around a glowing open book, small sparkling clouds around it. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## D. Cáo – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Tạo cấp 1 trước, các cấp sau đính kèm ảnh cấp trước.

### 15. Chân Nhỏ Tinh Nghịch – `fox-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a tiny playful orange fox cub with a fluffy white-tipped tail, sitting next to a trail of small paw prints, head tilted curiously. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 16. Cáo Lanh Lợi – `fox-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same orange fox grown into a clever young fox holding a magnifying glass, a small glowing light bulb above its ear, a smart playful grin. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 17. Sói Bạc Kiên Cường – `fox-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the fox evolved into a young silver wolf with a navy scarf, holding a planner notebook and a pencil, determined calm expression. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 18. Lân Quang Vũ Trụ – `fox-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: evolved into a magical unicorn with a white coat, a flowing galaxy mane in mint, blue and purple with tiny stars, a glowing gold horn and a gentle aura of sparkles. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## E. Gấu – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Tạo cấp 1 trước, các cấp sau đính kèm ảnh cấp trước.

### 19. Gấu Bông Tập Sự – `bear-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a small soft teddy bear with light brown fur and a tiny mint-green school backpack, sitting and listening attentively. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 20. Gấu Trúc Cần Mẫn – `bear-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a cute panda writing notes in a notebook with a bamboo-shaped pencil, a small stack of books beside it. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 21. Gấu Xám Uy Nghi – `bear-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a strong but friendly grizzly bear carrying a tall stack of books easily on one arm, wearing a navy vest, confident smile. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 22. Bạch Gấu Bắc Cực – `bear-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a noble polar bear wearing a crown made of ice crystals, mint and sky-blue aurora light swirling behind it, standing on a small ice platform shaped like an open book. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## F. Vũ trụ – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Cấp 3 và 4 là cùng một phi hành gia: tạo cấp 3 trước rồi đính kèm khi tạo cấp 4.

### 23. Sao Băng Nhỏ – `star-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a tiny cute shooting star with a happy face and a short mint and gold sparkling trail. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 24. Tên Lửa Đẩy – `star-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a cute small rocket with a happy face on its round window, mint and white body with navy fins, a gentle orange flame below. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 25. Nhà Du Hành – `star-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a cute gender-neutral chibi astronaut in a round white space helmet and a mint-green suit, floating and waving, holding a small book. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 26. Chúa Tể Thiên Hà – `star-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: the same chibi astronaut evolved into a cosmic guardian with a navy starry cape, a small ringed planet orbiting above like a halo, holding a glowing star. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## G. Sư tử – 4 cấp tiến hoá

Thư mục: `public/mascots/evo/`

> Tạo cấp 1 trước, các cấp sau đính kèm ảnh cấp trước.

### 27. Sư Tử Nhí – `lion-1.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a playful lion cub with a tiny fluffy golden mane, pouncing toward a rolling pencil. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 28. Báo Bứt Phá – `lion-2.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a cheetah cub sprinting fast while holding a small stopwatch, a few soft speed streaks behind it, excited face. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 29. Sư Tử Tôn Quý – `lion-3.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a proud young lion with a full golden mane, a navy scarf and a gold medal, standing like a class leader. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 30. Chúa Tể Muôn Loài – `lion-4.png`

```text
Create a cute 3D mascot character for a Vietnamese middle-school learning app. Chibi proportions (big head, small round body), soft rounded shapes, glossy soft-clay 3D render, soft studio lighting with a gentle rim light, big friendly sparkling eyes, warm happy expression, clean readable silhouette. Color palette built around mint green #8EE8B4, sky blue #3B9BE8 and deep navy #1F3A5F with small warm gold #F6C344 accents. Full body, centered, three-quarter view, on a plain pure white background with only a soft shadow under the character. Square 1:1 image. The character: a wise lion ruler with a big golden mane, a gold crown with a mint gem and a navy cape with gold trim, sitting on a stack of books like a throne, warm golden glow. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## H. 8 bộ trang phục (ảnh món đồ trong Cửa hàng)

Thư mục: `public/shop/outfits/`

> Ảnh chỉ có món đồ, không có nhân vật.

### 31. Học Trò Tinh Khôi – `default.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a neatly folded navy school neckerchief with a small round gold pin. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 32. Học Sĩ Viện Hàn Lâm – `scholar.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a navy graduation cap with a gold tassel, with a pair of round gold glasses resting in front of it. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 33. Thám Tử Tri Thức – `detective.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a brown checkered beret with a classic magnifying glass leaning against it. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 34. Đại Pháp Sư Sao Băng – `wizard.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a tall purple pointed wizard hat decorated with small gold stars, a few sparkles around the tip. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 35. Chiến Binh Cyberpunk AI – `cyber.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: futuristic neon VR visor goggles in a cyan-to-pink gradient with small sleek headphones attached. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 36. Siêu Anh Hùng Học Đường – `superhero.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a flowing red hero cape with a black eye mask and a round badge with a yellow lightning bolt in front. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 37. Vương Giả Hoàng Gia – `royal.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a gold crown set with a red ruby and small green and blue gems, resting on a white fluffy fur collar. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 38. Long Thần Giáp Lửa – `dragon.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a matching set of golden dragon horns, small orange dragon wings and a glowing fire gem pendant, arranged together. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## I. 10 anh hùng Pixel Vanguard (Cửa hàng → quay thẻ)

Thư mục: `public/games/pixel-vanguard/heroes/`

> Kiểu pixel art giống trong game. Nếu ảnh bị mờ, nhắn thêm cho Gemini: “sharper pixels, no blur”.

### 39. Hiệp Sĩ Sắt – `knight.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a young knight in light steel armor with sky-blue #63B3FF trim, holding two small pistols, short cape, confident pose. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 40. Thánh Kỵ Sĩ – `paladin.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a holy paladin in white and gold armor with #FFD866 accents, a big glowing round shield and a short holy staff, warm light halo. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 41. Pháp Sư Bí Thuật – `wizard.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: an arcane wizard in a violet #B482FF robe and pointed hat, holding a staff crackling with small lightning sparks. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 42. Hỏa Thuật Sư – `pyromancer.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a fire mage in an orange-red #FF6E4A robe, holding a staff topped with a burning orb, small meteor sparks around. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 43. Bá Tước Bóng Đêm – `vampire_noctis.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a noble night count with a crimson #E63956 high-collar cape and a blood-moon sword, two small cute bats beside him, not scary. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 44. Ảnh Nhẫn Giả Kage – `ninja_kage.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a swift ninja in dark clothes with an emerald-teal #38D9A9 scarf and trim, holding wind shuriken, a faint afterimage silhouette behind. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 45. Nữ Chiến Thần Băng Giá – `frost_valkyrie.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a valkyrie warrior in ice-blue #7BE6FF armor with a winged helmet, holding an ice spear, small snowflakes around. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 46. Giả Kim Dược Sư – `plague_chemist.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: an alchemist in a long coat with lime-green #78E05A potion vials on the belt, round goggles, holding a bubbling flask launcher. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 47. Tiến Sĩ Công Nghệ Tesla – `cyber_scientist.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a cyber scientist in a white lab coat with glowing cyan #3EE8FF circuit lines, tech goggles, a small floating laser turret drone beside them. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 48. Đặc Nhiệm Hạt Nhân X9 – `hazmat_commando.png`

```text
Create a 16-bit pixel art character sprite for a top-down roguelike shooter game. Full body, front three-quarter view, chunky dark outline, limited color palette, crisp hard-edged pixels with no anti-aliasing and no blur, readable at small size, heroic idle pose, on a plain pure white background. Square 1:1 image. The character: a heavy commando in a bulky hazmat suit with a neon lime #A8FF3E visor and a glowing reactor core on the chest, holding a large plasma cannon. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## J. 5 vật phẩm trong Cửa hàng

Thư mục: `public/shop/items/`

### 49. Bánh Quy – `cookie.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a round golden chocolate-chip cookie with a small bite taken out. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 50. Kẹo Mút – `lollipop.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a big swirl lollipop in pink, mint and white stripes on a white stick. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 51. Khiên Gỗ – `shield.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a round wooden shield with an iron rim and a small mint-green leaf emblem. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 52. Thuốc Phép – `elixir.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a round glass potion bottle with glowing purple liquid, a cork stopper and tiny sparkles rising. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 53. Vương Miện – `crown.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a shiny gold crown with a red ruby in the middle and small green gems. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

## K. 6 gói thẻ trong Cửa hàng

Thư mục: `public/shop/packs/`

> Tạo Gói Đồng trước. Các gói sau: đính kèm ảnh Gói Đồng để cùng kiểu dáng, chỉ khác màu.

### 54. Gói Thẻ Đồng – `pack_dong.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a bronze metallic foil wrapper and a simple star emblem on the front. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 55. Gói Thẻ Sắt – `pack_sat.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a simple star emblem, dark iron-grey metallic foil wrapper. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 56. Gói Thẻ Bạc – `pack_bac.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a simple star emblem, bright silver metallic foil wrapper with a soft shine. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 57. Gói Thẻ Vàng – `pack_vang.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a simple star emblem, gold metallic foil wrapper with a gentle golden glow. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 58. Gói Thẻ Kim Cương – `pack_kimcuong.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a simple star emblem, icy diamond-blue crystal foil wrapper with sparkling facets. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

### 59. Gói Thẻ Bảy Màu – `pack_baymau.png`

```text
Create a 3D game item icon for a cute educational app shop. A single object, centered, soft glossy clay render, soft studio lighting, a subtle soft shadow under the object, rounded friendly shapes. Colors harmonized with mint green #8EE8B4, sky blue #3B9BE8, deep navy #1F3A5F and gold #F6C344. Plain pure white background. Square 1:1 image. The object: a sealed trading card booster pack with a simple star emblem, holographic rainbow foil wrapper with glowing rainbow edges. Do not include any text, letters, numbers, watermark or logo. Avoid extra fingers or limbs, a scary or aggressive look, realistic photo fur, dark gloomy lighting, a busy background and blurry details.
```

---

Tổng cộng: 59 prompt. Bản giải thích chi tiết (màu, phong cách, danh sách kiểm tra) ở [PROMPT-TAO-ANH.md](PROMPT-TAO-ANH.md).
