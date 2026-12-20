// Centralized Math LaTeX-to-Vietnamese speech preprocessor, IPA stripper,
// and bilingual (English / Vietnamese) Web Speech TTS engine.
// Used across LessonReader, QuizArena, ConversationBoard, speakVi, and Dictionary.
import { claimAudioChannel, releaseAudioChannel } from "./audioCoordinator";

export interface SpeechSegment {
  text: string;
  lang: "en" | "vi";
  pauseAfterMs?: number;
}

export interface BilingualSpeakOptions {
  rate?: number;
  volume?: number;
  defaultLang?: "vi" | "en";
  preferredViVoice?: SpeechSynthesisVoice | null;
  preferredEnVoice?: SpeechSynthesisVoice | null;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

const VI_DIACRITIC_RE = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;
const IPA_CHAR_RE = /[ˈˌːəɪʊɔɑæʌɜθðʃʒŋɡɒɾɹɛɐɞɤɯɵɶʉɥʎɲɳʈɖɟʔ]/;

// Common unaccented Vietnamese words so ASCII-only Vietnamese tokens don't flip to en-US
const COMMON_UNACCENTED_VI = new Set([
  "em", "anh", "chi", "ban", "minh", "toi", "ta", "ho", "chung",
  "xin", "chao", "cam", "on", "vui", "buon", "hay", "nha", "nhe", "nhung",
  "va", "hay", "hoac", "nhu", "sau", "khi", "neu", "thi", "ma", "la", "co",
  "khong", "chua", "da", "se", "dang", "cho", "cua", "voi", "trong", "ngoai",
  "tren", "duoi", "truoc", "nay", "kia", "day", "do", "nay", "hom", "mai",
  "qua", "toi", "sang", "chieu", "trua", "dem", "ngay", "thang", "nam",
  "mot", "hai", "ba", "bon", "sau", "bay", "tam", "chin", "muoi", "tram", "nghin",
  "hoc", "bai", "mon", "lop", "sach", "vo", "but", "bang", "truong", "thay", "co",
  "toan", "van", "su", "dia", "tin", "ly", "hoa", "sinh", "anh", "tieng", "viet",
  "nhan", "chia", "cong", "tru", "mu", "phan", "can", "bac", "lon", "nho",
  "hon", "khac", "am", "duong", "tam", "giac", "hinh", "vuong", "tron", "thang",
  "tu", "cau", "doan", "nghia", "vi", "du", "xem", "nghe", "noi", "doc", "viet",
  "lam", "tim", "giai", "tinh", "so", "chu", "ten", "tuoi", "nha", "que",
  "di", "ve", "ra", "vao", "len", "xuong", "nguoi", "con", "cai", "chiec",
  "rat", "qua", "lam", "het", "xong", "roi", "nua", "lai", "cung", "deu",
  "ai", "gi", "dau", "sao", "bao", "nhieu", "may", "nao", "the",
]);

// High-confidence English words (even short 2-3 letter ones)
const COMMON_EN_WORDS = new Set([
  "a", "an", "the", "am", "is", "are", "was", "were", "be", "been", "being",
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their", "mine", "yours", "ours", "theirs",
  "this", "that", "these", "those", "here", "there", "where", "when", "what", "who", "why", "how", "which",
  "have", "has", "had", "do", "does", "did", "done", "will", "would", "shall", "should", "can", "could", "may", "might", "must",
  "not", "no", "yes", "ok", "okay", "hello", "hi", "bye", "goodbye", "please", "thank", "thanks", "sorry", "welcome",
  "and", "or", "but", "because", "so", "if", "then", "than", "for", "from", "to", "of", "in", "on", "at", "by", "with", "about", "into", "over", "under", "between", "after", "before",
  "name", "school", "english", "student", "teacher", "friend", "family", "house", "home", "room", "class", "classroom", "lesson", "unit", "book", "notebook", "pencil", "pen", "ruler", "eraser", "compass", "calculator", "uniform", "bicycle", "bike", "boarding", "subject", "math", "maths", "science", "history", "music", "art", "sport", "football", "soccer", "play", "study", "learn", "read", "write", "speak", "listen", "go", "goes", "going", "went", "come", "get", "make", "take", "give", "see", "look", "watch", "like", "love", "want", "need", "know", "think", "feel", "live", "work", "eat", "drink", "sleep", "walk", "run",
  "good", "bad", "big", "small", "new", "old", "young", "happy", "sad", "nice", "great", "fine", "smart", "kind", "funny", "friendly", "creative", "active", "confident", "hardworking", "clever", "shy", "patient", "careful",
  "today", "tomorrow", "yesterday", "morning", "afternoon", "evening", "night", "day", "week", "month", "year", "always", "usually", "often", "sometimes", "never", "every",
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "present", "simple", "continuous", "past", "future", "perfect", "tense", "verb", "noun", "adjective", "adverb", "sentence", "question", "answer", "example", "vocabulary", "grammar", "pronunciation", "reading", "listening", "speaking", "writing", "dialogue", "conversation", "exercise", "activity", "project", "skills", "looking", "back", "getting", "started", "closer", "communication",
]);

// Words common in unaccented Vietnamese that overlap with short English words (e.g. "ten", "nam", "me", "do", "so")
const AMBIGUOUS_SHORT_WORDS = new Set([
  "ten", "nam", "me", "do", "so", "ban", "may", "can", "con", "to", "in", "on", "at", "he", "an", "no", "la", "ai", "go",
]);

/**
 * Strip IPA phonetic transcriptions (e.g. /ˈjuːnɪfɔːm/, /skuːl/, [ˈbɔː.dɪŋ])
 * without stripping fractions like 3/4 or a/b.
 */
export function stripIpaForSpeech(raw: string): string {
  if (!raw) return "";
  let text = raw;

  // 1. Remove /.../ blocks that contain IPA characters
  text = text.replace(/\/[^/\n]{1,80}\//g, (match) => {
    const inner = match.slice(1, -1).trim();
    if (!inner) return "";
    if (IPA_CHAR_RE.test(inner)) return " ";
    // Slash-delimited ASCII phonetic guides like /sku:l/, /'ju:nifo:m/, /in.f@'mei.S@n/
    if (/['ː:.()ˌˈ~]/.test(inner) && !/\d/.test(inner) && !/\s{2,}/.test(inner)) {
      return " ";
    }
    // Single lowercase phonetic token wrapped in slashes next to ; or ( or start/end, e.g. "; /pen/;"
    if (/^[a-z]{2,20}$/.test(inner)) {
      return " ";
    }
    return match;
  });

  // 2. Remove [...] blocks that contain IPA symbols (leave normal bracketed notes alone)
  text = text.replace(/\[[^\]\n]{1,80}\]/g, (match) => {
    const inner = match.slice(1, -1);
    return IPA_CHAR_RE.test(inner) ? " " : match;
  });

