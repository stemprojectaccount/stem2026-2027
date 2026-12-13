---
id: tin-9-2-lesson-9a
title: Sử dụng công cụ xác thực dữ liệu
timanh: spreadsheet table; household budget
images:
  - Microsoft Office Excel (2025–present).svg | Biểu tượng Microsoft Excel phiên bản mới
  - Office Excel 2007 logo.svg | Logo Microsoft Office Excel 2007
  - Microsoft Office Excel (2013–2019).svg | Logo Microsoft Excel 2013-2019
videos:
  - S5o0PD3q29Y | Bài giảng làm mẫu cách đặt điều kiện nhập dữ liệu cho từng cột trong bảng tính.
---
## Mục tiêu
- Giải thích được vì sao cần kiểm soát dữ liệu khi nhập vào bảng tính.
- Dùng được công cụ xác thực dữ liệu để tạo danh sách chọn và giới hạn giá trị nhập.

## Kiến thức cần nhớ
Cả nhà em cùng ghi khoản chi vào một bảng tính. Mẹ gõ "Ăn uống", em gõ "an uong", anh gõ "Đồ ăn". Có dòng số tiền bị gõ thành số âm. Đến cuối tháng, máy không thể cộng đúng các khoản ăn uống vì tên mỗi dòng một kiểu.

**Xác thực dữ liệu** (Data Validation) là công cụ đặt điều kiện cho dữ liệu được nhập vào ô. Dữ liệu không thoả mãn thì máy báo lỗi.

**Các bước trong Excel**
1. Chọn vùng ô cần kiểm soát.
2. Vào thẻ Data, chọn Data Validation.
3. Ở thẻ Settings, chọn kiểu dữ liệu trong ô Allow.
4. Nhập điều kiện rồi nháy OK.

| Chọn trong ô Allow | Ô chỉ nhận |
|---|---|
| Whole number | Số nguyên trong phạm vi cho phép |
| Decimal | Số trong phạm vi cho phép, kể cả số thập phân |
| List | Một giá trị có trong danh sách |
| Date | Ngày trong khoảng cho phép |
| Text length | Văn bản có độ dài cho phép |

**Lời nhắc và thông báo**
- Thẻ Input Message: hiện lời nhắc khi người dùng chọn ô.
- Thẻ Error Alert: hiện thông báo khi nhập sai. Kiểu **Stop** chặn hẳn dữ liệu sai. Kiểu Warning và Information chỉ cảnh báo, người dùng vẫn có thể giữ dữ liệu đó.

## Ví dụ
**Ví dụ 1.** Tạo danh sách chọn cho cột Khoản chi, vùng B2 đến B50.
Bước 1. Gõ bốn khoản Ăn uống, Điện nước, Học tập, Đi lại vào các ô F2 đến F5.
Bước 2. Chọn vùng B2 đến B50, vào Data, chọn Data Validation.
Bước 3. Ở ô Allow chọn List. Nháy vào ô Source rồi dùng chuột quét vùng F2 đến F5. Nháy OK.
Kết quả: mỗi ô trong cột có mũi tên để chọn. Ai nhập cũng ra đúng một cách viết.

**Ví dụ 2.** Cột Số tiền chỉ nhận số nguyên lớn hơn 0.
Bước 1. Chọn vùng C2 đến C50, mở Data Validation.
Bước 2. Ở ô Allow chọn Whole number, ở ô Data chọn greater than, nhập 0.
Bước 3. Thử nhập -5000. Máy báo lỗi và không nhận.

## Dễ nhầm
- Nghĩ rằng công cụ tự sửa các ô đã nhập sai từ trước. Nó chỉ kiểm tra khi em nhập mới. Dữ liệu cũ phải tự rà lại.
- Nghĩ rằng dữ liệu được máy chấp nhận là đúng sự thật. Máy chỉ kiểm tra điều kiện, không biết hoá đơn thật ghi bao nhiêu.

## Tóm tắt
- Xác thực dữ liệu đặt điều kiện cho ô, giúp dữ liệu thống nhất và ít sai.
- List tạo danh sách chọn, Whole number và Decimal giới hạn số.
- Kiểu Stop chặn dữ liệu sai, hai kiểu còn lại chỉ cảnh báo.

## Câu hỏi
1. Cột Lớp chỉ được nhận một trong ba giá trị 9A, 9B, 9C. Trong ô Allow, em chọn mục nào?
A. Whole number
B. Date
C. List
D. Decimal
Đáp án: C
Giải thích: List cho phép chọn một giá trị trong danh sách có sẵn. 9A, 9B, 9C không phải là số hay ngày.

2. Cột Điểm nhận các số từ 0 đến 10, kể cả điểm lẻ như 7,5. Cách đặt nào đúng?
A. Chọn Whole number, từ 0 đến 10
B. Chọn Decimal, từ 0 đến 10
C. Chọn Text length, từ 0 đến 10
D. Chọn Date, từ 0 đến 10
Đáp án: B
Giải thích: 7,5 là số thập phân nên phải chọn Decimal. Nếu chọn Whole number, máy sẽ không nhận 7,5.

3. Cột Số tiền có điều kiện lớn hơn 0. Hoá đơn ghi 500000 nhưng em gõ nhầm 50000. Điều gì xảy ra?
A. Máy báo lỗi vì số tiền không đúng hoá đơn
B. Máy tự sửa lại thành 500000
C. Máy xoá luôn cả dòng dữ liệu đó
D. Máy vẫn nhận vì 50000 thoả mãn điều kiện
Đáp án: D
Giải thích: Máy chỉ biết điều kiện lớn hơn 0. Muốn phát hiện lỗi này, em phải đối chiếu với hoá đơn.

4. Em muốn máy chặn hẳn dữ liệu sai, không cho giữ lại trong ô. Ở thẻ Error Alert, em chọn kiểu nào?
A. Stop
B. Warning
C. Information
D. Input Message
Đáp án: A
Giải thích: Stop không cho nhập dữ liệu sai. Warning và Information vẫn cho giữ lại, còn Input Message là lời nhắc khi chọn ô.
