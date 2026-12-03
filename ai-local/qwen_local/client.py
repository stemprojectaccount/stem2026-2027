"""Gọi API chuẩn OpenAI (/v1/chat/completions) của máy chủ local: Ollama, llama.cpp server, LM Studio.
Chỉ dùng thư viện chuẩn của Python, không cần cài thêm gói nào."""
import json
import socket
import time
import urllib.error
import urllib.request

from . import config


class LocalAIError(Exception):
    """Lỗi có lời giải thích tiếng Việt, in thẳng ra cho người dùng."""


def _post(url, payload, timeout):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {config.API_KEY}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        return json.loads(res.read().decode("utf-8"))


def chat(messages, max_tokens=None, base_url=None, model=None, timeout=None):
    """Gửi một lượt hội thoại, trả về (nội dung, finish_reason).

    Thử lại khi mất kết nối hoặc máy chủ đang bận (lỗi 5xx); nếu máy chủ không nhận các khóa tắt "suy nghĩ"
    (lỗi 400) thì gửi lại không có các khóa đó."""
    base_url = (base_url or config.BASE_URL).rstrip("/")
    url = base_url + "/chat/completions"
    payload = {"model": model or config.MODEL, "messages": messages, "stream": False, **config.PARAMS, **config.NO_THINKING}
    if max_tokens:
        payload["max_tokens"] = max_tokens
    timeout = timeout or config.TIMEOUT

    last = None
    for attempt in range(config.CONNECT_RETRIES):
        try:
            data = _post(url, payload, timeout)
            break
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")[:300]
            if e.code == 400 and "think" in payload:
                for k in config.NO_THINKING:
                    payload.pop(k, None)
                continue
            if e.code == 404:
                raise LocalAIError(f"Máy chủ không có mô hình “{payload['model']}” hoặc sai đường dẫn {url}. "
                                   f"Đặt QWEN_MODEL đúng tên mô hình (Ollama: ollama list). Chi tiết: {body}") from e
            if e.code in (401, 403):
                raise LocalAIError(f"Máy chủ từ chối khóa API (lỗi {e.code}). Đặt QWEN_API_KEY nếu máy chủ yêu cầu.") from e
            if e.code < 500:
                raise LocalAIError(f"Máy chủ trả lỗi {e.code}: {body}") from e
            last = LocalAIError(f"Máy chủ lỗi {e.code}: {body}")
        except urllib.error.URLError as e:
            if isinstance(e.reason, ConnectionRefusedError):
                last = LocalAIError(f"Không kết nối được {base_url}. Hãy bật máy chủ local (Ollama: ollama serve; "
                                    f"LM Studio: bật Local Server) hoặc đặt QWEN_BASE_URL cho đúng.")
            elif isinstance(e.reason, (socket.timeout, TimeoutError)):
                last = LocalAIError(f"Máy chủ không trả lời sau {timeout:.0f} giây. Tăng QWEN_TIMEOUT nếu máy yếu.")
            else:
                last = LocalAIError(f"Lỗi mạng tới {base_url}: {e.reason}")
        except (socket.timeout, TimeoutError):
            last = LocalAIError(f"Máy chủ không trả lời sau {timeout:.0f} giây. Tăng QWEN_TIMEOUT nếu máy yếu.")
        except json.JSONDecodeError as e:
            raise LocalAIError(f"Máy chủ trả về dữ liệu không phải JSON: {e}") from e
        time.sleep(config.BACKOFF_SECONDS * (attempt + 1))
    else:
        raise last or LocalAIError("Không gọi được máy chủ.")

    try:
        choice = data["choices"][0]
        return choice["message"].get("content") or "", choice.get("finish_reason") or "stop"
    except (KeyError, IndexError, TypeError) as e:
        raise LocalAIError(f"Máy chủ trả về sai định dạng OpenAI: {str(data)[:300]}") from e


def ping(base_url=None):
    """True nếu máy chủ trả lời /models (dùng để báo lỗi sớm trước khi chạy test)."""
    try:
        with urllib.request.urlopen((base_url or config.BASE_URL).rstrip("/") + "/models", timeout=5) as res:
            return res.status == 200
    except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError):
        return False
