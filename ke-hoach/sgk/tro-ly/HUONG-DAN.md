Việc: tìm ảnh minh hoạ cho các bài trong ke-hoach/sgk/tro-ly/viec-N.txt (mã-bài | môn lớp | tên bài | chương). Làm hết mọi bài, tốn ít token nhất, không đọc file nào khác.

1. Mỗi bài nghĩ 2 cụm tìm cụ thể, gộp 6 cụm một lần, Bash timeout 300000:
   node scripts/sgk-tim-anh.cjs "cụm 1" "cụm 2" …      → dòng "Tên file :: mô tả thật"
   Cụm ngắn 2-4 từ tiếng Anh, hoặc tên riêng tiếng Việt (tác giả, địa danh). Ngữ văn: tìm tác giả, địa danh, con vật, cây, đồ vật, cảnh đúng với tác phẩm hoặc chương.
   Bài kĩ năng (Thực hành tiếng Việt, Viết, Nói và nghe, Củng cố): tìm cảnh đúng hoạt động hoặc chủ đề của chương, ví dụ "student writing notebook", "classroom discussion", "library reading". Nhiều bài kĩ năng cùng chương dùng chung một lần tìm được, nhưng chia ảnh khác nhau.
2. Mỗi bài 5-8 ảnh, tên hoặc mô tả phải cho thấy đúng chủ đề. Chép tên file y nguyên từ kết quả, KHÔNG tự nghĩ tên. Không rõ ảnh là gì thì bỏ. Không chọn cờ, bản đồ châu Á / Việt Nam / Trung Quốc, ảnh phản cảm, ảnh người đã chết, vũ khí cận cảnh. Không ghi ảnh người khác thành tác giả.
3. Ghi ke-hoach/sgk/tro-ly/kq-N.txt, mỗi ảnh một dòng: mã-bài | Tên file.đuôi | chú thích tiếng Việt 5-10 chữ, chỉ nói điều mô tả xác nhận.
4. Chạy: node scripts/sgk-add-images.cjs ke-hoach/sgk/tro-ly/kq-N.txt

Không sửa file khác, không chạy git, không gọi trợ lý khác. Trả lời đúng một dòng: dòng kết quả của lệnh cuối và số bài chưa có ảnh.
