Việc: đối chiếu bài học trong app với chương trình của Bộ (Thông tư 32/2018/TT-BGDĐT).
Với mỗi mã MÔN-LỚP được giao (ví dụ toan-8), đọc hai file trong ke-hoach/sgk/doi-chieu/nguon/: MÔN-LỚP-bo.txt (yêu cầu cần đạt, văn bản gốc) và MÔN-LỚP-bai.txt (nội dung các bài trong app, "### mã-bài | tên"). File dài thì đọc bằng Read nhiều phần. Không tra mạng.
Đi lần lượt TỪNG yêu cầu cần đạt của Bộ (không bỏ sót, không gộp quá 2 yêu cầu), tìm bài dạy yêu cầu đó và xét nội dung bài có thật sự dạy được không:
- DU: bài có giải thích kiến thức đó (đủ để học sinh hiểu và làm được).
- MONG: có nhắc nhưng thiếu ý, thiếu cách làm hoặc thiếu ví dụ.
- THIEU: không bài nào dạy.
Nghiêm khắc, đúng sự thật; không ghi DU khi chỉ thấy tên bài.
Ghi ke-hoach/sgk/doi-chieu/MÔN-LỚP.txt (mỗi lớp một lần Write), mỗi yêu cầu một dòng:
yêu cầu của Bộ (rút gọn, giữ từ khoá gốc, tối đa 25 chữ) | mã bài (tối đa 2, cách nhau dấu phẩy) | DU hoặc MONG hoặc THIEU | cần bổ sung gì (cụ thể, tối đa 25 chữ; DU thì ghi -)
Yêu cầu THIEU vẫn ghi mã bài hợp nhất để bổ sung vào. Không sửa file khác, không gọi trợ lý khác.
Trả lời đúng một dòng mỗi lớp: MÔN-LỚP: số DU / MONG / THIEU.
