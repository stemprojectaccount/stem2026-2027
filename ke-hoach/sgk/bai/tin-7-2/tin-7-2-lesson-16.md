---
id: tin-7-2-lesson-16
title: Thuật toán sắp xếp
timanh: bubble sort; selection sort
images:
  - Sorting the Cards (14523861902).jpg | Sắp xếp các quân bài theo thứ tự.
  - Sorting the cards (14362725889).jpg | Sắp xếp bộ bài theo thứ tự.
videos:
  - SjpJtRKeQyo | Giảng đúng bài này theo sách Kết nối tri thức, có mô phỏng các vòng sắp xếp.
  - fMgldMkDFDo | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Mô phỏng được sắp xếp nổi bọt và sắp xếp chọn trên một dãy số ngắn.
- Nêu được ích lợi của việc chia bài toán lớn thành các việc nhỏ.

## Kiến thức cần nhớ
Cả tổ xếp hàng theo chiều cao. Có hai cách dễ làm. Cách một: hai bạn đứng cạnh nhau so với nhau, ai sai chỗ thì đổi. Cách hai: tìm bạn thấp nhất mời lên đầu, rồi tìm tiếp trong các bạn còn lại. Đó là ý tưởng của hai thuật toán trong bài.

**Sắp xếp nổi bọt** (xếp tăng dần):
1. Duyệt từ cuối dãy về đầu, so sánh từng cặp số liền kề.
2. Nếu số đứng trước lớn hơn số đứng sau thì đổi chỗ hai số.
3. Hết một vòng, số nhỏ nhất của phần chưa xếp "nổi" lên đầu phần đó.
4. Lặp lại với phần còn lại cho tới khi dãy đúng thứ tự.

Cũng có thể duyệt từ đầu về cuối. Khi đó số lớn nhất về cuối dãy trước, kết quả cuối cùng vẫn giống nhau.

**Sắp xếp chọn** (xếp tăng dần):
1. Tìm số nhỏ nhất trong phần chưa xếp.
2. Đổi chỗ số đó với số đứng đầu phần chưa xếp.
3. Lặp lại với phần còn lại.

Dãy có $n$ số thì cần nhiều nhất $n - 1$ vòng, vì khi các số khác đã đúng chỗ thì số cuối cùng cũng đúng chỗ.

**Chia bài toán thành việc nhỏ hơn.** Việc sắp xếp cả dãy được chia thành nhiều vòng. Mỗi vòng chỉ lo đưa một số về đúng chỗ. Việc nhỏ thì dễ hiểu, dễ làm và dễ tìm lỗi.

**Ý nghĩa của việc chia bài toán thành bài toán nhỏ hơn:**
- Việc nhỏ dễ hiểu, dễ làm, dễ kiểm tra hơn.
- Nhiều người cùng làm các phần khác nhau.
- Dễ tìm và sửa lỗi ở phần nhỏ.
- Dùng lại được lời giải của phần nhỏ cho bài khác.

**Ví dụ chia bài toán:**
- Làm bài trình chiếu: chọn chủ đề, tìm tài liệu, viết nội dung, chọn hình ảnh, thiết kế trang, kiểm tra.
- Tổ chức sự kiện lớp: lập danh sách việc, phân công, chuẩn bị đồ, tập văn nghệ, tổng duyệt.

## Ví dụ
**Ví dụ 1.** Xếp dãy 5, 3, 8, 2 tăng dần bằng sắp xếp nổi bọt.

| Vòng | Các lần so sánh và đổi chỗ | Dãy sau vòng |
|---|---|---|
| 1 | 8 và 2 đổi, 3 và 2 đổi, 5 và 2 đổi | 2, 5, 3, 8 |
| 2 | 3 và 8 giữ, 5 và 3 đổi | 2, 3, 5, 8 |
| 3 | 5 và 8 giữ | 2, 3, 5, 8 |

