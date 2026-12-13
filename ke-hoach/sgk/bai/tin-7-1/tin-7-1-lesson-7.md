---
id: tin-7-1-lesson-7
title: Tính toán tự động trên bảng tính
timanh: spreadsheet formula cell; spreadsheet animation
images:
  - Citizen SLD-100NR calculator.jpg | Máy tính bỏ túi Citizen chạy bằng pin mặt trời
  - Sharp Scientific Calculator.jpg | Máy tính khoa học Sharp EL-546R
  - Metalmate Calculator 02.jpg | Máy tính chuyên dụng Metalmate
  - Aurora electronic calculator DT210 08.jpg | Máy tính điện tử Aurora DT210
  - Calculator – Calc fx-991ms.svg | Máy tính khoa học fx-991ms
  - HP 35 Calculator.jpg | Máy tính HP 35 cổ điển
  - Texas Instruments Longines Symphonette Calculator 1st version.jpg | Máy tính Texas Instruments Longines Symphonette
videos:
  - kBGEloWB70w | Giảng đúng bài này theo sách Kết nối tri thức, có thao tác nhập và sao chép công thức.
  - woRdEcI-LaQ | Bài giảng trên kênh VietJack Tiểu học & THCS.
---
## Mục tiêu
- Viết được công thức trong ô, dùng địa chỉ ô thay cho số.
- Sao chép được công thức và giải thích được vì sao địa chỉ ô trong đó thay đổi.

## Kiến thức cần nhớ
Lớp em bán nước ở hội chợ của trường. Mỗi lần đổi giá, em lại phải bấm máy tính cho từng món. Nếu dùng công thức trong bảng tính, em chỉ cần sửa giá, số tiền tự tính lại.

**Kiểu dữ liệu.** Phần mềm bảng tính tự nhận ra văn bản, số, ngày tháng. Muốn tính toán đúng thì dữ liệu phải là số, không lẫn chữ.

**Công thức** luôn bắt đầu bằng dấu `=`. Sau đó là số, địa chỉ ô, phép toán và dấu ngoặc tròn.

| Phép toán | Kí hiệu | Ví dụ | Kết quả |
|---|---|---|---|
| Cộng | `+` | `=7+3` | 10 |
| Trừ | `-` | `=7-3` | 4 |
| Nhân | `*` | `=7*3` | 21 |
| Chia | `/` | `=9/3` | 3 |
| Luỹ thừa | `^` | `=2^3` | 8 |
| Phần trăm | `%` | `=50*10%` | 5 |

Thứ tự tính giống như trong Toán: trong ngoặc trước, rồi luỹ thừa, nhân chia, sau cùng là cộng trừ.

**Dùng địa chỉ ô.** Ô B2 ghi đơn giá, ô C2 ghi số lượng. Em gõ vào D2 công thức `=B2*C2`. Khi sửa B2 hoặc C2, kết quả ở D2 tự đổi theo. Ô D2 hiện kết quả, còn thanh công thức hiện công thức.

**Sao chép công thức.** Chọn ô D2, nhấn Ctrl + C, chọn D3, nhấn Ctrl + V. Em cũng có thể kéo nút vuông nhỏ ở góc dưới bên phải của ô. Ô D3 sẽ có công thức `=B3*C3`. Chép xuống một hàng thì các địa chỉ trong công thức cũng xuống một hàng. Vị trí tương đối giữa ô chứa công thức và các ô trong công thức không đổi.

**Một số thông báo hay gặp:**
- `#VALUE!`: công thức tính với ô chứa chữ.
- `#DIV/0!`: chia cho 0 hoặc cho ô trống.
- `#####`: cột quá hẹp, hãy kéo cột rộng ra.

**Vì sao đưa công thức vào bảng tính là cách điều khiển tính toán tự động?** Khi viết công thức dùng địa chỉ ô, em chỉ nói cho máy biết "cần tính gì từ những ô nào". Sau đó, hễ dữ liệu ở các ô đó thay đổi, bảng tính tự tính lại kết quả mà em không phải bấm máy hay tính lại. Em điều khiển quá trình tính bằng cách đặt công thức một lần.

**Ví dụ minh hoạ:** ô D2 có `=B2*C2`. Đổi B2 từ 10000 sang 12000, D2 tự đổi, các ô tổng cộng dùng D2 cũng tự đổi theo.

