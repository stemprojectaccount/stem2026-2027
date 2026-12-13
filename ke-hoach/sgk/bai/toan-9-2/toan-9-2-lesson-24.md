---
id: toan-9-2-lesson-24
title: Bảng tần số, tần số tương đối ghép nhóm và biểu đồ
nguon: gemini
timanh: grouped frequency table; statistical chart
images:
  - Histogram example.svg | Biểu đồ cột ghép nhóm biểu diễn mẫu gồm 100 quan sát trên trục số
  - Base histogram.png | Biểu đồ cột ghép nhóm với các cột chữ nhật liền kề nhau theo từng khoảng
  - AnalyseItHistogram.png | Biểu đồ tần số ghép nhóm chia dữ liệu liên tục thành các lớp đều nhau
  - Cumulative vs normal histogram.png | Hai biểu đồ cột ghép nhóm đặt cạnh nhau so sánh tần số và tần số tích lũy
  - Densityhisto.jpg | Biểu đồ cột ghép nhóm thể hiện mật độ tần số của các khoảng dữ liệu
  - BimodalAnts.png | Biểu đồ tần số ghép nhóm có hai đỉnh phân bố rõ rệt theo các khoảng đo
  - Elterngeld.png | Biểu đồ cột ghép nhóm phân bố tần số theo các khoảng thu nhập khác nhau
  - AELECT candidate questions histogram.svg | Biểu đồ cột ghép nhóm thống kê số lượng câu hỏi theo từng khoảng giá trị
  - Distances to nearest confirmed exoplanets in light years.png | Biểu đồ tần số ghép nhóm biểu diễn khoảng cách tới các ngoại hành tinh gần nhất
  - Effect of frequency difference on direction of drug name auditory perception errors.jpg | Biểu đồ cột ghép nhóm mô tả phân bố tần số của các mức chênh lệch
videos:
  - 27GJ90IjI4E | Bài giảng cùng bài trên YouTube.
  - XMXzfC3Lht0 | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Lập và đọc được bảng tần số, tần số tương đối ghép nhóm.
- Vẽ và phân tích được biểu đồ tần số, tần số tương đối ghép nhóm.

## Kiến thức cần nhớ
Em muốn quản lý số liệu chiều cao của cả lớp một cách khoa học để dễ nhìn thấy xu hướng chung. Bảng tần số và tần số tương đối ghép nhóm giúp ta gom các số liệu thành từng khoảng giá trị để phân tích thuận lợi hơn.
- Khoảng ghép nhóm: Dạng $[a; b)$ gồm các số từ $a$ đến dưới $b$. Độ dài mỗi khoảng là $b - a$.
- Tần số ghép nhóm: Số lượng giá trị thuộc về một khoảng ghép nhóm.
- Tần số tương đối ghép nhóm: Tỉ số phần trăm giữa tần số của khoảng đó và tổng số lượng mẫu số liệu $N$, tính bằng công thức $f = \frac{n}{N} \cdot 100\%$.
- Biểu đồ: Biểu đồ cột hoặc biểu đồ đoạn thẳng biểu diễn tần số và tần số tương đối ghép nhóm.

## Ví dụ
**Ví dụ 1.** Cho mẫu số liệu về thời gian chạy 100 mét của các bạn trong lớp. Lập bảng tần số ghép nhóm với các khoảng $[12; 14)$, $[14; 16)$, $[16; 18)$. Số lượng học sinh tương ứng là $5$, $12$, và $3$. Tổng số học sinh là $20$. Tính tần số tương đối cho khoảng thứ hai.
Bước 1. Xác định tần số của khoảng thứ hai là $n = 12$ và tổng số học sinh là $N = 20$.
Bước 2. Áp dụng công thức tính tỉ lệ phần trăm, ta có $f = \frac{12}{20} \cdot 100\% = 60\%$.

## Dễ nhầm
- Quên không kiểm tra tổng tần số tương đối phải bằng $100\%$ hoặc tổng các tần số phải bằng tổng số lượng mẫu.
- Viết sai dấu ngoặc của khoảng ghép nhóm, ví dụ nhầm lẫn giữa dấu ngoặc vuông và ngoặc tròn.

## Tóm tắt
- Ghép nhóm số liệu khi khoảng giá trị quá lớn để dễ xử lý.
- Tần số ghép nhóm cho biết số lượng phần tử trong khoảng.
- Tần số tương đối ghép nhóm cho biết tỉ lệ phần trăm phần tử trong khoảng.

## Câu hỏi
1. Trong một bảng thống kê, nếu một khoảng ghép nhóm có dạng $[10; 20)$ thì độ dài của khoảng này bằng bao nhiêu?
A. Khoảng cách này có giá trị đúng bằng mười đơn vị.
B. Giá trị của khoảng cách này bằng mười lăm đơn vị.
C. Khoảng cách này được tính ra kết quả là năm.
D. Độ dài của khoảng này bằng hai mươi đơn vị.
Đáp án: A
Giải thích: Độ dài của khoảng ghép nhóm $[a; b)$ được tính bằng hiệu của cận trên trừ đi cận dưới, tức là $20 - 10 = 10$ đơn vị. Do đó, phương án A đúng.

2. Cho tổng số lượng mẫu số liệu là $N = 50$, tần số của khoảng ghép nhóm $[20; 30)$ là $10$. Tần số tương đối ghép nhóm của khoảng này là bao nhiêu phần trăm?
A. Tỉ lệ phần trăm được tính ra kết quả là mười phần trăm.
B. Giá trị của tần số tương đối bằng hai mươi phần trăm.
C. Kết quả tính toán cho ra con số ba mươi phần trăm.
D. Tần số tương đối của khoảng này bằng năm mươi phần trăm.
Đáp án: B
Giải thích: Tần số tương đối ghép nhóm được tính bằng công thức $f = \frac{10}{50} \cdot 100\% = 20\%$. Do đó, phương án B chính xác.

3. Khi vẽ biểu đồ tần số ghép nhóm dạng cột, trục hoành của biểu đồ biểu diễn đại lượng nào sau đây?
A. Đại lượng thể hiện các khoảng ghép nhóm của mẫu số liệu.
B. Trục hoành dùng để biểu diễn tần số tương đối của nhóm.
C. Trục này biểu diễn tổng số lượng của toàn bộ mẫu số liệu.
D. Đại lượng thể hiện giá trị trung bình cộng của các nhóm.
Đáp án: A
Giải thích: Trong biểu đồ tần số ghép nhóm dạng cột, trục hoành biểu diễn các khoảng ghép nhóm, còn trục tung biểu diễn tần số hoặc tần số tương đối của các nhóm đó. Do đó, phương án A đúng.

4. Cho bảng tần số ghép nhóm có các khoảng $[0; 5)$ với tần số là $4$, $[5; 10)$ với tần số là $6$. Tổng số lượng mẫu số liệu của bảng thống kê này bằng bao nhiêu?
A. Tổng số lượng mẫu số liệu của bảng này bằng tám.
B. Tổng số lượng mẫu số liệu của bảng này bằng mười.
C. Tổng số lượng mẫu số liệu của bảng này bằng mười hai.
D. Tổng số lượng mẫu số liệu của bảng này bằng mười lăm.
Đáp án: B
Giải thích: Tổng số lượng mẫu số liệu bằng tổng tất cả các tần số ghép nhóm, tức là $N = 4 + 6 = 10$. Do đó, phương án B chính xác.
