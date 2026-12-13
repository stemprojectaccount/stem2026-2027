---
id: toan-8-2-lesson-32
title: Mối liên hệ giữa xác suất thực nghiệm với xác suất và ứng dụng
nguon: gemini
timanh: rolling dice; coin toss statistics
images:
  - Natural frequency tree.svg | Sơ đồ cây biểu diễn tần số và xác suất giúp ta ước lượng xác suất của một biến cố trong thực tế.
  - Freq table pulse rate.png | Bảng tần số thống kê kết quả thu được sau khi thực hiện các phép thử nhiều lần để tính xác suất thực nghiệm.
  - Frequency distribution for film coater.svg | Biểu đồ tần số phân phối dùng để minh họa mối liên hệ giữa xác suất thực nghiệm và xác suất lý thuyết.
  - Strike symbol (49778996432).jpg | Các vạch kẻ ghi nhận kết quả kiểm đếm số lần lặp lại của một sự kiện trong thí nghiệm xác suất.
  - Tally marks counting visitors.jpg | Bảng ghi chép số liệu kiểm đếm thực tế qua nhiều lần quan sát giúp ta tính xác suất thực nghiệm.
  - Logistic2.png | Đồ thị đường cong phân phối xác suất và tần số giúp minh họa sự hội tụ của xác suất thực nghiệm.
  - Table of gender by major with percents.png | Bảng thống kê số liệu chi tiết minh họa cách ghi nhận và phân tích dữ liệu trong các thí nghiệm.
  - Survey results for satisfaction with Vector 2022 skin in initial response survey.png | Biểu đồ cột thể hiện tần số xuất hiện của các giá trị trong một cuộc khảo sát thực tế.
videos:
  - Yz8ZTJb_oXY | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Hiểu rõ mối liên hệ giữa xác suất thực nghiệm của một biến cố với xác suất của biến cố đó khi số lần thực hiện phép thử càng lớn.
- Biết vận dụng mối liên hệ này vào một số bài toán thực tế đơn giản và gần gũi xung quanh cuộc sống hàng ngày.

## Kiến thức cần nhớ
Em hãy tưởng tượng khi em tung một đồng xu nhiều lần, số lần xuất hiện mặt ngửa sẽ dần chiếm khoảng một nửa tổng số lần tung. 

- Xác suất thực nghiệm của một biến cố phụ thuộc vào số lần thực hiện phép thử. Số lần thực hiện phép thử càng lớn thì xác suất thực nghiệm của biến cố càng rất gần với xác suất của biến cố đó.
- Nhờ mối liên hệ này, khi chưa biết xác suất lý thuyết, người ta có thể thực hiện phép thử nhiều lần để ước lượng xác suất của biến cố.
- Ứng dụng: Dự đoán tỉ lệ sản phẩm đạt chuẩn trong nhà máy, ước lượng số lượng cá thể động vật trong tự nhiên hoặc dự báo thời tiết dựa trên số liệu quan sát nhiều năm.

## Ví dụ
**Ví dụ 1.** Gieo một con xúc xắc cân đối và đồng chất $600$ lần thì thấy mặt $6$ chấm xuất hiện $102$ lần. Tính xác suất thực nghiệm của biến cố xuất hiện mặt $6$ chấm.
Bước 1. Xác định số lần thực hiện phép thử là $600$ và số lần biến cố xảy ra là $102$.
Bước 2. Lấy số lần biến cố xảy ra chia cho tổng số lần thực hiện ta có kết quả là $\frac{102}{600} = 0,17$.

## Dễ nhầm
- Nhầm lẫn rằng số lần thực hiện phép thử ít cũng cho ra xác suất thực nghiệm sát với xác suất lý thuyết.

## Tóm tắt
- Số lần thử càng lớn, xác suất thực nghiệm càng sát xác suất lý thuyết.
- Dùng xác suất thực nghiệm để ước lượng khi chưa biết xác suất lý thuyết.

## Câu hỏi
1. Khi tung một cái nắp chai nước ngọt $1000$ lần và thấy có $420$ lần ngửa, số nào biểu diễn xác suất thực nghiệm của biến cố ngửa?
A. Tỉ số $\frac{420}{1000}$ sau khi rút gọn là $0,42$.
B. Tổng số lần ngửa chia đôi là $500$.
C. Thương của $1000$ chia cho $420$ là khoảng $2,38$.
D. Hiệu giữa số lần ngửa và số lần úp là $160$.
Đáp án: A
Giải thích: Xác suất thực nghiệm của một biến cố bằng tỉ số giữa số lần biến cố xảy ra và tổng số lần thực hiện phép thử, nên ta có $\frac{420}{1000} = 0,42$.

2. Trong một trò chơi, bạn An quay vòng quay cân đối $200$ lần và thấy kim chỉ vào ô màu đỏ $50$ lần. Xác suất thực nghiệm của biến cố kim chỉ vào ô màu đỏ là bao nhiêu?
A. Số lần quay được ô đỏ cộng tổng số lần quay là $250$.
B. Tỉ số giữa số lần quay ô đỏ và tổng số lần là $\frac{50}{200}$.
C. Hiệu số giữa tổng số lần và số lần ô đỏ là $150$.
D. Tích của số lần ô đỏ với tổng số lần là $10000$.
Đáp án: B
Giải thích: Theo công thức, xác suất thực nghiệm bằng số lần biến cố xuất hiện chia cho tổng số lần thực hiện phép thử, tức là $\frac{50}{200} = 0,25$.

3. Phát biểu nào sau đây là đúng khi nói về mối liên hệ giữa xác suất thực nghiệm và xác suất của biến cố?
A. Số lần thực hiện phép thử càng nhỏ thì xác suất thực nghiệm càng chính xác.
B. Xác suất thực nghiệm không bao giờ thay đổi dù số lần thử có tăng lên.
C. Khi số lần thực hiện phép thử càng lớn thì xác suất thực nghiệm càng rất gần xác suất của biến cố.
D. Xác suất thực nghiệm luôn luôn bằng đúng xác suất lý thuyết trong mọi trường hợp thử.
Đáp án: C
Giải thích: Lý thuyết cho thấy khi số lần thực hiện phép thử tăng lên rất nhiều lần, xác suất thực nghiệm sẽ dao động quanh một giá trị cố định chính là xác suất của biến cố.

4. Một cửa hàng kiểm tra ngẫu nhiên $500$ bóng đèn do nhà máy sản xuất và thấy có $5$ bóng bị hỏng. Ước lượng xác suất để một bóng đèn được chọn ngẫu nhiên từ nhà máy đó bị hỏng là bao nhiêu?
A. Thương của $500$ chia cho $5$ là $100$.
B. Tỉ số giữa số bóng hỏng và tổng số bóng kiểm tra là $\frac{5}{500}$.
C. Tổng của số bóng hỏng và số bóng tốt là $505$.
D. Hiệu giữa tổng số bóng và số bóng hỏng là $495$.
Đáp án: B
Giải thích: Ta dùng xác suất thực nghiệm để ước lượng xác suất của biến cố bóng đèn hỏng bằng cách lấy số bóng hỏng chia cho tổng số bóng đã kiểm tra, ta được $\frac{5}{500} = 0,01$.