  // 3. Clean up empty parentheses/separators left behind after IPA removal
  text = text
    .replace(/\(\s*\)/g, " ")
    .replace(/;\s*;/g, "; ")
    .replace(/\s{2,}/g, " ")
    .trim();

  return text;
}

/** Extract a balanced `{...}` group starting at `startIdx` (which must point to `{`). */
function readBraceGroup(str: string, startIdx: number): { content: string; endIdx: number } | null {
  if (str[startIdx] !== "{") return null;
  let depth = 0;
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) {
        return { content: str.slice(startIdx + 1, i), endIdx: i + 1 };
      }
    }
  }
  return null;
}

/** Replace nested `\frac{a}{b}` and `\dfrac{a}{b}` and `\tfrac{a}{b}` iteratively. */
function replaceLatexFractions(input: string): string {
  let out = input;
  const cmdRe = /\\(?:d|t)?frac\s*/g;
  let safety = 0;
  while (safety++ < 30) {
    cmdRe.lastIndex = 0;
    const m = cmdRe.exec(out);
    if (!m) break;
    const afterCmd = m.index + m[0].length;
    const num = readBraceGroup(out, afterCmd);
    if (!num) break;
    let denStart = num.endIdx;
    while (denStart < out.length && /\s/.test(out[denStart])) denStart++;
    const den = readBraceGroup(out, denStart);
    if (!den) break;
    const spokenNum = convertMathSegmentToVi(num.content);
    const spokenDen = convertMathSegmentToVi(den.content);
    out = out.slice(0, m.index) + ` ${spokenNum} phần ${spokenDen} ` + out.slice(den.endIdx);
  }
  return out;
}

/** Replace `\sqrt[n]{x}` and `\sqrt{x}` with balanced brace support. */
function replaceLatexRoots(input: string): string {
  let out = input;
  const cmdRe = /\\sqrt\s*/g;
  let safety = 0;
  while (safety++ < 30) {
    cmdRe.lastIndex = 0;
    const m = cmdRe.exec(out);
    if (!m) break;
    let pos = m.index + m[0].length;
    let degree: string | null = null;
    if (out[pos] === "[") {
      const close = out.indexOf("]", pos + 1);
      if (close !== -1) {
        degree = out.slice(pos + 1, close).trim();
        pos = close + 1;
        while (pos < out.length && /\s/.test(out[pos])) pos++;
      }
    }
    const rad = readBraceGroup(out, pos);
    if (!rad) {
      // Handle bare \sqrt2 or \sqrt x
      const bare = /^([A-Za-z0-9]+)/.exec(out.slice(pos));
      if (!bare) break;
      const inner = convertMathSegmentToVi(bare[1]);
      const prefix = degree && degree !== "2" ? `căn bậc ${convertMathSegmentToVi(degree)} của` : "căn bậc hai của";
      out = out.slice(0, m.index) + ` ${prefix} ${inner} ` + out.slice(pos + bare[0].length);
      continue;
    }
    const inner = convertMathSegmentToVi(rad.content);
    const prefix = degree && degree !== "2" ? `căn bậc ${convertMathSegmentToVi(degree)} của` : "căn bậc hai của";
    out = out.slice(0, m.index) + ` ${prefix} ${inner} ` + out.slice(rad.endIdx);
  }
  return out;
}

/** Replace exponents `^{...}` (including nested braces) and `^token` into natural Vietnamese. */
function replaceExponents(input: string): string {
  let out = input;
  let safety = 0;
  while (safety++ < 40) {
    const caretIdx = out.indexOf("^");
    if (caretIdx === -1) break;
    let pos = caretIdx + 1;
    while (pos < out.length && /\s/.test(out[pos])) pos++;
    let expRaw = "";
    let endIdx = pos;
    if (out[pos] === "{") {
      const grp = readBraceGroup(out, pos);
      if (grp) {
        expRaw = grp.content.trim();
        endIdx = grp.endIdx;
      } else {
        expRaw = out.slice(pos + 1).trim();
        endIdx = out.length;
      }
    } else {
      const m = /^(-?[0-9]+|[A-Za-z])/.exec(out.slice(pos));
      if (m) {
        expRaw = m[1];
        endIdx = pos + m[0].length;
      } else {
        out = out.slice(0, caretIdx) + " mũ " + out.slice(caretIdx + 1);
        continue;
      }
    }

    let replacement: string;
    if (expRaw === "2") {
      replacement = " bình phương ";
    } else if (expRaw === "3") {
      replacement = " lập phương ";
    } else {
      replacement = ` mũ ${convertMathSegmentToVi(expRaw)} `;
    }
    out = out.slice(0, caretIdx) + replacement + out.slice(endIdx);
  }
  return out;
}

/** Unwrap LaTeX styling commands like \text{...}, \mathrm{...}, \mathbf{...}, \mathbb{...}. */
function unwrapLatexTextCommands(input: string): string {
  let out = input;
  const re = /\\(?:text|textrm|textbf|mathrm|mathbf|mathbb|mathit|operatorname|boxed)\s*/g;
  let safety = 0;
  while (safety++ < 30) {
    re.lastIndex = 0;
    const m = re.exec(out);
    if (!m) break;
    const grp = readBraceGroup(out, m.index + m[0].length);
    if (!grp) break;
    out = out.slice(0, m.index) + ` ${grp.content} ` + out.slice(grp.endIdx);
  }
  return out;
}

