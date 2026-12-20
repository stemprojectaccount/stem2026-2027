// Mental-math questions by grade (6–9) and genuine cognitive difficulty (1 = Dễ, 2 = Trung bình, 3 = Khó).
// Wrong options come from typical student misconceptions (sign errors, a^n read as a·n, wrong order of
// operations, adding fractions top+top/bottom+bottom, forgetting negative roots…), and each question has
// a clear step-by-step explanation.
import type { Difficulty, GameQuestion } from "../shared/questionEngine";

type Rnd = () => number;
const int = (rnd: Rnd, a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
const pick = <T,>(rnd: Rnd, arr: T[]) => arr[Math.floor(rnd() * arr.length)];
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

interface Raw {
  topic: string;
  prompt: string;
  answer: string;
  wrong: string[]; // misconceptions first; padded automatically
  explanation: string;
}

/** Fraction as LaTeX, reduced, sign in front. */
function frac(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  n /= g;
  d /= g;
  if (d === 1) return `${n}`;
  return `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
}

// ---------- grade 6 ----------
function g6(rnd: Rnd, d: Difficulty): Raw {
  if (d === 1) {
    // Dễ (Nhận biết): 1-step integer sum/diff or simple power
    const kind = pick(rnd, ["int", "powSimple"]);
    if (kind === "int") {
      const a = int(rnd, -15, 15);
      const b = int(rnd, 2, 15);
      const minus = rnd() < 0.5;
      const ans = minus ? a - b : a + b;
      return {
        topic: "Số nguyên",
        prompt: `$${par(a)} ${minus ? "-" : "+"} ${b} = ?$`,
        answer: `${ans}`,
        wrong: [`${-ans}`, `${minus ? a + b : a - b}`, `${ans + (rnd() < 0.5 ? 1 : -1)}`],
        explanation: minus
          ? `Trừ ${b} là đi sang trái ${b} đơn vị trên trục số: ${par(a)} - ${b} = ${ans}.`
          : `${par(a)} + ${b} = ${ans} (cộng số dương: đi sang phải).`,
      };
    }
    const base = pick(rnd, [2, 3, 5, 10]);
    const exp = base === 2 ? int(rnd, 2, 4) : base === 10 ? int(rnd, 2, 3) : 2;
    const ans = base ** exp;
    return {
      topic: "Lũy thừa cơ bản",
      prompt: `Tính lũy thừa: $${base}^{${exp}} = ?$`,
      answer: `${ans}`,
      wrong: [`${base * exp}`, `${base ** (exp - 1)}`, `${ans + base}`],
      explanation: `$${base}^{${exp}}$ là ${base} nhân với chính nó ${exp} lần = ${ans} (không phải ${base}·${exp} = ${base * exp}).`,
    };
  }

  if (d === 2) {
    // Trung bình (Thông hiểu): order of operations, power + offset, or ƯCLN
    const kind = pick(rnd, ["order", "powMix", "gcd"]);
    if (kind === "order") {
      const a = int(rnd, 4, 24);
      const b = int(rnd, 2, 9);
      const c = int(rnd, 2, 9);
      const ans = a + b * c;
      return {
        topic: "Thứ tự thực hiện phép tính",
        prompt: `$${a} + ${b} \\times ${c} = ?$`,
        answer: `${ans}`,
        wrong: [`${(a + b) * c}`, `${a + b + c}`, `${a * b + c}`],
        explanation: `Nhân trước, cộng sau: ${b} × ${c} = ${b * c}, rồi ${a} + ${b * c} = ${ans}.`,
      };
    }
    if (kind === "powMix") {
      const base = pick(rnd, [2, 3, 4, 5]);
      const exp = base === 2 ? int(rnd, 3, 5) : int(rnd, 2, 3);
      const extra = int(rnd, 3, 18);
      const ans = base ** exp + extra;
      return {
        topic: "Lũy thừa và phép cộng",
        prompt: `$${base}^{${exp}} + ${extra} = ?$`,
        answer: `${ans}`,
        wrong: [`${base * exp + extra}`, `${base ** (exp - 1) + extra}`, `${base ** exp - extra}`],
        explanation: `Tính lũy thừa trước: $${base}^{${exp}} = ${base ** exp}$, rồi cộng ${extra} được ${ans}.`,
      };
    }
    const g = pick(rnd, [4, 6, 7, 8, 9, 12]);
    let m = int(rnd, 2, 7);
    let n = int(rnd, 2, 9);
    while (gcd(m, n) !== 1 || m === n) n = int(rnd, 2, 9);
    const a = g * m;
    const b = g * n;
    return {
      topic: "Ước chung lớn nhất",
      prompt: `Tìm ƯCLN(${a}, ${b})`,
      answer: `${g}`,
      wrong: [`${(a * b) / g}`, `${Math.min(a, b)}`, `${g === 2 ? 1 : g / gcd(g, 2) === g ? 2 : g / 2}`],
      explanation: `${a} = ${g}·${m}, ${b} = ${g}·${n}, mà ƯCLN(${m}, ${n}) = 1 nên ƯCLN(${a}, ${b}) = ${g}.`,
    };
  }

  // Khó (Vận dụng): tìm x nguyên 2 bước, BCNN ứng dụng, hoặc tính tổng dãy số/ngoặc lồng nhau
  const kind = pick(rnd, ["findX", "lcmWord", "brackets"]);
  if (kind === "findX") {
    const a = int(rnd, 2, 6);
    const x = int(rnd, -9, 9) || -4;
    const b = int(rnd, 5, 25);
    const c = a * x - b;
    return {
      topic: "Tìm số nguyên x (Vận dụng)",
      prompt: `Tìm số nguyên $x$ biết $${a}x - ${b} = ${c}$:`,
      answer: `${x}`,
      wrong: [`${-x === x ? x + 2 : -x}`, `${x + 1}`, `${x - 2}`],
      explanation: `Chuyển vế: $${a}x = ${c} + ${b} = ${c + b} \\Rightarrow x = ${c + b} : ${a} = ${x}$.`,
    };
  }
  if (kind === "lcmWord") {
    const g = pick(rnd, [2, 3, 4, 5]);
    const m = pick(rnd, [2, 3, 5]);
    let n = pick(rnd, [3, 4, 5, 7]);
    while (gcd(m, n) !== 1 || m === n) n = pick(rnd, [3, 4, 5, 7]);
    const a = g * m;
    const b = g * n;
    const lcm = g * m * n;
    return {
      topic: "BCNN ứng dụng thực tế",
      prompt: `Hai bạn An và Bình trực nhật chu kì lần lượt ${a} ngày và ${b} ngày. Sau ít nhất bao nhiêu ngày hai bạn lại cùng trực nhật lần tiếp theo?`,
      answer: `${lcm} ngày`,
      wrong: [`${g} ngày`, `${a + b} ngày`, `${a * b} ngày`],
      explanation: `Số ngày ít nhất là BCNN(${a}, ${b}) = ${lcm} ngày (ƯCLN = ${g}).`,
    };
  }
  const p = int(rnd, 2, 5);
  const q = int(rnd, 3, 7);
  const k = int(rnd, 2, 4);
  const base = int(rnd, 60, 120);
  const inner = (q - p) ** 2 + k * 5;
  const ans = base - inner;
  return {
    topic: "Biểu thức nhiều dấu ngoặc",
    prompt: `Tính giá trị biểu thức: $${base} - [(${q} - ${p})^2 + ${k} \\times 5] = ?$`,
    answer: `${ans}`,
    wrong: [`${base - (q - p) * 2 - k * 5}`, `${base + inner}`, `${base - (q - p) ** 2 + k * 5}`],
    explanation: `Trong ngoặc tròn: $(${q} - ${p})^2 = ${(q - p) ** 2}$; trong ngoặc vuông: ${(q - p) ** 2} + ${k * 5} = ${inner}$; kết quả: $${base} - ${inner} = ${ans}$.`,
  };
}

// ---------- grade 7 ----------
function g7(rnd: Rnd, d: Difficulty): Raw {
  if (d === 1) {
    // Dễ: basic fraction addition (same/friendly denom) or simple percentage
    const kind = pick(rnd, ["percentEasy", "ratPowEasy"]);
    if (kind === "percentEasy") {
      const p = pick(rnd, [10, 20, 25, 50]);
      const base = pick(rnd, [40, 60, 80, 120, 200]);
      const ans = (base * p) / 100;
      return {
        topic: "Tỉ số phần trăm cơ bản",
        prompt: `${p}% của ${base} bằng bao nhiêu?`,
        answer: `${ans}`,
        wrong: [`${base - ans}`, `${ans * 10}`, `${ans / 2 === Math.round(ans / 2) ? ans / 2 : ans + 5}`],
        explanation: `${p}% của ${base} = ${base} × ${p} : 100 = ${ans}.`,
      };
    }
    const den = pick(rnd, [2, 3, 4, 5]);
    return {
      topic: "Lũy thừa số hữu tỉ",
      prompt: `$\\left(-\\frac{1}{${den}}\\right)^2 = ?$`,
      answer: `$${frac(1, den * den)}$`,
      wrong: [`$${frac(-1, den * den)}$`, `$${frac(2, den)}$`, `$${frac(-1, den * 2)}$`],
      explanation: `Số âm mũ chẵn cho kết quả dương: $(-1)^2 / ${den}^2 = \\frac{1}{${den * den}}$.`,
    };
  }

  if (d === 2) {
    // Trung bình: fraction add/sub different denom or proportion
    const kind = pick(rnd, ["fracAdd", "proportion", "ratPowOdd"]);
    if (kind === "fracAdd") {
      const b = pick(rnd, [3, 4, 5, 6]);
      const dd = pick(rnd, [2, 3, 4, 6]);
      let a = int(rnd, 1, b - 1);
      while (gcd(a, b) !== 1) a = int(rnd, 1, b - 1);
      let c0 = int(rnd, 1, dd - 1);
      while (gcd(c0, dd) !== 1) c0 = int(rnd, 1, dd - 1);
      const c = c0 * (rnd() < 0.5 ? -1 : 1);
      const num = a * dd + c * b;
      const den = b * dd;
      return {
        topic: "Cộng trừ số hữu tỉ",
        prompt: `$\\frac{${a}}{${b}} ${c < 0 ? "-" : "+"} \\frac{${Math.abs(c)}}{${dd}} = ?$`,
        answer: `$${frac(num, den)}$`,
        wrong: [`$${frac(a + c, b + dd)}$`, `$${frac(a * c, b * dd)}$`, `$${frac(num + (c < 0 ? -1 : 1), den)}$`],
        explanation: `Quy đồng mẫu chung ${den}: $\\frac{${a * dd}}{${den}} ${c < 0 ? "-" : "+"} \\frac{${Math.abs(c * b)}}{${den}} = ${frac(num, den)}$.`,
      };
    }
    if (kind === "proportion") {
      const a = int(rnd, 2, 9);
      const k = int(rnd, 2, 8);
      const b = int(rnd, 2, 9);
      const x = b * k;
      return {
        topic: "Tỉ lệ thức",
        prompt: `Tìm $x$ trong tỉ lệ thức $\\frac{x}{${b}} = \\frac{${a * k}}{${a}}$:`,
        answer: `${x}`,
        wrong: [`${a * k + b}`, `${k}`, `${a * b}`],
        explanation: `Ta có $\\frac{${a * k}}{${a}} = ${k}$ nên $x = ${b} \\cdot ${k} = ${x}$.`,
      };
    }
    const den = pick(rnd, [2, 3, 5]);
    return {
      topic: "Lũy thừa bậc lẻ số hữu tỉ",
      prompt: `$\\left(-\\frac{1}{${den}}\\right)^3 = ?$`,
      answer: `$${frac(-1, den ** 3)}$`,
      wrong: [`$${frac(1, den ** 3)}$`, `$${frac(-3, den)}$`, `$${frac(-1, den * 3)}$`],
      explanation: `Số âm mũ lẻ giữ dấu âm: $(-1)^3 / ${den}^3 = -\\frac{1}{${den ** 3}}$.`,
    };
  }

  // Khó (Vận dụng): dãy tỉ số bằng nhau, phương trình trị tuyệt đối, hoặc tỉ lệ nghịch ứng dụng
  const kind = pick(rnd, ["ratioSeries", "absVal", "inverseProp"]);
  if (kind === "ratioSeries") {
    const p = pick(rnd, [2, 3, 4]);
    const q = pick(rnd, [5, 7]);
    const k = int(rnd, 3, 9);
    const sum = (p + q) * k;
    const ans = q * k;
    return {
      topic: "Dãy tỉ số bằng nhau",
      prompt: `Cho $\\frac{x}{${p}} = \\frac{y}{${q}}$ và $x + y = ${sum}$. Giá trị của $y$ là:`,
      answer: `${ans}`,
      wrong: [`${p * k}`, `${k}`, `${sum - q}`],
      explanation: `Áp dụng tính chất dãy tỉ số bằng nhau: $\\frac{x}{${p}} = \\frac{y}{${q}} = \\frac{${sum}}{${p + q}} = ${k} \\Rightarrow y = ${q} \\cdot ${k} = ${ans}$.`,
    };
  }
  if (kind === "absVal") {
    const a = int(rnd, 2, 9);
    const b = int(rnd, 3, 12);
    // |x - a| = b => x = a+b or x = a-b => sum of roots = 2a
    const ans = 2 * a;
    return {
      topic: "Giá trị tuyệt đối (Vận dụng)",
      prompt: `Tổng tất cả các giá trị thực của $x$ thoả mãn $|x - ${a}| = ${b}$ là:`,
      answer: `${ans}`,
      wrong: [`${a + b}`, `${b - a}`, `${2 * b}`],
      explanation: `Ta có $x - ${a} = ${b} \\Rightarrow x = ${a + b}$ hoặc $x - ${a} = -${b} \\Rightarrow x = ${a - b}$. Tổng hai nghiệm: $(${a + b}) + (${a - b}) = ${ans}$.`,
    };
  }
  const workers1 = pick(rnd, [4, 6, 8, 9]);
  const days1 = pick(rnd, [6, 8, 10, 12]);
  const total = workers1 * days1;
  const divisors = [2, 3, 4, 6, 8, 12, 16].filter((w) => w !== workers1 && total % w === 0);
  const workers2 = pick(rnd, divisors.length ? divisors : [2]);
  const days2 = total / workers2;
  return {
    topic: "Đại lượng tỉ lệ nghịch (Vận dụng)",
    prompt: `${workers1} công nhân cùng làm xong một công việc trong ${days1} ngày (năng suất như nhau). Hỏi ${workers2} công nhân làm xong công việc đó trong bao nhiêu ngày?`,
    answer: `${days2} ngày`,
    wrong: [`${Math.round((days1 * workers2) / workers1)} ngày`, `${days2 + 2} ngày`, `${total} ngày`],
    explanation: `Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch: $x = \\frac{${workers1} \\cdot ${days1}}{${workers2}} = ${days2}$ ngày.`,
  };
}

// ---------- grade 8 ----------
function g8(rnd: Rnd, d: Difficulty): Raw {
  if (d === 1) {
    // Dễ: direct identity coefficient or single-step monomial multiply
    const kind = pick(rnd, ["squareEasy", "expandEasy"]);
    if (kind === "squareEasy") {
      const a = int(rnd, 2, 7);
      return {
        topic: "Hằng đẳng thức cơ bản",
        prompt: `Khai triển $(x + ${a})^2 = x^2 + \\square\\, x + ${a * a}$. Số ở ô trống là:`,
        answer: `${2 * a}`,
        wrong: [`${a}`, `${a * a}`, `${2 * a + 2}`],
        explanation: `$(x + a)^2 = x^2 + 2ax + a^2$, với $a = ${a}$ thì hệ số của $x$ là $2\\cdot ${a} = ${2 * a}$.`,
      };
    }
    const a = int(rnd, 2, 6);
    const b = int(rnd, 1, 5);
    return {
      topic: "Nhân đơn thức với đa thức",
      prompt: `$${a}x(x - ${b}) = ${a}x^2 + \\square\\, x$. Số ở ô trống là:`,
      answer: `${-a * b}`,
      wrong: [`${a * b}`, `${-b}`, `${a - b}`],
      explanation: `${a}x \\cdot (-${b}) = -${a * b}x$, nên ô trống là $-${a * b}$.`,
    };
  }

  if (d === 2) {
    // Trung bình: quick mental diff of squares or polynomial evaluation at negative x
    const kind = pick(rnd, ["diffSq", "evalPoly"]);
    if (kind === "diffSq") {
      const m = pick(rnd, [30, 40, 50, 60, 70, 100]);
      const k = int(rnd, 1, 4);
      const ans = m * m - k * k;
      return {
        topic: "Hiệu hai bình phương",
        prompt: `Tính nhanh bằng hằng đẳng thức: $${m + k} \\times ${m - k} = ?$`,
        answer: `${ans}`,
        wrong: [`${m * m + k * k}`, `${m * m}`, `${m * m - 2 * k}`],
        explanation: `$(${m} + ${k})(${m} - ${k}) = ${m}^2 - ${k}^2 = ${m * m} - ${k * k} = ${ans}$.`,
      };
    }
    const x = pick(rnd, [-3, -2, -1, 2, 3]);
    const a = int(rnd, 1, 3);
    const b = int(rnd, -5, 5) || 2;
    const c = int(rnd, -6, 6);
    const ans = a * x * x + b * x + c;
    const bTerm = ` ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x`;
    const cTerm = c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
    return {
      topic: "Giá trị đa thức",
      prompt: `Giá trị của $${a === 1 ? "" : a}x^2${bTerm}${cTerm}$ tại $x = ${x}$ là:`,
      answer: `${ans}`,
      wrong: [`${-a * x * x + b * x + c}`, `${a * 2 * x + b * x + c}`, `${a * x * x - b * x + c}`],
      explanation: `Thay $x = ${x}$: $${a}\\cdot ${par(x)}^2 + (${b})\\cdot ${par(x)} + (${c}) = ${ans}$.`,
    };
  }

  // Khó (Vận dụng): Pythagore, Thalès tỉ số đoạn thẳng, hoặc phương trình bậc nhất mở rộng
  const kind = pick(rnd, ["pythagore", "thales", "linEq8"]);
  if (kind === "pythagore") {
    const triples: [number, number, number][] = [
      [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20],
    ];
    const [a, b, c] = pick(rnd, triples);
    return {
      topic: "Định lí Pythagore (Vận dụng)",
      prompt: `Tam giác $ABC$ vuông tại $A$ có cạnh huyền $BC = ${c}\\text{ cm}$ và cạnh góc vuông $AB = ${a}\\text{ cm}$. Độ dài cạnh $AC$ là:`,
      answer: `${b} cm`,
      wrong: [`${c - a} cm`, `${Math.round(Math.sqrt(c * c + a * a))} cm`, `${b + 2} cm`],
      explanation: `Theo định lí Pythagore: $AC = \\sqrt{BC^2 - AB^2} = \\sqrt{${c * c} - ${a * a}} = \\sqrt{${b * b}} = ${b}\\text{ cm}$.`,
    };
  }
  if (kind === "thales") {
    const k = int(rnd, 2, 5);
    const ad = int(rnd, 2, 6);
    const db = int(rnd, 3, 7);
    const ae = ad * k;
    const ec = db * k;
    return {
      topic: "Định lí Thalès (Vận dụng)",
      prompt: `Cho $\\triangle ABC$, $DE \\parallel BC$ ($D \\in AB, E \\in AC$). Biết $AD = ${ad}\\text{ cm}, DB = ${db}\\text{ cm}, AE = ${ae}\\text{ cm}$. Độ dài $EC$ bằng:`,
      answer: `${ec} cm`,
      wrong: [`${db + k} cm`, `${ae + db - ad} cm`, `${ec + ad} cm`],
      explanation: `Theo định lí Thalès: $\\frac{AD}{DB} = \\frac{AE}{EC} \\Rightarrow \\frac{${ad}}{${db}} = \\frac{${ae}}{EC} \\Rightarrow EC = \\frac{${db} \\cdot ${ae}}{${ad}} = ${ec}\\text{ cm}$.`,
    };
  }
  const a = int(rnd, 3, 7);
  const b = int(rnd, 1, a - 1);
  const x = int(rnd, -5, 8) || 4;
  const rhsConst = (a - b) * x - a * 2;
  return {
    topic: "Phương trình bậc nhất (Vận dụng)",
    prompt: `Tìm nghiệm của phương trình $${a}(x - 2) = ${b}x ${rhsConst < 0 ? "-" : "+"} ${Math.abs(rhsConst)}$:`,
    answer: `${x}`,
    wrong: [`${-x === x ? x + 2 : -x}`, `${x + 2}`, `${x - 1}`],
    explanation: `Khai triển: $${a}x - ${2 * a} = ${b}x ${rhsConst < 0 ? "-" : "+"} ${Math.abs(rhsConst)} \\Leftrightarrow ${a - b}x = ${(a - b) * x} \\Leftrightarrow x = ${x}$.`,
  };
}

// ---------- grade 9 ----------
function g9(rnd: Rnd, d: Difficulty): Raw {
  if (d === 1) {
    // Dễ: basic arithmetic square root or slope recognition
    const kind = pick(rnd, ["sqrtEasy", "slopeEasy"]);
    if (kind === "sqrtEasy") {
      const n = int(rnd, 4, 15);
      return {
        topic: "Căn bậc hai số học",
        prompt: `Tính giá trị $\\sqrt{${n * n}} = ?$`,
        answer: `${n}`,
        wrong: [`${(n * n) / 2}`, `${n + 1}`, `${-n}`],
        explanation: `Vì $${n} \\ge 0$ và $${n}^2 = ${n * n}$ nên $\\sqrt{${n * n}} = ${n}$.`,
      };
    }
    const a = int(rnd, -6, 6) || 3;
    const b = int(rnd, -9, 9) || 4;
    return {
      topic: "Hệ số góc đường thẳng",
      prompt: `Hệ số góc của đường thẳng $y = ${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ là:`,
      answer: `${a}`,
      wrong: [`${b}`, `${-a}`, `${a + b}`],
      explanation: `Đường thẳng $y = ax + b$ có hệ số góc là $a = ${a}$ (${b} là tung độ gốc).`,
    };
  }

  if (d === 2) {
    // Trung bình: product of radicals or solving linear equation
    const kind = pick(rnd, ["sqrtMul", "linear9"]);
    if (kind === "sqrtMul") {
      const a = pick(rnd, [2, 3, 5]);
      const k = int(rnd, 2, 5);
      const b = a * k * k;
      return {
        topic: "Nhân các căn bậc hai",
        prompt: `Tính $\\sqrt{${a}} \\cdot \\sqrt{${b}} = ?$`,
        answer: `${a * k}`,
        wrong: [`${a + b}`, `$\\sqrt{${a + b}}$`, `${a * k * k}`],
        explanation: `$\\sqrt{${a}} \\cdot \\sqrt{${b}} = \\sqrt{${a * b}} = ${a * k}$ (vì $${a * k}^2 = ${a * b}$).`,
      };
    }
    const a = int(rnd, 2, 7);
    const x = int(rnd, -6, 9);
    const b = int(rnd, -10, 10) || 3;
    const c = a * x + b;
    return {
      topic: "Phương trình bậc nhất",
      prompt: `Giải phương trình $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${c}$:`,
      answer: `${x}`,
      wrong: [`${(c + b) / a === Math.round((c + b) / a) ? (c + b) / a : x + 2}`, `${-x === x ? x + 1 : -x}`, `${c - b}`],
      explanation: `Chuyển vế: $${a}x = ${c - b} \\Rightarrow x = ${x}$.`,
    };
  }

  // Khó (Vận dụng): Hệ thức Vi-ét (x1² + x2²), hệ phương trình bậc nhất 2 ẩn, hoặc điều kiện tiếp xúc/căn thức
  const kind = pick(rnd, ["vieteSq", "system2x2", "quadraticDisc"]);
  if (kind === "vieteSq") {
    const r1 = int(rnd, -5, 6);
    const r2 = int(rnd, -5, 6);
    const s = r1 + r2;
    const p = r1 * r2;
    const ans = r1 * r1 + r2 * r2;
    const bTerm = s === 0 ? "" : ` ${-s < 0 ? "-" : "+"} ${Math.abs(s) === 1 ? "" : Math.abs(s)}x`;
    const cTerm = p === 0 ? "" : ` ${p < 0 ? "-" : "+"} ${Math.abs(p)}`;
    return {
      topic: "Hệ thức Vi-ét (Vận dụng)",
      prompt: `Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2${bTerm}${cTerm} = 0$. Giá trị biểu thức $x_1^2 + x_2^2$ bằng:`,
      answer: `${ans}`,
      wrong: [`${s * s}`, `${s * s + 2 * p}`, `${s * s - p}`],
      explanation: `Theo Vi-ét: $x_1 + x_2 = ${s}$, $x_1 x_2 = ${p}$. Suy ra $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = ${s * s} - 2(${p}) = ${ans}$.`,
    };
  }
  if (kind === "system2x2") {
    const x = int(rnd, 1, 7);
    const y = int(rnd, -4, 6);
    const s = x + y;
    const diff = x - y;
    return {
      topic: "Hệ phương trình bậc nhất hai ẩn",
      prompt: `Cho hệ phương trình $\\begin{cases} x + y = ${s} \\\\ x - y = ${diff} \\end{cases}$. Giá trị của tích $x \\cdot y$ là:`,
      answer: `${x * y}`,
      wrong: [`${x + y}`, `${x * y + x}`, `${-x * y === x * y ? x * y + 2 : -x * y}`],
      explanation: `Cộng hai phương trình: $2x = ${s + diff} \\Rightarrow x = ${x}$, suy ra $y = ${y}$. Vậy $x \\cdot y = ${x * y}$.`,
    };
  }
  const m = int(rnd, 2, 7);
  // x^2 - 2mx + m^2 = 0 has double root; delta' = m^2 - c = 0 => c = m^2
  return {
    topic: "Biệt thức phương trình bậc hai",
    prompt: `Tìm tham số $c$ để phương trình $x^2 - ${2 * m}x + c = 0$ có nghiệm kép:`,
    answer: `${m * m}`,
    wrong: [`${2 * m}`, `${-m * m}`, `${4 * m * m}`],
    explanation: `Phương trình có nghiệm kép khi $\\Delta' = (-${m})^2 - c = 0 \\Leftrightarrow c = ${m}^2 = ${m * m}$.`,
  };
}

const GENERATORS = { 6: g6, 7: g7, 8: g8, 9: g9 } as const;

export function mentalMathQuestion(grade: string, difficulty: Difficulty, rnd: Rnd = Math.random): GameQuestion {
  const g = Number(String(grade).replace(/\D/g, "")) as 6 | 7 | 8 | 9;
  const gen = GENERATORS[g] || g6;
  for (let attempt = 0; attempt < 25; attempt++) {
    const raw = gen(rnd, difficulty);
    const wrong = [...new Set(raw.wrong.filter((w) => w !== raw.answer && w !== "NaN" && !w.includes("Infinity")))];
    // pad with near values when misconceptions collide
    const asNum = Number(raw.answer);
    let step = 1;
    while (wrong.length < 3 && Number.isFinite(asNum)) {
      const cand = `${asNum + (wrong.length % 2 ? -step : step)}`;
      if (cand !== raw.answer && !wrong.includes(cand)) wrong.push(cand);
      step++;
    }
    if (wrong.length < 3) continue;
    const options = [raw.answer, ...wrong.slice(0, 3)];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return {
      id: `mm-${g}-d${difficulty}-${Math.floor(rnd() * 1e9).toString(36)}`,
      subject: "toan",
      grade: `Lớp ${g}`,
      topic: raw.topic,
      difficulty,
      prompt: raw.prompt,
      options,
      correctIndex: options.indexOf(raw.answer),
      explanation: raw.explanation,
      source: "bank",
    };
  }
  throw new Error("mental math generator failed");
}
