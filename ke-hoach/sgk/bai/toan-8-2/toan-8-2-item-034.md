---
id: toan-8-2-item-034
title: Ứng dụng định lí Thalès, định lí Pythagore và tam giác đồng dạng để đo chiều cao, khoảng cách
checked: yes
nguon: gemini
timanh: measuring tree height using shadow; using triangle similarity outdoors
images:
  - Yosemite National Park (CA, USA), Mariposa Grove of Giant Sequoias, Grizzly Giant -- 2022 -- 2758.jpg | Cây cổ thụ cao lớn trong rừng gợi ý bài toán đo chiều cao gián tiếp.
  - Yosemite National Park (CA, USA), Mariposa Grove of Giant Sequoias -- 2022 -- 2738.jpg | Khu rừng với những cây cổ thụ cao lớn phục vụ cho việc đo đạc thực tế.
  - Yosemite National Park (California, USA), Mariposa Grove of Giant Sequoias -- 2012 -- 4587.jpg | Những thân cây to lớn vươn cao tạo tình huống thực tế để tính toán chiều cao.
  - Bonn, Sterntor -- 2020 -- 6505.jpg | Cây lớn đứng cạnh công trình là bài toán thực tế đo chiều cao bằng hình học.
  - College of Human Sciences Building at Texas Tech.jpg | Khuân viên trường học có cây xanh giúp học sinh áp dụng kiến thức đo đạc.
  - Grabill - Deadwood Central RR Engineer Corps-2.jpg | Nhóm kỹ sư dùng dụng cụ đo đạc ngoài trời liên quan đến định lý hình học.
  - Grabill - Deadwood Central RR Engineer Corps-1.jpg | Các kỹ sư tiến hành đo đạc với dụng cụ chuyên dụng ngoài thực địa.
videos:
  - FzEG52BEK8c | Định lí Pythagore và ứng dụng, Bài 35 KNTT (VietJack Tiểu học & THCS).
  - 4Eequpqx7zs | Định lí Ta-lét thuận, đảo và hệ quả (Thầy Lê Ngọc Diên).
---
## Mục tiêu
- Vận dụng định lí Thalès, định lí Pythagore và tam giác đồng dạng để giải quyết bài toán thực tế.
- Rèn luyện kỹ năng đo đạc và tính toán khoảng cách không thể đo trực tiếp.

## Kiến thức cần nhớ
Em muốn tính chiều cao của một cái cây lớn mà không thể trèo lên đỉnh để đo trực tiếp thì phải làm thế nào? Em có thể áp dụng các kiến thức hình học đã học như định lí Thalès, định lí Pythagore và các trường hợp đồng dạng của tam giác để tính toán gián tiếp thông qua bóng nắng hoặc các dụng cụ đo đạc đơn giản ngoài trời.

- Đo chiều cao bằng bóng nắng: Dựa vào tỉ số đồng dạng giữa tam giác tạo bởi cây với bóng của nó và tam giác tạo bởi một cái cọc với bóng của cọc ở cùng một thời điểm trong ngày.
- Đo khoảng cách bằng tam giác đồng dạng: Tạo ra các tam giác đồng dạng có chứa đoạn thẳng cần tính và các đoạn thẳng dễ đo đạc.
- Đo chiều cao bằng dụng cụ phản chiếu hoặc thước ngắm: Sử dụng tính chất của tam giác đồng dạng để tính chiều cao của vật thể cao lớn.
**Đo khoảng cách qua ao, qua hồ.** Muốn tìm $AB$ khi giữa $A$ và $B$ là ao. Chọn điểm $C$ trên đất liền để đo được $CA$ và $CB$. Lấy $D$ trên $CA$ và $E$ trên $CB$ sao cho $\frac{CD}{CA}=\frac{CE}{CB}=\frac1k$ (ví dụ lấy trung điểm). Hai tam giác $CDE$ và $CAB$ đồng dạng theo tỉ số $\frac1k$, nên $AB=k\cdot DE$. Đoạn $DE$ nằm trên đất liền nên đo được.

**Đo bề rộng sông.** Gọi $B$ là một cây ở bờ bên kia, $A$ là điểm đối diện bên này. Kẻ $AC$ dọc bờ vuông góc với $AB$. Chọn $D$ trên $AC$, đóng cọc $E$ sao cho $CE\perp AC$ và $B,D,E$ thẳng hàng. Hai tam giác vuông $ABD$ và $CED$ đồng dạng (hai góc nhọn đối đỉnh bằng nhau), suy ra $\frac{AB}{CE}=\frac{AD}{CD}$.

**Dùng định lí Pythagore.** Khi có thể đi theo hai hướng vuông góc, khoảng cách thẳng giữa hai điểm là cạnh huyền của tam giác vuông.

