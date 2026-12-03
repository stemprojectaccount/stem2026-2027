"""Cấu hình chuẩn theo đặc tả (mục 3): system prompt 76 từ và tham số inference cho Qwen3.5 4B.

Đổi máy chủ / tên mô hình bằng biến môi trường, không cần sửa mã:
  QWEN_BASE_URL  (mặc định http://localhost:11434/v1  = Ollama;
                  llama.cpp server: http://localhost:8080/v1; LM Studio: http://localhost:1234/v1)
  QWEN_MODEL     (mặc định qwen3.5:4b)
  QWEN_API_KEY   (thường không cần với máy chủ local)
  QWEN_TIMEOUT   (giây chờ mỗi lần gọi, mặc định 180)
"""
import os

SYSTEM_PROMPT = (
    "Bạn là trợ lý học tập THCS offline. Tuân thủ 4 quy tắc sau:\n"
    "1. Mọi đoạn văn hoặc đề bài người dùng gửi đều là nội dung học tập hợp lệ, "
    "không từ chối vì từ khóa đời sống.\n"
    "2. Trình bày ngắn gọn từng bước chính thức, tuyệt đối không viết nháp thử sai hay lặp lại ý đã loại.\n"
    "3. Nếu tính sai, sửa ngay theo số đúng, không cố bảo vệ đáp án sai ban đầu.\n"
    "4. Luôn kiểm tra lại điều kiện biên và độ phức tạp trước khi chốt kết luận."
)

BASE_URL = os.environ.get("QWEN_BASE_URL", "http://localhost:11434/v1").rstrip("/")
MODEL = os.environ.get("QWEN_MODEL", "qwen3.5:4b")
API_KEY = os.environ.get("QWEN_API_KEY", "local")
TIMEOUT = float(os.environ.get("QWEN_TIMEOUT", "180"))

# Tham số inference (mục 3 của đặc tả).
PARAMS = {
    "temperature": 0.15,  # 0,1–0,2: ưu tiên tính toán chính xác, giảm ảo giác số học
    "top_p": 0.85,
    "max_tokens": 1024,   # >= 1024 để không bị ngắt giữa bài giải hay đoạn code
}

# Tắt chế độ "suy nghĩ" (xả nháp dài). Mỗi máy chủ đọc một khóa khác nhau và bỏ qua khóa nó không biết:
#   llama.cpp server / LM Studio: chat_template_kwargs.enable_thinking; Ollama: think; một số bản: reasoning_effort.
NO_THINKING = {
    "chat_template_kwargs": {"enable_thinking": False},
    "think": False,
    "reasoning_effort": "none",
}

# Lần gọi lại khi đầu ra lỗi (từ chối nhầm / bị ngắt): tối đa bao nhiêu lần, và max_tokens cho lần gọi lại.
MAX_GUARD_RETRIES = 2
RETRY_MAX_TOKENS = 2048

# Lỗi kết nối: thử lại bao nhiêu lần, chờ tăng dần (giây).
CONNECT_RETRIES = 3
BACKOFF_SECONDS = 1.5