**Ví dụ 2.** Xếp dãy 5, 3, 8, 2 tăng dần bằng sắp xếp chọn.
Bước 1. Số nhỏ nhất là 2, đổi chỗ với 5, được 2, 3, 8, 5.
Bước 2. Trong 3, 8, 5, số nhỏ nhất là 3, đã đúng chỗ.
Bước 3. Trong 8, 5, số nhỏ nhất là 5, đổi chỗ với 8, được 2, 3, 5, 8.

**Ví dụ 3.** Chia bài toán "Tổ chức buổi liên hoan lớp" thành việc nhỏ.
Bước 1. Chọn thời gian, địa điểm.
Bước 2. Chia nhóm: nhóm đồ ăn, nhóm trang trí, nhóm văn nghệ.
Bước 3. Mỗi nhóm lập danh sách việc cụ thể và hạn hoàn thành; ngày cuối tổng duyệt.

## Dễ nhầm
- Nghĩ duyệt một vòng là xong. Mỗi vòng chỉ chắc chắn đưa một số về đúng chỗ.
- Lẫn hai thuật toán. Nổi bọt đổi chỗ các số liền kề, còn sắp xếp chọn tìm số nhỏ nhất rồi mới đổi.

## Tóm tắt
- Sắp xếp nổi bọt so sánh và đổi chỗ các cặp liền kề sai thứ tự.
- Sắp xếp chọn tìm số nhỏ nhất trong phần chưa xếp rồi đưa lên đầu phần đó.
- Danh sách đã sắp xếp thì dùng được tìm kiếm nhị phân.

## Câu hỏi
1. Dùng sắp xếp chọn để xếp dãy 6, 4, 9, 1 tăng dần: mỗi vòng đổi chỗ số nhỏ nhất với số đứng đầu phần chưa xếp. Sau vòng thứ nhất, dãy là gì?
A. 1, 4, 9, 6
B. 4, 6, 9, 1
C. 1, 6, 4, 9
D. 4, 6, 1, 9
Đáp án: A
Giải thích: Số nhỏ nhất là 1, đổi chỗ với số 6 ở đầu dãy. Các số khác giữ nguyên chỗ.

2. Khi xếp tăng dần bằng sắp xếp nổi bọt, lúc nào hai số liền kề được đổi chỗ?
A. Khi hai số bằng nhau
B. Khi số đứng trước nhỏ hơn số đứng sau
C. Khi số đứng trước lớn hơn số đứng sau
D. Khi hai số đều nằm ở đầu dãy
Đáp án: C
Giải thích: Xếp tăng dần thì số nhỏ phải đứng trước. Số đứng trước lớn hơn là sai thứ tự nên phải đổi.

3. Dãy có 6 số. Sắp xếp chọn cần nhiều nhất bao nhiêu vòng?
A. 6
B. 5
C. 12
D. 3
Đáp án: B
Giải thích: Sau 5 vòng, 5 số đã đúng chỗ nên số còn lại cũng đúng chỗ.

4. Vì sao nên sắp xếp danh sách nếu sau đó phải tìm kiếm nhiều lần?
A. Vì sắp xếp xoá bớt các phần tử trùng nhau
B. Vì sắp xếp làm cho danh sách ngắn lại
C. Vì danh sách chưa xếp thì không thể tìm được
D. Vì khi đó dùng được tìm kiếm nhị phân rất nhanh
Đáp án: D
Giải thích: Danh sách chưa xếp vẫn tìm tuần tự được, nhưng chậm hơn tìm kiếm nhị phân.

5. Lợi ích nào của việc chia bài toán lớn thành các bài toán nhỏ?
A. Làm việc phức tạp hơn
B. Dễ làm, dễ kiểm tra và dễ chia việc cho nhiều người
C. Không cần kiểm tra kết quả
D. Chỉ một người làm được
Đáp án: B
Giải thích: Việc nhỏ dễ hiểu, dễ kiểm tra và có thể chia cho nhiều người.

6. Khi làm bài trình chiếu, việc nào nên làm trước?
A. Chọn hiệu ứng
B. Chọn chủ đề và tìm tài liệu
C. In bài
D. Nộp bài
Đáp án: B
Giải thích: Phải có chủ đề và tài liệu rồi mới thiết kế và trình bày được.
