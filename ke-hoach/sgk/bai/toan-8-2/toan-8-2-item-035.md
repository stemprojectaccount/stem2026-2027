---
id: toan-8-2-item-035
title: Thực hành tính toán trên phân thức đại số và vẽ đồ thị hàm số với phần mềm GeoGebra
nguon: gemini
timanh: geogebra software graph; algebra calculation screen
images:
  - Microsoft Fluent UI – ic fluent math symbols 24 filled.svg | Các ký hiệu toán học cơ bản giúp học sinh thực hiện phép tính trên phân thức đại số
  - Microsoft Fluent UI – ic fluent math formula 24 filled.svg | Ký hiệu hàm số hỗ trợ học sinh vẽ và khảo sát đồ thị hàm số trên phần mềm
  - Computing in the 1970's (9717149738).jpg | Học sinh sử dụng máy tính để thực hành tính toán và vẽ đồ thị hàm số
  - NotoSans - Keyboard And Mouse - 1F5A6.svg | Bàn phím và chuột là các thiết bị nhập liệu để thao tác trên phần mềm toán học
videos:
  - RU_JWwiitjU | Vẽ đồ thị hàm số bậc nhất với GeoGebra (Dạy Học Công Nghệ Số 4.0).
  - XBF15S2JPUY | Tính toán trên phân thức đại số và vẽ đồ thị với GeoGebra, Toán 8 (PKD môn học ez).
---
## Mục tiêu
- Biết cách sử dụng phần mềm GeoGebra để tính toán trên phân thức đại số nhanh chóng và chính xác.
- Thành thạo các bước vẽ đồ thị hàm số trên mặt phẳng tọa độ bằng phần mềm GeoGebra.

## Kiến thức cần nhớ
Em muốn kiểm tra kết quả rút gọn phân thức hoặc xem hình dáng đồ thị hàm số mà tính tay thấy khó thì làm thế nào. Phần mềm GeoGebra sẽ là trợ thủ đắc lực giúp em học tốt môn toán.

- Phần mềm GeoGebra hỗ trợ tính toán đại số bao gồm cộng, trừ, nhân, chia các phân thức đại số trong cửa sổ CAS hoặc thanh nhập lệnh.
- Khi làm việc với phân thức, em cần nhập đúng các biểu thức tử và mẫu nằm trong dấu ngoặc để phần mềm hiểu đúng thứ tự ưu tiên của phép toán.
- Để vẽ đồ thị hàm số, em chỉ cần gõ công thức hàm số vào ô nhập lệnh, ví dụ gõ $y = 2x + 3$, phần mềm sẽ tự động vẽ đường thẳng tương ứng trên mặt phẳng tọa độ.
- Em có thể thay đổi màu sắc, nhãn tên của đồ thị hoặc ẩn hiện các đối tượng bằng cách nháy chuột phải vào đối tượng đó và chọn thuộc tính.
**Lệnh thường dùng.**
- Trong cửa sổ CAS, gõ phân thức có ngoặc, chẳng hạn $(x^2-4)/(x-2)$, rồi dùng lệnh Simplify để rút gọn, Factor để phân tích thành nhân tử, Solve để giải phương trình.
- Với tổng hai phân thức, gõ $1/x+1/(x+1)$ rồi chọn Simplify để nhận dạng một phân thức gọn.
- Vẽ đồ thị: gõ trực tiếp $y=2x-1$ vào ô nhập lệnh.

**Quan sát nhiều đồ thị.** Có thể vẽ hai hàm số cùng lúc, mỗi hàm một màu, rồi dùng công cụ Giao điểm hoặc lệnh Intersect để tìm giao điểm.

**Thanh trượt.** Tạo hai thanh trượt $a$ và $b$, rồi vẽ $y=ax+b$. Kéo thanh trượt để thấy $a$ làm đường thẳng dốc lên hay xuống, còn $b$ làm đường thẳng cắt trục tung ở đâu.

**Chú ý.** Phần mềm không thay cho việc hiểu bài. Luôn kiểm tra điều kiện xác định, chẳng hạn $x\ne2$ khi mẫu là $x-2$.

## Ví dụ
**Ví dụ 1.** Tính toán giá trị và rút gọn phân thức $\frac{x^2 - 4}{x - 2}$ bằng phần mềm GeoGebra.
Bước 1. Mở phần mềm GeoGebra, chọn chế độ CAS để làm việc với tính toán đại số.
Bước 2. Nhập biểu thức $(x^2 - 4) / (x - 2)$ vào dòng lệnh và nhấn phím Enter để nhận kết quả rút gọn là $x + 2$.
**Ví dụ 2.** Vẽ đồ thị $y=2x-1$ và $y=-x+3$ rồi tìm giao điểm.
- Gõ lần lượt hai công thức vào ô nhập lệnh; phần mềm vẽ hai đường thẳng.
- Dùng công cụ Giao điểm nháy lên hai đường. Kiểm tra bằng tay: $2x-1=-x+3$ suy ra $3x=4$, $x=\frac43$, rồi $y=2\cdot\frac43-1=\frac53$. Giao điểm là $\left(\frac43;\frac53\right)$.
**Ví dụ 3.** Cộng hai phân thức $\frac1x+\frac1{x+1}$ bằng CAS.
- Nhập $1/x+1/(x+1)$ và chọn Simplify, được dạng gọn tương đương $\frac{2x+1}{x(x+1)}$.
- Kiểm tra tay: quy đồng được $\frac{(x+1)+x}{x(x+1)}=\frac{2x+1}{x(x+1)}$. Điều kiện $x\ne0$ và $x\ne-1$.

