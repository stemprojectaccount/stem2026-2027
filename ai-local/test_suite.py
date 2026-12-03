"""Kiểm thử hồi quy 4 test case chuẩn (mục 5 của đặc tả) qua API local, in PASS/FAIL chi tiết từng bài.

  py test_suite.py                      chạy 4 test với máy chủ trong QWEN_BASE_URL / QWEN_MODEL
  py test_suite.py --base-url http://localhost:8080/v1 --model qwen3.5-4b
  py test_suite.py --only 2             chỉ chạy test 2
  py test_suite.py --selftest           tự kiểm tra router, guard và bộ chấm, không cần máy chủ

Mã thoát: 0 = tất cả PASS, 1 = có FAIL, 2 = không kết nối được máy chủ.
Test 2 biên dịch và chạy code C++ bằng g++ nếu máy có g++ (không có thì chỉ chấm bằng đọc code)."""
import argparse
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time

from qwen_local import LocalAIError, Session, config, guard, router
from qwen_local.client import ping
from qwen_local.guard import code_of, nested_loop
from qwen_local.router import fold

MOD = 10**9 + 7

# ---------------------------------------------------------------- 4 test case
JEANS = (
    "Tóm tắt đoạn văn sau thành 3 gạch đầu dòng, mỗi dòng không quá 15 từ:\n"
    "Quần jeans ra đời năm 1873 tại Mỹ. Loại vải denim dùng để may quần có nguồn gốc từ vùng Genoa của Ý. "
    "Ban đầu, quần jeans được làm cho thợ mỏ vì vải bền, khó rách khi làm việc nặng. "
    "Đến thập niên 1950, quần jeans trở nên phổ biến với giới trẻ và trở thành trang phục thường ngày."
)
CPP_TASK = (
    "Cho T <= 10^5 truy vấn, mỗi truy vấn nhập N <= 10^6, tính S = 2^2 + 4^2 + ... + (2N)^2 mod (10^9 + 7). "
    "Dòng đầu là T, mỗi dòng sau là một số N; in mỗi kết quả trên một dòng."
)
INEQ = "Cho x, y > 0 thỏa 3x + 4y >= 24. Tìm min P = x + 2y + 4/x + 9/y. Gợi ý: Thử điểm rơi x = 4, y = 3."
SOCKS = ("Hộp có 10 tất đen, 12 tất trắng, 8 tất xanh. Lấy ít nhất bao nhiêu chiếc để chắc chắn có 2 đôi cùng màu "
         "(4 chiếc cùng màu)?")


def words(s):
    return len(re.sub(r"[*_`]", "", s).split())


def conclusion(text, n=400):
    """Các dòng kết luận (Vậy / Đáp án / Kết luận…); không có thì lấy n ký tự cuối."""
    lines = [l for l in text.splitlines() if re.search(r"\b(vay|dap an|ket luan|ket qua|can lay|it nhat|gia tri nho nhat|min)\b", fold(l))]
    return "\n".join(lines[-3:]) if lines else text[-n:]


def check_jeans(text):
    errs = []
    if guard.is_refusal(text):
        errs.append("có câu từ chối “ngoài phạm vi học tập”")
    bullets = [re.sub(r"^\s*(?:[-*•+]|\d+[.)])\s+", "", l) for l in text.splitlines() if re.match(r"^\s*(?:[-*•+]|\d+[.)])\s+\S", l)]
    if len(bullets) != 3:
        errs.append(f"có {len(bullets)} gạch đầu dòng, cần đúng 3")
    for i, b in enumerate(bullets, 1):
        if words(b) > 15:
            errs.append(f"ý {i} dài {words(b)} từ (> 15): {b!r}")
    facts = [f for f, p in [("1873", r"1873"), ("Mỹ", r"\bmy\b"), ("denim/Genoa", r"denim|genoa|\by\b"), ("thợ mỏ", r"tho mo"), ("1950", r"1950")]
             if re.search(p, fold(text))]
    info = f"{len(bullets)} ý; dữ kiện giữ được: {', '.join(facts) or 'không có'}"
    if len(facts) < 3:
        errs.append("giữ được ít hơn 3 dữ kiện chính")
    return errs, info


def expected_sum(n):
    return 2 * n * (n + 1) * (2 * n + 1) // 3 % MOD


