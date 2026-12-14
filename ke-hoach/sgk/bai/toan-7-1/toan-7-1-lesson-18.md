---
id: toan-7-1-lesson-18
title: Biểu đồ hình quạt tròn
images:
  - Pie-chart.svg | Bốn phần có tỉ lệ 6%, 31%, 44% và 19%. Phần màu vàng lớn nhất nhưng vẫn nhỏ hơn nửa hình tròn.
  - Piechart.svg | Biểu đồ hình quạt tròn chia nhiều phần
  - 100% pie chart.svg | Biểu đồ hình quạt tròn đầy một vòng
videos:
  - D6T7lXRiBx8 | Đọc tỉ lệ trên biểu đồ hình quạt tròn và liên hệ với toàn bộ dữ liệu.
  - hUbkLt-A4Ik | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-7-tap-mot.4714106181
---
## Mục tiêu
- Đọc chú giải, xác định tỉ lệ từng nhóm trên biểu đồ hình quạt tròn.
- Tính số lượng từ tỉ lệ và hoàn thiện biểu đồ đã chia phần.

## Kiến thức cần nhớ
Giả sử mỗi học sinh chọn đúng một câu lạc bộ. Toàn bộ học sinh được biểu diễn bằng một hình tròn, mỗi câu lạc bộ ứng với một hình quạt. Nhóm càng đông thì phần hình tròn tương ứng càng lớn.

**Đọc biểu đồ.** Trước tiên đọc tiêu đề để biết hình tròn đại diện cho tập hợp nào. Ghép màu hoặc kí hiệu của từng phần với chú giải. Đọc tỉ lệ ghi trên hình và kiểm tra tổng. Nếu các nhóm không trùng nhau và đã bao quát toàn bộ dữ liệu, tổng tỉ lệ trước khi làm tròn là $100\%$.

**Tính số lượng.** Nếu có tất cả $N$ đối tượng, nhóm chiếm $p\%$ có $N\cdot\frac p{100}$ đối tượng. Muốn làm ngược lại, chia số lượng của nhóm cho tổng rồi nhân với $100\%$.

**Hoàn thiện hình.** Nếu hình tròn chia sẵn thành 20 phần bằng nhau thì mỗi phần ứng với $100\%:20=5\%$. Tô các phần liền nhau cho cùng một nhóm rồi ghi tỉ lệ, chú giải và tiêu đề.

**Dùng Excel hoặc Google Sheets để vẽ biểu đồ.**

- Nhập bảng: cột A ghi tên nhóm hoặc mốc thời gian, cột B ghi số liệu. Dòng đầu là tiêu đề cột.
- Bôi đen bảng, chọn Insert (Chèn) rồi Chart (Biểu đồ). Với biểu đồ quạt tròn, chọn Pie chart. Với biểu đồ đoạn thẳng, chọn Line chart.
- Bật nhãn dữ liệu để hiện phần trăm trên từng hình quạt. Đặt tiêu đề và kiểm tra chú giải.
- Muốn tính tỉ lệ, đặt công thức chia số liệu của mỗi nhóm cho tổng, rồi định dạng ô theo phần trăm.

**Hoạt động khảo sát trong lớp.** Chọn một câu hỏi như “Môn học yêu thích nhất của em là gì?”, mỗi bạn chọn một môn. Ghi số phiếu, lập bảng, tính tỉ lệ rồi vẽ biểu đồ quạt tròn. Nếu khảo sát lặp lại theo tuần thì vẽ biểu đồ đoạn thẳng để xem thay đổi.

## Ví dụ
**Ví dụ 1.** Dùng hình minh họa để biểu diễn giả định 200 lượt chọn. Có bao nhiêu lượt thuộc nhóm màu vàng và nhóm màu đỏ?

- Màu vàng chiếm $44\%$, tương ứng $200\cdot0{,}44=88$ lượt.
- Màu đỏ chiếm $31\%$, tương ứng $200\cdot0{,}31=62$ lượt.
- Hai nhóm có $88+62=150$ lượt, đúng bằng $75\%$ tổng số.

**Ví dụ 2.** Trong 40 chậu cây có 12 chậu hoa, 18 chậu rau, còn lại là cây cảnh. Biểu diễn trên hình tròn chia sẵn 20 phần đều nhau.

- Số chậu cây cảnh là $40-12-18=10$. Tỉ lệ ba nhóm lần lượt là $30\%,45\%,25\%$.
- Mỗi phần ứng với hai chậu. Tô lần lượt 6, 9 và 5 phần. Kiểm tra $6+9+5=20$.

**Ví dụ 3.** Lớp có 40 bạn chọn môn yêu thích: Toán 10, Ngữ văn 8, Tiếng Anh 12, Khoa học tự nhiên 6, môn khác 4. Tính tỉ lệ và góc ở tâm.

- Tổng $10+8+12+6+4=40$. Tỉ lệ lần lượt là $25\%$, $20\%$, $30\%$, $15\%$, $10\%$, cộng lại là $100\%$.
- Góc ở tâm là $90^\circ$, $72^\circ$, $108^\circ$, $54^\circ$, $36^\circ$. Tổng các góc bằng $360^\circ$.
- Trong bảng tính, chỉ cần nhập số phiếu rồi chọn Pie chart, phần mềm tự chia hình quạt.

## Dễ nhầm
- Nhóm lớn nhất có thể chiếm dưới $50\%$.
- Khi hai biểu đồ có tổng số khác nhau, tỉ lệ lớn hơn chưa chắc ứng với số lượng lớn hơn.

## Tóm tắt
- Cả hình tròn biểu diễn $100\%$.
- Dùng chú giải để nhận diện từng nhóm.
- Nhân tổng số với tỉ lệ để tìm số lượng.

## Câu hỏi
1. Ba nhóm chiếm $22\%$, $48\%$ và phần còn lại. Nhóm cuối chiếm bao nhiêu?
A. $26\%$
B. $30\%$
C. $52\%$
D. $70\%$
Đáp án: B
Giải thích: $100\%-22\%-48\%=30\%$.

2. Nhóm chiếm $15\%$ của 80 bạn có bao nhiêu bạn?
A. 8
B. 15
C. 20
D. 12
Đáp án: D
Giải thích: $80\cdot0{,}15=12$.

3. Một phần tư hình tròn biểu diễn tỉ lệ nào?
A. $25\%$
B. $4\%$
C. $40\%$
D. $75\%$
Đáp án: A
Giải thích: $100\%:4=25\%$.

4. Hình tròn chia thành 20 phần bằng nhau. Muốn biểu diễn $35\%$ cần tô mấy phần?
A. 5
B. 6
C. 7
D. 8
Đáp án: C
Giải thích: Mỗi phần bằng $5\%$, nên cần $35:5=7$ phần.

5. Trong khảo sát 40 bạn, có 12 bạn chọn Tiếng Anh. Phần trăm của nhóm này là bao nhiêu?
A. $10\%$
B. $15\%$
C. $25\%$
D. $30\%$
Đáp án: D
Giải thích: $\frac{12}{40}=0{,}3=30\%$.

6. Muốn vẽ nhiệt độ trung bình mỗi tháng trong năm bằng Excel hoặc Google Sheets, nên chọn loại biểu đồ nào?
A. Biểu đồ quạt tròn (Pie)
B. Biểu đồ đường, tức đoạn thẳng (Line)
C. Bảng tên học sinh
D. Sơ đồ tổ chức
Đáp án: B
Giải thích: Dữ liệu theo thời gian, cần nối các điểm để thấy xu hướng.
