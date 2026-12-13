---
id: toan-8-1-item-037
title: Vẽ hình đơn giản với phần mềm GeoGebra
nguon: gemini
timanh: geogebra geometry software. draw shapes math
images:
  - (Four geometric shapes) - DPLA - 3b29138f4231227dcbbfc9e49c558010.jpg | Bản vẽ hình học trên giấy giúp học sinh hình dung cách vẽ đoạn thẳng và đa giác.
  - MSI laptop with English Wikipedia screenshot 20100614 (2).jpg | Chiếc máy tính xách tay là thiết bị quan trọng để thực hành phần mềm GeoGebra.
  - 2023 Mysz komputerowa Logitech G903 Lightspeed.jpg | Con chuột máy tính giúp thao tác chọn đối tượng hình học trên vùng làm việc.
  - NTCS Computer Lab C6.png | Phòng máy tính của trường học là không gian thực hành vẽ hình trực quan.
videos:
  - 7JKEsb_F3x0 | Vẽ hình đơn giản với GeoGebra, Toán 8 KNTT (Toán Tin THCS).
  - IUKrsEL8Ibc | Hoạt động thực hành GeoGebra trang 113-114 KNTT (THẦY LIÊM).
---
## Mục tiêu
- Biết cách khởi động và sử dụng các tính năng cơ bản của phần mềm GeoGebra để vẽ hình học.
- Vẽ được các hình đơn giản như điểm, đường thẳng, đoạn thẳng và tam giác trên máy tính.

## Kiến thức cần nhớ
Em muốn vẽ hình nhanh và chính xác trên máy tính thì phần mềm GeoGebra là một công cụ rất hữu ích. 

- Khởi động phần mềm GeoGebra và chọn chế độ hình học phù hợp.
- Sử dụng thanh công cụ để chọn các đối tượng hình học cần vẽ như điểm, đường thẳng, đoạn thẳng hoặc đa giác.
- Nháy chuột lên vùng làm việc để xác định vị trí các điểm và tạo hình theo yêu cầu.
- Sử dụng công cụ di chuyển để điều chỉnh vị trí các điểm hoặc ẩn hiện nhãn tên của hình vẽ.
**Dựng hình đồng dạng bằng phép vị tự.** Phép vị tự tâm $O$ tỉ số $k$ biến mỗi điểm $A$ thành điểm $A'$ nằm trên đường thẳng $OA$ sao cho $OA'=|k|\cdot OA$. Với $k>0$, $A'$ cùng phía với $A$ so với $O$. Ảnh của tam giác là tam giác đồng dạng với tam giác ban đầu theo tỉ số $|k|$.

**Các bước trong GeoGebra.**
- Bước 1: dùng công cụ Đa giác vẽ tam giác $ABC$ và công cụ Điểm tạo tâm $O$.
- Bước 2: chọn công cụ Vị tự (cùng nhóm với Đối xứng, Quay, Tịnh tiến), nháy vào tam giác, nháy vào tâm $O$, rồi nhập tỉ số $k$, chẳng hạn 2. Cũng có thể gõ lệnh Dilate(ABC, 2, O) vào ô nhập lệnh.
- Bước 3: đo độ dài các cạnh bằng công cụ Khoảng cách hoặc Độ dài, đo các góc bằng công cụ Góc.
- Bước 4: gõ phép chia, chẳng hạn $A'B'/AB$, để xem tỉ số. Kéo điểm $A$ bằng công cụ Di chuyển và quan sát: các góc vẫn bằng nhau, tỉ số các cạnh luôn bằng $k$.

**Ứng dụng thiết kế.** Muốn thu nhỏ hoặc phóng to một biểu tượng mà không méo hình, dùng chung một tỉ số cho mọi điểm.