/** Convert a math expression (from inside `$...$` or detected math token) into spoken Vietnamese. */
function convertMathSegmentToVi(raw: string): string {
  let s = raw;

  // Unwrap formatting wrappers first
  s = unwrapLatexTextCommands(s);
  s = s.replace(/\\(?:left|right|big|Big|bigg|Bigg)\b/g, " ");
  s = s.replace(/\\(?:quad|qquad)\b|\\[,;!:]/g, " ");

  // Fractions & roots (recursive)
  s = replaceLatexFractions(s);
  s = replaceLatexRoots(s);

  // Exponents (handle parenthesized `(x-1)^2` / `(x+1)^3` cleanly before generic caret replacement)
  s = s.replace(/\(([^()]+)\)\s*\^\s*2(?![0-9A-Za-z])/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} tất cả bình phương `);
  s = s.replace(/\(([^()]+)\)\s*\^\s*3(?![0-9A-Za-z])/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} tất cả lập phương `);
  s = replaceExponents(s);

  // Unicode superscripts
  const SUPER_MAP: Record<string, string> = {
    "⁰": " mũ 0 ",
    "¹": " mũ 1 ",
    "²": " bình phương ",
    "³": " lập phương ",
    "⁴": " mũ 4 ",
    "⁵": " mũ 5 ",
    "⁶": " mũ 6 ",
    "⁷": " mũ 7 ",
    "⁸": " mũ 8 ",
    "⁹": " mũ 9 ",
  };
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => SUPER_MAP[ch] || " ");

  // Subscripts `a_{1}` or `a_1` -> `a 1`
  s = s.replace(/_\{([^}]+)\}/g, " $1 ").replace(/_([A-Za-z0-9]+)/g, " $1 ");

  // LaTeX operators and relations (use (?![A-Za-z]) so 5\cdot5, \ge0, \div2 all match cleanly)
  s = s
    .replace(/\\(?:cdot|times|ast)(?![A-Za-z])/g, " nhân ")
    .replace(/\\div(?![A-Za-z])/g, " chia ")
    .replace(/\\(?:ge|geq|geqslant)(?![A-Za-z])/g, " lớn hơn hoặc bằng ")
    .replace(/\\(?:le|leq|leqslant)(?![A-Za-z])/g, " nhỏ hơn hoặc bằng ")
    .replace(/\\(?:ne|neq)(?![A-Za-z])/g, " khác ")
    .replace(/\\approx(?![A-Za-z])/g, " xấp xỉ ")
    .replace(/\\equiv(?![A-Za-z])/g, " đồng dư với ")
    .replace(/\\pm(?![A-Za-z])/g, " cộng trừ ")
    .replace(/\\mp(?![A-Za-z])/g, " trừ cộng ")
    .replace(/\\in(?![A-Za-z])/g, " thuộc ")
    .replace(/\\notin(?![A-Za-z])/g, " không thuộc ")
    .replace(/\\subset(?:eq)?(?![A-Za-z])/g, " là tập con của ")
    .replace(/\\cup(?![A-Za-z])/g, " hợp ")
    .replace(/\\cap(?![A-Za-z])/g, " giao ")
    .replace(/\\infty(?![A-Za-z])/g, " vô cực ")
    .replace(/\\pi(?![A-Za-z])/g, " pi ")
    .replace(/\\alpha(?![A-Za-z])/g, " an-pha ")
    .replace(/\\beta(?![A-Za-z])/g, " bê-ta ")
    .replace(/\\gamma(?![A-Za-z])/g, " gam-ma ")
    .replace(/\\Delta(?![A-Za-z])/g, " đen-ta ")
    .replace(/\\delta(?![A-Za-z])/g, " đen-ta ")
    .replace(/\\theta(?![A-Za-z])/g, " thê-ta ")
    .replace(/\\Rightarrow(?![A-Za-z])|\\implies(?![A-Za-z])/g, " suy ra ")
    .replace(/\\Leftrightarrow(?![A-Za-z])|\\iff(?![A-Za-z])/g, " tương đương ")
    .replace(/\\to(?![A-Za-z])|\\rightarrow(?![A-Za-z])/g, " tiến tới ")
    .replace(/\\angle(?![A-Za-z])/g, " góc ")
    .replace(/\\triangle(?![A-Za-z])/g, " tam giác ")
    .replace(/\\perp(?![A-Za-z])/g, " vuông góc với ")
    .replace(/\\parallel(?![A-Za-z])/g, " song song với ")
    .replace(/\\circ(?![A-Za-z])/g, " độ ")
    .replace(/\\ldots(?![A-Za-z])|\\cdots(?![A-Za-z])|\\dots(?![A-Za-z])/g, ", vân vân, ")
    .replace(/\\(?:sin|cos|tan|cot|log|ln)(?![A-Za-z])/g, (m) => ` ${m.slice(1)} `);

  // Unicode math symbols
  s = s
    .replace(/[·⋅×]/g, " nhân ")
    .replace(/÷/g, " chia ")
    .replace(/≥/g, " lớn hơn hoặc bằng ")
    .replace(/≤/g, " nhỏ hơn hoặc bằng ")
    .replace(/≠/g, " khác ")
    .replace(/≈/g, " xấp xỉ ")
    .replace(/±/g, " cộng trừ ")
    .replace(/√\s*\(?([A-Za-z0-9]+)\)?/g, " căn bậc hai của $1 ")
    .replace(/π/g, " pi ")
    .replace(/°/g, " độ ")
    .replace(/⇒/g, " suy ra ")
    .replace(/⇔/g, " tương đương ");

  // Comparison multi-char ASCII operators
  s = s
    .replace(/>=/g, " lớn hơn hoặc bằng ")
    .replace(/<=/g, " nhỏ hơn hoặc bằng ")
    .replace(/!=/g, " khác ");

  // Numeric or single-letter algebraic fractions a/b (avoiding dates like 20/11/2026)
  s = s.replace(/(?<![\d/])(\d+|[a-zA-Z])\s*\/\s*(\d+|[a-zA-Z])(?![\d/])/g, " $1 phần $2 ");

  // Division colon inside math expressions: `a : b`, `a mũ m : a mũ n`, `12 : 3`
  s = s.replace(/:/g, " chia ");

  // Basic operators inside math expressions
  s = s
    .replace(/\*/g, " nhân ")
    .replace(/=/g, " bằng ")
    .replace(/>/g, " lớn hơn ")
    .replace(/</g, " nhỏ hơn ")
    .replace(/\+/g, " cộng ")
    // Unary minus at start or right after operator/paren/comma -> "âm", binary minus -> "trừ"
    .replace(/(^|[(\[,=<>]\s*|bằng\s+|lớn hơn\s+|nhỏ hơn\s+|khác\s+|mũ\s+|nhân\s+|chia\s+|cộng\s+)[-−]\s*(?=[0-9A-Za-z])/g, "$1 âm ")
    .replace(/[-−]/g, " trừ ");

  // Parentheses and brackets -> smooth spoken pause (preserve grouping clarity)
  s = s.replace(/[(\[{]/g, " ").replace(/[)\]}]/g, " ");

  // Strip any leftover LaTeX backslashes or dollar delimiters
  s = s.replace(/\\[A-Za-z]+/g, " ").replace(/[$\\{}]/g, " ");

  return s.replace(/\s+/g, " ").trim();
}

/**
 * Convert math LaTeX and bare math formulas anywhere in a Vietnamese/bilingual string
 * into natural Vietnamese speech, removing all `$` and `\` LaTeX delimiters.
 */
export function mathToViSpeech(raw: string): string {
  if (!raw) return "";
  let text = raw;

  // Protect calendar dates ONLY when explicitly preceded by date words (e.g. "Ngày 17/12", "hôm 20/11")
  // or given as full 3-part dd/mm/yyyy (e.g. "17/12/2026"), so fractions like "3/4" still read "3 phần 4".
  const protectedDates: string[] = [];
  text = text.replace(
    /\b(?:(ngày|hôm|mùng|sáng|chiều|tối)\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/gi,
    (match, prefix, d, m, y) => {
      if (!prefix && !y) return match;
      const day = Number(d);
      const month = Number(m);
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
        const spoken = `${prefix ? `${prefix} ` : ""}${d} tháng ${m}${y ? ` năm ${y}` : ""}`;
        const idx = protectedDates.push(spoken) - 1;
        return `\uE000SSDATE${idx}\uE001`;
      }
      return match;
    }
  );

  // Normalize common Markdown markers so TTS reads cleanly without literal asterisks/backticks/headings
  text = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,!?:;]|$)/g, "$1$2")
    .replace(/(^|\s)_([^_\n]+)_(?=\s|[.,!?:;]|$)/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1");

  // 1. Convert display math $$...$$ and inline math $...$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} `);
  text = text.replace(/\$([^$\n]+)\$/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} `);

  // 2. Convert bare LaTeX constructs that may appear without `$` (e.g. after markdown stripping)
  //    e.g. `5\cdot5\cdot5\cdot5=5^4`, `m\ge n, a^m:a^n=a^{m-n}`, `\frac{3}{4}`, `\sqrt{16}`
  if (/\\(?:frac|dfrac|tfrac|sqrt|cdot|times|div|ge|geq|le|leq|ne|neq|pm|approx|in|notin|pi|Rightarrow|Leftrightarrow)/.test(text)) {
    text = unwrapLatexTextCommands(text);
    text = replaceLatexFractions(text);
    text = replaceLatexRoots(text);
  }

  // Handle parenthesized exponents `(x-1)^2`, `(a+b)^3` and bare exponents `a^{m-n}`, `5^4`, `x^2`, `x^3`
  if (/\^/.test(text)) {
    text = text.replace(/\(([^()]+)\)\s*\^\s*2(?![0-9A-Za-z])/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} tất cả bình phương `);
    text = text.replace(/\(([^()]+)\)\s*\^\s*3(?![0-9A-Za-z])/g, (_, inner) => ` ${convertMathSegmentToVi(inner)} tất cả lập phương `);
    text = replaceExponents(text);
  }

  // Handle Unicode superscripts outside `$`
  text = text.replace(/([A-Za-z0-9)])([⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (_, base, sup) => {
    const map: Record<string, string> = {
      "⁰": " mũ 0",
      "¹": " mũ 1",
      "²": " bình phương",
      "³": " lập phương",
      "⁴": " mũ 4",
      "⁵": " mũ 5",
      "⁶": " mũ 6",
      "⁷": " mũ 7",
      "⁸": " mũ 8",
      "⁹": " mũ 9",
    };
    return `${base}${map[sup] || ""}`;
  });

  // Handle bare LaTeX commands outside `$`
  text = text
    .replace(/\\(?:cdot|times|ast)(?![A-Za-z])/g, " nhân ")
    .replace(/\\div(?![A-Za-z])/g, " chia ")
    .replace(/\\(?:ge|geq|geqslant)(?![A-Za-z])/g, " lớn hơn hoặc bằng ")
    .replace(/\\(?:le|leq|leqslant)(?![A-Za-z])/g, " nhỏ hơn hoặc bằng ")
    .replace(/\\(?:ne|neq)(?![A-Za-z])/g, " khác ")
    .replace(/\\approx(?![A-Za-z])/g, " xấp xỉ ")
    .replace(/\\pm(?![A-Za-z])/g, " cộng trừ ")
    .replace(/\\pi(?![A-Za-z])/g, " pi ")
    .replace(/\\in(?![A-Za-z])/g, " thuộc ")
    .replace(/\\notin(?![A-Za-z])/g, " không thuộc ")
    .replace(/\\Rightarrow(?![A-Za-z])/g, " suy ra ")
    .replace(/\\Leftrightarrow(?![A-Za-z])/g, " tương đương ");

  // Handle bare Unicode math symbols
  text = text
    .replace(/[·⋅×]/g, " nhân ")
    .replace(/÷/g, " chia ")
    .replace(/≥/g, " lớn hơn hoặc bằng ")
    .replace(/≤/g, " nhỏ hơn hoặc bằng ")
    .replace(/≠/g, " khác ")
    .replace(/≈/g, " xấp xỉ ")
    .replace(/±/g, " cộng trừ ")
    .replace(/√\s*\(?([A-Za-z0-9]+)\)?/g, " căn bậc hai của $1 ");

  // Handle bare comparison symbols and math expressions outside `$`
  text = text
    .replace(/>=/g, " lớn hơn hoặc bằng ")
    .replace(/<=/g, " nhỏ hơn hoặc bằng ")
    .replace(/!=/g, " khác ");

  // Handle bare division colon in math formulas like `a mũ m : a mũ n`, `12 : 4`, `a:b`
  text = text.replace(
    /(\b\d+|\b[a-zA-Z]|bình phương|lập phương|mũ\s+[a-zA-Z0-9]+)\s*:\s*(\d+\b|[a-zA-Z]\b(?:\s+(?:mũ|bình phương|lập phương))?)/g,
    "$1 chia $2"
  );

  // Handle bare numeric fractions `3/4`, `19/12` and algebraic single-letter `a/b`
  text = text.replace(/(?<![\d/A-Za-z])(\d+)\s*\/\s*(\d+)(?![\d/A-Za-z])/g, "$1 phần $2");
  text = text.replace(/(?<![A-Za-z0-9/])([a-zA-Z])\s*\/\s*([a-zA-Z])(?![A-Za-z0-9/])/g, (match, a, b) => {
    if (/^[a-zA-Z]$/.test(a) && /^[a-zA-Z]$/.test(b)) {
      return `${a} phần ${b}`;
    }
    return match;
  });

  // Handle standalone unary negative numbers like -5 or −12 in math context before binary `-`
  text = text.replace(/(^|[\s(\[,=<>])[-−]\s*(\d+(?:[.,]\d+)?)\b/g, "$1âm $2");

  // Handle bare `=`, `>`, `<`, `+`, `-` when used between math tokens (including implicit coefficient like 2x)
  const mathAtomL = `(?:\\d*[a-zA-Z]\\b|\\d+|bình phương|lập phương|mũ\\s+[a-zA-Z0-9]+|phần\\s+[a-zA-Z0-9]+|\\))`;
  const mathAtomR = `(?:\\d*[a-zA-Z]\\b|\\d+|âm\\s+\\d+|\\()`;
  text = text
    .replace(new RegExp(`(${mathAtomL})\\s*=\\s*(${mathAtomR})`, "g"), "$1 bằng $2")
    .replace(new RegExp(`(${mathAtomL})\\s*>\\s*(${mathAtomR})`, "g"), "$1 lớn hơn $2")
    .replace(new RegExp(`(${mathAtomL})\\s*<\\s*(${mathAtomR})`, "g"), "$1 nhỏ hơn $2")
    .replace(new RegExp(`(${mathAtomL})\\s*\\+\\s*(${mathAtomR})`, "g"), "$1 cộng $2")
    .replace(new RegExp(`(${mathAtomL})\\s*[-−]\\s*(${mathAtomR})`, "g"), "$1 trừ $2");

  // Restore protected calendar dates
  text = text.replace(/\uE000SSDATE(\d+)\uE001/g, (_, idx) => protectedDates[Number(idx)] ?? "");

  // Final cleanup: strip any remaining raw LaTeX delimiters (`$`, `\command`, `\`, `{`, `}`, `*`, `#`, `` ` ``)
  text = text
    .replace(/\\[A-Za-z]+/g, " ")
    .replace(/[$\\{}]/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/\s+\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  return text;
}

/** Combined preprocessing for all speech call sites: strips IPA and converts math to Vietnamese speech. */
export function prepareSpeechText(raw: string): string {
  return mathToViSpeech(stripIpaForSpeech(raw));
}

function classifyWord(rawWord: string): "en" | "vi" | "neutral" {
  const clean = rawWord.replace(/^[^A-Za-zÀ-ỹ0-9']+|[^A-Za-zÀ-ỹ0-9']+$/g, "");
  if (!clean) return "neutral";
  if (/^\d+(?:[.,]\d+)?$/.test(clean)) return "neutral";
  if (VI_DIACRITIC_RE.test(clean)) return "vi";
  if (!/[A-Za-z]/.test(clean)) return "neutral";

  const lower = clean.toLowerCase();
  // Contractions like don't, I'm, it's, she's -> clearly English
  if (/^[a-z]+'[a-z]+$/.test(lower)) return "en";
  if (COMMON_EN_WORDS.has(lower)) return "en";
  if (COMMON_UNACCENTED_VI.has(lower)) return "vi";

  // Capitalized single short word (proper names like Lan, Nam, Ha, Mai) -> neutral so it inherits context
  if (/^[A-Z][a-z]{1,4}$/.test(clean)) return "neutral";

  // English morphology / consonant clusters that don't exist in Vietnamese (w, f, j, z, sh, th, ck, ing, tion, ed, ly, er, ...)
  if (/[wfjz]/.test(lower)) return "en";
  if (/(?:tion|sion|ment|ness|able|ible|ing|ous|ful|less|ive|ize|ise|ght|tch|ck|sh|wh|qu|kn|wr|pl|pr|br|bl|cl|cr|dr|fl|fr|gl|gr|sl|sm|sn|sp|st|sw|sk|sc|str|spr|scr)/.test(lower)) {
    return "en";
  }
  // Longer ASCII words (> 4 chars) without Vietnamese marks are almost always English
  if (lower.length >= 5) return "en";

  return "neutral";
}

function classifyClause(clause: string, defaultLang: "vi" | "en"): "en" | "vi" {
  if (VI_DIACRITIC_RE.test(clause)) {
    // Check if the clause itself is mixed or purely VI
    const tokens = clause.split(/\s+/).filter(Boolean);
    let viCount = 0;
    let enCount = 0;
    for (const tok of tokens) {
      const c = classifyWord(tok);
      if (c === "vi") viCount++;
      else if (c === "en") enCount++;
    }
    return viCount >= enCount ? "vi" : "en";
  }
  const tokens = clause.split(/\s+/).filter(Boolean);
  let viCount = 0;
  let enCount = 0;
  for (const tok of tokens) {
    const c = classifyWord(tok);
    if (c === "vi") viCount++;
    else if (c === "en") enCount++;
  }
  if (enCount > viCount) return "en";
  if (viCount > enCount) return "vi";
  return defaultLang;
}

/**
 * Segment a potentially mixed English–Vietnamese string into ordered speech segments.
 * - Strips IPA blocks (`/ˈjuːnɪfɔːm/`) and converts math LaTeX to Vietnamese speech first.
 * - Handles vocabulary rows (`uniform; /ˈjuːnɪfɔːm/; đồng phục`) as EN word -> brief pause -> VI meaning.
 * - Handles inline bilingual sentences (`Xin chào, my name is Lan. Hôm nay em học English.`).
 */
export function segmentBilingualText(raw: string, defaultLang: "vi" | "en" = "vi"): SpeechSegment[] {
  const prepared = prepareSpeechText(raw);
  if (!prepared) return [];

  // Handle semicolon-separated vocabulary rows (e.g. "uniform; đồng phục" or "boarding school; (n); trường nội trú")
  if (prepared.includes(";")) {
    const cells = prepared
      .split(";")
      .map((c) => c.trim())
      .filter((c) => c && !/^\((?:n|v|adj|adv|prep|conj|pron|det|n\.|v\.)\)$/i.test(c));
    if (cells.length >= 2) {
      const segments: SpeechSegment[] = [];
      for (let i = 0; i < cells.length; i++) {
        const cellSegs = segmentClause(cells[i], defaultLang);
        if (cellSegs.length > 0 && i < cells.length - 1) {
          cellSegs[cellSegs.length - 1].pauseAfterMs = 320;
        }
        segments.push(...cellSegs);
      }
      return mergeAdjacentSegments(segments);
    }
  }

  // Split by sentence boundaries first, then segment each sentence word-by-word
  const sentences = prepared.match(/[^.!?\n]+[.!?]*/g) || [prepared];
  const segments: SpeechSegment[] = [];
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    segments.push(...segmentClause(trimmed, defaultLang));
  }
  return mergeAdjacentSegments(segments);
}

function segmentClause(clause: string, defaultLang: "vi" | "en"): SpeechSegment[] {
  const rawTokens = clause.match(/\S+/g);
  if (!rawTokens || rawTokens.length === 0) return [];

  const kinds = rawTokens.map((tok) => classifyWord(tok));
  const fallbackLang = classifyClause(clause, defaultLang);
  const clauseHasVi = fallbackLang === "vi" || kinds.some((k) => k === "vi") || VI_DIACRITIC_RE.test(clause);

  // Smooth ambiguous short unaccented words (like "ten", "nam", "me", "do") when sitting in a Vietnamese context
  if (clauseHasVi) {
    for (let i = 0; i < rawTokens.length; i++) {
      const clean = rawTokens[i].replace(/^[^A-Za-zÀ-ỹ0-9']+|[^A-Za-zÀ-ỹ0-9']+$/g, "").toLowerCase();
      if (AMBIGUOUS_SHORT_WORDS.has(clean)) {
        const prevEn = i > 0 && kinds[i - 1] === "en";
        const nextEn = i + 1 < rawTokens.length && kinds[i + 1] === "en";
        if (!(prevEn && nextEn)) {
          kinds[i] = "neutral";
        }
      }
    }
  }

  // Resolve neutral tokens by looking at nearest non-neutral neighbor (preferring previous within same punctuation group)
  const resolved: ("en" | "vi")[] = new Array(rawTokens.length);
  for (let i = 0; i < rawTokens.length; i++) {
    if (kinds[i] !== "neutral") {
      resolved[i] = kinds[i] as "en" | "vi";
      continue;
    }
    // Look backward until a comma/colon/paren break
    let prevLang: "en" | "vi" | null = null;
    for (let j = i - 1; j >= 0; j--) {
      if (/[,;:]$/.test(rawTokens[j])) break;
      if (kinds[j] !== "neutral") {
        prevLang = kinds[j] as "en" | "vi";
        break;
      }
    }
    let nextLang: "en" | "vi" | null = null;
    if (!/[,;:]$/.test(rawTokens[i])) {
      for (let j = i + 1; j < rawTokens.length; j++) {
        if (kinds[j] !== "neutral") {
          nextLang = kinds[j] as "en" | "vi";
          break;
        }
        if (/[,;:]$/.test(rawTokens[j])) break;
      }
    }
    resolved[i] = prevLang ?? nextLang ?? fallbackLang;
  }

  // Group consecutive tokens of the same language
  const out: SpeechSegment[] = [];
  let curLang = resolved[0];
  let buf: string[] = [rawTokens[0]];
  for (let i = 1; i < rawTokens.length; i++) {
    if (resolved[i] === curLang) {
      buf.push(rawTokens[i]);
    } else {
      out.push({ text: buf.join(" "), lang: curLang });
      curLang = resolved[i];
      buf = [rawTokens[i]];
    }
  }
  if (buf.length > 0) {
    out.push({ text: buf.join(" "), lang: curLang });
  }
  return out;
}

function mergeAdjacentSegments(segments: SpeechSegment[]): SpeechSegment[] {
  const merged: SpeechSegment[] = [];
  for (const seg of segments) {
    const t = seg.text.trim();
    if (!t) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.lang === seg.lang && !prev.pauseAfterMs) {
      prev.text = `${prev.text} ${t}`;
      if (seg.pauseAfterMs) prev.pauseAfterMs = seg.pauseAfterMs;
    } else {
      merged.push({ ...seg, text: t });
    }
  }
  return merged;
}

/** Returns true if the prepared text contains any English segment. */
export function hasEnglishSegment(raw: string, defaultLang: "vi" | "en" = "vi"): boolean {
  return segmentBilingualText(raw, defaultLang).some((s) => s.lang === "en");
}

// ---------- Server-first Vietnamese TTS + Bilingual Web Speech playback (zero-overlap, instant stop) ----------
let bilingualToken = 0;
let bilingualChannelGen = 0;
let keepAliveTimer: number | null = null;
let activeBilingualAudio: HTMLAudioElement | null = null;
let activeBilingualUrl: string | null = null;
let activeBilingualAbort: AbortController | null = null;
let geminiTtsCooldownUntil = 0;
const activeBilingualUtterances = new Set<SpeechSynthesisUtterance>();

function resolveApiUrl(path: string): string {
  const base = ((import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE || "").replace(/\/+$/, "");
  return base && path.startsWith("/api/") ? base + path : path;
}

function clearBilingualKeepAlive() {
  if (keepAliveTimer !== null && typeof window !== "undefined") {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

function cleanupActiveBilingualAudio() {
  if (activeBilingualAbort) {
    try {
      activeBilingualAbort.abort();
    } catch {
      // ignore
    }
    activeBilingualAbort = null;
  }
  if (activeBilingualAudio) {
    activeBilingualAudio.onended = null;
    activeBilingualAudio.onerror = null;
    activeBilingualAudio.onplaying = null;
    try {
      activeBilingualAudio.pause();
      activeBilingualAudio.removeAttribute("src");
    } catch {
      // ignore
    }
    activeBilingualAudio = null;
  }
  if (activeBilingualUrl && typeof URL !== "undefined") {
    try {
      URL.revokeObjectURL(activeBilingualUrl);
    } catch {
      // ignore
    }
    activeBilingualUrl = null;
  }
}

function startBilingualKeepAlive() {
  clearBilingualKeepAlive();
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  keepAliveTimer = window.setInterval(() => {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking && !synth.paused) {
        synth.pause();
        synth.resume();
      } else if (!synth.speaking) {
        clearBilingualKeepAlive();
      }
    } catch {
      clearBilingualKeepAlive();
    }
  }, 10_000);
}

export function stopBilingualSpeech() {
  bilingualToken += 1;
  releaseAudioChannel("bilingual-tts", bilingualChannelGen);
  clearBilingualKeepAlive();
  cleanupActiveBilingualAudio();
  activeBilingualUtterances.clear();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function waitForSystemVoices(timeoutMs = 1200): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.("voiceschanged", finish);
      resolve(window.speechSynthesis.getVoices() || []);
    };
    const timer = window.setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.("voiceschanged", finish);
  });
}

