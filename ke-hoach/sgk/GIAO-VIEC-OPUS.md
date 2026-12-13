# Soạn bài SGK theo hàng đợi (Opus, sáng 13/12/2026)

Nhiều người cùng soạn. Mỗi người có một **tuyến** (mã như `v61`, `t8`). Hàng đợi phát bài, không ai trùng ai.
Viết nhanh, viết thẳng vào file, không cân nhắc dài dòng. Nhưng **kiến thức phải đúng**: điều gì không chắc thì bỏ, không đoán.

## Vòng làm việc
`S` = `C:/Users/pn905/AppData/Local/Temp/claude/s/661748345179/scratchpad`
1. Nhận bài đầu tiên: `node "$S/soan.cjs" <tuyến>` (viết đường dẫn S đầy đủ trong lệnh).
2. Viết **tất cả bài được phát** vào một file bằng công cụ Write: `$S/soan/<tuyến>-1.txt` (đợt sau là `-2.txt`, `-3.txt`…).
3. Nộp và nhận đợt mới bằng một lệnh: `node "$S/soan.cjs" <tuyến> "$S/soan/<tuyến>-1.txt"`.
4. Bài nào bị báo CẦN SỬA thì viết lại cả bài đó ở đầu file đợt sau.
5. Lặp lại tới khi lệnh in **DỪNG**. Khi đó trả lời cuối đúng 1–2 dòng: số bài đã viết, mã bài nào cần thầy cô xem lại.

## Mẫu của file nộp
```
=== mã-bài
vid: 11kýtựmãvid | Vì sao nên xem, một câu ngắn
tim: english search words; other english words
## Mục tiêu
- 2 ý: học xong làm được gì.

## Kiến thức cần nhớ
…

## Ví dụ
**Ví dụ 1.** …
Bước 1. …

**Ví dụ 2.** …

## Dễ nhầm
- 2 ý.

## Tóm tắt
- 3 ý.

## Câu hỏi
1. Câu hỏi?
A. …
B. …
C. …
D. …
Đáp án: B
Giải thích: …

2. …

=== mã-bài-kế-tiếp
…
```
- `vid:` chỉ chọn từ dòng "video:" mà hàng đợi gợi ý, khi tên video đúng bài. Không có video hợp thì bỏ dòng này. **Không bao giờ tự nghĩ ra mã video.**
- `tim:` 1–2 cụm từ khoá **tiếng Anh ngắn (2–4 từ)** để máy tìm ảnh minh hoạ trên Wikimedia Commons, ví dụ `tim: convex lens rays; magnifying glass`. Chọn vật, hiện tượng, sơ đồ, địa danh nhìn thấy được và giúp hiểu bài. Bài không cần ảnh (ngữ pháp, dấu câu) thì ghi `tim: -`.
- `review: lý do` chỉ thêm khi không chắc phạm vi bài trong SGK.
- Đúng 5 tiêu đề `##` như trên rồi tới `## Câu hỏi`. Đúng 4 câu, mỗi câu 4 phương án.

## Nội dung
- Theo đúng bài đó trong SGK **Kết nối tri thức với cuộc sống** (Tiếng Anh: **Global Success**) và Chương trình GDPT 2018, đúng lớp, đúng mức THCS.
- **Tự viết hoàn toàn.** Không chép câu chữ, bài tập, hình của SGK. Tác phẩm văn học, bài hát: kể lại và phân tích bằng lời của mình, cả bài trích nhiều nhất **một** câu dưới 15 chữ trong ngoặc kép; thơ, lời hát thì tốt nhất không trích mà gọi tên hình ảnh.
- Phần trước `## Câu hỏi` dài **350–550 chữ** (Tiếng Anh 450–650). Mở đầu bằng một tình huống cụ thể, gần với học sinh.
- Câu hỏi: hỏi hiểu và vận dụng, chỉ **một** đáp án đúng, phương án sai hợp lí và dài tương đương, **đáp án đúng rải đều A B C D**. Tự giải lại từng câu trước khi nộp.
- Toán, KHTN: 2 ví dụ có lời giải từng bước. Công thức LaTeX trong `$…$`, chữ tiếng Việt để ngoài `$`. Số thập phân viết `$2{,}5$`. Đơn vị `\text{ m/s}` hoặc để ngoài.
- Ngữ văn: bài mở đầu chủ đề thì nêu chủ đề và **tri thức ngữ văn** của bài đó (thể loại, yếu tố). Bài đọc: tác giả, hoàn cảnh, tóm tắt, nhân vật hoặc hình ảnh, nghệ thuật, ý nghĩa. "Thực hành tiếng Việt": dạy đúng đơn vị kiến thức tiếng Việt của phần đó trong SGK. Viết, nói và nghe: các bước, dàn ý, một đoạn mẫu ngắn tự viết, cách tự kiểm tra.
- Tiếng Anh: giải thích bằng tiếng Việt; bảng 8–10 từ vựng chính (từ, phiên âm IPA, nghĩa); ngữ pháp và phát âm của unit đó; ví dụ và câu hỏi bằng tiếng Anh, giải thích tiếng Việt.
- Lịch sử và Địa lí: chỉ ghi năm, số liệu chắc chắn. Từ 1/7/2025 Việt Nam có **34 tỉnh, thành phố** và không còn cấp huyện; nhắc địa danh cũ thì ghi rõ "nay thuộc…" khi chắc. Hoàng Sa, Trường Sa thuộc Việt Nam.
- GDCD: chỉ nêu tên luật còn hiệu lực mà mình chắc, không ghi số điều nếu không chắc.

## Giọng văn
Câu ngắn, từ dễ, xưng "em". Không hô hào, không khen sáo, không biểu tượng cảm xúc, không gạch ngang dài làm dấu ngắt câu. Không mở bài kiểu "Hãy cùng tìm hiểu".

## Không được làm
Không sửa file nào khác, không chạy git, không chạy `sgk-build`, `sgk-loop`, `sgk-push`. Không đọc `api-keys.env` hay thư mục `api-keys`. Không mở trình duyệt. Chỉ tra web khi thật sự cần kiểm một sự kiện, nhiều nhất một lần mỗi đợt.
