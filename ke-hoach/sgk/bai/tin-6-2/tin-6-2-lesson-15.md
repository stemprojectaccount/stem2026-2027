---
id: tin-6-2-lesson-15
title: Thuật toán
images:
  - LampFlowchart.svg | Sơ đồ khối xử lí khi đèn không sáng. Hình thoi là câu hỏi: Đã cắm điện chưa? Bóng cháy chưa? Đi theo mũi tên Yes (có) hoặc No (chưa) sẽ biết phải cắm điện, thay bóng hay sửa đèn.
videos:
  - 7nWOzIuWBjg | Giảng khái niệm thuật toán, đầu vào, đầu ra và hai cách mô tả.
  - VF__uj6V5hM | Bài giảng trên kênh TTK23 channel.
sources:
  - https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-tin-hoc-6.4699918592
---
## Mục tiêu
- Giải thích được thuật toán là gì, chỉ ra đầu vào và đầu ra.
- Mô tả được thuật toán đơn giản bằng lời hoặc bằng sơ đồ khối.

## Kiến thức cần nhớ
Muốn gấp một chiếc mũ giấy, em làm theo từng bước trong tờ hướng dẫn. Nếu thiếu một bước hoặc làm sai thứ tự thì không ra chiếc mũ. Tờ hướng dẫn ấy chính là một thuật toán.

**Thuật toán** là dãy các chỉ dẫn rõ ràng, có trình tự, để giải quyết một nhiệm vụ hay một bài toán.

- **Đầu vào**: những thông tin, vật liệu có trước khi bắt đầu.
- **Đầu ra**: kết quả nhận được sau khi thực hiện.

Một thuật toán tốt cần **rõ ràng** (ai đọc cũng làm giống nhau), **đúng thứ tự** và **kết thúc** sau một số bước.

**Hai cách mô tả thuật toán:**

**Cách 1. Liệt kê các bước** bằng ngôn ngữ tự nhiên: Bước 1, Bước 2…

**Cách 2. Sơ đồ khối**, dùng các hình nối bằng mũi tên:

| Hình | Ý nghĩa |
|---|---|
| Hình chữ nhật bo tròn | Bắt đầu hoặc kết thúc |
| Hình bình hành | Đưa thông tin vào hoặc ra |
| Hình chữ nhật | Một bước xử lí |
| Hình thoi | Kiểm tra điều kiện |
| Mũi tên | Bước tiếp theo |

**Sơ đồ khối cho rẽ nhánh.** Bài toán: kiểm tra một số n là chẵn hay lẻ.

```
[Bắt đầu]
   ↓
/ Nhập n /
   ↓
< n chia hết cho 2? >
  Đúng ↓           Sai ↓
[Thông báo: chẵn] [Thông báo: lẻ]
   ↓                  ↓
      [Kết thúc]
```

**Sơ đồ khối cho lặp.** Bài toán: đếm từ 1 đến 3.

```
[Bắt đầu] → [d ← 1] → < d ≤ 3? >
                       Đúng → [Báo d] → [d ← d + 1] → quay lại kiểm tra
                       Sai  → [Kết thúc]
```

Liệt kê cho bài toán lặp: Bước 1. Đặt d = 1. Bước 2. Nếu d ≤ 3 thì báo d, tăng d lên 1 rồi quay lại Bước 2. Bước 3. Nếu d > 3 thì kết thúc.

## Ví dụ
**Ví dụ 1.** Thuật toán tính trung bình cộng hai số a và b.
Đầu vào: hai số a, b. Đầu ra: trung bình cộng.
Bước 1. Nhập a, b.
Bước 2. Tính tổng: lấy a cộng b.
Bước 3. Lấy tổng chia cho 2.
Bước 4. Thông báo kết quả.
Thử với a = 7, b = 9: tổng là 16, kết quả là 8.

**Ví dụ 2.** Pha nước chanh. Đầu vào: chanh, đường, nước. Đầu ra: cốc nước chanh. Các bước: vắt chanh, cho đường, rót nước, khuấy tan.

**Ví dụ 3.** Thuật toán: nhập điểm, nếu điểm từ 5 trở lên thì báo "Đạt", nếu không thì báo "Chưa đạt". Mô tả bằng liệt kê.
Bước 1. Nhập điểm.
Bước 2. Nếu điểm $\ge 5$ thì báo "Đạt".
Bước 3. Nếu không thì báo "Chưa đạt".
Thử điểm 4: điều kiện sai, báo "Chưa đạt".

## Dễ nhầm
- Viết chỉ dẫn mơ hồ như "cho một ít đường". Nên viết "cho 2 thìa đường".
- Lẫn đầu vào với bước đầu tiên. Đầu vào là thứ đã có, không phải việc phải làm.

## Tóm tắt
- Thuật toán là dãy chỉ dẫn rõ ràng, có trình tự để giải quyết nhiệm vụ.
- Đầu vào là cái đã có, đầu ra là kết quả.
- Mô tả bằng cách liệt kê bước hoặc bằng sơ đồ khối.

## Câu hỏi
1. Thuật toán là gì?
A. Một loại máy tính
B. Một phép cộng
C. Dãy chỉ dẫn rõ ràng, có trình tự để giải quyết nhiệm vụ
D. Một ngôn ngữ lập trình
Đáp án: C
Giải thích: Thuật toán nói rõ làm gì, theo thứ tự nào để đạt kết quả.

2. Thuật toán tính diện tích hình chữ nhật có đầu vào là gì?
A. Chiều dài và chiều rộng
B. Diện tích
C. Phép nhân
D. Chu vi
Đáp án: A
Giải thích: Phải có chiều dài, chiều rộng thì mới tính được. Diện tích là đầu ra.

3. Trong sơ đồ khối, hình thoi dùng để làm gì?
A. Bắt đầu
B. Nhập dữ liệu
C. Kết thúc
D. Kiểm tra điều kiện
Đáp án: D
Giải thích: Từ hình thoi có hai mũi tên đi ra, ứng với đúng và sai.

4. Chỉ dẫn nào rõ ràng nhất?
A. Đun một lúc
B. Đun nước trong 5 phút
C. Đun vừa đủ
D. Đun cho tới khi thấy được
Đáp án: B
Giải thích: "5 phút" là con số cụ thể, ai làm cũng giống nhau.

5. Trong sơ đồ khối của bài toán chẵn lẻ, hình thoi dùng để làm gì?
A. Bắt đầu thuật toán
B. Hiển thị kết quả
C. Kiểm tra điều kiện "n chia hết cho 2"
D. Kết thúc thuật toán
Đáp án: C
Giải thích: Hình thoi dùng để kiểm tra điều kiện và rẽ sang nhánh đúng hoặc sai.

6. Trong sơ đồ khối đếm từ 1 đến 3, bước "d ← d + 1" và quay lại kiểm tra thể hiện cấu trúc nào?
A. Tuần tự
B. Rẽ nhánh
C. Không cấu trúc nào
D. Lặp
Đáp án: D
Giải thích: Quay lại kiểm tra và làm lại các bước là cấu trúc lặp.