export function pickVoiceForLang(
  voices: SpeechSynthesisVoice[],
  lang: "en" | "vi",
  preferred?: SpeechSynthesisVoice | null
): SpeechSynthesisVoice | null {
  if (preferred && preferred.lang.toLowerCase().startsWith(lang)) {
    return preferred;
  }
  if (lang === "vi") {
    const vi = voices.filter((v) => /^vi([-_]|$)/i.test(v.lang));
    return (
      vi.find((v) => /google/i.test(v.name)) ||
      vi.find((v) => /natural|online/i.test(v.name)) ||
      vi[0] ||
      null
    );
  }
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  return (
    en.find((v) => /google us english|samantha|aria|jenny/i.test(v.name)) ||
    en.find((v) => /^en[-_]US/i.test(v.lang)) ||
    en.find((v) => /^en[-_]GB/i.test(v.lang)) ||
    en[0] ||
    null
  );
}

/** Split Vietnamese text into ~250-char chunks at punctuation boundaries for seamless preloaded streaming. */
export function splitVietnameseSpeechChunks(text: string, maxLen = 250): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?…;\n]+[.!?…;]*\s*/g) || [clean];
  const out: string[] = [];
  let cur = "";

  const pushOversized = (part: string) => {
    let remaining = part.trim();
    while (remaining.length > maxLen) {
      const cut = Math.max(
        remaining.lastIndexOf(". ", maxLen),
        remaining.lastIndexOf("? ", maxLen),
        remaining.lastIndexOf("! ", maxLen),
        remaining.lastIndexOf("; ", maxLen),
        remaining.lastIndexOf(", ", maxLen),
      );
      const space = remaining.lastIndexOf(" ", maxLen);
      const idx = cut >= 40 ? cut + 1 : space > 0 ? space : maxLen;
      const head = remaining.slice(0, idx).trim();
      if (head) out.push(head);
      remaining = remaining.slice(idx).trim();
    }
    if (remaining) out.push(remaining);
  };

  for (const s of sentences) {
    if (cur && (cur + s).length > maxLen) {
      out.push(cur.trim());
      cur = "";
    }
    if (s.length > maxLen) {
      if (cur.trim()) {
        out.push(cur.trim());
        cur = "";
      }
      pushOversized(s);
    } else {
      cur += s;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function splitLongSegment(text: string, maxLen = 180): string[] {
  if (text.length <= maxLen) return [text];
  const out: string[] = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    const cut = Math.max(
      remaining.lastIndexOf(". ", maxLen),
      remaining.lastIndexOf("? ", maxLen),
      remaining.lastIndexOf("! ", maxLen),
      remaining.lastIndexOf(", ", maxLen)
    );
    const space = remaining.lastIndexOf(" ", maxLen);
    const idx = cut >= 40 ? cut + 1 : space > 0 ? space : maxLen;
    out.push(remaining.slice(0, idx).trim());
    remaining = remaining.slice(idx).trim();
  }
  if (remaining) out.push(remaining);
  return out;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  parentSignal?: AbortSignal,
): Promise<Response> {
  const ctrl = new AbortController();
  const onParentAbort = () => ctrl.abort();
  if (parentSignal) {
    if (parentSignal.aborted) {
      ctrl.abort();
    } else {
      parentSignal.addEventListener("abort", onParentAbort, { once: true });
    }
  }
  const timer = typeof window !== "undefined" ? window.setTimeout(() => ctrl.abort(), timeoutMs) : undefined;
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    if (timer !== undefined && typeof window !== "undefined") window.clearTimeout(timer);
    parentSignal?.removeEventListener("abort", onParentAbort);
  }
}

