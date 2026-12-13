---
id: toan-9-1-item-031
title: Tính chiều cao và xác định khoảng cách
nguon: gemini
timanh: measuring tree height; distance calculation math
images:
  - Tree height measuring-1.png | Sơ đồ đo chiều cao cây xanh bằng giác kế theo góc ngắm và khoảng cách
  - Mountain height by triangulation.svg | Sơ đồ tính chiều cao ngọn núi bằng phương pháp đo đạc tam giác lượng giác
  - Mountain height by triangulation.png | Hình vẽ minh họa cách xác định chiều cao đỉnh núi từ hai góc ngắm
  - Distance by triangulation.svg | Sơ đồ xác định khoảng cách tới một điểm ở xa nhờ hai góc đo
  - Distance by triangulation AB.svg | Hình vẽ tam giác xác định khoảng cách từ đoạn thẳng AB tới điểm mục tiêu
  - Distance by triangulation.png | Hình vẽ minh họa phép đo khoảng cách gián tiếp bằng phương pháp tam giác
  - Triangulation method.png | Sơ đồ đo khoảng cách tới vật thể dựa vào góc nhìn tại hai vị trí
  - Triangulation scheme.svg | Hình vẽ mạng lưới tam giác đo khoảng cách giữa các mốc trên mặt đất
  - Triangulation.svg | Sơ đồ tam giác với các góc và cạnh đáy dùng để tính khoảng cách
  - VermessungEbene.svg | Hình vẽ đo đạc khoảng cách trên mặt phẳng bằng các góc và tam giác
videos:
  - 0ICyuzJmLzA | Tính chiều cao và xác định khoảng cách, HĐTHTN KNTT (Giáo án SGK thống nhất).
  - 2WO87Dc7lvA | Đo chiều cao tòa nhà không cần trèo lên (Lớp Học Trực Quan).
---
## Mục tiêu
- Biết cách áp dụng tỉ số lượng giác của góc nhọn để tính chiều cao của một vật thể ngoài thực tế.
- Rèn luyện kỹ năng xác định khoảng cách giữa hai điểm không thể đo trực tiếp bằng thước dây.

## Kiến thức cần nhớ
Khi em đứng ở sân trường và muốn biết ngọn cây cao bao nhiêu mà không thể trèo lên tận đỉnh, em có thể dùng kiến thức toán học để giải quyết bài toán này một cách nhanh chóng. 
- Đo góc nâng: Em dùng giác kế để đo góc tạo bởi tầm nhìn của em hướng lên đỉnh cây và phương nằm ngang.
- Đo khoảng cách: Em dùng thước dây đo khoảng cách từ chỗ em đứng chân đến gốc cây.
- Áp dụng hệ thức lượng trong tam giác vuông: Chiều cao cây tính bằng công thức $\text{Chiều cao} = \text{Khoảng cách} \times \tan(\text{góc nâng}) + \text{chiều cao từ mắt đến mặt đất}$.
- Xác định khoảng cách giữa hai điểm: Ta dùng định lý Pythagore hoặc các hệ thức lượng trong tam giác vuông, tam giác thường để tính toán dựa trên các đoạn thẳng đã đo được trên mặt đất.

## Ví dụ
**Ví dụ 1.** Em đứng cách gốc cột cờ $10\text{ m}$ và dùng giác kế đo được góc nâng từ mắt em nhìn lên đỉnh cột cờ bằng $40^\circ$. Biết khoảng cách từ mắt đến mặt đất là $1,5\text{ m}$. Tính chiều cao cột cờ.
Bước 1. Vẽ sơ đồ tam giác vuông mô tả bài toán với cạnh kề bằng $10\text{ m}$ và góc nhọn bằng $40^\circ$.
Bước 2. Tính độ cao từ mắt lên đỉnh cột cờ bằng công thức $h' = 10 \times \tan(40^\circ) \approx 10 \times 0,839 = 8,39\text{ m}$.
Bước 3. Cộng thêm chiều cao từ mắt đến mặt đất để có tổng chiều cao cột cờ là $h = 8,39 + 1,5 = 9,89\text{ m}$.