## Ví dụ
**Ví dụ 1.** Em muốn đo chiều cao $h$ của một cột đèn. Tại cùng một thời điểm, một cái cọc dài $1,5\text{ m}$ cắm vuông góc với mặt đất có bóng dài $1\text{ m}$, còn bóng của cột đèn dài $4\text{ m}$. Tính chiều cao của cột đèn.
Bước 1. Xác định tỉ số đồng dạng giữa tam giác tạo bởi cột đèn và tam giác tạo bởi cái cọc dựa vào ánh sáng mặt trời.
Bước 2. Lập tỉ lệ thức $h / 4 = 1,5 / 1$ rồi tính ra $h = 6\text{ m}$.
**Ví dụ 2.** Hai điểm $A$ và $B$ nằm hai phía một ao. Chọn $C$ ngoài ao, $D$ là trung điểm $CA$, $E$ là trung điểm $CB$. Đo được $DE=22$ m. Tính $AB$.
- $\frac{CD}{CA}=\frac{CE}{CB}=\frac12$ và góc $C$ chung nên $\triangle CDE\backsim\triangle CAB$ theo tỉ số $\frac12$.
- Vậy $AB=2\cdot DE=2\cdot22=44$ m.
**Ví dụ 3.** Đo bề rộng sông theo cách trên. Biết $AD=20$ m, $DC=10$ m, $CE=15$ m. Tính $AB$.
- $\triangle ABD\backsim\triangle CED$ nên $\frac{AB}{CE}=\frac{AD}{CD}$, tức $\frac{AB}{15}=\frac{20}{10}=2$.
- Suy ra $AB=30$ m.
**Ví dụ 4.** Từ $A$ đi thẳng về phía đông $60$ m tới $C$, rẽ vuông góc về phía bắc $80$ m tới $B$. Khoảng cách $AB$ qua ao bằng bao nhiêu?
- Tam giác $ACB$ vuông tại $C$: $AB^2=60^2+80^2=3600+6400=10000$.
- Vậy $AB=100$ m.

## Dễ nhầm
- Quên đổi các đại lượng về cùng một đơn vị đo trước khi tính toán.
- Nhầm lẫn các cạnh tương ứng của hai tam giác đồng dạng.

## Tóm tắt
- Sử dụng tam giác đồng dạng để đo chiều cao và khoảng cách thực tế.
- Cần đo đạc chính xác các đoạn thẳng phụ trợ để áp dụng vào công thức tính.

## Câu hỏi
1. Em dùng một cái cọc cao $2\text{ m}$ cắm vuông góc xuống đất, bóng của cọc dài $1,5\text{ m}$. Cùng lúc đó, bóng của tòa nhà dài $12\text{ m}$. Chiều cao của tòa nhà là bao nhiêu?
A. $16\text{ m}$
B. $15\text{ m}$
C. $18\text{ m}$
D. $14\text{ m}$
Đáp án: A
Giải thích: Tỉ số giữa chiều cao tòa nhà và chiều cao cọc bằng tỉ số giữa bóng của tòa nhà và bóng của cọc. Gọi chiều cao tòa nhà là $h$, ta có $h / 2 = 12 / 1,5$, suy ra $h = (12 \cdot 2) / 1,5 = 16\text{ m}$.

2. Để đo khoảng cách giữa hai điểm $A$ và $B$ ở hai bên một hồ nước, em dựng các mốc phụ và tạo ra tam giác $ABC$ đồng dạng với tam giác nhỏ $ADE$ mà em đo được. Nếu tỉ số đồng dạng là $3$, cạnh $AD$ đo được $5\text{ m}$ thì khoảng cách $AB$ là bao nhiêu?
A. $15\text{ m}$
B. $20\text{ m}$
C. $10\text{ m}$
D. $25\text{ m}$
Đáp án: A
Giải thích: Hai tam giác $ABC$ và $ADE$ đồng dạng theo tỉ số $3$, cạnh $AB$ ứng với cạnh $AD$ nên $AB = 3 \cdot 5 = 15\text{ m}$.

3. Em dùng định lí Pythagore để tính khoảng cách từ chân thang đến tường. Biết chiều dài chiếc thang là $5\text{ m}$ và chân thang đặt cách tường $3\text{ m}$. Chiều cao bức tường mà thang chạm tới là bao nhiêu?
A. $4\text{ m}$
B. $3\text{ m}$
C. $2\text{ m}$
D. $5\text{ m}$
Đáp án: A
Giải thích: Áp dụng định lí Pythagore trong tam giác vuông tạo bởi thang, tường và mặt đất, chiều cao $h$ tính bằng căn bậc hai của bình phương cạnh huyền trừ đi bình phương cạnh góc vuông còn lại. Ta có $h = \sqrt{5^2 - 3^2} = \sqrt{25 - 9} = \sqrt{16} = 4\text{ m}$.

4. Khi ứng dụng định lí Thalès để đo chiều cao một cái cây, em cần đo những yếu tố nào trước tiên trên thực tế?
A. Đo chiều cao cây và chiều rộng gốc cây
B. Đo chiều dài bóng của cây và bóng của cọc
C. Đo khoảng cách từ em đứng đến gốc cây
D. Đo góc nghiêng của thân cây so với mặt đất
Đáp án: B
Giải thích: Khi đo chiều cao bằng bóng nắng theo định lí Thalès và tam giác đồng dạng, ta cần đo chiều dài bóng của cây và bóng của cọc đặt thẳng đứng ở cùng một thời điểm.
5. Hai điểm $A$, $B$ nằm hai phía ao. $D$, $E$ là trung điểm của $CA$, $CB$ và $DE=18$ m. Khoảng cách $AB$ là bao nhiêu?
A. $9$ m
B. $36$ m
C. $54$ m
D. $18$ m
Đáp án: B
Giải thích: Tam giác $CDE$ đồng dạng với $CAB$ theo tỉ số $\frac12$ nên $AB=2DE=36$ m.
6. Từ $A$ đi $60$ m về phía đông tới $C$, rồi đi $80$ m về phía bắc tới $B$ (đường đi vuông góc). Khoảng cách thẳng $AB$ là bao nhiêu?
A. $140$ m
B. $20$ m
C. $100$ m
D. $70$ m
Đáp án: C
Giải thích: $AB=\sqrt{60^2+80^2}=\sqrt{10000}=100$ m.