/**
 * Fetches Vietnamese audio blob in strict priority order:
 * 1. POST /api/gemini-tts (Gemini natural Vietnamese voice)
 * 2. GET /api/podcast-tts (existing neural / VoiceStudio TTS)
 * 3. GET /api/podcast-tts?speaker=Google&lang=vi (Google TTS via src/server/googleTts.ts)
 */
export async function fetchVietnameseTtsBlob(chunk: string, signal?: AbortSignal): Promise<Blob | null> {
  const clean = chunk.trim().slice(0, 800);
  if (!clean || typeof fetch === "undefined") return null;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return null;

  // 1. Gemini TTS (primary natural Vietnamese voice)
  if (Date.now() >= geminiTtsCooldownUntil) {
    try {
      const res = await fetchWithTimeout(
        resolveApiUrl("/api/gemini-tts"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, lang: "vi-VN" }),
        },
        18_000,
        signal,
      );
      if (res.ok) {
        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (ct.includes("audio/")) {
          const blob = await res.blob();
          if (blob.size > 44) return blob;
        }
      } else if (res.status === 503) {
        // Remember 503 error for 2 minutes (or follow Retry-After header / JSON retryAfterSec)
        let cooldownMs = 120_000;
        const retryAfterHeader = res.headers.get("retry-after");
        if (retryAfterHeader) {
          const sec = Number(retryAfterHeader);
          if (Number.isFinite(sec) && sec > 0) {
            cooldownMs = Math.max(15_000, Math.min(600_000, Math.ceil(sec) * 1000));
          }
        } else {
          try {
            const errBody = await res.json();
            const sec = Number(errBody?.retryAfterSec);
            if (Number.isFinite(sec) && sec > 0) {
              cooldownMs = Math.max(15_000, Math.min(600_000, Math.ceil(sec) * 1000));
            }
          } catch {
            // keep default 2-minute cooldown
          }
        }
        geminiTtsCooldownUntil = Date.now() + cooldownMs;
      }
    } catch {
      if (signal?.aborted) return null;
    }
  }
  if (signal?.aborted) return null;

  // 2. Existing /api/podcast-tts (neural / VoiceStudio)
  try {
    const res = await fetchWithTimeout(
      resolveApiUrl(`/api/podcast-tts?speaker=Lan&slow=0&text=${encodeURIComponent(clean.slice(0, 600))}`),
      { method: "GET" },
      14_000,
      signal,
    );
    if (res.ok) {
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("audio/")) {
        const blob = await res.blob();
        if (blob.size > 44) return blob;
      }
    }
  } catch {
    if (signal?.aborted) return null;
  }
  if (signal?.aborted) return null;

  // 3. Google TTS route (src/server/googleTts.ts)
  try {
    const res = await fetchWithTimeout(
      resolveApiUrl(`/api/podcast-tts?speaker=Google&lang=vi&slow=0&text=${encodeURIComponent(clean.slice(0, 600))}`),
      { method: "GET" },
      12_000,
      signal,
    );
    if (res.ok) {
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("audio/")) {
        const blob = await res.blob();
        if (blob.size > 44) return blob;
      }
    }
  } catch {
    if (signal?.aborted) return null;
  }

  return null;
}

