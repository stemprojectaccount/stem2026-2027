---
id: toan-9-1-lesson-2
title: Giải hệ hai phương trình bậc nhất hai ẩn
checked: yes
nguon: gemini
timanh: math lesson, two linear equations
images:
  - Bar Models generally.svg | Sơ đồ các khối hình minh họa cách biểu diễn và giải bài toán liên quan đến hệ phương trình.
  - Female student writing and studying at dorm room desk.jpg | Học sinh chăm chú ngồi làm bài tập biến đổi hệ phương trình bậc nhất hai ẩn tại bàn.
  - Smiling Student Working on Assignments at Desk.jpg | Nam sinh mỉm cười hoàn thành bài tập toán về phương pháp giải hệ phương trình tại bàn học.
  - Test (student assessment).jpeg | Các học sinh đang tập trung làm bài kiểm tra giải hệ phương trình trong phòng học.
  - Testtakingstudent.jpg | Học sinh cặm cụi viết lời giải cho các bài toán hệ phương trình trên bàn học.
  - Student In Uttaradit 2.JPG | Các học sinh ngồi chăm chú viết bài tập toán trong không gian lớp học quen thuộc.
  - Student in Ban Khung Taphao School 1.JPG | Nhóm học sinh thảo luận và giải bài toán trên giấy khi học tập tại lớp.
videos:
  - 6mxCtiRxL_U | Bài giảng cùng bài trên YouTube.
  - NbCcz3Zd5HM | Bài giảng trên kênh Tech12h - Kênh học tập tốt nhất.
---
## Mục tiêu
- Hiểu quy tắc thế và quy tắc cộng đại số để giải hệ hai phương trình bậc nhất hai ẩn.
- Biết cách tìm nghiệm của hệ phương trình bằng phương pháp thế hoặc cộng đại số.

## Kiến thức cần nhớ
Em muốn tìm nghiệm của hệ phương trình, em dùng hai cách chính là phương pháp thế hoặc cộng đại số để biến hệ phức tạp thành phương trình một ẩn.
- Phương pháp thế: em rút một ẩn từ phương trình này rồi thế vào phương trình kia để được phương trình một ẩn.
- Phương pháp cộng đại số: em nhân các hệ số để hệ số của cùng một ẩn đối nhau hoặc bằng nhau, sau đó cộng hoặc trừ hai phương trình để triệt tiêu bớt một ẩn.
- Hệ phương trình có thể có một nghiệm duy nhất, vô nghiệm hoặc vô số nghiệm.

**Các bước giải bằng phương pháp thế.**
- Bước 1: rút một ẩn theo ẩn kia từ một phương trình (chọn phương trình dễ rút nhất).
- Bước 2: thế vào phương trình còn lại để được phương trình một ẩn, giải phương trình đó.
- Bước 3: thay giá trị tìm được vào biểu thức rút ở bước 1 để tìm ẩn còn lại.

**Phương pháp cộng đại số khi cần nhân hệ số.** Nếu hệ số của cùng một ẩn chưa bằng nhau hoặc đối nhau, em nhân hai vế của mỗi phương trình với một số thích hợp cho hệ số đó bằng nhau (trừ vế) hoặc đối nhau (cộng vế).

**Hệ vô nghiệm và hệ vô số nghiệm.** Khi biến đổi mà ẩn mất hết:
- Nếu còn lại một đẳng thức sai (ví dụ $0 = 3$) thì hệ vô nghiệm.
- Nếu còn lại một đẳng thức đúng (ví dụ $0 = 0$) thì hệ có vô số nghiệm.

**Giải hệ bằng máy tính cầm tay Casio fx-570VN.** Bấm MODE, chọn EQN (giải phương trình), chọn dạng hệ hai ẩn $a_1x + b_1y = c_1$ và $a_2x + b_2y = c_2$. Nhập lần lượt $a_1, b_1, c_1, a_2, b_2, c_2$, mỗi số kết thúc bằng phím =. Sau đó bấm = để đọc $x$, bấm = tiếp để đọc $y$. Ví dụ hệ $x + y = 3$, $2x - y = 3$ nhập $1, 1, 3, 2, -1, 3$ và máy cho $x = 2$, $y = 1$.

## Ví dụ
**Ví dụ 1.** Giải hệ phương trình $\begin{cases} x - y = 1 \\ 2x + y = 5 \end{cases}$.
Bước 1. Em cộng hai phương trình vế theo vế để khử ẩn $y$: $(x - y) + (2x + y) = 1 + 5$, suy ra $3x = 6$, vậy $x = 2$.
Bước 2. Em thay $x = 2$ vào phương trình đầu: $2 - y = 1$, suy ra $y = 1$. Nghiệm của hệ là $(2; 1)$.