## Dễ nhầm
- Quên không cộng thêm phần chiều cao từ mắt đến mặt đất khi dùng giác kế.
- Nhầm lẫn giữa hàm số $\sin$, $\cos$ và $\tan$ khi lập tỉ số lượng giác trong tam giác vuông.

## Tóm tắt
- Đo đạc thực tế kết hợp với tỉ số lượng giác giúp tính chiều cao và khoảng cách dễ dàng.
- Cần chú ý đơn vị đo và độ chính xác của góc đo bằng giác kế.

## Câu hỏi
1. Em đứng cách thân cây $15\text{ m}$ và đo góc nâng từ mắt đến đỉnh cây là $30^\circ$, biết mắt cách đất $1,2\text{ m}$. Chiều cao của cây tính theo công thức nào dưới đây?
A. $15 \cdot \cos(30^\circ) + 1,2$
B. $15 \cdot \tan(30^\circ) + 1,2$
C. $15 \cdot \sin(30^\circ) + 1,2$
D. $15 \cdot \cot(30^\circ) + 1,2$
Đáp án: B
Giải thích: Chiều cao cây được tính bằng tích của khoảng cách từ vị trí đứng đến gốc cây nhân với tang của góc nâng, sau đó cộng thêm chiều cao từ mắt đến mặt đất, tức là $15 \cdot \tan(30^\circ) + 1,2$.

2. Một bạn học sinh đo góc tạo bởi tia nắng mặt trời và mặt đất là $55^\circ$ khi bóng của cột đèn trên mặt đất dài $4\text{ m}$. Chiều cao cột đèn là bao nhiêu?
A. $4 \cdot \tan(55^\circ)$
B. $4 \cdot \cot(55^\circ)$
C. $4 \cdot \sin(55^\circ)$
D. $4 \cdot \cos(55^\circ)$
Đáp án: A
Giải thích: Cột đèn, mặt đất và tia nắng tạo thành một tam giác vuông có cạnh kề bằng $4\text{ m}$ và góc nhọn bằng $55^\circ$. Chiều cao cột đèn là cạnh đối, tính bằng tích cạnh kề với $\tan(55^\circ)$, tức là $4 \cdot \tan(55^\circ)$.

3. Để đo khoảng cách giữa hai điểm $A$ và $B$ ở hai bên một hồ nước mà không đi qua được, em xác định một điểm $C$ sao cho tam giác $ABC$ vuông tại $A$. Đo được cạnh $AC = 30\text{ m}$ và góc $C = 40^\circ$. Khoảng cách $AB$ tính theo công thức nào?
A. $30 \cdot \tan(40^\circ)$
B. $30 \cdot \cos(40^\circ)$
C. $30 \cdot \sin(40^\circ)$
D. $30 \cdot \cot(40^\circ)$
Đáp án: A
Giải thích: Trong tam giác vuông $ABC$ vuông tại $A$, cạnh $AB$ là cạnh đối với góc $C$, cạnh $AC$ là cạnh kề. Ta có $AB = AC \cdot \tan(C) = 30 \cdot \tan(40^\circ)$.

4. Khi sử dụng giác kế để đo góc nâng, vị trí đặt mắt của người đo cần được tính toán như thế nào đối với kết quả cuối cùng?
A. Không cần quan tâm vì chiều cao này rất nhỏ so với chiều cao vật thể.
B. Trừ đi chiều cao từ mắt đến mặt đất sau khi tính xong chiều cao phần trên.
C. Cộng thêm chiều cao từ mắt đến mặt đất vào kết quả tính được của tam giác vuông.
D. Thay thế hoàn toàn cho chiều dài của cạnh kề trong tam giác vuông đo đạc.
Đáp án: C
Giải thích: Khi dùng giác kế, tam giác vuông chỉ tính phần chiều cao từ tầm mắt trở lên đỉnh vật thể. Do đó, em phải cộng thêm khoảng cách từ mắt xuống mặt đất để có tổng chiều cao thực tế.