## Ví dụ
**Ví dụ 1.** Vẽ đoạn thẳng AB có độ dài bất kỳ bằng phần mềm GeoGebra.
Bước 1. Mở phần mềm GeoGebra, chọn công cụ Đoạn thẳng trên thanh công cụ.
Bước 2. Nháy chuột tại vị trí bất kỳ trên vùng làm việc để tạo điểm A, sau đó nháy chuột lần nữa để tạo điểm B và hoàn thành đoạn thẳng.
**Ví dụ 2.** Vẽ tam giác $A'B'C'$ đồng dạng với tam giác $ABC$ theo tỉ số $2$ bằng GeoGebra.
- Vẽ tam giác $ABC$ và chọn một điểm $O$ làm tâm. Gõ Dilate(ABC, 2, O). Phần mềm vẽ tam giác $A'B'C'$ và tự đặt tên các đỉnh.
- Đo $AB$ và $A'B'$. Nếu $AB=3$ thì $A'B'=6$. Tỉ số $A'B'/AB=2$ đúng với mọi cặp cạnh tương ứng.
- Đo các góc: $\widehat A=\widehat{A'}$, $\widehat B=\widehat{B'}$, $\widehat C=\widehat{C'}$.
**Ví dụ 3.** Thu nhỏ tam giác $ABC$ theo tỉ số $0,5$.
- Gõ Dilate(ABC, 0.5, O). Tam giác mới có mỗi cạnh bằng một nửa cạnh tương ứng và vẫn đồng dạng với tam giác $ABC$.

## Dễ nhầm
- Nhầm lẫn giữa công cụ vẽ đường thẳng kéo dài vô hạn và công cụ vẽ đoạn thẳng có độ dài giới hạn.
- Quên không chọn lại công cụ di chuyển khi muốn chỉnh sửa vị trí của các điểm trên hình vẽ.

## Tóm tắt
- GeoGebra là phần mềm hỗ trợ vẽ hình học trực quan và chính xác.
- Cần nắm rõ các công cụ cơ bản trên thanh công cụ để vẽ điểm, đoạn thẳng và tam giác.

## Câu hỏi
1. Khi sử dụng phần mềm GeoGebra để tạo ra một đoạn thẳng nối giữa hai điểm cố định, em cần chọn công cụ nào trên thanh menu?
A. Công cụ vẽ đường thẳng đi qua hai điểm phân biệt.
B. Công cụ vẽ đoạn thẳng đi qua hai điểm cho trước.
C. Công cụ vẽ đường thẳng vuông góc với trục số.
D. Công cụ vẽ đường tròn đi qua một điểm bất kỳ.
Đáp án: B
Giải thích: Để vẽ một đoạn thẳng có giới hạn bởi hai đầu mút, em phải dùng công cụ đoạn thẳng trên thanh công cụ của phần mềm.

2. Để thay đổi vị trí của một điểm đã vẽ trên vùng làm việc của GeoGebra mà không làm mất hình, em nên làm gì?
A. Nháy chuột vào nút xóa toàn bộ màn hình và vẽ lại từ đầu.
B. Chọn công cụ di chuyển rồi kéo điểm đó đến vị trí mới.
C. Nhấn phím cách liên tục để hình tự động dịch chuyển.
D. Đóng phần mềm lại và khởi động lại phiên làm việc khác.
Đáp án: B
Giải thích: Công cụ di chuyển cho phép em chọn và kéo thả các đối tượng trên màn hình để điều chỉnh vị trí một cách linh hoạt.

3. Trong phần mềm GeoGebra, nếu em muốn ẩn tên nhãn của một điểm vừa vẽ, em cần thực hiện thao tác nào?
A. Nháy chuột phải vào điểm đó và chọn ẩn nhãn tên.
B. Dùng thước kẻ trên bàn phím để xóa tên đi.
C. Kéo điểm đó ra ngoài biên của màn hình làm việc.
D. Đổi tên điểm thành một số âm để hệ thống tự xóa.
Đáp án: A
Giải thích: Nháy chuột phải vào đối tượng hình học trong GeoGebra sẽ hiển thị bảng tùy chọn, trong đó có tính năng ẩn hoặc hiện tên nhãn.

4. Phần mềm GeoGebra hỗ trợ người học môn toán trong hoạt động nào dưới đây là chủ yếu?
A. Soạn thảo văn bản và tính toán bảng điểm cá nhân.
B. Vẽ hình học, quan sát và trực quan hóa các tính chất.
C. Lập trình trò chơi điện tử và thiết kế đồ họa 3D.
D. Kết nối internet và tìm kiếm tài liệu học tập nhanh.
Đáp án: B
Giải thích: GeoGebra là phần mềm toán học động, giúp vẽ hình và kiểm tra các mối quan hệ hình học một cách trực quan, sinh động.
5. Dùng GeoGebra vị tự tam giác $ABC$ với tỉ số $2$. Nếu $AB=3$ cm thì cạnh tương ứng của ảnh dài bao nhiêu?
A. $1,5$ cm
B. $5$ cm
C. $6$ cm
D. $9$ cm
Đáp án: C
Giải thích: Ảnh đồng dạng theo tỉ số $2$ nên $A'B'=2\cdot3=6$ cm.
6. Để kiểm tra hai tam giác vẽ trong GeoGebra có đồng dạng hay không, em nên làm gì?
A. Đổi màu hai tam giác cho giống nhau
B. Ẩn tên các điểm
C. Kéo hai tam giác lại gần nhau
D. Đo các góc và tỉ số các cặp cạnh tương ứng
Đáp án: D
Giải thích: Hai tam giác đồng dạng khi các góc tương ứng bằng nhau hoặc các cạnh tương ứng tỉ lệ.