**Ví dụ 2 (phương pháp thế).** Giải hệ $\begin{cases} x + 2y = 5 \\ 3x - y = 1 \end{cases}$.
Bước 1. Từ phương trình thứ hai rút $y = 3x - 1$.
Bước 2. Thế vào phương trình thứ nhất: $x + 2(3x - 1) = 5$, tức $7x - 2 = 5$, suy ra $x = 1$.
Bước 3. Suy ra $y = 3 \cdot 1 - 1 = 2$. Nghiệm là $(1; 2)$. Thử lại: $1 + 4 = 5$ và $3 - 2 = 1$, đúng.

**Ví dụ 3 (cần nhân hệ số).** Giải hệ $\begin{cases} 2x + 3y = 7 \\ 3x - 2y = 4 \end{cases}$.
Bước 1. Nhân phương trình thứ nhất với $2$, phương trình thứ hai với $3$: $4x + 6y = 14$ và $9x - 6y = 12$.
Bước 2. Cộng vế theo vế: $13x = 26$, suy ra $x = 2$.
Bước 3. Thay vào phương trình thứ nhất: $4 + 3y = 7$, suy ra $y = 1$. Nghiệm là $(2; 1)$.

**Ví dụ 4.** Giải hệ $\begin{cases} x + y = 2 \\ 2x + 2y = 5 \end{cases}$.
Nhân phương trình thứ nhất với $2$ được $2x + 2y = 4$. Trừ cho phương trình thứ hai ta được $0 = -1$, vô lí. Vậy hệ vô nghiệm.

## Dễ nhầm
- Quên đổi dấu khi chuyển vế hoặc khi nhân số âm vào phương trình trong quá trình biến đổi.

## Tóm tắt
- Giải hệ phương trình là tìm tập hợp tất cả các cặp số nghiệm chung của các phương trình trong hệ.
- Hai phương pháp cơ bản là thế và cộng đại số.

## Câu hỏi
1. Cặp số nào sau đây là nghiệm của hệ phương trình $\begin{cases} x + y = 3 \\ 2x - y = 3 \end{cases}$?
A. Cặp số $(-1; 4)$
B. Cặp số $(3; 0)$
C. Cặp số $(2; 1)$
D. Cặp số $(1; 2)$
Đáp án: C
Giải thích: Em thay lần lượt các giá trị của cặp số $(2; 1)$ vào hệ phương trình. Ta có $2 + 1 = 3$ và $2(2) - 1 = 3$, cả hai phương trình đều đúng.

2. Khi dùng phương pháp thế cho hệ $\begin{cases} y = 2x \\ x + y = 6 \end{cases}$, ta được phương trình một ẩn nào sau đây?
A. $x + 2x = 6$
B. $2x + 2x = 6$
C. $x + y = 6$
D. $x - 2x = 6$
Đáp án: A
Giải thích: Em thế biểu thức $y = 2x$ từ phương trình thứ nhất vào vị trí của $y$ ở phương trình thứ hai, ta được phương trình $x + 2x = 6$.

3. Để giải hệ phương trình $\begin{cases} 3x + y = 5 \\ 3x - y = 1 \end{cases}$ bằng phương pháp cộng đại số, bước đầu tiên em nên làm gì?
A. Nhân phương trình đầu với số hai
B. Trừ hai phương trình vế với vế
C. Cộng hai phương trình vế với vế
D. Chia phương trình đầu cho số ba
Đáp án: C
Giải thích: Vì hệ số của ẩn $y$ ở hai phương trình là $1$ và $-1$ đối nhau, em nên cộng vế với vế của hai phương trình để khử ngay ẩn $y$.

4. Hệ phương trình nào sau đây có vô số nghiệm?
A. $\begin{cases} x + y = 1 \\ x + y = 2 \end{cases}$
B. $\begin{cases} 2x - y = 3 \\ 4x - 2y = 6 \end{cases}$
C. $\begin{cases} x - y = 1 \\ x - y = 3 \end{cases}$
D. $\begin{cases} x + 2y = 4 \\ 2x + 4y = 5 \end{cases}$
Đáp án: B
Giải thích: Phương trình thứ hai $4x - 2y = 6$ thực chất là nhân đôi của phương trình thứ nhất $2x - y = 3$, hai phương trình tương đương nhau nên hệ có vô số nghiệm.

5. Nghiệm của hệ phương trình $\begin{cases} 2x + y = 7 \\ x - y = 2 \end{cases}$ là cặp số nào?
A. $(2; 3)$
B. $(3; 1)$
C. $(1; 3)$
D. $(4; -1)$
Đáp án: B
Giải thích: Cộng hai phương trình vế theo vế được $3x = 9$ nên $x = 3$. Thay vào phương trình thứ hai: $3 - y = 2$ nên $y = 1$. Nghiệm là $(3; 1)$.

6. Hệ phương trình $\begin{cases} x + y = 2 \\ 2x + 2y = 5 \end{cases}$ có bao nhiêu nghiệm?
A. Vô số nghiệm
B. Đúng một nghiệm
C. Đúng hai nghiệm
D. Vô nghiệm
Đáp án: D
Giải thích: Nhân phương trình thứ nhất với $2$ được $2x + 2y = 4$, mâu thuẫn với $2x + 2y = 5$. Vậy hệ vô nghiệm.