/** Pre-warms server TTS cache for the first Vietnamese chunk so subsequent playback starts faster. */
export function prefetchVietnameseTts(text: string): void {
  if (typeof window === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  const first = splitVietnameseSpeechChunks(prepareSpeechText(text), 250)[0];
  if (!first) return;
  void fetchVietnameseTtsBlob(first).catch(() => undefined);
}

async function createPlayableAudio(objectUrl: string): Promise<HTMLAudioElement> {
  try {
    const mod = await import("../loudAudio");
    return mod.loudAudio(objectUrl);
  } catch {
    return new Audio(objectUrl);
  }
}

async function playAudioBlobWithStop(
  blob: Blob,
  rate: number,
  volume: number,
  isStillActive: () => boolean,
): Promise<boolean> {
  if (!isStillActive() || typeof window === "undefined" || typeof URL === "undefined") return false;
  const objectUrl = URL.createObjectURL(blob);
  const audio = await createPlayableAudio(objectUrl);
  if (!isStillActive()) {
    try {
      URL.revokeObjectURL(objectUrl);
    } catch {}
    return false;
  }
  audio.playbackRate = Math.max(0.5, Math.min(2, rate));
  audio.volume = Math.max(0, Math.min(1, volume));
  activeBilingualAudio = audio;
  activeBilingualUrl = objectUrl;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guard);
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      if (activeBilingualAudio === audio) activeBilingualAudio = null;
      if (activeBilingualUrl === objectUrl) activeBilingualUrl = null;
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {}
      resolve(ok);
    };
    const guard = window.setTimeout(() => finish(false), 35_000);
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

