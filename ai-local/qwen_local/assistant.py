"""Ghép các phần: Router → gọi mô hình → Output Guard → gọi lại gọn hơn nếu lỗi.

Chính sách ngữ cảnh (mục 3): mỗi bài mới bắt đầu với lịch sử trống, chỉ giữ lịch sử khi hỏi tiếp cùng một bài,
để lỗi của bài trước không "lây" sang bài sau."""
from dataclasses import dataclass, field

from . import client, config, guard, router


@dataclass
class Answer:
    text: str
    kind: str              # "math" | "cpp" | "reading"
    attempts: int          # số lần gọi mô hình (1 = không phải gọi lại)
    problem: str = None    # lỗi còn lại sau khi đã gọi lại hết lượt (None = ổn)


@dataclass
class Session:
    base_url: str = None
    model: str = None
    history: list = field(default_factory=list)
    kind: str = None

    def new_problem(self):
        """Xóa ngữ cảnh cũ khi chuyển sang bài mới."""
        self.history.clear()
        self.kind = None

    def ask(self, question, same_problem=False, kind=None):
        """Hỏi một câu. same_problem=True khi hỏi tiếp về đúng bài đang làm (giữ lịch sử)."""
        if not same_problem:
            self.new_problem()
        if not self.history:
            self.kind, prompt = router.wrap(question, kind)
        else:
            prompt = question  # câu hỏi tiếp trong cùng bài: đã có template ở lượt đầu
        messages = [{"role": "system", "content": config.SYSTEM_PROMPT}, *self.history, {"role": "user", "content": prompt}]

        attempts, problem, text = 0, None, ""
        max_tokens = None
        while True:
            attempts += 1
            raw, finish = client.chat(messages, max_tokens=max_tokens, base_url=self.base_url, model=self.model)
            text = guard.clean(raw)
            problem = guard.check(text, finish, self.kind)
            if not problem or attempts > config.MAX_GUARD_RETRIES:
                break
            # Gọi lại từ đầu (không kèm câu trả lời hỏng, tránh quán tính lỗi), yêu cầu gọn hơn.
            messages = [*messages[:-1], {"role": "user", "content": prompt + guard.retry_note(problem)}]
            if problem == guard.TRUNCATED:
                max_tokens = config.RETRY_MAX_TOKENS

        self.history += [{"role": "user", "content": prompt}, {"role": "assistant", "content": text}]
        return Answer(text=text, kind=self.kind, attempts=attempts, problem=problem)


def ask(question, **kw):
    """Hỏi một câu độc lập (luôn là bài mới)."""
    return Session(**kw).ask(question)