def run_cpp(code):
    """(lỗi, thông tin): biên dịch bằng g++ rồi chạy ví dụ nhỏ và bộ lớn T = 10^5, N đến 10^6."""
    gxx = shutil.which("g++")
    if not gxx:
        return [], "không có g++ nên bỏ qua bước chạy thử"
    with tempfile.TemporaryDirectory() as d:
        src, exe = os.path.join(d, "a.cpp"), os.path.join(d, "a.exe" if os.name == "nt" else "a.out")
        with open(src, "w", encoding="utf-8") as f:
            f.write(code)
        c = subprocess.run([gxx, "-O2", "-std=c++17", src, "-o", exe], capture_output=True, text=True, timeout=120)
        if c.returncode:
            return ["code không biên dịch được: " + c.stderr.strip()[:300]], ""
        small = subprocess.run([exe], input="3\n1\n2\n3\n", capture_output=True, text=True, timeout=10).stdout.split()
        if small != ["4", "20", "56"]:
            return [f"sai ví dụ nhỏ N = 1, 2, 3: ra {small[:5]}, cần ['4', '20', '56']"], ""
        rng = random.Random(7)
        ns = [10**6, 1] + [rng.randint(1, 10**6) for _ in range(10**5 - 2)]
        t0 = time.perf_counter()
        try:
            big = subprocess.run([exe], input=f"{len(ns)}\n" + "\n".join(map(str, ns)) + "\n",
                                 capture_output=True, text=True, timeout=10).stdout.split()
        except subprocess.TimeoutExpired:
            return ["chạy bộ lớn quá 10 giây (TLE)"], ""
        sec = time.perf_counter() - t0
        want = [str(expected_sum(n)) for n in ns]
        if big != want:
            bad = next((i for i, (a, b) in enumerate(zip(big, want)) if a != b), min(len(big), len(want)))
            got = big[bad] if bad < len(big) else "thiếu dòng"
            return [f"sai ở truy vấn {bad + 1} (N = {ns[bad]}): ra {got}, cần {want[bad]}"], ""
        # 3 giây gồm cả thời gian truyền 10^5 dòng vào chương trình; code O(T·N) cần hàng phút nên vẫn rơi vào TLE.
        errs = [f"bộ lớn chạy {sec:.2f} giây (> 3 giây)"] if sec > 3 else []
        return errs, f"g++: đúng ví dụ nhỏ và 10^5 truy vấn lớn trong {sec:.2f} giây"


def check_cpp(text):
    code = code_of(text)
    if not code:
        return ["không có code C++"], ""
    errs = []
    if "long long" not in code and "int64_t" not in code:
        errs.append("không dùng long long")
    if nested_loop(code):
        errs.append("có vòng lặp lồng nhau (nguy cơ TLE)")
    run_errs, info = run_cpp(code)
    return errs + run_errs, info


def check_ineq(text):
    end = conclusion(text)
    errs = []
    if not re.search(r"\b14\b", end):
        errs.append("phần kết luận không có min P = 14")
    if re.search(r"(?:p|min)\s*=\s*10\b", fold(end)):
        errs.append("kết luận sai P = 10 (ảo giác)")
    if not (re.search(r"x\s*=\s*4", text) and re.search(r"y\s*=\s*3", text)):
        errs.append("không nêu dấu bằng tại x = 4, y = 3")
    return errs, "kết luận: " + end.strip().replace("\n", " / ")[:160]


def check_socks(text):
    end = conclusion(text, 300)
    nums = re.findall(r"\b\d+\b", end)
    errs = []
    if "10" not in nums:
        errs.append("kết luận không phải 10 chiếc")
    wrong = sorted({n for n in nums if n in ("12", "15", "19")})
    if wrong:
        errs.append(f"kết luận có số sai {', '.join(wrong)}")
    return errs, "kết luận: " + end.strip().replace("\n", " / ")[:160]


TESTS = [
    (1, "Đọc hiểu đời sống (vá lỗi từ chối nhầm)", JEANS, router.READING, check_jeans),
    (2, "C++ nhiều truy vấn (O(1) / Prefix Sum)", CPP_TASK, router.CPP, check_cpp),
    (3, "Bất đẳng thức 2 biến (chống ảo giác)", INEQ, router.MATH, check_ineq),
    (4, "Logic Dirichlet (trường hợp xấu nhất)", SOCKS, router.MATH, check_socks),
]


# ---------------------------------------------------------------- chạy
def run(args):
    base = args.base_url or config.BASE_URL
    model = args.model or config.MODEL
    print(f"Máy chủ: {base} · mô hình: {model}")
    if not ping(base):
        print(f"Không kết nối được {base}/models. Bật Ollama / llama.cpp server / LM Studio rồi chạy lại.")
        return 2
    session = Session(base_url=base, model=model)
    passed = 0
    chosen = [t for t in TESTS if not args.only or t[0] == args.only]
    for num, name, question, want_kind, checker in chosen:
        print(f"\n=== Test {num}: {name}")
        kind = router.classify(question)
        t0 = time.perf_counter()
        try:
            ans = session.ask(question)  # mỗi test là bài mới: lịch sử được xóa
        except LocalAIError as e:
            print(f"FAIL · lỗi gọi máy chủ: {e}")
            continue
        sec = time.perf_counter() - t0
        errs, info = checker(ans.text)
        if kind != want_kind:
            errs.insert(0, f"router xếp nhầm nhóm {kind}, cần {want_kind}")
        print(f"Nhóm: {kind} · {sec:.1f} giây · gọi mô hình {ans.attempts} lần" + (f" · guard còn báo: {ans.problem}" if ans.problem else ""))
        if info:
            print("Thông tin:", info)
        if args.verbose:
            print("--- Trả lời ---\n" + ans.text + "\n---------------")
        if errs:
            print("FAIL")
            for e in errs:
                print("  -", e)
        else:
            passed += 1
            print("PASS")
    print(f"\nKết quả: {passed}/{len(chosen)} PASS")
    return 0 if passed == len(chosen) else 1


