"""Prompt Router (mục 4 của đặc tả): đoán nhóm câu hỏi rồi bọc vào đúng template trước khi gửi cho mô hình."""
import re
import unicodedata

MATH, CPP, READING = "math", "cpp", "reading"

TEMPLATES = {
    MATH: (
        "Giải bài toán sau theo từng bước ngắn gọn, không viết nháp thử sai:\n"
        "{user_query}\n"
        "Yêu cầu: Chỉ rõ điều kiện biến/trường hợp biên, tính toán chính xác từng dòng, "
        "kiểm tra lại đáp án trước khi kết luận."
    ),
    CPP: (
        "Viết code C++ giải bài toán sau tối ưu thời gian và bộ nhớ:\n"
        "{user_query}\n"
        "Yêu cầu: Phân tích độ phức tạp (tránh vòng lặp lồng nhau gây TLE với T hoặc N lớn), "
        "dùng long long và chia dư MOD đúng chỗ nếu cần, viết code gọn không giải thích dài dòng."
    ),
    READING: (
        "Đây là bài tập đọc hiểu/tóm tắt phục vụ học tập trên lớp. Hãy thực hiện chính xác yêu cầu sau "
        "dựa trên văn bản cung cấp, giữ đúng các dữ kiện quan trọng:\n"
        "{user_query}"
    ),
}


def fold(text):
    """Chữ thường, bỏ dấu tiếng Việt (đ → d) để so từ khóa không phụ thuộc cách gõ."""
    t = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


# Từ khóa đã bỏ dấu. Mỗi lần khớp được 1 điểm; nhóm nhiều điểm nhất thắng.
_CPP = [r"c\+\+", r"\bcode\b", r"lap trinh", r"chuong trinh", r"thuat toan", r"do phuc tap", r"\bmang\b",
        r"#include", r"\bcin\b", r"\bcout\b", r"truy van", r"\btle\b", r"10\^9\s*\+\s*7", r"\bmod\b", r"input|output",
        r"vong lap", r"\bpython\b", r"\bpascal\b", r"\bham\b.*\btra ve\b"]
_READING = [r"tom tat", r"doan van", r"van ban", r"doc hieu", r"y chinh", r"gach dau dong", r"bai tho", r"truyen",
            r"nhan vat", r"tac gia", r"dich\b", r"tieng anh", r"\benglish\b", r"grammar", r"sua loi", r"chinh ta",
            r"viet lai", r"dien tu", r"dat cau", r"nghi luan", r"cam nhan", r"lich su", r"\bnoi dung\b"]
_MATH = [r"phuong trinh", r"bat dang thuc", r"\bmin\b", r"\bmax\b", r"gia tri (nho|lon) nhat", r"chung minh",
         r"\btinh\b", r"ket qua", r"so nguyen", r"nghiem", r"dirichlet", r"it nhat bao nhieu", r"xac suat",
         r"hinh (tam giac|vuong|tron|thang)", r"dien tich", r"chu vi", r"\bmol\b", r"hoa hoc", r"van toc",
         r"[a-z0-9)]\s*[\^=<>]\s*[a-z0-9(]", r"\d+\s*/\s*[a-z0-9]", r"\b[xyz]\b"]


def _score(patterns, text):
    return sum(1 for p in patterns if re.search(p, text))


def classify(question):
    """Trả về "math", "cpp" hoặc "reading".

    C++ thắng khi có từ khóa lập trình (đề code thường kèm công thức, nên không để Toán giành).
    Đọc hiểu thắng Toán khi hòa: đoạn văn có năm, số liệu vẫn là bài đọc. Không khớp gì thì coi là Đọc hiểu,
    vì template này không bắt mô hình tính toán và chặn lỗi từ chối nhầm."""
    t = fold(question)
    cpp, reading, math = _score(_CPP, t), _score(_READING, t), _score(_MATH, t)
    if cpp >= 2 or (cpp == 1 and cpp >= reading and cpp >= math):
        return CPP
    if math > reading:
        return MATH
    return READING


def wrap(question, kind=None):
    """(nhóm, prompt đã bọc template) cho một câu hỏi."""
    kind = kind or classify(question)
    return kind, TEMPLATES[kind].format(user_query=question.strip())
