# qwen_local: điều phối prompt cho Qwen3.5 4B chạy offline

Code theo file đặc tả `Dac_Ta_Toi_Uu_AI_Local_Qwen3_5_4B.docx`. Chỉ dùng thư viện chuẩn Python 3.9+, không phải cài thêm gì.

| File | Làm gì |
|---|---|
| `qwen_local/config.py` | System prompt chuẩn (mục 3). Temperature 0.15, Top_P 0.85, Max_Tokens 1024. Tắt chế độ suy nghĩ. Địa chỉ máy chủ |
| `qwen_local/router.py` | Prompt Router (mục 4). Xếp câu hỏi vào nhóm Toán/Logic, C++ hoặc Đọc hiểu, rồi bọc vào đúng template |
| `qwen_local/guard.py` | Output Guard. Bắt 3 lỗi: từ chối nhầm, bị ngắt giữa chừng, code C++ có vòng lặp lồng (TLE). Bỏ phần `<think>` |
| `qwen_local/client.py` | Gọi API chuẩn OpenAI `/v1/chat/completions`. Tự thử lại khi mất kết nối và báo lỗi bằng tiếng Việt |
| `qwen_local/assistant.py` | Ghép các phần trên lại. Mỗi bài mới xoá lịch sử cũ, gặp lỗi thì gọi lại gọn hơn (tối đa 2 lần) |
| `test_suite.py` | Chạy 4 test case chuẩn (mục 5), in PASS/FAIL chi tiết |

## Chạy

1. Bật một máy chủ local có mô hình Qwen3.5 4B:
   - Ollama: `ollama serve`, rồi dùng tên mô hình xem bằng `ollama list`
   - llama.cpp: `llama-server -m Qwen3.5-4B-Q4_K_M.gguf --port 8080 --jinja`
   - LM Studio: bật Local Server (cổng 1234)
2. Khai báo địa chỉ máy chủ (PowerShell):
   ```
   $env:QWEN_BASE_URL = "http://localhost:8080/v1"   # Ollama: http://localhost:11434/v1
   $env:QWEN_MODEL    = "qwen3.5-4b"
   ```
3. Chạy từ thư mục `ai-local`:
   ```
   py test_suite.py --selftest     # tự kiểm tra, không cần máy chủ
   py test_suite.py -v             # chạy 4 test với mô hình thật, in cả câu trả lời
   py -m qwen_local "Cho x, y > 0 ..."   # hỏi một câu
   py -m qwen_local                # hỏi liên tục; gõ "+ câu" để hỏi tiếp cùng bài
   ```

Mã thoát của `test_suite.py`: 0 là tất cả PASS, 1 là có FAIL, 2 là không kết nối được máy chủ. Test 2 dùng `g++` (nếu máy có) để biên dịch code của mô hình, rồi chạy với 10^5 truy vấn.

## Lưu ý

- System prompt được chép đúng nguyên văn từ đặc tả. Đặc tả ghi "76 từ", nhưng đếm theo khoảng trắng thì được 97 từ.
- Mỗi máy chủ dùng một khoá khác nhau để tắt chế độ suy nghĩ. Code gửi cả ba khoá. Nếu máy chủ báo lỗi 400 vì không nhận khoá nào đó, code tự gửi lại mà không kèm các khoá này.
- Guard chỉ phát hiện được lỗi về hình thức: từ chối, bị ngắt, vòng lặp lồng. Nếu mô hình tính sai (ví dụ test 3) thì guard không tự sửa được. Test suite sẽ báo FAIL cho trường hợp đó.
