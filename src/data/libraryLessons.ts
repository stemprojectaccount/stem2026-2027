// Thư viện lớp 6–9: one Học kì 1 lesson for each subject × grade that had no lesson yet (2026-12-10).
// Plan: ke-hoach/ke-hoach-smartstudy-ho-tro-tu-hoc-va-thu-vien.md (phần B). Content is written for SmartStudy
// following Chương trình GDPT 2018 (no copied textbook passages). CẦN GIÁO VIÊN KIỂM TRA trước khi dùng chính thức.
// The library files a lesson under a subject by keywords in bookName/title/topic (detectLessonSubject in
// LessonLibraryFilterBar.tsx), so titles avoid words that point to another subject.
import { Lesson } from "../types";

const base = { curriculum: "GDPT 2018", createdAt: "2026-12-10T00:00:00.000Z", notes: "", completed: false };

export const LIBRARY_LESSONS: Lesson[] = [
  // ======================= LỚP 6 =======================
  {
    ...base,
    id: "lib-g6-english-1",
    title: "Present simple: My new school",
    bookName: "Tiếng Anh 6",
    grade: "Lớp 6",
    topic: "Học kì 1 · Unit 1: My new school",
    content: `# Present simple: My new school

## Mục tiêu
- Dùng thì hiện tại đơn để nói về thói quen, lịch học và sự thật.
- Đặt đúng trạng từ chỉ tần suất trong câu.

## Kiến thức trọng tâm
### 1. Cấu trúc
| Loại câu | Với I / you / we / they | Với he / she / it |
| :--- | :--- | :--- |
| Khẳng định | I **study** English. | She **studies** English. |
| Phủ định | They **don't** walk to school. | He **doesn't** walk to school. |
| Nghi vấn | **Do** you like maths? | **Does** she like maths? |

- Ngôi thứ ba số ít thêm **-s** (plays, reads) hoặc **-es** khi động từ tận cùng là o, s, x, ch, sh (goes, watches).
- Phụ âm + y: đổi y thành **-ies** (study → studies).

### 2. Trạng từ tần suất
always (luôn luôn) > usually > often > sometimes > never (không bao giờ)
- Đứng **trước** động từ thường: *I often ride my bike to school.*
- Đứng **sau** động từ to be: *She is always on time.*

## Ví dụ
- *My school has a big library.*
- *We have English on Monday and Thursday.*
- *Does your class start at 7 o'clock? – Yes, it does.*

## Bài tập củng cố
1. Chia động từ: *My brother (watch) ______ TV every evening.*
   *(Đáp án: watches)*
2. Chuyển sang phủ định: *Lan plays the piano.*
   *(Đáp án: Lan doesn't play the piano.)*
3. Sắp xếp: *never / late / is / Nam / for school*
   *(Đáp án: Nam is never late for school.)*

## Tóm tắt ghi nhớ
- He / she / it + V-s/es; câu phủ định, nghi vấn dùng does và động từ nguyên mẫu.
- Trạng từ tần suất: trước động từ thường, sau to be.`,
  },
  {
    ...base,
    id: "lib-g6-literature-1",
    title: "Truyện đồng thoại và ngôi kể",
    bookName: "Ngữ văn 6",
    grade: "Lớp 6",
    topic: "Học kì 1 · Truyện đồng thoại",
    content: `# Truyện đồng thoại và ngôi kể

## Mục tiêu
- Nhận biết truyện đồng thoại và đặc điểm nhân vật trong truyện đồng thoại.
- Phân biệt ngôi kể thứ nhất và ngôi kể thứ ba.

## Kiến thức trọng tâm
### 1. Truyện đồng thoại
- Là truyện viết cho thiếu nhi, nhân vật thường là **loài vật hoặc đồ vật được nhân hoá**: biết nói, biết nghĩ như con người.
- Nhân vật vẫn giữ đặc điểm vốn có của loài (con dế có cánh, biết đào hang) nên câu chuyện vừa gần gũi vừa thú vị.
- Truyện thường gửi gắm bài học về cách sống, cách cư xử.
- Ví dụ quen thuộc: *Dế Mèn phiêu lưu kí* (Tô Hoài).

### 2. Ngôi kể
| | Ngôi thứ nhất | Ngôi thứ ba |
| :--- | :--- | :--- |
| Người kể | Xưng "tôi", thường là nhân vật trong truyện | Giấu mình, gọi nhân vật bằng tên |
| Ưu điểm | Kể chân thực, bộc lộ được suy nghĩ của "tôi" | Kể linh hoạt, biết được nhiều nhân vật |

## Ví dụ
- "Tôi vươn đôi càng ra và đạp thử vào ngọn cỏ" → ngôi thứ nhất (người kể là nhân vật).
- "Chú Mèo Mướp rón rén bước qua bậc cửa" → ngôi thứ ba.

## Bài tập củng cố
1. Vì sao truyện về một chú kiến biết nói, biết giúp bạn được gọi là truyện đồng thoại?
   *(Gợi ý: nhân vật là loài vật được nhân hoá, truyện viết cho thiếu nhi.)*
2. Câu "Tôi là chiếc bút chì nhỏ của bạn Hoa" dùng ngôi kể nào?
   *(Đáp án: ngôi thứ nhất.)*
3. Viết 2–3 câu kể về con mèo nhà em bằng ngôi thứ ba.
   *(Gợi ý: gọi nhân vật bằng tên, ví dụ "Mướp", không xưng "tôi".)*

## Tóm tắt ghi nhớ
- Đồng thoại: loài vật, đồ vật được nhân hoá, viết cho thiếu nhi.
- Ngôi thứ nhất xưng "tôi"; ngôi thứ ba người kể giấu mình.`,
  },
  {
    ...base,
    id: "lib-g6-social-1",
    title: "Kinh tuyến, vĩ tuyến và toạ độ địa lí",
    bookName: "Lịch sử và Địa lí 6",
    grade: "Lớp 6",
    topic: "Học kì 1 · Bản đồ: phương tiện thể hiện bề mặt Trái Đất",
    content: `# Kinh tuyến, vĩ tuyến và toạ độ địa lí

## Mục tiêu
- Phân biệt kinh tuyến, vĩ tuyến, kinh tuyến gốc và vĩ tuyến gốc.
- Ghi được toạ độ địa lí của một điểm.

## Kiến thức trọng tâm
### 1. Kinh tuyến và vĩ tuyến
- **Kinh tuyến**: nửa đường tròn nối cực Bắc với cực Nam trên quả Địa Cầu.
- **Kinh tuyến gốc** (0°): đi qua đài thiên văn Grin-uých (Anh). Bên phải là kinh tuyến Đông, bên trái là kinh tuyến Tây.
- **Vĩ tuyến**: vòng tròn trên bề mặt quả Địa Cầu, vuông góc với các kinh tuyến.
- **Vĩ tuyến gốc** (0°) là **Xích đạo**, chia Trái Đất thành bán cầu Bắc và bán cầu Nam.

### 2. Toạ độ địa lí
- **Kinh độ** của một điểm: khoảng cách (tính bằng độ) từ kinh tuyến đi qua điểm đó đến kinh tuyến gốc.
- **Vĩ độ** của một điểm: khoảng cách (tính bằng độ) từ vĩ tuyến đi qua điểm đó đến Xích đạo.
- Toạ độ địa lí = kinh độ + vĩ độ, thường ghi vĩ độ trước. Ví dụ Hà Nội khoảng **21°B, 105°Đ**.

## Bài tập củng cố
1. Xích đạo có vĩ độ bao nhiêu?
   *(Đáp án: 0°.)*
2. Một điểm nằm bên phải kinh tuyến gốc và phía trên Xích đạo thì có kinh độ, vĩ độ gì?
   *(Đáp án: kinh độ Đông, vĩ độ Bắc.)*
3. Ghi toạ độ địa lí của điểm có vĩ độ 10° Bắc, kinh độ 106° Đông.
   *(Đáp án: 10°B, 106°Đ.)*

## Tóm tắt ghi nhớ
- Kinh tuyến gốc 0° qua Grin-uých; vĩ tuyến gốc 0° là Xích đạo.
- Toạ độ địa lí gồm vĩ độ và kinh độ của điểm.`,
  },
  {
    ...base,
    id: "lib-g6-informatics-1",
    title: "Thông tin và dữ liệu",
    bookName: "Tin học 6",
    grade: "Lớp 6",
    topic: "Học kì 1 · Máy tính và cộng đồng",
    content: `# Thông tin và dữ liệu

## Mục tiêu
- Phân biệt thông tin và dữ liệu, nêu được ví dụ.
- Biết vật mang tin và các bước xử lí thông tin.

## Kiến thức trọng tâm
### 1. Thông tin và dữ liệu
- **Thông tin** là những gì đem lại hiểu biết cho con người về thế giới xung quanh và về chính mình.
- **Dữ liệu** là thông tin được thể hiện dưới dạng con số, chữ, hình ảnh, âm thanh… để lưu trữ, truyền đi và xử lí.
- Ví dụ: con số "36,5" là dữ liệu; biết được "bạn Nam không bị sốt" là thông tin.

### 2. Vật mang tin
Là phương tiện dùng để lưu trữ và truyền thông tin: giấy, bảng, đĩa, thẻ nhớ, USB, ổ cứng…

### 3. Xử lí thông tin
Thu nhận → Xử lí → Lưu trữ → Truyền.
- Con người thu nhận bằng giác quan, xử lí bằng bộ não.
- Máy tính thu nhận bằng bàn phím, chuột, micro…; xử lí bằng bộ xử lí; lưu trữ trong bộ nhớ.

## Bài tập củng cố
1. Bảng điểm môn Toán của lớp là dữ liệu hay thông tin? Điều gì là thông tin rút ra?
   *(Gợi ý: bảng điểm là dữ liệu; "bạn nào có điểm cao nhất" là thông tin.)*
2. Kể 3 vật mang tin em dùng hằng ngày.
   *(Ví dụ: vở, điện thoại, thẻ học sinh.)*
3. Khi em nghe dự báo "ngày mai mưa" rồi mang áo mưa, bước nào là xử lí thông tin?
   *(Đáp án: quyết định mang áo mưa.)*

## Tóm tắt ghi nhớ
- Dữ liệu là dạng thể hiện; thông tin là hiểu biết rút ra.
- Bốn bước: thu nhận, xử lí, lưu trữ, truyền.`,
  },
  {
    ...base,
    id: "lib-g6-civic-1",
    title: "Tự hào về truyền thống gia đình, dòng họ",
    bookName: "Giáo dục công dân 6",
    grade: "Lớp 6",
    topic: "Học kì 1 · Giáo dục đạo đức",
    content: `# Tự hào về truyền thống gia đình, dòng họ

## Mục tiêu
- Hiểu truyền thống gia đình, dòng họ là gì và vì sao cần giữ gìn.
- Biết việc làm phù hợp để phát huy truyền thống.

## Kiến thức trọng tâm
### 1. Truyền thống gia đình, dòng họ
Là những **giá trị tốt đẹp** được các thế hệ trong gia đình, dòng họ tạo ra, giữ gìn và truyền lại cho con cháu.
- Ví dụ: hiếu học, cần cù lao động, hiếu thảo, giữ nghề truyền thống (dệt vải, làm gốm…).

### 2. Ý nghĩa
- Giúp mỗi người thêm tự tin, có động lực vươn lên.
- Gắn kết các thành viên, tạo nên bản sắc riêng của gia đình, dòng họ.

### 3. Em cần làm gì?
- Tìm hiểu truyền thống qua lời kể của ông bà, cha mẹ.
- Chăm học, ngoan ngoãn, giữ gìn nề nếp gia đình.
- Không chê bai, coi thường nghề nghiệp hay truyền thống của gia đình người khác.

## Bài tập củng cố
1. Gia đình bạn Mai có ba thế hệ làm nghề giáo. Đây có phải truyền thống không? Vì sao?
   *(Gợi ý: có, vì là giá trị tốt đẹp được giữ gìn qua nhiều thế hệ.)*
2. Bạn Hùng ngại nói với bạn bè rằng bố mẹ làm nông. Em sẽ khuyên Hùng điều gì?
   *(Gợi ý: nghề nào cũng đáng quý; hãy tự hào về sự chăm chỉ của bố mẹ.)*
3. Nêu một việc em làm được trong tuần này để giữ truyền thống của gia đình.

## Tóm tắt ghi nhớ
- Truyền thống là giá trị tốt đẹp được trao truyền qua các thế hệ.
- Tự hào đúng cách là hiểu, giữ gìn và phát huy bằng việc làm cụ thể.`,
  },

  // ======================= LỚP 7 =======================
  {
    ...base,
    id: "lib-g7-math-1",
    title: "Số hữu tỉ và tập hợp Q",
    bookName: "Toán 7",
    grade: "Lớp 7",
    topic: "Học kì 1 · Số hữu tỉ",
    content: `# Số hữu tỉ và tập hợp $\\mathbb{Q}$

## Mục tiêu
- Nhận biết số hữu tỉ và tập hợp $\\mathbb{Q}$.
- Tìm số đối, so sánh và biểu diễn số hữu tỉ trên trục số.

## Kiến thức trọng tâm
### 1. Số hữu tỉ
Số hữu tỉ là số viết được dưới dạng phân số $\\dfrac{a}{b}$ với $a, b \\in \\mathbb{Z}$, $b \\ne 0$.
- Ví dụ: $-0{,}5 = \\dfrac{-1}{2}$; $3 = \\dfrac{3}{1}$; $1\\dfrac{1}{4} = \\dfrac{5}{4}$.
- Tập hợp các số hữu tỉ kí hiệu là $\\mathbb{Q}$. Ta có $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q}$.

### 2. Số đối
Số đối của $x$ là $-x$, và $x + (-x) = 0$. Ví dụ: số đối của $\\dfrac{2}{3}$ là $-\\dfrac{2}{3}$.

### 3. So sánh hai số hữu tỉ
Viết hai số dưới dạng phân số cùng mẫu dương rồi so sánh tử số.
- Ví dụ: $-\\dfrac{2}{3} = -\\dfrac{8}{12}$ và $-\\dfrac{3}{4} = -\\dfrac{9}{12}$. Vì $-8 > -9$ nên $-\\dfrac{2}{3} > -\\dfrac{3}{4}$.
- Trên trục số, số nhỏ hơn nằm bên trái số lớn hơn.

## Bài tập củng cố
1. Viết $0{,}75$ dưới dạng phân số tối giản.
   *(Đáp án: $\\dfrac{3}{4}$.)*
2. Tìm số đối của $-1{,}2$.
   *(Đáp án: $1{,}2$.)*
3. So sánh $\\dfrac{3}{5}$ và $\\dfrac{2}{3}$.
   *(Đáp án: $\\dfrac{9}{15} < \\dfrac{10}{15}$ nên $\\dfrac{3}{5} < \\dfrac{2}{3}$.)*

## Tóm tắt ghi nhớ
- Số hữu tỉ: viết được dạng $\\dfrac{a}{b}$, $b \\ne 0$.
- So sánh: quy đồng mẫu dương rồi so sánh tử.`,
  },
  {
    ...base,
    id: "lib-g7-literature-1",
    title: "Thơ bốn chữ, năm chữ",
    bookName: "Ngữ văn 7",
    grade: "Lớp 7",
    topic: "Học kì 1 · Thơ bốn chữ, năm chữ",
    content: `# Thơ bốn chữ, năm chữ

## Mục tiêu
- Nhận biết đặc điểm về số chữ, vần, nhịp của thơ bốn chữ, năm chữ.
- Chỉ ra tác dụng của biện pháp tu từ trong thơ.

## Kiến thức trọng tâm
### 1. Số chữ và nhịp
| | Thơ bốn chữ | Thơ năm chữ |
| :--- | :--- | :--- |
| Số chữ mỗi dòng | 4 | 5 |
| Nhịp thường gặp | 2/2 | 2/3 hoặc 3/2 |

### 2. Vần
- **Vần chân**: vần ở cuối dòng thơ.
- **Vần lưng**: chữ cuối dòng trên vần với một chữ ở giữa dòng dưới.
- Vần có thể liền (hai dòng liên tiếp) hoặc cách (cách một dòng).

### 3. Biện pháp tu từ
So sánh, nhân hoá, điệp ngữ… giúp hình ảnh sinh động và cảm xúc rõ hơn.

## Ví dụ (bài thơ tự sáng tác để luyện tập)
*Sân trường / buổi sớm*
*Nắng vàng / tươi xinh*
*Hàng cây / thì thầm*
*Đón bạn / chúng mình*
→ Mỗi dòng 4 chữ, nhịp 2/2, vần chân "xinh – mình"; "hàng cây thì thầm" là nhân hoá.

## Bài tập củng cố
1. Dòng thơ "Mây trắng bay về núi" có mấy chữ, ngắt nhịp thế nào?
   *(Đáp án: 5 chữ, nhịp 2/3: Mây trắng / bay về núi.)*
2. Trong ví dụ trên, biện pháp nhân hoá nằm ở dòng nào? Tác dụng?
   *(Gợi ý: "Hàng cây thì thầm", làm cảnh vật gần gũi như đang trò chuyện.)*
3. Viết 4 dòng thơ năm chữ về mùa thu, có ít nhất một cặp vần chân.

## Tóm tắt ghi nhớ
- Bốn chữ thường nhịp 2/2; năm chữ thường nhịp 2/3 hoặc 3/2.
- Chú ý vần chân, vần lưng và biện pháp tu từ khi đọc thơ.`,
  },
  {
    ...base,
    id: "lib-g7-science-1",
    title: "Nguyên tử và cấu tạo nguyên tử",
    bookName: "Khoa học tự nhiên 7",
    grade: "Lớp 7",
    topic: "Học kì 1 · Nguyên tử, nguyên tố hoá học",
    content: `# Nguyên tử và cấu tạo nguyên tử

## Mục tiêu
- Mô tả cấu tạo nguyên tử gồm hạt nhân và lớp vỏ electron.
- Xác định số electron ở từng lớp của một số nguyên tử đơn giản.

## Kiến thức trọng tâm
### 1. Cấu tạo nguyên tử
- **Hạt nhân** ở tâm, gồm **proton** (mang điện dương) và **neutron** (không mang điện).
- **Vỏ nguyên tử** gồm các **electron** (mang điện âm) chuyển động quanh hạt nhân.
- Nguyên tử trung hoà về điện: **số proton = số electron**.
- Khối lượng nguyên tử tập trung gần như hoàn toàn ở hạt nhân; đơn vị khối lượng nguyên tử là amu.

### 2. Các lớp electron
Electron sắp xếp thành từng lớp: lớp thứ nhất tối đa **2** electron, lớp thứ hai tối đa **8** electron.

| Nguyên tử | Số proton | Số electron từng lớp |
| :--- | :--- | :--- |
| Oxygen (O) | 8 | 2, 6 |
| Sodium (Na) | 11 | 2, 8, 1 |
| Carbon (C) | 6 | 2, 4 |

## Bài tập củng cố
1. Nguyên tử nitrogen có 7 proton. Nó có bao nhiêu electron?
   *(Đáp án: 7 electron, vì nguyên tử trung hoà về điện.)*
2. Viết số electron từng lớp của nguyên tử có 12 proton (magnesium).
   *(Đáp án: 2, 8, 2.)*
3. Hạt nào trong nguyên tử không mang điện?
   *(Đáp án: neutron.)*

## Tóm tắt ghi nhớ
- Hạt nhân (proton +, neutron 0) và vỏ (electron −).
- Số proton = số electron; lớp 1 tối đa 2e, lớp 2 tối đa 8e.`,
  },
  {
    ...base,
    id: "lib-g7-informatics-1",
    title: "Làm quen với bảng tính điện tử",
    bookName: "Tin học 7",
    grade: "Lớp 7",
    topic: "Học kì 1 · Ứng dụng tin học: bảng tính",
    content: `# Làm quen với bảng tính điện tử

## Mục tiêu
- Nhận biết ô, cột, hàng, địa chỉ ô và khối ô.
- Nhập công thức và dùng các hàm SUM, AVERAGE, MAX, MIN.

## Kiến thức trọng tâm
### 1. Trang tính
- **Cột** đặt tên bằng chữ cái: A, B, C…; **hàng** đánh số: 1, 2, 3…
- **Ô** là giao của một cột và một hàng; **địa chỉ ô** ghi tên cột trước, số hàng sau, ví dụ **B3**.
- **Khối ô** là nhóm ô liền nhau, ví dụ **A1:C3** (từ ô A1 đến ô C3).

### 2. Công thức và hàm
- Công thức luôn bắt đầu bằng dấu **=**, ví dụ =A1+B1, =C2*2.
- Nên dùng địa chỉ ô thay vì gõ số: khi dữ liệu thay đổi, kết quả tự cập nhật.

| Hàm | Ý nghĩa | Ví dụ |
| :--- | :--- | :--- |
| SUM | Tính tổng | =SUM(B2:B10) |
| AVERAGE | Tính trung bình cộng | =AVERAGE(C2:C10) |
| MAX | Giá trị lớn nhất | =MAX(D2:D10) |
| MIN | Giá trị nhỏ nhất | =MIN(D2:D10) |

## Bài tập củng cố
1. Ô nằm ở cột D, hàng 5 có địa chỉ là gì?
   *(Đáp án: D5.)*
2. Viết công thức tính điểm trung bình của 3 ô B2, C2, D2.
   *(Đáp án: =AVERAGE(B2:D2).)*
3. Vì sao nên viết =A1+A2 thay vì =5+7?
   *(Gợi ý: khi sửa số trong A1, A2 kết quả tự thay đổi.)*

## Tóm tắt ghi nhớ
- Địa chỉ ô = tên cột + số hàng; khối ô ghi bằng dấu hai chấm.
- Công thức bắt đầu bằng "="; dùng hàm để tính nhanh.`,
  },
  {
    ...base,
    id: "lib-g7-civic-1",
    title: "Tự hào về truyền thống quê hương",
    bookName: "Giáo dục công dân 7",
    grade: "Lớp 7",
    topic: "Học kì 1 · Giáo dục đạo đức",
    content: `# Tự hào về truyền thống quê hương

## Mục tiêu
- Nêu được một số truyền thống của quê hương.
- Thực hiện việc làm giữ gìn, phát huy truyền thống quê hương.

## Kiến thức trọng tâm
### 1. Truyền thống quê hương
Là những giá trị tốt đẹp được người dân một vùng tạo dựng, giữ gìn và truyền từ đời này sang đời khác.
- Truyền thống đạo đức: yêu quê hương, đoàn kết, cần cù, hiếu học, tôn sư trọng đạo.
- Truyền thống văn hoá: lễ hội, làn điệu dân ca, món ăn, nghề thủ công của địa phương.

### 2. Ý nghĩa
- Giúp mỗi người hiểu cội nguồn, thêm gắn bó với nơi mình sinh ra.
- Là sức mạnh để quê hương phát triển.

### 3. Việc em có thể làm
- Tìm hiểu, giới thiệu truyền thống quê hương với bạn bè.
- Tham gia giữ gìn cảnh quan, di tích; tham gia lễ hội văn minh.
- Phê phán hành vi chê bai, làm mai một truyền thống tốt đẹp.

## Bài tập củng cố
1. Kể tên một lễ hội hoặc nghề truyền thống ở địa phương em.
2. Bạn Lan cho rằng "hát dân ca là lỗi thời". Em có đồng ý không? Vì sao?
   *(Gợi ý: không đồng ý; dân ca là giá trị văn hoá cần giữ gìn và làm mới.)*
3. Lập kế hoạch 3 bước giới thiệu một món ăn quê em cho lớp.

## Tóm tắt ghi nhớ
- Truyền thống quê hương gồm giá trị đạo đức và văn hoá.
- Tự hào là hiểu, giữ gìn và phát huy bằng hành động cụ thể.`,
  },

  // ======================= LỚP 8 =======================
  {
    ...base,
    id: "lib-g8-english-1",
    title: "Leisure time: verbs of liking + V-ing",
    bookName: "Tiếng Anh 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Unit 1: Leisure time",
    content: `# Leisure time: verbs of liking + V-ing

## Mục tiêu
- Dùng động từ chỉ sự yêu thích, không thích kèm danh động từ (V-ing).
- Nói về hoạt động giải trí của bản thân.

## Kiến thức trọng tâm
### 1. Động từ chỉ sự yêu thích
| Mức độ | Động từ |
| :--- | :--- |
| Rất thích | adore, love |
| Thích | like, enjoy, fancy |
| Không phiền | don't mind |
| Không thích | don't like, dislike |
| Ghét | hate, detest |

### 2. Cấu trúc
- **verb of liking + V-ing**: *I enjoy reading comics.* / *She doesn't mind doing housework.*
- **enjoy, fancy, don't mind, dislike, detest** chỉ đi với **V-ing**.
- **like, love, hate, prefer** đi được với **V-ing** hoặc **to + V**: *I like swimming.* = *I like to swim.*

## Ví dụ
- *My dad loves gardening at the weekend.*
- *Do you fancy going to the cinema tonight?*
- *Tom detests waiting for the bus.*

## Bài tập củng cố
1. Chọn đáp án đúng: *My sister enjoys (to make / making) crafts.*
   *(Đáp án: making.)*
2. Viết lại với nghĩa không đổi: *I like to cook.* → *I like ______.*
   *(Đáp án: cooking.)*
3. Hoàn thành câu nói về em: *In my free time, I don't mind ______.*

## Tóm tắt ghi nhớ
- enjoy / fancy / don't mind / dislike / detest + V-ing.
- like / love / hate / prefer + V-ing hoặc to V.`,
  },
  {
    ...base,
    id: "lib-g8-literature-1",
    title: "Truyện lịch sử: bối cảnh và nhân vật",
    bookName: "Ngữ văn 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Truyện lịch sử",
    content: `# Truyện lịch sử: bối cảnh và nhân vật

## Mục tiêu
- Nêu đặc điểm của truyện lịch sử: cốt truyện, bối cảnh, nhân vật, ngôn ngữ.
- Phân tích nhân vật lịch sử qua chi tiết lời nói, hành động.

## Kiến thức trọng tâm
### 1. Đặc điểm truyện lịch sử
- **Cốt truyện**: dựa trên sự kiện lịch sử có thật, kết hợp hư cấu của tác giả.
- **Bối cảnh**: thời đại, không gian lịch sử cụ thể (triều đại, trận đánh, năm tháng).
- **Nhân vật**: thường là người có thật trong lịch sử, được khắc hoạ qua lời nói, hành động, suy nghĩ.
- **Ngôn ngữ**: phù hợp với thời đại được kể (cách xưng hô, từ ngữ cổ).

### 2. Cách phân tích nhân vật
1. Tìm chi tiết về lời nói, hành động, suy nghĩ của nhân vật.
2. Nhận xét phẩm chất bộc lộ qua các chi tiết đó.
3. Liên hệ bối cảnh lịch sử để hiểu vì sao nhân vật hành động như vậy.

Ví dụ: hồi thứ mười bốn trong *Hoàng Lê nhất thống chí* (Ngô gia văn phái) khắc hoạ vua Quang Trung hành quân thần tốc, quyết đoán, biết dùng người.

## Bài tập củng cố
1. Yếu tố nào giúp người đọc nhận ra đây là truyện lịch sử, không phải truyện cổ tích?
   *(Gợi ý: sự kiện, nhân vật, thời gian có thật trong lịch sử.)*
2. Vì sao truyện lịch sử vẫn có hư cấu?
   *(Gợi ý: để câu chuyện sinh động, thể hiện cách nhìn của tác giả.)*
3. Chọn một nhân vật lịch sử em biết, nêu một hành động thể hiện phẩm chất của nhân vật đó.

## Tóm tắt ghi nhớ
- Truyện lịch sử: sự kiện thật + hư cấu, bối cảnh và nhân vật lịch sử.
- Phân tích nhân vật qua lời nói, hành động trong bối cảnh thời đại.`,
  },
  {
    ...base,
    id: "lib-g8-science-1",
    title: "Phản ứng hoá học và định luật bảo toàn khối lượng",
    bookName: "Khoa học tự nhiên 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Phản ứng hoá học",
    content: `# Phản ứng hoá học và định luật bảo toàn khối lượng

## Mục tiêu
- Nhận biết phản ứng hoá học qua dấu hiệu.
- Vận dụng định luật bảo toàn khối lượng để tính khối lượng chất.

## Kiến thức trọng tâm
### 1. Phản ứng hoá học
- Là quá trình biến đổi từ chất này thành chất khác.
- Chất ban đầu là **chất tham gia** (chất phản ứng); chất mới là **sản phẩm**.
- Dấu hiệu: có chất khí, chất kết tủa, đổi màu, toả nhiệt hoặc phát sáng.

### 2. Phương trình hoá học
Ví dụ: magnesium cháy trong oxygen:
$$2\\text{Mg} + \\text{O}_2 \\rightarrow 2\\text{MgO}$$

### 3. Định luật bảo toàn khối lượng
Trong một phản ứng hoá học, **tổng khối lượng các chất sản phẩm bằng tổng khối lượng các chất tham gia**.
$$m_{\\text{Mg}} + m_{\\text{O}_2} = m_{\\text{MgO}}$$
Vì trong phản ứng chỉ có liên kết giữa các nguyên tử thay đổi, số nguyên tử mỗi nguyên tố giữ nguyên.

## Ví dụ
Đốt 4,8 g magnesium với 3,2 g oxygen (vừa đủ). Khối lượng MgO tạo thành là $4{,}8 + 3{,}2 = 8$ (g).

## Bài tập củng cố
1. Hoà tan viên vitamin C sủi vào nước thấy có bọt khí. Đó có phải dấu hiệu phản ứng hoá học không?
   *(Đáp án: có, vì tạo ra chất khí mới.)*
2. Nung 10 g đá vôi tạo ra 5,6 g vôi sống và khí carbon dioxide. Tính khối lượng khí.
   *(Đáp án: $10 - 5{,}6 = 4{,}4$ g.)*
3. Trong phản ứng $2\\text{H}_2 + \\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O}$, chất nào là sản phẩm?
   *(Đáp án: $\\text{H}_2\\text{O}$.)*

## Tóm tắt ghi nhớ
- Phản ứng hoá học tạo ra chất mới.
- Tổng khối lượng chất tham gia = tổng khối lượng sản phẩm.`,
  },
  {
    ...base,
    id: "lib-g8-social-1",
    title: "Vị trí địa lí và phạm vi lãnh thổ Việt Nam",
    bookName: "Lịch sử và Địa lí 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Địa lí Việt Nam",
    content: `# Vị trí địa lí và phạm vi lãnh thổ Việt Nam

## Mục tiêu
- Trình bày đặc điểm vị trí địa lí và phạm vi lãnh thổ Việt Nam.
- Nêu ảnh hưởng của vị trí địa lí tới tự nhiên.

## Kiến thức trọng tâm
### 1. Vị trí địa lí
- Nằm ở rìa phía đông bán đảo Đông Dương, gần trung tâm khu vực Đông Nam Á.
- Nằm hoàn toàn trong vùng nhiệt đới bán cầu Bắc, trong khu vực gió mùa châu Á.
- Phía bắc giáp Trung Quốc, phía tây giáp Lào và Cam-pu-chia, phía đông và nam giáp Biển Đông.

### 2. Các điểm cực trên đất liền (gần đúng)
| Điểm cực | Địa điểm | Toạ độ |
| :--- | :--- | :--- |
| Bắc | Lũng Cú | khoảng 23°23'B |
| Nam | Đất Mũi (Cà Mau) | khoảng 8°34'B |
| Tây | A Pa Chải (Điện Biên) | khoảng 102°09'Đ |
| Đông | bán đảo Hòn Gốm (Khánh Hoà) | khoảng 109°24'Đ |

### 3. Phạm vi lãnh thổ
Gồm vùng đất (diện tích đất liền khoảng 331 nghìn km²), vùng biển và vùng trời.

### 4. Ảnh hưởng tới tự nhiên
Khí hậu nhiệt đới ẩm gió mùa, sinh vật phong phú, có nhiều tài nguyên khoáng sản; đồng thời chịu nhiều thiên tai như bão, lũ.

## Bài tập củng cố
1. Việt Nam nằm trong đới khí hậu nào?
   *(Đáp án: nhiệt đới, bán cầu Bắc.)*
2. Nêu tên ba quốc gia có chung đường biên giới trên đất liền với Việt Nam.
   *(Đáp án: Trung Quốc, Lào, Cam-pu-chia.)*
3. Vì sao Việt Nam thường chịu ảnh hưởng của bão?
   *(Gợi ý: giáp Biển Đông, nằm trong vùng nhiệt đới gió mùa.)*

## Tóm tắt ghi nhớ
- Rìa đông bán đảo Đông Dương, trong vùng nhiệt đới gió mùa.
- Lãnh thổ gồm vùng đất, vùng biển, vùng trời.`,
  },
  {
    ...base,
    id: "lib-g8-informatics-1",
    title: "Cấu trúc rẽ nhánh trong lập trình Scratch",
    bookName: "Tin học 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Lập trình trực quan",
    content: `# Cấu trúc rẽ nhánh trong lập trình Scratch

## Mục tiêu
- Hiểu cấu trúc rẽ nhánh dạng thiếu và dạng đủ.
- Viết được chương trình Scratch có câu lệnh "nếu… thì".

## Kiến thức trọng tâm
### 1. Điều kiện
Điều kiện là biểu thức chỉ nhận một trong hai giá trị **đúng** hoặc **sai**, ví dụ: điểm > 5, nhân vật chạm màu đỏ.

### 2. Hai dạng rẽ nhánh
| Dạng | Cách viết trong Scratch | Ý nghĩa |
| :--- | :--- | :--- |
| Thiếu | nếu ‹điều kiện› thì [lệnh] | Điều kiện đúng thì làm lệnh; sai thì bỏ qua |
| Đủ | nếu ‹điều kiện› thì [lệnh 1] nếu không thì [lệnh 2] | Đúng làm lệnh 1, sai làm lệnh 2 |

### 3. Ví dụ trò chơi
- nếu ‹chạm màu đỏ› thì [nói "Thua rồi!"] [dừng tất cả]
- nếu ‹điểm > 9› thì [nói "Xuất sắc!"] nếu không thì [nói "Cố lên!"]

## Bài tập củng cố
1. "Nếu trời mưa thì mang áo mưa" là rẽ nhánh dạng nào?
   *(Đáp án: dạng thiếu.)*
2. Viết khối lệnh: nếu số nhập vào chia hết cho 2 thì nói "Số chẵn", nếu không thì nói "Số lẻ".
   *(Gợi ý: dùng khối "nếu… thì… nếu không thì" với điều kiện ‹(số) chia lấy dư 2 = 0›.)*
3. Điều kiện "tuổi ≥ 12" với tuổi = 11 nhận giá trị gì?
   *(Đáp án: sai.)*

## Tóm tắt ghi nhớ
- Điều kiện chỉ đúng hoặc sai.
- Dạng thiếu: nếu… thì; dạng đủ: nếu… thì… nếu không thì.`,
  },
  {
    ...base,
    id: "lib-g8-civic-1",
    title: "Tự hào về truyền thống dân tộc Việt Nam",
    bookName: "Giáo dục công dân 8",
    grade: "Lớp 8",
    topic: "Học kì 1 · Giáo dục đạo đức",
    content: `# Tự hào về truyền thống dân tộc Việt Nam

## Mục tiêu
- Nêu được một số truyền thống tốt đẹp của dân tộc Việt Nam.
- Có việc làm phù hợp để giữ gìn, phát huy truyền thống.

## Kiến thức trọng tâm
### 1. Truyền thống tốt đẹp của dân tộc
- Yêu quê hương, đất nước; đoàn kết; nhân nghĩa.
- Cần cù, sáng tạo trong lao động; hiếu học; tôn sư trọng đạo; hiếu thảo.
- Truyền thống văn hoá: Tết cổ truyền, áo dài, dân ca, lễ hội, nghề thủ công.

### 2. Ý nghĩa
- Là nền tảng tinh thần, giúp dân tộc vượt qua khó khăn và phát triển.
- Góp phần tạo nên bản sắc riêng của người Việt Nam khi hội nhập.

### 3. Học sinh cần làm gì?
- Tìm hiểu và giới thiệu truyền thống của dân tộc.
- Chăm học, kính trọng thầy cô, giúp đỡ người gặp khó khăn.
- Phê phán việc chê bai, xuyên tạc truyền thống; chọn lọc khi tiếp nhận văn hoá nước ngoài.

## Bài tập củng cố
1. Kể ba truyền thống tốt đẹp của dân tộc Việt Nam.
2. Hành động quyên góp sách vở cho bạn vùng lũ thể hiện truyền thống nào?
   *(Gợi ý: tương thân tương ái, đoàn kết.)*
3. Có bạn cho rằng chỉ cần học theo trào lưu mới, không cần biết truyền thống. Em phản hồi thế nào?
   *(Gợi ý: tiếp thu cái mới nhưng giữ bản sắc; truyền thống giúp ta hiểu mình là ai.)*

## Tóm tắt ghi nhớ
- Truyền thống dân tộc: yêu nước, đoàn kết, hiếu học, cần cù, nhân nghĩa…
- Giữ gìn bằng hiểu biết và hành động hằng ngày.`,
  },

  // ======================= LỚP 9 =======================
  {
    ...base,
    id: "lib-g9-math-1",
    title: "Căn bậc hai và căn thức bậc hai",
    bookName: "Toán 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Căn bậc hai, căn bậc ba",
    content: `# Căn bậc hai và căn thức bậc hai

## Mục tiêu
- Tìm căn bậc hai, căn bậc hai số học của một số không âm.
- Tìm điều kiện xác định của căn thức và dùng hằng đẳng thức $\\sqrt{A^2} = |A|$.

## Kiến thức trọng tâm
### 1. Căn bậc hai
- Căn bậc hai của số $a \\ge 0$ là số $x$ sao cho $x^2 = a$.
- Số $a > 0$ có đúng hai căn bậc hai là $\\sqrt{a}$ và $-\\sqrt{a}$; số $0$ có một căn bậc hai là $0$; số âm không có căn bậc hai.
- $\\sqrt{a}$ (với $a \\ge 0$) gọi là **căn bậc hai số học** của $a$. Ví dụ: $\\sqrt{49} = 7$.

### 2. Căn thức bậc hai
- $\\sqrt{A}$ xác định (có nghĩa) khi $A \\ge 0$.
- Ví dụ: $\\sqrt{2x - 6}$ xác định khi $2x - 6 \\ge 0$, tức $x \\ge 3$.

### 3. Hằng đẳng thức
$$\\sqrt{A^2} = |A|$$
Ví dụ: $\\sqrt{(1 - \\sqrt{2})^2} = |1 - \\sqrt{2}| = \\sqrt{2} - 1$ (vì $\\sqrt{2} > 1$).

## Bài tập củng cố
1. Tìm các căn bậc hai của $81$.
   *(Đáp án: $9$ và $-9$.)*
2. Với giá trị nào của $x$ thì $\\sqrt{5 - x}$ xác định?
   *(Đáp án: $x \\le 5$.)*
3. Rút gọn $\\sqrt{(3 - \\sqrt{10})^2}$.
   *(Đáp án: $\\sqrt{10} - 3$, vì $\\sqrt{10} > 3$.)*

## Tóm tắt ghi nhớ
- $a > 0$ có hai căn bậc hai $\\pm\\sqrt{a}$; $\\sqrt{A}$ xác định khi $A \\ge 0$.
- $\\sqrt{A^2} = |A|$: nhớ xét dấu của $A$.`,
  },
  {
    ...base,
    id: "lib-g9-literature-1",
    title: "Văn nghị luận xã hội",
    bookName: "Ngữ văn 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Viết bài nghị luận về một vấn đề đời sống",
    content: `# Văn nghị luận xã hội

## Mục tiêu
- Nắm bố cục và yêu cầu của bài nghị luận về một vấn đề đời sống.
- Biết dùng luận điểm, lí lẽ, bằng chứng thuyết phục.

## Kiến thức trọng tâm
### 1. Nghị luận xã hội là gì?
Là bài văn bàn về một **hiện tượng đời sống** (ví dụ: nghiện mạng xã hội, bảo vệ môi trường) hoặc một **vấn đề tư tưởng, đạo lí** (ví dụ: lòng biết ơn, tinh thần tự học).

### 2. Bố cục
- **Mở bài**: giới thiệu vấn đề cần bàn.
- **Thân bài**: giải thích vấn đề → phân tích, chứng minh (biểu hiện, nguyên nhân, tác động) → bàn luận, mở rộng (phản bác ý kiến trái chiều) → giải pháp.
- **Kết bài**: khẳng định ý nghĩa, rút ra bài học cho bản thân.

### 3. Luận điểm, lí lẽ, bằng chứng
- **Luận điểm**: ý kiến chính của người viết.
- **Lí lẽ**: lập luận giải thích vì sao luận điểm đúng.
- **Bằng chứng**: số liệu, sự việc thật, tấm gương cụ thể.

## Ví dụ luận điểm
Vấn đề "Học sinh và thói quen đọc sách":
1. Đọc sách giúp mở rộng hiểu biết và nuôi dưỡng tâm hồn.
2. Thực trạng: nhiều bạn dành thời gian cho video ngắn hơn đọc sách.
3. Giải pháp: đặt mục tiêu 15 phút đọc mỗi ngày, lập câu lạc bộ đọc sách.

## Bài tập củng cố
1. Đề "Suy nghĩ về lòng biết ơn" thuộc loại nghị luận nào?
   *(Đáp án: nghị luận về vấn đề tư tưởng, đạo lí.)*
2. Tìm một bằng chứng cho luận điểm "Tự học giúp con người thành công".
   *(Gợi ý: một tấm gương tự học mà em biết, kèm việc làm cụ thể.)*
3. Lập dàn ý ngắn (3 ý thân bài) cho đề "Bảo vệ môi trường ở trường học".

## Tóm tắt ghi nhớ
- Hai dạng: hiện tượng đời sống và tư tưởng, đạo lí.
- Bài thuyết phục cần luận điểm rõ, lí lẽ chặt, bằng chứng thật.`,
  },
  {
    ...base,
    id: "lib-g9-science-1",
    title: "Động năng và thế năng",
    bookName: "Khoa học tự nhiên 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Năng lượng cơ học",
    content: `# Động năng và thế năng

## Mục tiêu
- Viết và vận dụng công thức tính động năng, thế năng trọng trường.
- Giải thích sự chuyển hoá giữa động năng và thế năng.

## Kiến thức trọng tâm
### 1. Động năng
Năng lượng vật có được do chuyển động (sách giáo khoa kí hiệu là Wđ, ở đây viết $W_d$):
$$W_d = \\dfrac{1}{2} m v^2$$
($W_d$: J; $m$: kg; $v$: m/s). Vật càng nặng, chạy càng nhanh thì động năng càng lớn.

### 2. Thế năng trọng trường
Năng lượng vật có được do ở độ cao so với mặt đất (chọn làm mốc):
$$W_t = P \\cdot h = 10 \\cdot m \\cdot h$$
($P$: trọng lượng, N; $h$: độ cao, m).

### 3. Cơ năng
Cơ năng = động năng + thế năng. Khi vật rơi, thế năng giảm, động năng tăng (bỏ qua sức cản không khí thì cơ năng không đổi).

## Ví dụ
- Quả bóng 0,5 kg bay với tốc độ 4 m/s: $W_d = \\dfrac{1}{2} \\cdot 0{,}5 \\cdot 4^2 = 4$ J.
- Thùng hàng 2 kg đặt trên kệ cao 3 m: $W_t = 10 \\cdot 2 \\cdot 3 = 60$ J.

## Bài tập củng cố
1. Xe đạp và người có khối lượng 60 kg, đi với tốc độ 5 m/s. Tính động năng.
   *(Đáp án: $\\dfrac{1}{2} \\cdot 60 \\cdot 25 = 750$ J.)*
2. Một quả táo 0,2 kg ở độ cao 2,5 m. Tính thế năng trọng trường.
   *(Đáp án: $10 \\cdot 0{,}2 \\cdot 2{,}5 = 5$ J.)*
3. Khi quả táo rơi xuống, năng lượng chuyển hoá thế nào?
   *(Đáp án: thế năng giảm dần, động năng tăng dần.)*

## Tóm tắt ghi nhớ
- $W_d = \\dfrac{1}{2} m v^2$; $W_t = 10mh$.
- Cơ năng = động năng + thế năng.`,
  },
  {
    ...base,
    id: "lib-g9-social-1",
    title: "Dân số và phân bố dân cư Việt Nam",
    bookName: "Lịch sử và Địa lí 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Địa lí dân cư Việt Nam",
    content: `# Dân số và phân bố dân cư Việt Nam

## Mục tiêu
- Trình bày đặc điểm dân số và sự phân bố dân cư Việt Nam.
- Nêu được nguyên nhân và ảnh hưởng của sự phân bố dân cư.

## Kiến thức trọng tâm
### 1. Dân số
- Việt Nam có số dân đông: đã **vượt 100 triệu người** (năm 2023).
- Có **54 dân tộc**; dân tộc Kinh chiếm khoảng 85% dân số.
- Cơ cấu dân số đang trong thời kì "dân số vàng" nhưng có xu hướng già hoá.

### 2. Phân bố dân cư
- Mật độ dân số cao (khoảng 300 người/km²) và **phân bố không đều**:
  - Đông đúc ở đồng bằng, ven biển và các đô thị lớn (Đồng bằng sông Hồng có mật độ cao nhất).
  - Thưa thớt ở vùng núi, trung du (Tây Nguyên, Tây Bắc).
- Phần lớn dân cư sống ở nông thôn; tỉ lệ dân thành thị đang tăng (khoảng 38%).

### 3. Nguyên nhân và ảnh hưởng
- Nguyên nhân: điều kiện tự nhiên (đất, nước, khí hậu), lịch sử khai thác lãnh thổ, trình độ phát triển kinh tế.
- Ảnh hưởng: nơi quá đông gây sức ép việc làm, nhà ở, môi trường; nơi thưa thiếu lao động để khai thác tài nguyên.

## Bài tập củng cố
1. Vùng nào có mật độ dân số cao nhất nước ta?
   *(Đáp án: Đồng bằng sông Hồng.)*
2. Vì sao dân cư tập trung đông ở đồng bằng?
   *(Gợi ý: địa hình bằng phẳng, đất màu mỡ, giao thông thuận lợi, kinh tế phát triển.)*
3. Nêu một biện pháp giúp phân bố dân cư hợp lí hơn.
   *(Ví dụ: phát triển kinh tế, tạo việc làm ở miền núi.)*

## Tóm tắt ghi nhớ
- Dân số đông (trên 100 triệu), 54 dân tộc.
- Phân bố không đều: đông ở đồng bằng, ven biển; thưa ở miền núi.`,
  },
  {
    ...base,
    id: "lib-g9-informatics-1",
    title: "Hàm COUNTIF và SUMIF trong bảng tính",
    bookName: "Tin học 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Ứng dụng tin học: bảng tính nâng cao",
    content: `# Hàm COUNTIF và SUMIF trong bảng tính

## Mục tiêu
- Dùng hàm COUNTIF để đếm ô thoả mãn điều kiện.
- Dùng hàm SUMIF để tính tổng có điều kiện.

## Kiến thức trọng tâm
### 1. Hàm COUNTIF
- Cú pháp: **=COUNTIF(vùng, điều kiện)**
- Đếm số ô trong *vùng* thoả *điều kiện*.
- Ví dụ: =COUNTIF(C2:C40,">=8") đếm số bạn có điểm từ 8 trở lên.

### 2. Hàm SUMIF
- Cú pháp: **=SUMIF(vùng điều kiện, điều kiện, vùng tính tổng)**
- Cộng các ô trong *vùng tính tổng* ở những hàng mà *vùng điều kiện* thoả *điều kiện*.
- Ví dụ: =SUMIF(B2:B20,"Sách",D2:D20) tính tổng tiền các khoản chi có loại là "Sách".

### 3. Viết điều kiện
- So sánh số: ">=8", "<5", "=10".
- Văn bản: "Nam", "Sách" (không phân biệt chữ hoa, chữ thường).
- Điều kiện luôn đặt trong dấu nháy kép.

## Bài tập củng cố
1. Cột D từ D2 đến D30 ghi giới tính "Nam"/"Nữ". Viết công thức đếm số học sinh nữ.
   *(Đáp án: =COUNTIF(D2:D30,"Nữ").)*
2. Cột B ghi tên tháng, cột C ghi số tiền tiết kiệm. Viết công thức tính tổng tiền tháng 9.
   *(Đáp án: =SUMIF(B2:B13,"Tháng 9",C2:C13).)*
3. =COUNTIF(E2:E40,"<5") cho kết quả 3 nghĩa là gì?
   *(Đáp án: có 3 bạn điểm dưới 5.)*

## Tóm tắt ghi nhớ
- COUNTIF: đếm theo điều kiện; SUMIF: cộng theo điều kiện.
- Điều kiện đặt trong dấu nháy kép.`,
  },
  {
    ...base,
    id: "lib-g9-civic-1",
    title: "Sống có lí tưởng",
    bookName: "Giáo dục công dân 9",
    grade: "Lớp 9",
    topic: "Học kì 1 · Giáo dục đạo đức",
    content: `# Sống có lí tưởng

## Mục tiêu
- Hiểu lí tưởng sống là gì và ý nghĩa của sống có lí tưởng.
- Xác định được lí tưởng sống và kế hoạch phấn đấu của bản thân.

## Kiến thức trọng tâm
### 1. Lí tưởng sống
Là **mục đích sống tốt đẹp** mà mỗi người hướng tới và phấn đấu thực hiện, phù hợp với lợi ích của bản thân và xã hội.

### 2. Ý nghĩa
- Giúp con người có định hướng, động lực vượt qua khó khăn.
- Người sống có lí tưởng được mọi người tôn trọng và có ích cho cộng đồng.

### 3. Lí tưởng của học sinh hôm nay
- Học tập tốt, rèn luyện phẩm chất và kĩ năng để trở thành người có ích.
- Tích cực tham gia hoạt động tập thể, tình nguyện, bảo vệ môi trường.
- Phê phán lối sống thiếu mục đích, chạy theo hưởng thụ.

## Bài tập củng cố
1. Bạn Minh muốn trở thành bác sĩ để chữa bệnh cho người dân vùng cao. Đó có phải lí tưởng sống không?
   *(Gợi ý: có, vì là mục đích tốt đẹp, có ích cho xã hội.)*
2. Nêu ba việc em làm ngay trong học kì này để tiến gần mục tiêu của mình.
3. Có ý kiến: "Lí tưởng là chuyện của người lớn." Em nghĩ sao?
   *(Gợi ý: học sinh cũng cần mục tiêu để định hướng việc học và rèn luyện.)*

## Tóm tắt ghi nhớ
- Lí tưởng sống: mục đích tốt đẹp, có ích cho bản thân và xã hội.
- Thực hiện lí tưởng bằng kế hoạch học tập, rèn luyện cụ thể.`,
  },
];
