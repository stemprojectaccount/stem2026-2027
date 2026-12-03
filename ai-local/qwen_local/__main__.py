"""Dùng thử từ dòng lệnh:
  py -m qwen_local "Giải phương trình 2x + 3 = 7"     hỏi một câu
  py -m qwen_local                                    hỏi liên tục; mỗi câu là bài mới, "+ câu" hỏi tiếp cùng bài
"""
import sys

from . import LocalAIError, Session


def show(ans):
    note = f" · gọi lại {ans.attempts - 1} lần" if ans.attempts > 1 else ""
    warn = f" · CẢNH BÁO: vẫn {ans.problem}" if ans.problem else ""
    print(f"[{ans.kind}{note}{warn}]\n{ans.text}\n")


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    s = Session()
    try:
        if len(sys.argv) > 1:
            show(s.ask(" ".join(sys.argv[1:])))
            return 0
        print("Gõ câu hỏi. Mỗi câu là một bài mới; bắt đầu bằng + để hỏi tiếp cùng bài. /thoat để thoát.")
        while True:
            try:
                q = input("> ").strip()
            except EOFError:
                return 0
            if q in ("/thoat", "/exit"):
                return 0
            if q:
                show(s.ask(q.lstrip("+ "), same_problem=q.startswith("+")))
    except LocalAIError as e:
        print("Lỗi:", e, file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