## Dễ nhầm
- Quên đặt dấu ngoặc cho tử thức hoặc mẫu thức khiến phần mềm hiểu sai đề bài.
- Nhầm lẫn giữa chế độ tính toán đại số CAS và chế độ hình học cơ bản.

## Tóm tắt
- Phần mềm GeoGebra giúp tính toán phân thức đại số và vẽ đồ thị hàm số trực quan.
- Nhập đúng công thức vào thanh nhập lệnh để nhận kết quả chính xác.

## Câu hỏi
1. Khi em muốn vẽ đồ thị hàm số bậc nhất $y = -3x + 1$ bằng phần mềm GeoGebra, em cần thực hiện thao tác nào là đúng nhất?
A. Nháy chuột chọn biểu tượng hình tròn rồi dùng chuột vẽ một đường cong bất kì trên màn hình.
B. Nhập trực tiếp biểu thức $y = -3x + 1$ vào ô nhập lệnh ở phía dưới hoặc phía trên giao diện.
C. Mở bảng tính toán xác suất rồi gõ công thức hàm số vào các ô tính toán theo dạng bảng.
D. Vào mục cài đặt hệ thống rồi chọn lệnh tạo đường thẳng qua hai điểm cho trước trên trục số.
Đáp án: B
Giải thích: Để vẽ đồ thị hàm số trên GeoGebra, cách nhanh và chuẩn xác nhất là nhập trực tiếp công thức hàm số vào ô nhập lệnh của phần mềm.

2. Để phần mềm GeoGebra hiểu đúng biểu thức phân thức đại số dạng $\frac{x + 1}{x - 2}$ khi em nhập vào máy tính, em cần chú ý điều gì về cách viết?
A. Phải viết tử thức và mẫu thức liền nhau mà không cần dùng bất kì dấu ngoặc nào để phân cách.
B. Phải đặt cả tử thức và mẫu thức trong dấu ngoặc tròn, ngăn cách bởi dấu gạch chéo cho phép chia.
C. Phải viết mẫu thức trước rồi mới đặt dấu chia và viết tử thức ở phía sau cùng của dòng lệnh.
D. Phải dùng dấu cộng ở giữa tử và mẫu để phần mềm tự động nhận diện đó là một phân thức.
Đáp án: B
Giải thích: Khi nhập phân thức vào phần mềm, em cần đặt tử thức và mẫu thức trong dấu ngoặc tròn và dùng dấu gạch chéo để thể hiện phép chia giữa chúng.

3. Trong phần mềm GeoGebra, chế độ nào sau đây chuyên dùng để thực hiện các phép tính toán đại số như rút gọn phân thức hay giải phương trình?
A. Chế độ hình học không gian 3D.
B. Chế độ tính toán đại số CAS.
C. Chế độ bảng tính xác suất thống kê.
D. Chế độ vẽ đồ thị hàm số lượng giác.
Đáp án: B
Giải thích: Chế độ CAS trong phần mềm GeoGebra là môi trường dành riêng cho việc tính toán và biến đổi các biểu thức đại số.

4. Sau khi em đã nhập công thức hàm số vào ô nhập lệnh của GeoGebra và nhấn phím Enter, điều gì sẽ xuất hiện trên màn hình chính?
A. Một bảng số liệu thống kê chi tiết gồm hàng trăm giá trị của biến số x và y.
B. Đồ thị của hàm số được vẽ tự động và chính xác trên mặt phẳng tọa độ.
C. Một đoạn văn bản mô tả bằng lời về tính đồng biến và nghịch biến của hàm số.
D. Danh sách các nghiệm nguyên của phương trình gắn liền với hàm số đó.
Đáp án: B
Giải thích: Ngay sau khi nhập công thức và nhấn Enter, phần mềm sẽ tự động phân tích và hiển thị đường đồ thị của hàm số đó lên mặt phẳng tọa độ.
5. Đồ thị của $y=2x-1$ và $y=-x+3$ cắt nhau tại điểm nào?
A. $\left(\frac43;\frac53\right)$
B. $(1;1)$
C. $(2;1)$
D. $(4;3)$
Đáp án: A
Giải thích: $2x-1=-x+3$ cho $x=\frac43$ và $y=\frac53$.
6. Khi dùng GeoGebra vẽ $y=ax+b$ bằng thanh trượt, thay đổi $b$ sẽ làm đường thẳng thay đổi thế nào?
A. Đổi độ dốc của đường thẳng
B. Biến đường thẳng thành parabol
C. Dịch đường thẳng lên hoặc xuống, đổi điểm cắt trục tung
D. Xoá đường thẳng
Đáp án: C
Giải thích: $b$ là tung độ giao điểm của đường thẳng với trục tung, còn độ dốc phụ thuộc $a$.