## Ví dụ
**Ví dụ 1.** Tính tiền bán nước.

| Hàng | A | B | C | D |
|---|---|---|---|---|
| 1 | Món | Đơn giá | Số cốc | Thành tiền |
| 2 | Trà chanh | 10000 | 25 | |
| 3 | Nước cam | 15000 | 12 | |

Bước 1. Ô D2 gõ `=B2*C2`, nhấn Enter, được 250000.
Bước 2. Chép D2 xuống D3. Công thức thành `=B3*C3`, được 180000.
Bước 3. Sửa giá trà chanh ở B2 thành 12000. Ô D2 tự đổi thành 300000.

**Ví dụ 2.** Ô B2 ghi chiều dài 8, ô C2 ghi chiều rộng 5. Tính chu vi hình chữ nhật.
Bước 1. Chu vi bằng tổng chiều dài và chiều rộng rồi nhân 2.
Bước 2. Gõ `=(B2+C2)*2`, được 26.
Bước 3. Nếu quên ngoặc, `=B2+C2*2` cho 18 vì máy nhân trước rồi mới cộng.

**Ví dụ 3.** Bảng điểm: B2 = 7, C2 = 8, D2 = `=(B2+C2)/2`. Khi sửa C2 thành 9, D2 thay đổi thế nào?
Bước 1. Ban đầu $(7 + 8) : 2 = 7{,}5$.
Bước 2. Sửa C2 thành 9: $(7 + 9) : 2 = 8$.
Bước 3. Ô D2 tự cập nhật thành 8, không cần gõ lại công thức.

## Dễ nhầm
- Quên dấu `=` ở đầu. Máy coi nội dung là văn bản và chỉ hiện lại đúng dòng em gõ.
- Gõ số thay cho địa chỉ ô. Khi dữ liệu thay đổi, kết quả không tự đổi theo.

## Tóm tắt
- Công thức bắt đầu bằng dấu `=` và nên dùng địa chỉ ô.
- Sửa dữ liệu thì kết quả của công thức tự cập nhật.
- Khi sao chép công thức, địa chỉ ô thay đổi theo vị trí mới.

## Câu hỏi
1. Ô A1 chứa 12, ô B1 chứa 4. Nội dung nào gõ vào ô C1 cho kết quả 8?
A. =A1-B1
B. A1-B1
C. =A1/B1
D. =B1-A1
Đáp án: A
Giải thích: 12 trừ 4 bằng 8. Thiếu dấu bằng thì máy chỉ hiện chữ, còn hai công thức kia cho 3 và -8.

2. Ô D2 có công thức =B2*C2. Chép ô D2 sang ô D5 thì D5 có công thức nào?
A. =B2*C2
B. =B5*C5
C. =D5*C5
D. =B3*C3
Đáp án: B
Giải thích: Chép xuống 3 hàng nên B2 thành B5 và C2 thành C5.

3. Công thức nào tính đúng trung bình cộng của hai số ở ô A2 và B2?
A. =A2+B2/2
B. (A2+B2)/2
C. =A2/2+B2
D. =(A2+B2)/2
Đáp án: D
Giải thích: Phải cộng trước nên cần ngoặc, và công thức phải bắt đầu bằng dấu bằng.

4. Công thức trong ô C2 đúng nhưng ô lại hiện một dãy dấu thăng (#####). Em nên làm gì?
A. Xoá công thức rồi nhập lại
B. Thêm một dấu bằng vào đầu công thức
C. Kéo cho cột C rộng ra
D. Sửa các số thành chữ
Đáp án: C
Giải thích: Dãy dấu thăng báo rằng cột quá hẹp để hiện hết con số. Công thức vẫn đúng.

5. Công thức trong bảng tính giúp tính toán tự động vì sao?
A. Vì kết quả tự thay đổi khi dữ liệu ở các ô liên quan thay đổi
B. Vì không cần nhập dữ liệu
C. Vì máy tự đoán số
D. Vì chỉ dùng được một lần
Đáp án: A
Giải thích: Công thức dùng địa chỉ ô nên tự cập nhật khi dữ liệu đổi.

6. Ô B1 = 6, B2 = 4, B3 = `=B1*B2`. Sửa B1 thành 5 thì B3 bằng bao nhiêu?
A. 24
B. 10
C. 20
D. 9
Đáp án: C
Giải thích: $5 \times 4 = 20$.