async function speakWebUtterance(
  text: string,
  langTag: string,
  voice: SpeechSynthesisVoice | null,
  rate: number,
  volume: number,
  isStillActive: () => boolean,
  onError?: (err: string) => void,
): Promise<boolean> {
  if (!isStillActive() || typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    return false;
  }
  startBilingualKeepAlive();
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (val: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guard);
      activeBilingualUtterances.delete(u);
      resolve(val);
    };
    const u = new SpeechSynthesisUtterance(text);
    activeBilingualUtterances.add(u);
    u.lang = langTag;
    if (voice) u.voice = voice;
    u.rate = rate;
    u.volume = volume;
    u.pitch = 1;
    u.onend = () => finish(true);
    u.onerror = (ev) => {
      if (ev.error === "canceled" || ev.error === "interrupted") {
        finish(false);
      } else {
        onError?.("Không thể phát âm thanh trên trình duyệt này.");
        finish(false);
      }
    };
    const estMs = Math.max(10_000, Math.round((text.length / Math.max(0.5, rate)) * 125));
    const guard = window.setTimeout(() => finish(true), Math.min(25_000, estMs));
    try {
      window.speechSynthesis.speak(u);
    } catch {
      finish(false);
    }
  });
}

async function speakVietnameseSegmentServerFirst(
  text: string,
  rate: number,
  volume: number,
  viVoice: SpeechSynthesisVoice | null,
  signal: AbortSignal,
  isStillActive: () => boolean,
  onError?: (err: string) => void,
): Promise<boolean> {
  const chunks = splitVietnameseSpeechChunks(text, 250);
  if (chunks.length === 0) return true;

  let nextBlobP: Promise<Blob | null> | null = fetchVietnameseTtsBlob(chunks[0], signal);
  let playedAny = false;

  for (let i = 0; i < chunks.length; i++) {
    if (!isStillActive()) return false;
    const blob = await nextBlobP;
    if (!isStillActive()) return false;

    // Preload next chunk while current chunk plays so long replies don't stutter
    nextBlobP = i + 1 < chunks.length ? fetchVietnameseTtsBlob(chunks[i + 1], signal) : null;

    if (blob) {
      const ok = await playAudioBlobWithStop(blob, rate, volume, isStillActive);
      if (!isStillActive()) return false;
      if (ok) {
        playedAny = true;
        continue;
      }
    }

    // Last resort: Web Speech API ONLY when a real Vietnamese (vi-VN) voice is installed.
    // NEVER read Vietnamese text with an English/non-Vietnamese browser voice.
    if (viVoice) {
      const subPieces = splitLongSegment(chunks[i], 180);
      for (const piece of subPieces) {
        if (!isStillActive()) return false;
        const ok = await speakWebUtterance(piece, viVoice.lang, viVoice, 0.96 * rate, volume, isStillActive, onError);
        if (!ok || !isStillActive()) return false;
        playedAny = true;
      }
    } else {
      // No server voice and no vi-VN system voice: stay silent and keep text visible
      return playedAny;
    }
  }
  return playedAny;
}

