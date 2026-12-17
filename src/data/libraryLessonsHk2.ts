// Thư viện lớp 6–9, Học kì 2: one lesson for each of the 28 subject × grade courses (2026-12-10).
// Topics follow the Học kì 2 table of contents in ke-hoach/smartstudy-du-lieu-chung-thcs-6-9.json (gathered by
// ChatGPT: Kết nối tri thức / Global Success). Content is written for SmartStudy, no copied textbook passages.
// CẦN GIÁO VIÊN KIỂM TRA trước khi dùng chính thức; Lịch sử và Địa lí có SGK chỉnh sửa 2026, cần đối chiếu.
// Titles avoid keywords of other subjects because the library files lessons by keyword (detectLessonSubject).
import { Lesson } from "../types";

const base = { curriculum: "GDPT 2018", createdAt: "2026-12-10T00:00:00.000Z", notes: "", completed: false };

export const LIBRARY_LESSONS_HK2: Lesson[] = [
  // ======================= TOÁN =======================
  {
    ...base,
    id: "lib2-g6-math-1",
    title: "Phép cộng và phép trừ phân số",
    bookName: "Toán 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Phân số",
    content: `# Phép cộng và phép trừ phân số

## Mục tiêu
- Cộng, trừ hai phân số cùng mẫu và khác mẫu.
- Vận dụng vào bài toán thực tế.

## Kiến thức trọng tâm
### 1. Cùng mẫu
$$\\dfrac{a}{m} + \\dfrac{b}{m} = \\dfrac{a + b}{m}, \\qquad \\dfrac{a}{m} - \\dfrac{b}{m} = \\dfrac{a - b}{m}$$

### 2. Khác mẫu
Quy đồng mẫu số rồi cộng (trừ) như phân số cùng mẫu. Nên rút gọn kết quả.

### 3. Số đối
Số đối của $\\dfrac{a}{b}$ là $-\\dfrac{a}{b}$; trừ một phân số là cộng với số đối của nó.

## Ví dụ
Một bạn đọc $\\dfrac{3}{8}$ cuốn sách buổi sáng và $\\dfrac{1}{4}$ cuốn buổi chiều. Vì $\\dfrac{1}{4} = \\dfrac{2}{8}$ nên bạn đã đọc $\\dfrac{3}{8} + \\dfrac{2}{8} = \\dfrac{5}{8}$ cuốn.

## Bài tập củng cố
1. Tính $\\dfrac{2}{3} - \\dfrac{1}{6}$.
   *(Đáp án: $\\dfrac{4}{6} - \\dfrac{1}{6} = \\dfrac{3}{6} = \\dfrac{1}{2}$.)*
2. Tính $-\\dfrac{3}{4} + \\dfrac{5}{6}$.
   *(Đáp án: $-\\dfrac{9}{12} + \\dfrac{10}{12} = \\dfrac{1}{12}$.)*
3. Một bể đã có $\\dfrac{1}{2}$ bể nước, bơm thêm $\\dfrac{1}{3}$ bể. Bể đầy bao nhiêu phần?
   *(Đáp án: $\\dfrac{5}{6}$ bể.)*

## Tóm tắt ghi nhớ
- Cùng mẫu: cộng (trừ) tử, giữ mẫu.
- Khác mẫu: quy đồng trước, rút gọn sau.`,
  },
  {
    ...base,
    id: "lib2-g7-math-1",
    title: "Đại lượng tỉ lệ thuận và tỉ lệ nghịch",
    bookName: "Toán 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Tỉ lệ thức và đại lượng tỉ lệ",
    content: `# Đại lượng tỉ lệ thuận và tỉ lệ nghịch

## Mục tiêu
- Nhận biết hai đại lượng tỉ lệ thuận, tỉ lệ nghịch.
- Giải bài toán thực tế về đại lượng tỉ lệ.

## Kiến thức trọng tâm
| | Tỉ lệ thuận | Tỉ lệ nghịch |
| :--- | :--- | :--- |
| Công thức | $y = kx$ ($k \\ne 0$) | $y = \\dfrac{a}{x}$ hay $xy = a$ ($a \\ne 0$) |
| Khi $x$ tăng gấp đôi | $y$ tăng gấp đôi | $y$ giảm một nửa |
| Tính chất | $\\dfrac{y_1}{x_1} = \\dfrac{y_2}{x_2} = k$ | $x_1 y_1 = x_2 y_2 = a$ |

## Ví dụ
- **Tỉ lệ thuận:** 5 kg gạo giá 100 000 đồng thì 8 kg giá $\\dfrac{100\\,000}{5} \\cdot 8 = 160\\,000$ đồng.
- **Tỉ lệ nghịch:** 6 bạn trực xong vệ sinh trong 10 phút, thì 12 bạn (cùng năng suất) cần $\\dfrac{6 \\cdot 10}{12} = 5$ phút.

## Bài tập củng cố
1. $y$ tỉ lệ thuận với $x$, khi $x = 4$ thì $y = 12$. Tìm hệ số tỉ lệ $k$.
   *(Đáp án: $k = 3$.)*
2. Đi quãng đường 120 km, vận tốc và thời gian là hai đại lượng tỉ lệ gì? Đi 40 km/h hết bao lâu?
   *(Đáp án: tỉ lệ nghịch; 3 giờ.)*
3. 3 quyển vở giá 24 000 đồng. Mua 7 quyển hết bao nhiêu?
   *(Đáp án: 56 000 đồng.)*

## Tóm tắt ghi nhớ
- Tỉ lệ thuận: thương $\\dfrac{y}{x}$ không đổi.
- Tỉ lệ nghịch: tích $xy$ không đổi.`,
  },
  {
    ...base,
    id: "lib2-g8-math-1",
    title: "Phương trình bậc nhất một ẩn",
    bookName: "Toán 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Phương trình và hàm số bậc nhất",
    content: `# Phương trình bậc nhất một ẩn

## Mục tiêu
- Nhận biết phương trình bậc nhất một ẩn.
- Giải phương trình đưa được về dạng $ax + b = 0$.

## Kiến thức trọng tâm
### 1. Định nghĩa
Phương trình dạng $ax + b = 0$ với $a \\ne 0$ là phương trình bậc nhất một ẩn. Nghiệm duy nhất:
$$x = -\\dfrac{b}{a}$$

### 2. Hai quy tắc biến đổi
- **Chuyển vế:** chuyển một hạng tử sang vế kia thì đổi dấu.
- **Nhân (chia):** nhân hoặc chia hai vế với cùng một số khác 0.

## Ví dụ
- $3x - 6 = 0 \\Rightarrow 3x = 6 \\Rightarrow x = 2$.
- $2x + 5 = x - 1 \\Rightarrow 2x - x = -1 - 5 \\Rightarrow x = -6$.
- Kiểm tra lại bằng cách thay nghiệm vào hai vế.

## Bài tập củng cố
1. Giải $5x + 15 = 0$.
   *(Đáp án: $x = -3$.)*
2. Giải $4(x - 1) = 2x + 6$.
   *(Đáp án: $4x - 4 = 2x + 6 \\Rightarrow 2x = 10 \\Rightarrow x = 5$.)*
3. Tổng của một số và 3 lần số đó bằng 48. Tìm số đó.
   *(Đáp án: $x + 3x = 48 \\Rightarrow x = 12$.)*

## Tóm tắt ghi nhớ
- $ax + b = 0$ ($a \\ne 0$) có nghiệm $x = -\\dfrac{b}{a}$.
- Chuyển vế đổi dấu; nhân, chia hai vế với số khác 0.`,
  },
  {
    ...base,
    id: "lib2-g9-math-1",
    title: "Phương trình bậc hai một ẩn và định lí Viète",
    bookName: "Toán 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Phương trình bậc hai",
    content: `# Phương trình bậc hai một ẩn và định lí Viète

## Mục tiêu
- Giải phương trình bậc hai bằng công thức nghiệm.
- Dùng định lí Viète để tính tổng và tích hai nghiệm.

## Kiến thức trọng tâm
### 1. Công thức nghiệm
Phương trình $ax^2 + bx + c = 0$ ($a \\ne 0$), biệt thức $\\Delta = b^2 - 4ac$:
- $\\Delta > 0$: hai nghiệm phân biệt $x_{1,2} = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$.
- $\\Delta = 0$: nghiệm kép $x_1 = x_2 = -\\dfrac{b}{2a}$.
- $\\Delta < 0$: vô nghiệm.

### 2. Định lí Viète
Nếu phương trình có hai nghiệm $x_1, x_2$ thì
$$x_1 + x_2 = -\\dfrac{b}{a}, \\qquad x_1 x_2 = \\dfrac{c}{a}$$

## Ví dụ
$x^2 - 5x + 6 = 0$: $\\Delta = 25 - 24 = 1$, nên $x_1 = 3$, $x_2 = 2$. Kiểm tra: $3 + 2 = 5$, $3 \\cdot 2 = 6$.

## Bài tập củng cố
1. Giải $2x^2 + 3x - 2 = 0$.
   *(Đáp án: $\\Delta = 25$, $x_1 = \\dfrac{1}{2}$, $x_2 = -2$.)*
2. Phương trình $x^2 + 2x + 5 = 0$ có nghiệm không?
   *(Đáp án: $\\Delta = 4 - 20 < 0$ nên vô nghiệm.)*
3. Không giải, tính tổng và tích hai nghiệm của $x^2 - 7x + 10 = 0$.
   *(Đáp án: tổng 7, tích 10.)*

## Tóm tắt ghi nhớ
- Xét dấu $\\Delta = b^2 - 4ac$ trước khi tính nghiệm.
- Viète: tổng $-\\dfrac{b}{a}$, tích $\\dfrac{c}{a}$.`,
  },

  // ======================= TIẾNG ANH =======================
  {
    ...base,
    id: "lib2-g6-english-1",
    title: "Wh-questions and conjunctions",
    bookName: "Tiếng Anh 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Unit 7: Television",
    content: `# Wh-questions and conjunctions

## Mục tiêu
- Đặt câu hỏi với từ để hỏi (Wh-questions).
- Nối hai ý bằng and, but, so.

## Kiến thức trọng tâm
### 1. Từ để hỏi
| Từ | Hỏi về | Ví dụ |
| :--- | :--- | :--- |
| What | sự vật, việc gì | *What is your favourite programme?* |
| When / What time | thời gian | *What time does the cartoon start?* |
| Where | nơi chốn | *Where is the TV?* |
| Who | người | *Who is your favourite character?* |
| Why | lí do | *Why do you like it?* |
| How many | số lượng | *How many channels are there?* |

### 2. Liên từ
- **and**: thêm ý cùng chiều. *I watch cartoons and game shows.*
- **but**: ý trái ngược. *The film is long but interesting.*
- **so**: kết quả. *I was tired, so I went to bed early.*

## Bài tập củng cố
1. Đặt câu hỏi cho phần in đậm: *The show starts at **8 o'clock**.*
   *(Đáp án: What time does the show start?)*
2. Chọn liên từ: *I like sports, (but / so) I watch sports programmes every day.*
   *(Đáp án: so.)*
3. Nối câu: *My brother likes comedies. He doesn't like horror films.*
   *(Đáp án: My brother likes comedies, but he doesn't like horror films.)*

## Tóm tắt ghi nhớ
- Wh-question + trợ động từ + chủ ngữ + động từ?
- and (thêm), but (trái ngược), so (kết quả).`,
  },
  {
    ...base,
    id: "lib2-g7-english-1",
    title: "It for distance; should and shouldn't",
    bookName: "Tiếng Anh 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Unit 7: Traffic",
    content: `# It for distance; should and shouldn't

## Mục tiêu
- Dùng "It" để nói khoảng cách.
- Khuyên nên/không nên làm gì với should / shouldn't.

## Kiến thức trọng tâm
### 1. "It" chỉ khoảng cách
- **It is (about) + khoảng cách + from A to B.**
- *It is about 2 kilometres from my house to school.*
- Câu hỏi: *How far is it from your house to the bus stop?*

### 2. should / shouldn't
- **should + V (nguyên mẫu)**: nên làm. *You should wear a helmet.*
- **shouldn't + V**: không nên làm. *You shouldn't ride too fast.*
- Câu hỏi xin lời khuyên: *Should I cross the road here?*

## Ví dụ về an toàn giao thông
- *We should obey traffic lights.*
- *Cyclists shouldn't ride in a line of three.*
- *Pedestrians should use the zebra crossing.*

## Bài tập củng cố
1. Viết câu: nhà em → công viên, khoảng 500 mét.
   *(Đáp án: It is about 500 metres from my house to the park.)*
2. Điền should/shouldn't: *You ______ play football on the street.*
   *(Đáp án: shouldn't.)*
3. Đặt câu hỏi cho câu trả lời: *It's about 3 kilometres.*
   *(Đáp án: How far is it from … to …?)*

## Tóm tắt ghi nhớ
- It is + khoảng cách + from … to …
- should / shouldn't + động từ nguyên mẫu.`,
  },
  {
    ...base,
    id: "lib2-g8-english-1",
    title: "Adverb clauses of time",
    bookName: "Tiếng Anh 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Unit 7: Environmental protection",
    content: `# Adverb clauses of time

## Mục tiêu
- Viết câu phức có mệnh đề trạng ngữ chỉ thời gian.
- Chia đúng thì trong mệnh đề thời gian.

## Kiến thức trọng tâm
### 1. Liên từ chỉ thời gian
**when, while, before, after, as soon as, until**
- *When we finish the project, we will plant more trees.*
- *Turn off the lights before you leave the room.*

### 2. Dấu phẩy
Mệnh đề thời gian đứng đầu câu thì có dấu phẩy; đứng sau thì không cần.
- *After school, … / We recycle bottles after we use them.*

### 3. Thì trong mệnh đề thời gian
Nói về tương lai, mệnh đề thời gian dùng **hiện tại đơn**, không dùng will:
- *As soon as the rain **stops**, we **will** collect the rubbish.* (không viết *will stop*)

## Bài tập củng cố
1. Nối câu với *after*: *We collect plastic bags. We take them to the recycling centre.*
   *(Đáp án: After we collect plastic bags, we take them to the recycling centre.)*
2. Sửa lỗi: *I will call you when I will get home.*
   *(Đáp án: when I get home.)*
3. Chọn: *(While / Until) we were cleaning the beach, it started to rain.*
   *(Đáp án: While.)*

## Tóm tắt ghi nhớ
- when, while, before, after, as soon as, until.
- Nói về tương lai: mệnh đề thời gian dùng hiện tại đơn.`,
  },
  {
    ...base,
    id: "lib2-g9-english-1",
    title: "Conditional sentences type 1",
    bookName: "Tiếng Anh 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Ngữ pháp ôn tập",
    content: `# Conditional sentences type 1

## Mục tiêu
- Dùng câu điều kiện loại 1 để nói về điều có thể xảy ra ở hiện tại hoặc tương lai.
- Biết dùng unless thay cho if … not.

## Kiến thức trọng tâm
### 1. Cấu trúc
**If + S + V (hiện tại đơn), S + will / can / may + V**
- *If we protect forests, many animals will have a home.*
- Đảo mệnh đề: *Many animals will have a home if we protect forests.* (không cần dấu phẩy)

### 2. Unless = If … not
- *Unless you hurry, you will miss the bus.* = *If you don't hurry, you will miss the bus.*

### 3. Mệnh đề chính có thể là câu mệnh lệnh
- *If you visit Ha Long Bay, take a boat trip.*

## Bài tập củng cố
1. Chia động từ: *If it (rain) ______ tomorrow, we (stay) ______ at home.*
   *(Đáp án: rains – will stay.)*
2. Viết lại với unless: *If you don't study, you won't pass the exam.*
   *(Đáp án: Unless you study, you won't pass the exam.)*
3. Hoàn thành câu theo ý em: *If I have free time this weekend, …*

## Tóm tắt ghi nhớ
- If + hiện tại đơn, will + V.
- Unless = if … not.`,
  },

  // ======================= NGỮ VĂN =======================
  {
    ...base,
    id: "lib2-g6-literature-1",
    title: "Đọc hiểu truyện truyền thuyết",
    bookName: "Ngữ văn 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Truyện truyền thuyết",
    content: `# Đọc hiểu truyện truyền thuyết

## Mục tiêu
- Nêu đặc điểm của truyền thuyết: nhân vật, sự kiện, yếu tố kì ảo.
- Hiểu thái độ, cách đánh giá của nhân dân gửi gắm trong truyện.

## Kiến thức trọng tâm
### 1. Truyền thuyết là gì?
Là truyện dân gian kể về **nhân vật, sự kiện có liên quan đến lịch sử** hoặc nguồn gốc của phong tục, địa danh, thường có **yếu tố kì ảo**.

### 2. Đặc điểm
- **Nhân vật**: thường là người anh hùng, có xuất thân hoặc tài năng phi thường.
- **Yếu tố kì ảo**: làm nổi bật vẻ đẹp, sức mạnh của nhân vật.
- **Gắn với dấu tích**: đền thờ, lễ hội, tên làng, tên núi… còn đến ngày nay.
- **Ý nghĩa**: thể hiện lòng ngưỡng mộ, biết ơn của nhân dân với người có công.

### 3. Ví dụ
*Thánh Gióng*: cậu bé lớn nhanh như thổi, cưỡi ngựa sắt đánh giặc Ân rồi bay về trời; dấu tích là lễ hội Gióng, những ao hồ "vết chân ngựa".

## Bài tập củng cố
1. Chi tiết "Gióng vươn vai thành tráng sĩ" là yếu tố gì? Tác dụng?
   *(Gợi ý: yếu tố kì ảo, ca ngợi sức mạnh phi thường của người anh hùng đánh giặc.)*
2. Vì sao truyền thuyết thường gắn với lễ hội, di tích?
   *(Gợi ý: để ghi nhớ công ơn và làm câu chuyện thêm đáng tin.)*
3. Kể tên một truyền thuyết khác em biết và nêu nhân vật chính.
   *(Ví dụ: Sơn Tinh, Thủy Tinh.)*

## Tóm tắt ghi nhớ
- Truyền thuyết: nhân vật, sự kiện liên quan lịch sử, có yếu tố kì ảo.
- Thể hiện thái độ, tình cảm của nhân dân với người anh hùng.`,
  },
  {
    ...base,
    id: "lib2-g7-literature-1",
    title: "Truyện ngụ ngôn và bài học cuộc sống",
    bookName: "Ngữ văn 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Truyện ngụ ngôn",
    content: `# Truyện ngụ ngôn và bài học cuộc sống

## Mục tiêu
- Nhận biết đặc điểm của truyện ngụ ngôn.
- Rút ra bài học từ câu chuyện.

## Kiến thức trọng tâm
### 1. Đặc điểm
- Truyện **ngắn gọn**, cốt truyện đơn giản.
- Nhân vật có thể là **loài vật, đồ vật hoặc con người**.
- Mượn chuyện để **khuyên răn, phê phán** một thói xấu, gửi gắm bài học.
- Ngôn ngữ giản dị, thường có tính hài hước.

### 2. Cách đọc
1. Tóm tắt sự việc chính.
2. Tìm chi tiết thể hiện tính cách, hành động sai lầm của nhân vật.
3. Rút ra bài học và liên hệ với bản thân.

### 3. Ví dụ
- *Ếch ngồi đáy giếng*: ếch tưởng bầu trời chỉ bằng miệng giếng → phê phán người hiểu biết hạn hẹp mà kiêu ngạo.
- *Thầy bói xem voi*: mỗi người sờ một bộ phận rồi khẳng định con voi → khuyên nhìn sự vật toàn diện.

## Bài tập củng cố
1. Bài học từ *Ếch ngồi đáy giếng* là gì?
   *(Gợi ý: không ngừng học hỏi, không chủ quan, kiêu ngạo.)*
2. Vì sao các thầy bói cãi nhau?
   *(Gợi ý: ai cũng chỉ thấy một phần nhưng cho là toàn bộ.)*
3. Kể một tình huống ở trường giống câu chuyện *Thầy bói xem voi*.

## Tóm tắt ghi nhớ
- Ngụ ngôn: truyện ngắn, mượn chuyện để gửi bài học.
- Đọc ngụ ngôn: tìm sai lầm của nhân vật → rút bài học.`,
  },
  {
    ...base,
    id: "lib2-g8-literature-1",
    title: "Văn bản thông tin: cách trình bày và đọc hiểu",
    bookName: "Ngữ văn 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Văn bản thông tin",
    content: `# Văn bản thông tin: cách trình bày và đọc hiểu

## Mục tiêu
- Nhận biết các yếu tố hình thức của văn bản thông tin.
- Xác định cách trình bày thông tin và tác dụng của phương tiện phi ngôn ngữ.

## Kiến thức trọng tâm
### 1. Văn bản thông tin
Cung cấp **thông tin chính xác, khách quan** về một sự vật, hiện tượng, sự kiện; thường dùng để giải thích một hiện tượng hoặc giới thiệu quy trình.

### 2. Các yếu tố hình thức
- **Nhan đề, sa pô** (đoạn tóm tắt ngắn dưới nhan đề).
- **Đề mục** chia văn bản thành các phần.
- **Phương tiện phi ngôn ngữ**: hình ảnh, sơ đồ, bảng biểu, số liệu giúp thông tin trực quan.

### 3. Cách trình bày thông tin
- Theo **trình tự thời gian** (các bước, các giai đoạn).
- Theo **quan hệ nguyên nhân – kết quả** (vì sao xảy ra hiện tượng).
- Theo **mức độ quan trọng** hoặc **so sánh, đối chiếu**.

## Ví dụ
Bài giải thích "Vì sao có cầu vồng?": sa pô nêu câu hỏi; đề mục "Ánh sáng Mặt Trời", "Giọt nước trong không khí"; hình vẽ đường đi của tia sáng; trình bày theo nguyên nhân – kết quả.

## Bài tập củng cố
1. Sa pô có tác dụng gì?
   *(Gợi ý: tóm tắt nội dung, gợi sự chú ý của người đọc.)*
2. Bài hướng dẫn trồng cây thường trình bày theo cách nào?
   *(Đáp án: trình tự thời gian, theo các bước.)*
3. Tìm một bài báo khoa học thiếu nhi, chỉ ra một phương tiện phi ngôn ngữ và tác dụng.

## Tóm tắt ghi nhớ
- Văn bản thông tin: chính xác, khách quan, rõ ràng.
- Chú ý nhan đề, sa pô, đề mục, hình ảnh, cách sắp xếp thông tin.`,
  },
  {
    ...base,
    id: "lib2-g9-literature-1",
    title: "Truyện trinh thám",
    bookName: "Ngữ văn 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Truyện trinh thám",
    content: `# Truyện trinh thám

## Mục tiêu
- Nhận biết đặc điểm của truyện trinh thám: vụ án, thám tử, manh mối, suy luận.
- Theo dõi cách tác giả tạo bí ẩn và hé lộ sự thật.

## Kiến thức trọng tâm
### 1. Đặc điểm
- **Cốt truyện** xoay quanh một **vụ án** hoặc bí ẩn cần giải.
- **Nhân vật chính** là thám tử (hoặc người điều tra) thông minh, quan sát tinh tế.
- **Manh mối** được cài rải rác; người đọc có thể cùng suy đoán.
- **Kết cấu**: xảy ra vụ việc → điều tra, nghi vấn → suy luận → hé lộ sự thật.

### 2. Suy luận trong truyện
Thám tử thường đi từ **chi tiết nhỏ** (vết bùn, chiếc đồng hồ, lời khai mâu thuẫn) đến **kết luận** bằng lập luận chặt chẽ.

### 3. Ví dụ
Các truyện về thám tử Sherlock Holmes (A. Conan Doyle) là ví dụ tiêu biểu: Holmes quan sát chi tiết và suy luận để tìm ra sự thật.

## Bài tập củng cố
1. Vì sao truyện trinh thám hấp dẫn người đọc?
   *(Gợi ý: tạo bí ẩn, kịch tính, kích thích người đọc cùng suy luận.)*
2. "Manh mối" trong truyện trinh thám là gì?
   *(Gợi ý: chi tiết giúp làm sáng tỏ vụ việc.)*
3. Viết một đoạn ngắn (5–7 câu) kể tình huống "chiếc bút bị mất trong lớp" và cách em suy luận tìm ra nó.

## Tóm tắt ghi nhớ
- Vụ án → điều tra → suy luận → sự thật.
- Chú ý manh mối và cách lập luận của người điều tra.`,
  },

  // ======================= KHOA HỌC TỰ NHIÊN =======================
  {
    ...base,
    id: "lib2-g6-science-1",
    title: "Lực và biểu diễn lực",
    bookName: "Khoa học tự nhiên 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Lực",
    content: `# Lực và biểu diễn lực

## Mục tiêu
- Nêu tác dụng của lực và đơn vị đo lực.
- Biểu diễn lực bằng mũi tên.

## Kiến thức trọng tâm
### 1. Lực
- Lực là sự **đẩy hoặc kéo** của vật này lên vật khác.
- Lực có thể làm vật **thay đổi chuyển động** (nhanh lên, chậm lại, đổi hướng) hoặc **biến dạng**.
- **Lực tiếp xúc** (đá bóng, kéo xe) và **lực không tiếp xúc** (lực hút của Trái Đất, lực của nam châm).

### 2. Đo lực
Đơn vị lực là **newton (N)**, đo bằng **lực kế**.

### 3. Biểu diễn lực bằng mũi tên
- **Gốc**: điểm đặt của lực.
- **Phương và chiều**: phương, chiều của lực.
- **Độ dài**: độ lớn của lực theo tỉ xích chọn trước (ví dụ 1 cm ứng với 10 N).

## Bài tập củng cố
1. Khi thủ môn bắt được bóng, lực của tay đã làm bóng thay đổi thế nào?
   *(Đáp án: bóng dừng lại, tức là thay đổi chuyển động.)*
2. Lực hút của nam châm lên đinh sắt là lực tiếp xúc hay không tiếp xúc?
   *(Đáp án: không tiếp xúc.)*
3. Với tỉ xích 1 cm ứng với 5 N, lực 20 N được biểu diễn bằng mũi tên dài bao nhiêu?
   *(Đáp án: 4 cm.)*

## Tóm tắt ghi nhớ
- Lực: đẩy hoặc kéo; làm thay đổi chuyển động hoặc biến dạng.
- Đơn vị N; mũi tên có gốc, phương, chiều, độ dài.`,
  },
  {
    ...base,
    id: "lib2-g7-science-1",
    title: "Quang hợp ở thực vật",
    bookName: "Khoa học tự nhiên 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Trao đổi chất và chuyển hoá năng lượng",
    content: `# Quang hợp ở thực vật

## Mục tiêu
- Nêu khái niệm, nguyên liệu và sản phẩm của quang hợp.
- Kể các yếu tố ảnh hưởng đến quang hợp.

## Kiến thức trọng tâm
### 1. Quang hợp là gì?
Là quá trình lá cây nhờ **diệp lục** hấp thụ **năng lượng ánh sáng**, biến nước và khí carbon dioxide thành glucose và giải phóng oxygen.

**nước + carbon dioxide —(ánh sáng, diệp lục)→ glucose + oxygen**

### 2. Nơi diễn ra
Chủ yếu ở **lá**, trong các **lục lạp** chứa diệp lục. Nước được rễ hút lên; carbon dioxide vào lá qua **khí khổng**.

### 3. Yếu tố ảnh hưởng
Ánh sáng, nước, hàm lượng carbon dioxide, nhiệt độ.

### 4. Vai trò
Tạo chất hữu cơ nuôi cây và các sinh vật khác; tạo oxygen cho hô hấp; góp phần điều hoà không khí.

## Bài tập củng cố
1. Nêu hai nguyên liệu và hai sản phẩm của quang hợp.
   *(Đáp án: nguyên liệu: nước, carbon dioxide; sản phẩm: glucose, oxygen.)*
2. Vì sao cây trồng trong phòng tối lâu ngày bị yếu?
   *(Gợi ý: thiếu ánh sáng nên quang hợp kém, ít chất hữu cơ.)*
3. Vì sao nói trồng cây xanh giúp không khí trong lành hơn?
   *(Gợi ý: cây hấp thụ carbon dioxide, thải oxygen.)*

## Tóm tắt ghi nhớ
- Quang hợp: ánh sáng + diệp lục biến nước, carbon dioxide → glucose, oxygen.
- Diễn ra chủ yếu ở lá; phụ thuộc ánh sáng, nước, carbon dioxide, nhiệt độ.`,
  },
  {
    ...base,
    id: "lib2-g8-science-1",
    title: "Mạch điện, cường độ dòng điện và hiệu điện thế",
    bookName: "Khoa học tự nhiên 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Điện",
    content: `# Mạch điện, cường độ dòng điện và hiệu điện thế

## Mục tiêu
- Nhận biết các bộ phận của mạch điện đơn giản và chiều dòng điện.
- Dùng đúng ampe kế, vôn kế.

## Kiến thức trọng tâm
### 1. Mạch điện đơn giản
Gồm **nguồn điện** (pin, acquy), **dây dẫn**, **công tắc** và **thiết bị dùng điện** (bóng đèn, quạt…).
- Chiều dòng điện quy ước: từ **cực dương (+)** qua dây dẫn và thiết bị tới **cực âm (−)** của nguồn.

### 2. Cường độ dòng điện
- Kí hiệu **I**, đơn vị **ampe (A)**; 1 A = 1000 mA.
- Đo bằng **ampe kế** mắc **nối tiếp** với thiết bị cần đo.

### 3. Hiệu điện thế
- Kí hiệu **U**, đơn vị **vôn (V)**.
- Đo bằng **vôn kế** mắc **song song** với thiết bị cần đo.
- Số vôn ghi trên pin là hiệu điện thế giữa hai cực khi chưa nối vào mạch.

## Bài tập củng cố
1. Đổi 0,25 A ra mA.
   *(Đáp án: 250 mA.)*
2. Muốn đo hiệu điện thế giữa hai đầu bóng đèn, mắc vôn kế thế nào?
   *(Đáp án: song song với bóng đèn.)*
3. Bóng đèn ghi 6 V. Có nên mắc vào nguồn 12 V không? Vì sao?
   *(Gợi ý: không, vì hiệu điện thế quá lớn dễ làm hỏng đèn.)*

## Tóm tắt ghi nhớ
- Dòng điện đi từ cực + sang cực − ở mạch ngoài.
- Ampe kế mắc nối tiếp (đo I, A); vôn kế mắc song song (đo U, V).`,
  },
  {
    ...base,
    id: "lib2-g9-science-1",
    title: "Ethylic alcohol",
    bookName: "Khoa học tự nhiên 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Hợp chất hữu cơ",
    content: `# Ethylic alcohol

## Mục tiêu
- Nêu công thức, tính chất vật lí và một số tính chất hoá học của ethylic alcohol.
- Hiểu ý nghĩa của độ cồn và tác hại của lạm dụng đồ uống có cồn.

## Kiến thức trọng tâm
### 1. Công thức và tính chất vật lí
- Công thức phân tử $\\text{C}_2\\text{H}_6\\text{O}$, công thức cấu tạo thu gọn $\\text{C}_2\\text{H}_5\\text{OH}$ (nhóm $-\\text{OH}$ gây nên tính chất đặc trưng).
- Chất lỏng không màu, sôi ở khoảng $78\\,^{\\circ}\\text{C}$, tan vô hạn trong nước, hoà tan được nhiều chất.

### 2. Độ cồn
Số mL ethylic alcohol có trong 100 mL hỗn hợp với nước. Rượu $40^{\\circ}$ có 40 mL ethylic alcohol trong 100 mL.

### 3. Tính chất hoá học
- Cháy, toả nhiều nhiệt: $\\text{C}_2\\text{H}_5\\text{OH} + 3\\text{O}_2 \\rightarrow 2\\text{CO}_2 + 3\\text{H}_2\\text{O}$
- Tác dụng với sodium: $2\\text{C}_2\\text{H}_5\\text{OH} + 2\\text{Na} \\rightarrow 2\\text{C}_2\\text{H}_5\\text{ONa} + \\text{H}_2$

### 4. Ứng dụng và lưu ý
Dùng làm nhiên liệu, dung môi, sát trùng (cồn y tế). Lạm dụng đồ uống có cồn gây hại cho gan, thần kinh; người dưới 18 tuổi không được uống rượu, bia.

## Bài tập củng cố
1. 500 mL rượu $12^{\\circ}$ chứa bao nhiêu mL ethylic alcohol?
   *(Đáp án: $500 \\cdot \\dfrac{12}{100} = 60$ mL.)*
2. Viết phương trình đốt cháy ethylic alcohol.
   *(Đáp án: như mục 3.)*
3. Vì sao cồn được dùng để sát trùng vết thương nhỏ?
   *(Gợi ý: cồn làm vi khuẩn bị chết, lại bay hơi nhanh.)*

## Tóm tắt ghi nhớ
- $\\text{C}_2\\text{H}_5\\text{OH}$: lỏng, không màu, tan vô hạn trong nước.
- Cháy toả nhiệt; tác dụng với Na giải phóng $\\text{H}_2$.`,
  },

  // ======================= LỊCH SỬ VÀ ĐỊA LÍ =======================
  {
    ...base,
    id: "lib2-g6-social-1",
    title: "Các đới khí hậu trên Trái Đất",
    bookName: "Lịch sử và Địa lí 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Khí hậu và biến đổi khí hậu",
    content: `# Các đới khí hậu trên Trái Đất

## Mục tiêu
- Kể tên và xác định phạm vi 5 đới khí hậu.
- Nêu đặc điểm nhiệt độ, lượng mưa, gió của mỗi đới.

## Kiến thức trọng tâm
Các chí tuyến và vòng cực chia bề mặt Trái Đất thành **5 đới khí hậu**:

| Đới | Phạm vi | Đặc điểm chính |
| :--- | :--- | :--- |
| Nhiệt đới (1 đới) | Giữa hai chí tuyến | Nóng quanh năm; gió Mậu dịch (Tín phong); mưa khoảng 1000–2000 mm/năm |
| Ôn đới (2 đới) | Từ chí tuyến đến vòng cực | Nhiệt độ trung bình, bốn mùa rõ; gió Tây ôn đới; mưa khoảng 500–1000 mm/năm |
| Hàn đới (2 đới) | Từ vòng cực đến cực | Giá lạnh quanh năm, băng tuyết; gió Đông cực; mưa dưới 500 mm/năm |

- Việt Nam nằm trong **đới nóng (nhiệt đới)**.

## Bài tập củng cố
1. Trái Đất có mấy đới khí hậu? Kể tên.
   *(Đáp án: 5 đới: 1 nhiệt đới, 2 ôn đới, 2 hàn đới.)*
2. Gió thổi thường xuyên ở đới nóng là gió gì?
   *(Đáp án: gió Mậu dịch, còn gọi Tín phong.)*
3. Vì sao càng về phía cực, khí hậu càng lạnh?
   *(Gợi ý: góc chiếu của tia sáng Mặt Trời càng nhỏ, nhận ít nhiệt.)*

## Tóm tắt ghi nhớ
- 5 đới: nhiệt đới (giữa hai chí tuyến), 2 ôn đới, 2 hàn đới.
- Nhiệt độ giảm dần từ Xích đạo về cực.`,
  },
  {
    ...base,
    id: "lib2-g7-social-1",
    title: "Nhà Lý (1009 – 1225): dời đô và xây dựng Đại Việt",
    bookName: "Lịch sử và Địa lí 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Đại Việt thời Lý, Trần",
    content: `# Nhà Lý (1009 – 1225): dời đô và xây dựng Đại Việt

## Mục tiêu
- Trình bày sự thành lập nhà Lý và việc dời đô ra Thăng Long.
- Nêu một số thành tựu về chính trị, văn hoá, giáo dục thời Lý.

## Kiến thức trọng tâm
### 1. Các mốc chính
| Năm | Sự kiện |
| :--- | :--- |
| 1009 | Lý Công Uẩn lên ngôi, lập nhà Lý (Lý Thái Tổ) |
| 1010 | Dời đô từ Hoa Lư về Đại La, đổi tên là Thăng Long |
| 1042 | Ban hành bộ luật **Hình thư** |
| 1054 | Đổi quốc hiệu thành **Đại Việt** |
| 1070 | Xây dựng Văn Miếu |
| 1075 | Mở khoa thi đầu tiên |
| 1076 | Lập Quốc Tử Giám |

### 2. Ý nghĩa của việc dời đô
Thăng Long ở trung tâm đất nước, địa thế rộng, bằng phẳng, thuận lợi giao thông; mở ra thời kì phát triển lâu dài của dân tộc.

### 3. Thành tựu
Chính quyền được củng cố, có luật pháp; nông nghiệp được chăm lo (lễ cày tịch điền, đắp đê); Phật giáo phát triển; giáo dục, khoa cử bắt đầu.

## Bài tập củng cố
1. Năm 1010 diễn ra sự kiện gì?
   *(Đáp án: dời đô từ Hoa Lư về Đại La, đổi tên Thăng Long.)*
2. Bộ luật thành văn đầu tiên thời Lý tên là gì?
   *(Đáp án: Hình thư, năm 1042.)*
3. Vì sao Lý Công Uẩn chọn Đại La làm kinh đô?
   *(Gợi ý: vị trí trung tâm, đất rộng, bằng phẳng, thuận lợi phát triển.)*

## Tóm tắt ghi nhớ
- 1009 lập nhà Lý; 1010 dời đô Thăng Long; 1054 quốc hiệu Đại Việt.
- Thành tựu: luật Hình thư, Văn Miếu, khoa thi, Quốc Tử Giám.`,
  },
  {
    ...base,
    id: "lib2-g8-social-1",
    title: "Chiến tranh thế giới thứ nhất (1914 – 1918)",
    bookName: "Lịch sử và Địa lí 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Lịch sử thế giới đầu thế kỉ XX",
    content: `# Chiến tranh thế giới thứ nhất (1914 – 1918)

## Mục tiêu
- Nêu nguyên nhân, duyên cớ của Chiến tranh thế giới thứ nhất.
- Trình bày diễn biến chính và hậu quả.

## Kiến thức trọng tâm
### 1. Nguyên nhân
- **Sâu xa**: mâu thuẫn giữa các nước đế quốc về thuộc địa và thị trường; hình thành hai khối đối đầu:
  - **Liên minh**: Đức, Áo – Hung (ban đầu có I-ta-li-a).
  - **Hiệp ước**: Anh, Pháp, Nga.
- **Duyên cớ**: ngày 28/6/1914, Thái tử Áo – Hung bị ám sát tại Xa-ra-e-vô.

### 2. Diễn biến chính
- 1914 – 1916: chiến sự diễn ra ở hai mặt trận Đông Âu và Tây Âu, giằng co.
- 1917: Mĩ tham chiến về phía Hiệp ước; nước Nga rút khỏi chiến tranh.
- 11/11/1918: Đức đầu hàng, chiến tranh kết thúc, phe Hiệp ước thắng.

### 3. Hậu quả
Khoảng 10 triệu người chết, hơn 20 triệu người bị thương; nhiều thành phố, làng mạc bị tàn phá; bản đồ thế giới bị chia lại.

## Bài tập củng cố
1. Sự kiện nào là duyên cớ của chiến tranh?
   *(Đáp án: Thái tử Áo – Hung bị ám sát ngày 28/6/1914.)*
2. Kể tên các nước thuộc khối Hiệp ước.
   *(Đáp án: Anh, Pháp, Nga.)*
3. Vì sao nói chiến tranh để lại hậu quả nặng nề cho nhân loại?
   *(Gợi ý: thiệt hại lớn về người và của, gây đau khổ cho nhân dân.)*

## Tóm tắt ghi nhớ
- Nguyên nhân sâu xa: mâu thuẫn về thuộc địa; duyên cớ: vụ ám sát 28/6/1914.
- Kết thúc 11/11/1918, phe Hiệp ước thắng; hậu quả rất nặng nề.`,
  },
  {
    ...base,
    id: "lib2-g9-social-1",
    title: "Chiến tranh lạnh (1947 – 1989)",
    bookName: "Lịch sử và Địa lí 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Lịch sử thế giới từ năm 1945",
    content: `# Chiến tranh lạnh (1947 – 1989)

## Mục tiêu
- Trình bày nguyên nhân, biểu hiện của Chiến tranh lạnh.
- Nêu sự kết thúc và tác động của Chiến tranh lạnh.

## Kiến thức trọng tâm
### 1. Khái niệm và nguyên nhân
- Là cuộc **đối đầu căng thẳng** giữa hai siêu cường **Mỹ và Liên Xô** cùng hai khối nước do họ đứng đầu, nhưng hai bên không trực tiếp đánh nhau.
- Nguyên nhân: đối lập về mục tiêu và chiến lược sau Chiến tranh thế giới thứ hai.
- Mở đầu: năm **1947**, với chính sách đối đầu của Mỹ (học thuyết Truman).

### 2. Biểu hiện
- **Chạy đua vũ trang**, tăng cường vũ khí, kể cả vũ khí hạt nhân.
- Thành lập hai khối quân sự: **NATO** (1949) và **Tổ chức Hiệp ước Vác-sa-va** (1955).
- Các cuộc **chiến tranh cục bộ** ở nhiều khu vực trên thế giới.

### 3. Kết thúc
Tháng 12/**1989**, tại cuộc gặp ở đảo Man-ta, lãnh đạo Mỹ và Liên Xô tuyên bố chấm dứt Chiến tranh lạnh.

## Bài tập củng cố
1. Chiến tranh lạnh diễn ra giữa hai siêu cường nào?
   *(Đáp án: Mỹ và Liên Xô.)*
2. Kể tên hai khối quân sự đối đầu trong Chiến tranh lạnh.
   *(Đáp án: NATO và Tổ chức Hiệp ước Vác-sa-va.)*
3. Vì sao gọi là "chiến tranh lạnh"?
   *(Gợi ý: hai bên đối đầu căng thẳng nhưng không trực tiếp đánh nhau.)*

## Tóm tắt ghi nhớ
- 1947 – 1989: đối đầu Mỹ – Liên Xô, không giao chiến trực tiếp.
- Biểu hiện: chạy đua vũ trang, hai khối quân sự, chiến tranh cục bộ.`,
  },

  // ======================= TIN HỌC =======================
  {
    ...base,
    id: "lib2-g6-informatics-1",
    title: "Sơ đồ tư duy",
    bookName: "Tin học 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Ứng dụng tin học",
    content: `# Sơ đồ tư duy

## Mục tiêu
- Nêu các thành phần và ưu điểm của sơ đồ tư duy.
- Vẽ sơ đồ tư duy bằng tay hoặc bằng phần mềm.

## Kiến thức trọng tâm
### 1. Sơ đồ tư duy là gì?
Là cách trình bày thông tin bằng **hình vẽ, từ khoá và đường nối**, giúp ghi nhớ và sắp xếp ý tưởng.

### 2. Thành phần
- **Chủ đề chính** ở giữa.
- **Nhánh chính** toả ra từ chủ đề chính; **nhánh phụ** chi tiết hơn.
- **Từ khoá ngắn gọn**, có thể thêm hình ảnh, màu sắc.

### 3. Ưu điểm
Dễ nhìn tổng thể, dễ thêm bớt ý, kích thích sáng tạo. Vẽ bằng phần mềm giúp sửa, chia sẻ nhanh và lưu trữ dễ dàng.

## Ví dụ
Chủ đề "Kì nghỉ hè" → nhánh "Học tập", "Thể thao", "Du lịch"; nhánh "Thể thao" → "Bơi", "Đá bóng".

## Bài tập củng cố
1. Trong sơ đồ tư duy, chủ đề chính đặt ở đâu?
   *(Đáp án: ở giữa.)*
2. Vì sao nên dùng từ khoá thay vì câu dài?
   *(Gợi ý: ngắn gọn, dễ nhớ, sơ đồ không rối.)*
3. Vẽ sơ đồ tư duy cho chủ đề "Bảo vệ môi trường" với ít nhất 3 nhánh chính.

## Tóm tắt ghi nhớ
- Chủ đề chính – nhánh chính – nhánh phụ – từ khoá.
- Dùng màu, hình ảnh để dễ nhớ.`,
  },
  {
    ...base,
    id: "lib2-g7-informatics-1",
    title: "Tìm kiếm tuần tự trong danh sách",
    bookName: "Tin học 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Giải quyết vấn đề với sự trợ giúp của máy tính",
    content: `# Tìm kiếm tuần tự trong danh sách

## Mục tiêu
- Mô tả cách tìm kiếm tuần tự.
- Thực hiện tìm kiếm tuần tự trên một danh sách cho trước.

## Kiến thức trọng tâm
### 1. Ý tưởng
Duyệt **lần lượt từng phần tử** từ đầu danh sách, so sánh với giá trị cần tìm.
- Nếu bằng → **thông báo tìm thấy** và dừng.
- Nếu đã xét hết danh sách mà không thấy → **thông báo không tìm thấy**.

### 2. Các bước
1. Bắt đầu từ phần tử đầu tiên.
2. So sánh phần tử đang xét với giá trị cần tìm.
3. Nếu bằng thì dừng; nếu không, chuyển sang phần tử tiếp theo.
4. Lặp lại bước 2–3 đến khi hết danh sách.

## Ví dụ
Tìm số 7 trong danh sách [3, 9, 7, 1, 5]: so với 3 (khác) → 9 (khác) → 7 (bằng) → tìm thấy ở vị trí thứ 3 sau 3 lần so sánh.

## Bài tập củng cố
1. Tìm 5 trong danh sách [2, 4, 6, 8]. Kết quả là gì? Cần mấy lần so sánh?
   *(Đáp án: không tìm thấy, 4 lần so sánh.)*
2. Tìm "Lan" trong danh sách tên [An, Bình, Lan, Minh]: thấy ở vị trí nào?
   *(Đáp án: vị trí thứ 3.)*
3. Trường hợp nào tìm kiếm tuần tự cần nhiều lần so sánh nhất?
   *(Gợi ý: phần tử ở cuối danh sách hoặc không có trong danh sách.)*

## Tóm tắt ghi nhớ
- Duyệt từng phần tử từ đầu, so sánh, dừng khi thấy.
- Hết danh sách mà không thấy thì thông báo không tìm thấy.`,
  },
  {
    ...base,
    id: "lib2-g8-informatics-1",
    title: "Cấu trúc lặp trong lập trình Scratch",
    bookName: "Tin học 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Lập trình trực quan",
    content: `# Cấu trúc lặp trong lập trình Scratch

## Mục tiêu
- Phân biệt các khối lặp trong Scratch.
- Dùng cấu trúc lặp để viết chương trình ngắn gọn.

## Kiến thức trọng tâm
### 1. Vì sao cần lặp?
Khi một nhóm lệnh phải thực hiện nhiều lần, dùng **cấu trúc lặp** thay vì viết lại nhiều lần.

### 2. Các khối lặp
| Khối | Ý nghĩa |
| :--- | :--- |
| lặp lại [n] lần | Lặp đúng n lần (biết trước số lần) |
| liên tục | Lặp mãi cho đến khi dừng chương trình |
| lặp lại cho đến khi ‹điều kiện› | Lặp đến khi điều kiện đúng thì dừng |

## Ví dụ
Vẽ hình vuông cạnh 100:
- lặp lại 4 lần: [di chuyển 100 bước] [xoay 90 độ]
Vẽ tam giác đều: lặp lại 3 lần, xoay 120 độ.

## Bài tập củng cố
1. Muốn nhân vật nhảy lên xuống mãi trong trò chơi, dùng khối lặp nào?
   *(Đáp án: liên tục.)*
2. Vẽ lục giác đều cần lặp mấy lần và xoay bao nhiêu độ?
   *(Đáp án: 6 lần, xoay 60 độ.)*
3. Viết khối lệnh: lặp lại cho đến khi chạm cạnh: di chuyển 5 bước.
   *(Gợi ý: lặp lại cho đến khi ‹chạm cạnh› [di chuyển 5 bước].)*

## Tóm tắt ghi nhớ
- Biết số lần: lặp lại n lần; lặp mãi: liên tục; có điều kiện dừng: lặp lại cho đến khi.
- Lặp giúp chương trình ngắn gọn, dễ sửa.`,
  },
  {
    ...base,
    id: "lib2-g9-informatics-1",
    title: "Hàm IF trong bảng tính",
    bookName: "Tin học 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Ứng dụng tin học: bảng tính nâng cao",
    content: `# Hàm IF trong bảng tính

## Mục tiêu
- Viết đúng cú pháp hàm IF.
- Dùng IF để phân loại dữ liệu theo điều kiện.

## Kiến thức trọng tâm
### 1. Cú pháp
**=IF(điều kiện, giá trị nếu đúng, giá trị nếu sai)**
- Điều kiện là biểu thức so sánh: >, <, >=, <=, =, <>.
- Giá trị là văn bản thì đặt trong dấu nháy kép.

### 2. Ví dụ
- =IF(C2>=5,"Đạt","Chưa đạt"): điểm từ 5 trở lên ghi "Đạt".
- =IF(D2>200000,"Vượt kế hoạch","Trong kế hoạch"): kiểm tra chi tiêu.

### 3. Lồng nhiều IF
=IF(C2>=8,"Giỏi",IF(C2>=6.5,"Khá",IF(C2>=5,"Trung bình","Yếu")))

## Bài tập củng cố
1. Viết công thức: nếu B2 lớn hơn 0 thì ghi "Thu", ngược lại ghi "Chi".
   *(Đáp án: =IF(B2>0,"Thu","Chi").)*
2. =IF(E2<>"","Đã nộp","Chưa nộp") kiểm tra điều gì?
   *(Gợi ý: ô E2 có dữ liệu hay đang trống.)*
3. Với C2 = 7, công thức lồng ở mục 3 cho kết quả gì?
   *(Đáp án: "Khá".)*

## Tóm tắt ghi nhớ
- =IF(điều kiện, đúng, sai); văn bản đặt trong nháy kép.
- Lồng IF để phân nhiều mức.`,
  },

  // ======================= GIÁO DỤC CÔNG DÂN =======================
  {
    ...base,
    id: "lib2-g6-civic-1",
    title: "Tiết kiệm",
    bookName: "Giáo dục công dân 6",
    grade: "Lớp 6",
    topic: "Học kì 2 · Giáo dục đạo đức",
    content: `# Tiết kiệm

## Mục tiêu
- Hiểu tiết kiệm là gì, biểu hiện và ý nghĩa của tiết kiệm.
- Thực hành tiết kiệm trong học tập và sinh hoạt.

## Kiến thức trọng tâm
### 1. Khái niệm
Tiết kiệm là **sử dụng hợp lí, đúng mức** của cải, thời gian, sức lực của mình và của người khác.

### 2. Biểu hiện
- Tắt điện, khoá nước khi không dùng; giữ gìn sách vở, đồ dùng.
- Sắp xếp thời gian học tập, nghỉ ngơi hợp lí.
- Để dành tiền tiêu vặt cho việc cần thiết.

### 3. Trái với tiết kiệm
- **Hoang phí**: tiêu xài quá mức, lãng phí.
- **Keo kiệt, bủn xỉn**: dè sẻn quá mức, kể cả với việc cần thiết.

### 4. Ý nghĩa
Giúp làm chủ cuộc sống, có tích luỹ để dùng khi cần; góp phần bảo vệ tài nguyên, môi trường.

## Bài tập củng cố
1. Bạn Hoà thường để quạt chạy khi ra khỏi lớp. Em nhắc bạn thế nào?
   *(Gợi ý: tắt quạt để tiết kiệm điện.)*
2. Tiết kiệm có phải là không chi tiêu gì không? Vì sao?
   *(Gợi ý: không; tiết kiệm là chi tiêu hợp lí, đúng việc.)*
3. Lập 3 việc làm tiết kiệm em sẽ thực hiện trong tuần này.

## Tóm tắt ghi nhớ
- Tiết kiệm: dùng hợp lí của cải, thời gian, sức lực.
- Tránh cả hoang phí lẫn keo kiệt.`,
  },
  {
    ...base,
    id: "lib2-g7-civic-1",
    title: "Quản lí tiền",
    bookName: "Giáo dục công dân 7",
    grade: "Lớp 7",
    topic: "Học kì 2 · Giáo dục kinh tế",
    content: `# Quản lí tiền

## Mục tiêu
- Nêu ý nghĩa của việc quản lí tiền hiệu quả.
- Biết một số nguyên tắc quản lí tiền phù hợp lứa tuổi.

## Kiến thức trọng tâm
### 1. Vì sao cần quản lí tiền?
Giúp chi tiêu hợp lí, có tiền tiết kiệm cho mục tiêu của mình, tránh nợ nần và hình thành thói quen tốt.

### 2. Nguyên tắc quản lí tiền
- **Đặt mục tiêu** (ví dụ: dành tiền mua sách mới).
- **Chi tiêu có kế hoạch**: phân biệt khoản *cần* và khoản *muốn*.
- **Tiết kiệm thường xuyên** một phần tiền được cho.
- **Ghi chép thu chi** để biết tiền đi đâu.
- Tăng thu nhập bằng việc phù hợp lứa tuổi (bán đồ tái chế, giúp việc nhà được thưởng…).

## Ví dụ
Lan có 100 000 đồng tiền tiêu vặt mỗi tháng: để dành 30 000 đồng, mua đồ dùng học tập 50 000 đồng, chi khác 20 000 đồng; ghi lại vào sổ.

## Bài tập củng cố
1. "Mua chiếc áo vì bạn bè đều có" là khoản cần hay muốn?
   *(Gợi ý: thường là khoản muốn.)*
2. Vì sao nên ghi chép thu chi?
   *(Gợi ý: biết mình tiêu vào đâu, điều chỉnh kịp thời.)*
3. Lập kế hoạch để dành tiền mua một món đồ em thích trong 2 tháng.

## Tóm tắt ghi nhớ
- Có mục tiêu, chi tiêu có kế hoạch, tiết kiệm đều đặn.
- Phân biệt cần và muốn; ghi chép thu chi.`,
  },
  {
    ...base,
    id: "lib2-g8-civic-1",
    title: "Lập kế hoạch chi tiêu",
    bookName: "Giáo dục công dân 8",
    grade: "Lớp 8",
    topic: "Học kì 2 · Giáo dục kinh tế",
    content: `# Lập kế hoạch chi tiêu

## Mục tiêu
- Nêu các bước lập kế hoạch chi tiêu.
- Lập được bảng kế hoạch chi tiêu cá nhân.

## Kiến thức trọng tâm
### 1. Ý nghĩa
Kế hoạch chi tiêu giúp cân đối thu – chi, chủ động khi có việc cần, tránh tiêu xài lãng phí.

### 2. Các bước
1. **Xác định khoản thu** (tiền tiêu vặt, tiền thưởng…).
2. **Liệt kê khoản chi** và chia thành khoản cần thiết, khoản mong muốn.
3. **Xếp thứ tự ưu tiên**, quyết định số tiền cho từng khoản, dành một phần tiết kiệm.
4. **Thực hiện và theo dõi**, điều chỉnh khi cần.

## Ví dụ: kế hoạch tháng với 200 000 đồng
| Khoản | Số tiền | Loại |
| :--- | :--- | :--- |
| Đồ dùng học tập | 80 000 đ | Cần thiết |
| Ăn sáng thêm | 50 000 đ | Cần thiết |
| Tiết kiệm | 40 000 đ | Ưu tiên |
| Giải trí | 30 000 đ | Mong muốn |

## Bài tập củng cố
1. Sắp xếp đúng thứ tự 4 bước lập kế hoạch chi tiêu.
2. Nếu giữa tháng phải mua sách tham khảo 50 000 đồng, em điều chỉnh bảng trên thế nào?
   *(Gợi ý: giảm khoản giải trí, có thể bớt một phần tiết kiệm.)*
3. Lập kế hoạch chi tiêu một tháng cho bản thân với số tiền giả định.

## Tóm tắt ghi nhớ
- Xác định thu → liệt kê chi → ưu tiên → thực hiện, theo dõi.
- Luôn dành một khoản tiết kiệm.`,
  },
  {
    ...base,
    id: "lib2-g9-civic-1",
    title: "Tiêu dùng thông minh",
    bookName: "Giáo dục công dân 9",
    grade: "Lớp 9",
    topic: "Học kì 2 · Giáo dục kinh tế",
    content: `# Tiêu dùng thông minh

## Mục tiêu
- Nêu biểu hiện và lợi ích của tiêu dùng thông minh.
- Vận dụng cách tiêu dùng thông minh khi mua sắm, kể cả mua trực tuyến.

## Kiến thức trọng tâm
### 1. Khái niệm
Tiêu dùng thông minh là **lựa chọn và sử dụng sản phẩm hợp lí**: đúng nhu cầu, chất lượng tốt, giá phù hợp, an toàn cho sức khoẻ và thân thiện với môi trường.

### 2. Biểu hiện
- Lập danh sách trước khi mua; mua thứ thực sự cần.
- Đọc **nhãn mác, hạn sử dụng, nguồn gốc** sản phẩm; so sánh giá.
- Tỉnh táo trước quảng cáo, khuyến mãi; khi mua trực tuyến chọn nơi bán uy tín, giữ hoá đơn.
- Ưu tiên sản phẩm bền, tiết kiệm năng lượng, ít rác thải nhựa.

### 3. Lợi ích
Tiết kiệm tiền, bảo vệ sức khoẻ, góp phần bảo vệ môi trường; biết bảo vệ quyền lợi người tiêu dùng.

## Bài tập củng cố
1. Thấy quảng cáo "giảm giá 70% chỉ hôm nay", em nên làm gì trước khi mua?
   *(Gợi ý: xem mình có cần không, so sánh giá, kiểm tra nơi bán.)*
2. Vì sao cần xem hạn sử dụng khi mua thực phẩm?
   *(Gợi ý: tránh dùng thực phẩm hỏng, bảo vệ sức khoẻ.)*
3. Kể 2 việc làm tiêu dùng thân thiện với môi trường.
   *(Ví dụ: mang túi vải, dùng bình nước cá nhân.)*

## Tóm tắt ghi nhớ
- Mua đúng nhu cầu, chọn chất lượng, giá hợp lí, an toàn.
- Tỉnh táo với quảng cáo; ưu tiên sản phẩm thân thiện môi trường.`,
  },
];