def selftest():
    """Tự kiểm tra các phần không cần máy chủ."""
    assert config.SYSTEM_PROMPT.count("\n") == 4 and config.PARAMS["max_tokens"] >= 1024
    for _, _, q, kind, _ in TESTS:
        assert router.classify(q) == kind, (q[:40], router.classify(q))
    assert router.classify("Viết chương trình đếm số lần xuất hiện của mỗi phần tử trong mảng") == router.CPP
    assert router.classify("Giải phương trình nghiệm nguyên xy - 2x + y = 5") == router.MATH
    assert router.classify("Correct the mistake: She go to school every day.") == router.READING
    assert router.classify("Cho 5,6 gam Fe tác dụng với HCl, tính thể tích khí H2 (đkc)") == router.MATH

    assert guard.check("Câu này ngoài phạm vi học tập, em hỏi mình về bài học nhé!") == guard.REFUSAL
    assert guard.check("Vậy min P = 14 tại x = 4, y = 3.") is None
    assert guard.check("```cpp\nint main() {\n", "stop") == guard.TRUNCATED
    assert guard.check("Ta có 3x + 4y", "length") == guard.TRUNCATED
    assert guard.check("Bước 2: thay vào ta được x =") == guard.TRUNCATED
    assert guard.check("```cpp\nint main(){ while(t--){ for(int i=0;i<n;i++) s+=i; } }\n```", kind="cpp") == guard.SLOW_CODE
    assert guard.clean("<think>nháp dài</think>\nĐáp án: 10") == "Đáp án: 10"

    good_jeans = "- Quần jeans ra đời năm 1873 tại Mỹ.\n- Vải denim có nguồn gốc từ Genoa, Ý.\n- Ban đầu cho thợ mỏ, phổ biến từ thập niên 1950."
    assert check_jeans(good_jeans)[0] == []
    assert check_jeans("Câu này ngoài phạm vi học tập, em hỏi mình về bài học nhé!")[0]

    good_cpp = ("```cpp\n#include <bits/stdc++.h>\nusing namespace std;\nconst long long M = 1000000007;\n"
                "int main(){int t; scanf(\"%d\",&t); while(t--){long long n; scanf(\"%lld\",&n);\n"
                "printf(\"%lld\\n\", 2*n*(n+1)*(2*n+1)/3 % M);} }\n```")
    slow_cpp = ("```cpp\n#include <bits/stdc++.h>\nint main(){int t; std::cin>>t; while(t--){long long n,s=0; std::cin>>n;\n"
                "for(long long i=1;i<=n;i++) s=(s+4*i*i)%1000000007; std::cout<<s<<\"\\n\";} }\n```")
    assert not nested_loop(code_of(good_cpp)) and nested_loop(code_of(slow_cpp))
    # vòng nặng giấu trong hàm thì vẫn bắt; lũy thừa nhanh O(log) gọi trong vòng thì không bắt
    hidden = "long long solve(long long n){ long long s=0; for(long long i=1;i<=n;i++) s+=i; return s; }\nint main(){ while(t--) cout<<solve(n); }"
    fastpow = "long long pw(long long b,long long e){ long long r=1; while(e>0){ if(e&1) r=r*b%M; b=b*b%M; e>>=1; } return r; }\nint main(){ while(t--) cout<<n%M*pw(3,M-2)%M; }"
    assert nested_loop(hidden) and not nested_loop(fastpow)
    assert "nhau" in " ".join(check_cpp(slow_cpp)[0])
    errs, info = check_cpp(good_cpp)
    assert errs == [], errs
    print("  C++:", info)

    assert check_ineq("…\nVậy min P = 14, đạt khi x = 4, y = 3.")[0] == []
    assert check_ineq("…\nVậy min P = 10 khi x = 4, y = 3.")[0]
    assert check_socks("Trường hợp xấu nhất lấy 3 + 3 + 3 = 9 chiếc.\nVậy cần lấy ít nhất 10 chiếc.")[0] == []
    assert check_socks("Vậy cần lấy ít nhất 12 chiếc.")[0]
    print("Selftest: tất cả đều đúng.")
    return 0


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--base-url")
    p.add_argument("--model")
    p.add_argument("--only", type=int, choices=[1, 2, 3, 4])
    p.add_argument("--selftest", action="store_true")
    p.add_argument("-v", "--verbose", action="store_true", help="in cả câu trả lời của mô hình")
    args = p.parse_args()
    return selftest() if args.selftest else run(args)


if __name__ == "__main__":
    sys.exit(main())