/**
 * Speak arbitrary text (Vietnamese, English, mixed bilingual, math LaTeX, or vocabulary rows)
 * using Gemini TTS -> /api/podcast-tts -> Google TTS -> strict vi-VN Web Speech for Vietnamese
 * and English system voices for English segments, with zero-overlap audio coordination.
 */
export async function speakBilingual(
  rawText: string,
  opts: BilingualSpeakOptions = {}
): Promise<boolean> {
  if (typeof window === "undefined") {
    opts.onError?.("Trình duyệt không hỗ trợ đọc văn bản.");
    return false;
  }

  const segments = segmentBilingualText(rawText, opts.defaultLang ?? "vi");
  if (segments.length === 0) {
    opts.onEnd?.();
    return true;
  }

  stopBilingualSpeech();
  const channelGen = claimAudioChannel("bilingual-tts", stopBilingualSpeech);
  bilingualChannelGen = channelGen;
  const token = bilingualToken;
  const abortCtrl = new AbortController();
  activeBilingualAbort = abortCtrl;
  const isStillActive = () => token === bilingualToken && !abortCtrl.signal.aborted;

  const hasWebSpeech = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const syncVoices = hasWebSpeech ? window.speechSynthesis.getVoices() : [];
  const voices = !hasWebSpeech ? [] : syncVoices.length > 0 ? syncVoices : await waitForSystemVoices();
  if (!isStillActive()) {
    releaseAudioChannel("bilingual-tts", channelGen);
    return false;
  }

  const viVoice = pickVoiceForLang(voices, "vi", opts.preferredViVoice);
  const enVoice = pickVoiceForLang(voices, "en", opts.preferredEnVoice);
  const rate = Math.max(0.5, Math.min(2, opts.rate ?? 1));
  const volume = Math.max(0, Math.min(1, opts.volume ?? 1));

  opts.onStart?.();

  try {
    for (const seg of segments) {
      if (!isStillActive()) return false;

      if (seg.lang === "vi") {
        await speakVietnameseSegmentServerFirst(
          seg.text,
          rate,
          volume,
          viVoice,
          abortCtrl.signal,
          isStillActive,
          opts.onError,
        );
        if (!isStillActive()) return false;
      } else {
        // English segment keeps existing English voice playback
        if (hasWebSpeech) {
          const pieces = splitLongSegment(seg.text, 180);
          const langTag = enVoice?.lang || "en-US";
          for (const piece of pieces) {
            if (!isStillActive()) return false;
            const ok = await speakWebUtterance(
              piece,
              langTag,
              enVoice,
              0.94 * rate,
              volume,
              isStillActive,
              opts.onError,
            );
            if (!ok || !isStillActive()) return false;
          }
        }
      }

      if (seg.pauseAfterMs && isStillActive()) {
        await sleep(seg.pauseAfterMs);
      }
    }

    if (isStillActive()) {
      opts.onEnd?.();
    }
    return isStillActive();
  } finally {
    if (token === bilingualToken) {
      clearBilingualKeepAlive();
      cleanupActiveBilingualAudio();
      releaseAudioChannel("bilingual-tts", channelGen);
    }
  }
}
