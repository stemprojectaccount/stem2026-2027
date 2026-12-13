---
id: tin-6-1-lesson-3
title: Thông tin trong máy tính
images:
  - Bits and Bytes.svg | Tám ô 1 và 0 là tám bit, ghép lại thành 1 byte. Phía dưới là các đơn vị lớn hơn, mỗi đơn vị gấp 1024 lần đơn vị đứng trước.
  - Old memory cards.jpg | Hai thẻ nhớ ghi dung lượng 16 MB và 32 MB. Thẻ 32 MB lưu được gấp đôi thẻ 16 MB.
videos:
  - PdgZTkt3F7A | Giảng dãy bit và cách đổi đơn vị đo dung lượng.
  - qg8jrjzM9cI | Bài giảng trên kênh TTK23 channel.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tin-hoc-6.4699918592
---
## Mục tiêu
- Giải thích được vì sao máy tính dùng dãy bit.
- Đọc và ước lượng được dung lượng của tệp, thẻ nhớ, USB.

## Kiến thức cần nhớ
Một bóng đèn chỉ có hai trạng thái: tắt hoặc sáng. Các mạch điện bên trong máy tính cũng vậy, nên máy dùng hai kí hiệu 0 và 1.

**Bit** là đơn vị nhỏ nhất để lưu trữ thông tin. Mỗi bit nhận một trong hai giá trị 0 hoặc 1. Một bit chỉ phân biệt được 2 trường hợp, hai bit phân biệt được 4 trường hợp (00, 01, 10, 11), ba bit được 8 trường hợp.

**Mọi dữ liệu trong máy đều là dãy bit:**
- Số được đổi sang dãy 0 và 1.
- Văn bản: mỗi kí tự ứng với một dãy bit.
- Hình ảnh: ảnh chia thành rất nhiều điểm ảnh, màu của mỗi điểm được ghi bằng dãy bit.
- Âm thanh: độ cao, độ to theo thời gian được ghi thành số rồi thành dãy bit.

**Đơn vị đo dung lượng.** 8 bit tạo thành 1 byte. Các đơn vị lớn hơn:

| Đơn vị | Kí hiệu | Giá trị |
|---|---|---|
| Kilobyte | KB | 1024 byte |
| Megabyte | MB | 1024 KB |
| Gigabyte | GB | 1024 MB |
| Terabyte | TB | 1024 GB |

Khi ước lượng nhanh, có thể coi 1024 xấp xỉ 1000.

**Quy đổi gần đúng theo cách thập phân.** Khi ước lượng nhanh, em coi 1 KB xấp xỉ 1 nghìn byte, 1 MB xấp xỉ 1 triệu byte, 1 GB xấp xỉ 1 tỉ byte.

| Đơn vị | Xấp xỉ | Ví dụ minh hoạ |
|---|---|---|
| 1 KB | 1 000 byte | Một đoạn văn ngắn |
| 1 MB | 1 000 KB | Một bức ảnh nhỏ, một bài hát ngắn |
| 1 GB | 1 000 MB | Một bộ phim ngắn chất lượng thường |
| 1 TB | 1 000 GB | Hàng nghìn bộ phim ngắn |

**Khả năng lưu trữ điển hình của thiết bị nhớ:**

| Thiết bị | Dung lượng thường gặp |
|---|---|
| Đĩa cứng | Hàng trăm GB đến vài TB |
| USB | Vài GB đến vài chục, vài trăm GB |
| Đĩa CD | Khoảng 700 MB |
| Thẻ nhớ | Vài chục đến vài trăm GB |

Giá trị trên chỉ để ước lượng, dung lượng thực tế tuỳ loại thiết bị.

## Ví dụ
**Ví dụ 1.** Một bức ảnh khoảng 4 MB. Thẻ nhớ 16 GB chứa được chừng bao nhiêu ảnh như thế?
Bước 1. Đổi 16 GB $= 16 \times 1024 = 16384$ MB.
Bước 2. Lấy $16384 : 4 = 4096$ ảnh. Thực tế ít hơn một chút vì thẻ còn chứa dữ liệu khác.

**Ví dụ 2.** Dùng 2 bit để ghi bốn hướng: 00 là lên, 01 là xuống, 10 là trái, 11 là phải. Dãy 00 10 10 nghĩa là lên, trái, trái.

**Ví dụ 3.** Một đĩa CD khoảng 700 MB. Mỗi bài hát khoảng 5 MB. Ước lượng chép được bao nhiêu bài?
Bước 1. Chia: $700 : 5 = 140$.
Bước 2. Kết luận: chép được khoảng 140 bài, thực tế ít hơn một chút.

**Ví dụ 4.** Đổi gần đúng 3 GB sang MB và 2 500 KB sang MB.
Bước 1. $3\ \text{GB} \approx 3 \times 1\,000 = 3\,000$ MB.
Bước 2. $2\,500\ \text{KB} \approx 2\,500 : 1\,000 = 2{,}5$ MB.

## Dễ nhầm
- Lẫn bit với byte. 1 byte bằng 8 bit.
- Đổi từ đơn vị lớn sang nhỏ lại chia. Đổi GB sang MB phải nhân 1024.

## Tóm tắt
- Máy tính biểu diễn mọi dữ liệu bằng dãy bit 0 và 1.
- 1 byte = 8 bit.
- Từ KB đến TB, mỗi bậc gấp 1024 lần bậc trước.

## Câu hỏi
1. Vì sao máy tính dùng hai kí hiệu 0 và 1?
A. Vì con người chỉ biết hai số này
B. Vì mạch điện dễ thể hiện hai trạng thái
C. Vì màn hình chỉ có hai màu
D. Vì bàn phím chỉ có hai phím số
Đáp án: B
Giải thích: Mạch điện tử có hai trạng thái rõ rệt, ứng với 0 và 1.

2. Với 3 bit có thể phân biệt được bao nhiêu trường hợp khác nhau?
A. 3
B. 6
C. 9
D. 8
Đáp án: D
Giải thích: Mỗi bit có 2 cách chọn, nên có $2 \times 2 \times 2 = 8$ dãy.

3. Một tệp nặng 2 MB bằng bao nhiêu KB?
A. 2048 KB
B. 1024 KB
C. 4096 KB
D. 512 KB
Đáp án: A
Giải thích: 1 MB = 1024 KB nên 2 MB = 2048 KB.

4. USB còn trống 1 GB. Mỗi video nặng 300 MB. Chép được nhiều nhất mấy video trọn vẹn?
A. 1
B. 2
C. 3
D. 4
Đáp án: C
Giải thích: 1 GB = 1024 MB. Ba video hết 900 MB, bốn video cần 1200 MB nên không đủ chỗ.

5. Dùng cách quy đổi gần đúng, 5 GB xấp xỉ bao nhiêu MB?
A. 50 MB
B. 500 MB
C. 5 000 MB
D. 50 000 MB
Đáp án: C
Giải thích: $5 \times 1\,000 = 5\,000$ MB.

6. Thiết bị nào thường có dung lượng lớn nhất trong các thiết bị sau?
A. Đĩa CD
B. Đĩa cứng
C. Thẻ nhớ nhỏ vài GB
D. USB cũ vài trăm MB
Đáp án: B
Giải thích: Đĩa cứng thường có dung lượng từ hàng trăm GB đến vài TB, lớn hơn các thiết bị còn lại.
