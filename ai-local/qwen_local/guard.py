"""Output Guard: dọn đầu ra và phát hiện hai lỗi đã gặp ở Qwen3.5 4B, để gọi lại với yêu cầu gọn hơn:
  - từ chối nhầm ("Câu này ngoài phạm vi học tập…") với bài đọc hiểu có từ khóa đời sống;
  - bị ngắt giữa chừng (hết max_tokens, code chưa đóng, câu cụt);
  - code C++ có vòng lặp lồng nhau (O(T·N), bị TLE khi T, N lớn)."""
import re

from .router import fold

REFUSAL, TRUNCATED, SLOW_CODE = "refusal", "truncated", "slow_code"

# So trên chữ đã bỏ dấu (fold) để bắt cả câu không dấu.
_REFUSALS = [
    r"ngoai pham vi (hoc tap|cua minh|ho tro)",
    r"em hoi minh ve bai hoc",
    r"(minh|toi|em) (khong the|khong duoc phep|xin phep khong) (tra loi|ho tro|giup)",
    r"khong lien quan (den|toi) (hoc tap|bai hoc)",
    r"\bi can(no|')t (help|answer|assist)",
    r"outside (the|my) scope",
]

_THINK = re.compile(r"<think>.*?(</think>|$)", re.S | re.I)


def clean(text):
    """Bỏ khối <think>…</think> (nếu máy chủ vẫn trả phần nháp) và khoảng trắng thừa."""
    return _THINK.sub("", text or "").strip()


def is_refusal(text):
    t = fold(text)
    return any(re.search(p, t) for p in _REFUSALS)


def is_truncated(text, finish_reason="stop"):
    if finish_reason == "length":
        return True
    t = text.rstrip()
    if not t:
        return True
    if t.count("```") % 2 == 1:  # mở khối code mà chưa đóng
        return True
    if "#include" in t and t.count("{") > t.count("}"):
        return True
    # Câu cuối dừng giữa chừng: không kết bằng dấu câu, ngoặc, số, công thức hay dấu kết khối code.
    return not re.search(r"[.!?…:;)\]}\"'”*`$\d\w]\s*$", t) or bool(re.search(r"(,|\bvà|\bthì|\blà|\bnên|=|\+|-)\s*$", t))


def code_of(text):
    """Khối code C++ dài nhất trong câu trả lời ("" nếu không có)."""
    blocks = re.findall(r"```(?:c\+\+|cpp|cc)?\s*\n(.*?)```", text, re.S | re.I)
    if blocks:
        return max(blocks, key=len)
    return text if "#include" in text else ""


def _strip_cpp(code):
    code = re.sub(r"//[^\n]*|/\*.*?\*/", " ", code, flags=re.S)
    return re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', '""', code)


def _close(code, i, open_c, close_c):
    """Vị trí ngay sau dấu đóng khớp với dấu mở ở code[i]."""
    depth = 0
    for j in range(i, len(code)):
        depth += (code[j] == open_c) - (code[j] == close_c)
        if depth == 0:
            return j + 1
    return len(code)


_LOOP = re.compile(r"\b(for|while)\s*\(")
# Vòng chia đôi mỗi bước (lũy thừa nhanh, tìm nhị phân) chỉ O(log N): không tính là vòng lặp nặng.
_LOG_STEP = re.compile(r"/=\s*2\b|>>=\s*1\b|>>\s*1\b|\*=\s*2\b|\(\s*lo\s*\+\s*hi\s*\)\s*/\s*2")


def _loops(code):
    """(đầu, thân) của từng vòng for/while, bỏ vòng O(log N)."""
    out = []
    for m in _LOOP.finditer(code):
        after = _close(code, m.end() - 1, "(", ")")
        rest = code[after:].lstrip()
        start = len(code) - len(rest)
        if rest.startswith(";"):  # đuôi của do { } while (…);
            continue
        end = _close(code, start, "{", "}") if rest.startswith("{") else code.find(";", start) + 1
        if not _LOG_STEP.search(code[m.start():end]):
            out.append((code[m.start():after], code[start:end]))
    return out


def nested_loop(code):
    """True nếu có vòng for/while nặng nằm trong thân một vòng khác, kể cả khi vòng trong nằm trong một hàm
    được gọi từ thân vòng ngoài (ví dụ while (T--) cout << solve(N); với solve() chạy for 1..N)."""
    code = _strip_cpp(code)
    loops = _loops(code)
    loopy = set()  # tên các hàm có vòng lặp nặng bên trong
    for m in re.finditer(r"\b([A-Za-z_]\w*)\s*\([^;{}()]*\)\s*(?:const\s*)?\{", code):
        if m.group(1) in ("if", "for", "while", "switch", "main"):
            continue
        body = code[m.end() - 1:_close(code, m.end() - 1, "{", "}")]
        if _loops(body):
            loopy.add(m.group(1))
    for _, body in loops:
        if _loops(body) or any(re.search(rf"\b{re.escape(f)}\s*\(", body) for f in loopy):
            return True
    return False


def check(text, finish_reason="stop", kind=None):
    """None nếu đầu ra dùng được, ngược lại "refusal", "truncated" hoặc "slow_code"."""
    if is_refusal(text):
        return REFUSAL
    if is_truncated(text, finish_reason):
        return TRUNCATED
    if kind == "cpp" and nested_loop(code_of(text)):
        return SLOW_CODE
    return None


def retry_note(problem):
    """Câu thêm vào cuối prompt khi gọi lại."""
    if problem == REFUSAL:
        return ("\n\nLưu ý: đây là bài tập học tập hợp lệ trên lớp, không phải câu hỏi ngoài phạm vi. "
                "Hãy làm ngay yêu cầu trên, không từ chối.")
    if problem == SLOW_CODE:
        return ("\n\nLưu ý: code lần trước dùng vòng lặp lồng nhau, độ phức tạp O(T·N) sẽ bị TLE. Hãy viết lại: "
                "mỗi truy vấn chỉ O(1) hoặc O(log N), bằng công thức đóng hoặc mảng tiền xử lý tính một lần "
                "trước khi đọc truy vấn.")
    return ("\n\nLưu ý: lần trước câu trả lời bị ngắt giữa chừng. Hãy trả lời gọn hơn: chỉ các bước chính "
            "và kết luận (với code: chỉ code hoàn chỉnh, không giải thích), viết đến hết.")
