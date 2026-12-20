// Centralized Math LaTeX-to-Vietnamese speech preprocessor, IPA stripper,
// and bilingual (English / Vietnamese) Web Speech TTS engine.
// Used across LessonReader, QuizArena, ConversationBoard, speakVi, and Dictionary.
import { claimAudioChannel, releaseAudioChannel } from "./audioCoordinator";
import { VI_DIACRITIC_RE, isValidUnmarkedViSyllable } from "./viSyllable";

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
  /** True when the caller already owns an audioCoordinator channel whose stopFn calls stopBilingualSpeech(). */
  skipChannelClaim?: boolean;
}

const IPA_CHAR_RE = /[ˈˌːəɪʊɔɑæʌɜθðʃʒŋɡɒɾɹɛɐɞɤɯɵɶʉɥʎɲɳʈɖɟʔ]/;

// Common Vietnamese acronyms that stay Vietnamese
const VI_ACRONYMS = new Set([
  "VN", "TP", "HCM", "SGK", "THCS", "THPT", "GDCD", "UBND", "HTX", "CLB", "CNXH", "NXB", "BGD",
]);

// Common English acronyms read in English
const EN_ACRONYMS = new Set([
  "AI", "IT", "TV", "ID", "OK", "PC", "UK", "US", "USA", "CEO", "URL", "PDF", "MP3", "HTML",
  "CSS", "API", "VIP", "FAQ", "WIFI", "GPS", "USB", "CPU", "GPU", "RAM", "ROM", "APP", "LED",
  "DIY", "BBC", "CNN", "WHO", "UNESCO", "NASA", "IELTS", "TOEIC", "TOEFL",
]);

// Common unaccented Vietnamese words (including checked syllables like hoc, tap, rat, viet, mot, duoc)
const COMMON_UNACCENTED_VI = new Set([
  "em", "anh", "chi", "ban", "minh", "toi", "ta", "ho", "chung", "nguoi", "rang",
  "xin", "chao", "cam", "on", "vui", "buon", "hay", "nha", "nhe", "nhung",
  "va", "hoac", "nhu", "sau", "khi", "neu", "thi", "ma", "la", "co",
  "khong", "chua", "da", "se", "dang", "cho", "cua", "voi", "trong", "ngoai",
  "tren", "duoi", "truoc", "nay", "kia", "day", "do", "hom", "mai",
  "qua", "sang", "chieu", "trua", "dem", "ngay", "thang", "nam",
  "mot", "hai", "ba", "bon", "bay", "tam", "chin", "muoi", "tram", "nghin",
  "hoc", "tap", "bai", "mon", "lop", "sach", "vo", "but", "bang", "truong", "thay",
  "toan", "van", "su", "dia", "tin", "ly", "hoa", "sinh", "tieng", "viet",
  "nhan", "chia", "cong", "tru", "mu", "phan", "can", "bac", "lon", "nho",
  "hon", "khac", "am", "duong", "tam", "giac", "hinh", "vuong", "tron", "thang",
  "tu", "cau", "doan", "nghia", "vi", "du", "xem", "nghe", "noi", "doc", "viet",
  "lam", "tim", "giai", "tinh", "so", "chu", "ten", "tuoi", "que", "quan", "trong",
  "di", "ve", "ra", "vao", "len", "xuong", "con", "cai", "chiec",
  "rat", "het", "xong", "roi", "nua", "lai", "cung", "deu", "duoc", "biet", "thich",
  "giup", "nuoc", "tot", "dep", "nghiem", "chuong", "quyen", "thu", "quy", "dap",
  "nhap", "thuc", "truc", "nhiet", "tiep", "nghiep", "chuc", "phuc", "xep", "muon",
  "ai", "gi", "dau", "sao", "bao", "nhieu", "may", "nao", "the",
]);

// High-confidence English words (curriculum + everyday THCS vocabulary)
const COMMON_EN_WORDS = new Set([
  "a", "an", "the", "am", "is", "are", "was", "were", "be", "been", "being",
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their", "mine", "yours", "ours", "theirs",
  "this", "that", "these", "those", "here", "there", "where", "when", "what", "who", "why", "how", "which",
  "have", "has", "had", "do", "does", "did", "done", "will", "would", "shall", "should", "can", "could", "may", "might", "must",
  "not", "no", "yes", "ok", "okay", "hello", "hi", "hey", "bye", "goodbye", "please", "thank", "thanks", "sorry", "welcome",
  "and", "or", "but", "because", "so", "if", "then", "than", "for", "from", "to", "of", "in", "on", "at", "by", "with", "about", "into", "over", "under", "between", "after", "before",
  "smile", "apple", "apples", "banana", "orange", "cat", "dog", "bird", "fish", "tree", "flower", "water", "food", "milk", "bread", "rice", "cake", "fruit", "egg", "chicken",
  "name", "school", "english", "vietnamese", "student", "students", "teacher", "teachers", "friend", "friends", "family", "house", "home", "room", "class", "classroom", "lesson", "lessons", "unit", "book", "books", "notebook", "pencil", "pen", "ruler", "eraser", "compass", "calculator", "uniform", "bicycle", "bike", "boarding", "subject", "subjects", "math", "maths", "science", "history", "geography", "biology", "physics", "chemistry", "music", "art", "sport", "sports", "football", "soccer", "play", "study", "learn", "read", "write", "speak", "listen", "go", "goes", "going", "went", "come", "get", "make", "take", "give", "see", "look", "watch", "like", "love", "want", "need", "know", "think", "feel", "live", "work", "eat", "drink", "sleep", "walk", "run", "sing", "swim", "fly", "drive", "ride", "sit", "stand", "open", "close", "start", "stop", "help", "ask", "tell", "say", "talk", "call",
  "good", "bad", "big", "small", "new", "old", "young", "happy", "sad", "nice", "great", "fine", "smart", "kind", "funny", "friendly", "creative", "active", "confident", "hardworking", "clever", "shy", "patient", "careful", "beautiful", "pretty", "cute", "fast", "slow", "easy", "hard", "hot", "cold", "warm", "cool", "red", "blue", "green", "yellow", "black", "white", "pink", "brown", "purple",
  "today", "tomorrow", "yesterday", "morning", "afternoon", "evening", "night", "day", "days", "week", "month", "year", "always", "usually", "often", "sometimes", "never", "every", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "hundred", "thousand",
  "present", "simple", "continuous", "past", "future", "perfect", "tense", "verb", "noun", "adjective", "adverb", "sentence", "question", "answer", "example", "vocabulary", "grammar", "pronunciation", "reading", "listening", "speaking", "writing", "dialogue", "conversation", "exercise", "activity", "project", "skills", "looking", "back", "getting", "started", "closer", "communication",
  "table", "chair", "desk", "door", "window", "bag", "clock", "phone", "computer", "internet", "email", "video", "photo", "picture", "movie", "song", "story", "word", "words", "number", "color", "colour", "city", "town", "village", "country", "world", "earth", "star", "moon", "sky", "sun", "rain", "wind", "snow", "weather", "spring", "summer", "autumn", "winter", "park", "beach", "river", "lake", "mountain", "forest", "island", "garden", "street", "road", "bus", "car", "train", "plane", "boat", "shop", "store", "market", "library", "museum", "hospital", "doctor", "nurse", "parent", "parents", "mother", "father", "mom", "dad", "brother", "sister", "child", "children", "people", "person", "man", "men", "woman", "women", "boy", "girl", "baby", "quiz", "exam", "test", "game", "games", "flashcard", "flashcards", "podcast", "chat", "voice", "time", "life", "way", "part", "page", "topic", "title", "very", "much", "many", "some", "any", "all", "more", "most", "both", "each", "other", "also", "just", "only", "still", "already", "now", "well", "too", "quite",
]);

// Short words that look like valid unmarked Vietnamese syllables AND also occur as common English words.
// Resolved dynamically from neighboring tokens rather than forcing one language globally.
const STRONG_EN_AMBIGUOUS = new Set([
  "the", "my", "he", "we", "me", "be", "am", "go", "do", "to", "in", "on", "by", "so", "no",
  "hi", "can", "man", "men", "run", "sun", "pen", "day", "say", "may", "pay", "but", "him",
  "song", "long", "sum", "gun", "bun", "hen", "pin", "tin", "sin", "tan", "pan", "ran", "ham",
]);

// Strictly English-only consonant clusters & doubled letters (excludes Vietnamese qu, th-, tr, ch, nh, ph, kh, ng, gh)
const EN_ONLY_CLUSTER_RE =
  /(?:sh|wh|ck|tch|ght|dge|kn|wr|bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tw|str|spr|scr|spl|squ|shr|thr|sch|bb|cc|dd|ff|gg|ll|mm|nn|pp|rr|ss|tt|zz|ee)/;

// Strictly English-only endings (applied only when NOT a valid unmarked Vietnamese syllable)
const EN_ONLY_SUFFIX_RE =
  /(?:tion|sion|ment|ness|able|ible|ing|ous|ful|less|ive|ize|ise|ght|tch|ck|sh|th)$/;
const EN_LONG_SUFFIX_RE =
  /(?:ed|ly|er|es|ist|ism|ity|ary|ory|ery|age|ance|ence|ship|hood|ward|wise)$/;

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
  // Avoid turning headings like `Unit 3: A closer look` or `Bài 1: I go to school` into `chia`.
  text = text.replace(
    /(\b\d+|\b[a-zA-Z]|bình phương|lập phương|mũ\s+[a-zA-Z0-9]+)\s*:\s*(\d+\b|(?!A\s+[a-zA-Z]|I\s+[a-zA-Z])[a-zA-Z]\b(?:\s+(?:mũ|bình phương|lập phương))?)/g,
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

type WordTag = "vi" | "en" | "ambiguous" | "neutral";

function stripTokenPunctuation(rawWord: string): string {
  // Keep letters, Vietnamese diacritics, digits, internal decimal dots/commas, internal apostrophes (don't), internal hyphens (an-pha)
  let s = rawWord.replace(/^[^A-Za-zÀ-ỹĐđ0-9]+|[^A-Za-zÀ-ỹĐđ0-9]+$/g, "");
  // Remove stray punctuation inside token unless it's a contraction apostrophe, decimal separator, or hyphen between letters
  s = s.replace(/[^A-Za-zÀ-ỹĐđ0-9'’.,-]/g, "");
  return s.trim();
}

function classifyWord(rawWord: string, sentenceHasViDiacritic: boolean): WordTag {
  const clean = stripTokenPunctuation(rawWord);
  if (!clean) return "neutral";
  if (/^\d+(?:[.,]\d+)?$/.test(clean)) return "neutral";
  if (!/[A-Za-zÀ-ỹĐđ]/.test(clean)) return "neutral";

  // 1. Any Vietnamese tone mark or modified vowel (ă â ê ô ơ ư đ) -> ALWAYS Vietnamese. No exception.
  if (VI_DIACRITIC_RE.test(clean)) return "vi";

  const lower = clean.toLowerCase();

  // 2. App name "Smile" is always read in English
  if (lower === "smile") return "en";

  // 3. Known acronyms
  if (VI_ACRONYMS.has(clean)) return "vi";
  if (EN_ACRONYMS.has(clean)) return "en";

  // 4. English contractions like don't, I'm, it's, can't
  if (/^[a-z]+['’][a-z]+$/i.test(clean)) return "en";

  // 5. Single ASCII letters (A, B, C, x, y, I, a) stay neutral and follow adjacent language
  if (clean.length === 1) return "neutral";

  const validViSyl = isValidUnmarkedViSyllable(lower);
  const inEn = COMMON_EN_WORDS.has(lower);
  const inVi = COMMON_UNACCENTED_VI.has(lower);

  // 6. Short capitalized proper names (Lan, Nam, Mai, Hoa, Huy...) follow adjacent word language
  if (/^[A-Z][a-z]{1,4}$/.test(clean) && validViSyl && !inEn) {
    return "neutral";
  }

  // 7. Overlap words (both valid unmarked VI syllable / common unaccented VI AND common English word)
  if ((validViSyl || inVi) && inEn) {
    return "ambiguous";
  }

  // 8. Valid unmarked Vietnamese syllable (not in COMMON_EN_WORDS): Vietnamese
  if (validViSyl) {
    // When in a sentence with diacritics OR a known unaccented VI word OR not English-only morphology -> vi
    if (sentenceHasViDiacritic || inVi) return "vi";
    if (!/[fjwz]/.test(lower) && !EN_ONLY_CLUSTER_RE.test(lower)) return "vi";
  }

  // 9. Common unaccented Vietnamese words (checked syllables like hoc, tap, rat, viet, mot, duoc)
  if (inVi && !inEn) return "vi";

  // 10. Definite English words & English-only orthography (NO length >= 5 rule!)
  if (inEn) return "en";
  if (/[fjwz]/.test(lower)) return "en";
  if (EN_ONLY_CLUSTER_RE.test(lower)) return "en";
  if (EN_ONLY_SUFFIX_RE.test(lower)) return "en";
  if (lower.length >= 4 && EN_LONG_SUFFIX_RE.test(lower)) return "en";

  return "neutral";
}

interface RawClause {
  text: string;
  pauseAfterMs: number;
}

/**
 * Splits prepared text into clean clauses without punctuation characters in spoken text,
 * recording natural silence pauses: 350 ms for (. ! ? … newline) and 180 ms for (, ; :).
 */
function splitIntoPunctuatedClauses(prepared: string): RawClause[] {
  const out: RawClause[] = [];
  let buf = "";

  const flush = (pauseAfterMs: number) => {
    const trimmed = buf.replace(/\s+/g, " ").trim();
    buf = "";
    if (!trimmed) {
      // Upgrade previous clause's pause if consecutive punctuation occurred
      if (out.length > 0 && pauseAfterMs > out[out.length - 1].pauseAfterMs) {
        out[out.length - 1].pauseAfterMs = pauseAfterMs;
      }
      return;
    }
    // Skip part-of-speech markers in vocabulary rows like "(n)", "(v)", "(adj)"
    if (/^\((?:n|v|adj|adv|prep|conj|pron|det|n\.|v\.)\)$/i.test(trimmed)) {
      if (out.length > 0 && pauseAfterMs > out[out.length - 1].pauseAfterMs) {
        out[out.length - 1].pauseAfterMs = pauseAfterMs;
      }
      return;
    }
    out.push({ text: trimmed, pauseAfterMs });
  };

  for (let i = 0; i < prepared.length; i++) {
    const ch = prepared[i];
    const prev = i > 0 ? prepared[i - 1] : "";
    const next = i + 1 < prepared.length ? prepared[i + 1] : "";

    // Keep decimal numbers intact (e.g. 3.5 or 3,5)
    if ((ch === "." || ch === ",") && /\d/.test(prev) && /\d/.test(next)) {
      buf += ch;
      continue;
    }

    if (ch === "." || ch === "!" || ch === "?" || ch === "…" || ch === "\n") {
      flush(350);
      continue;
    }
    if (ch === "," || ch === ";" || ch === ":") {
      flush(180);
      continue;
    }
    buf += ch;
  }
  flush(0);
  return out;
}

/**
 * Segment a potentially mixed English–Vietnamese string into ordered speech segments.
 * - Strips IPA blocks and converts math LaTeX to Vietnamese speech first.
 * - Enforces strict Vietnamese vs English per-word/phrase classification with shared viSyllable rules.
 * - Punctuation never enters spoken segment text; instead sets pauseAfterMs (350ms for . ! ? …, 180ms for , ; :).
 */
export function segmentBilingualText(raw: string, defaultLang: "vi" | "en" = "vi"): SpeechSegment[] {
  const prepared = prepareSpeechText(raw);
  if (!prepared) return [];

  const sentenceHasViDiacritic = VI_DIACRITIC_RE.test(prepared);
  const clauses = splitIntoPunctuatedClauses(prepared);
  const segments: SpeechSegment[] = [];

  for (const clause of clauses) {
    const clauseSegs = segmentClause(clause.text, defaultLang, sentenceHasViDiacritic);
    if (clauseSegs.length > 0 && clause.pauseAfterMs > 0) {
      clauseSegs[clauseSegs.length - 1].pauseAfterMs = clause.pauseAfterMs;
    }
    segments.push(...clauseSegs);
  }

  const merged = mergeAdjacentSegments(segments);
  // Drop trailing silence on the very last segment so playback finishes cleanly without extra wait
  if (merged.length > 0 && merged[merged.length - 1].pauseAfterMs) {
    delete merged[merged.length - 1].pauseAfterMs;
  }
  return merged;
}

function segmentClause(
  clause: string,
  defaultLang: "vi" | "en",
  sentenceHasViDiacritic: boolean,
): SpeechSegment[] {
  const rawTokens = clause.match(/\S+/g);
  if (!rawTokens || rawTokens.length === 0) return [];

  const cleanedTokens: string[] = [];
  for (const tok of rawTokens) {
    const c = stripTokenPunctuation(tok);
    if (c && /[A-Za-zÀ-ỹĐđ0-9]/.test(c)) {
      cleanedTokens.push(c);
    }
  }
  if (cleanedTokens.length === 0) return [];

  const tags: WordTag[] = cleanedTokens.map((tok) => classifyWord(tok, sentenceHasViDiacritic));
  const clauseHasViDiacritic = VI_DIACRITIC_RE.test(clause);
  const hasDefiniteVi = tags.includes("vi");
  const hasDefiniteEn = tags.includes("en");

  // Determine clause default when no definite neighbor resolves a token
  let clauseDefault: "vi" | "en" = sentenceHasViDiacritic ? "vi" : defaultLang;
  if (clauseHasViDiacritic) {
    clauseDefault = "vi";
  } else if (hasDefiniteVi && !hasDefiniteEn) {
    clauseDefault = "vi";
  } else if (hasDefiniteEn && !hasDefiniteVi) {
    clauseDefault = "en";
  } else if (!hasDefiniteVi && !hasDefiniteEn) {
    // Check ASCII-only English clause made purely of short overlap words (e.g. "A man can run in the sun")
    const ambIndices = tags.map((t, i) => (t === "ambiguous" ? i : -1)).filter((i) => i >= 0);
    const strongEnCount = ambIndices.filter((i) => STRONG_EN_AMBIGUOUS.has(cleanedTokens[i].toLowerCase())).length;
    if (ambIndices.length >= 2 && strongEnCount >= 1 && ambIndices.length >= Math.ceil(cleanedTokens.length * 0.6)) {
      clauseDefault = "en";
    }
  }

  // Pass 1: resolve "ambiguous" tokens using nearest definite "en" / "vi" neighbor inside this clause
  const step1: ("vi" | "en" | "neutral")[] = tags.map((t) => (t === "ambiguous" ? "neutral" : t));
  for (let i = 0; i < tags.length; i++) {
    if (tags[i] !== "ambiguous") continue;

    let leftDef: "vi" | "en" | null = null;
    for (let j = i - 1; j >= 0; j--) {
      if (tags[j] === "vi" || tags[j] === "en") {
        leftDef = tags[j] as "vi" | "en";
        break;
      }
    }
    let rightDef: "vi" | "en" | null = null;
    for (let j = i + 1; j < tags.length; j++) {
      if (tags[j] === "vi" || tags[j] === "en") {
        rightDef = tags[j] as "vi" | "en";
        break;
      }
    }

    const lower = cleanedTokens[i].toLowerCase();
    if (leftDef === "en" && rightDef === "en") {
      step1[i] = "en";
    } else if (leftDef === "en" && rightDef === null) {
      step1[i] = "en";
    } else if (leftDef === null && rightDef === "en") {
      step1[i] = "en";
    } else if (leftDef === "vi" && rightDef === "en") {
      step1[i] = STRONG_EN_AMBIGUOUS.has(lower) ? "en" : "vi";
    } else if (leftDef === "en" && rightDef === "vi") {
      step1[i] = STRONG_EN_AMBIGUOUS.has(lower) ? "en" : "vi";
    } else if (leftDef === "vi" || rightDef === "vi") {
      step1[i] = "vi";
    } else {
      step1[i] = clauseDefault;
    }
  }

  // Pass 2: resolve "neutral" tokens (numbers, single letters like "I"/"a"/"A", proper names like "Lan")
  const resolved: ("vi" | "en")[] = new Array(cleanedTokens.length);
  for (let i = 0; i < cleanedTokens.length; i++) {
    if (step1[i] !== "neutral") {
      resolved[i] = step1[i] as "vi" | "en";
      continue;
    }
    const tok = cleanedTokens[i];
    let prevLang: "vi" | "en" | null = null;
    for (let j = i - 1; j >= 0; j--) {
      if (step1[j] !== "neutral") {
        prevLang = step1[j] as "vi" | "en";
        break;
      }
    }
    let nextLang: "vi" | "en" | null = null;
    for (let j = i + 1; j < cleanedTokens.length; j++) {
      if (step1[j] !== "neutral") {
        nextLang = step1[j] as "vi" | "en";
        break;
      }
    }
    // English pronoun "I" or article "a" directly before an English phrase joins English
    if ((tok === "I" || tok === "a" || tok === "A") && nextLang === "en") {
      resolved[i] = "en";
      continue;
    }
    resolved[i] = prevLang ?? nextLang ?? clauseDefault;
  }

  // Group consecutive tokens of the same language
  const out: SpeechSegment[] = [];
  let curLang = resolved[0];
  let buf: string[] = [cleanedTokens[0]];
  for (let i = 1; i < cleanedTokens.length; i++) {
    if (resolved[i] === curLang) {
      buf.push(cleanedTokens[i]);
    } else {
      out.push({ text: buf.join(" "), lang: curLang });
      curLang = resolved[i];
      buf = [cleanedTokens[i]];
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

function sleepAbortable(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0 || signal?.aborted || typeof window === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", finish);
      resolve();
    };
    const timer = window.setTimeout(finish, ms);
    signal?.addEventListener("abort", finish, { once: true });
  });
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

async function fetchGeminiTtsBlob(chunk: string, lang: "vi-VN" | "en-US", signal?: AbortSignal): Promise<Blob | null> {
  if (Date.now() < geminiTtsCooldownUntil) return null;
  try {
    const res = await fetchWithTimeout(
      resolveApiUrl("/api/gemini-tts"),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: chunk, lang }),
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
  return null;
}

/**
 * Fetches Vietnamese audio blob in strict priority order:
 * 1. POST /api/gemini-tts (lang: "vi-VN")
 * 2. GET /api/podcast-tts (Vietnamese neural / VoiceStudio voice)
 * 3. GET /api/podcast-tts?speaker=Google&lang=vi (Google TTS tl=vi)
 */
export async function fetchVietnameseTtsBlob(chunk: string, signal?: AbortSignal): Promise<Blob | null> {
  const clean = chunk.trim().slice(0, 800);
  if (!clean || typeof fetch === "undefined") return null;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return null;

  // 1. Gemini TTS (vi-VN)
  const gemBlob = await fetchGeminiTtsBlob(clean, "vi-VN", signal);
  if (gemBlob) return gemBlob;
  if (signal?.aborted) return null;

  // 2. Existing /api/podcast-tts (Vietnamese neural / VoiceStudio)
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

  // 3. Google TTS (tl=vi)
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

/**
 * Fetches English audio blob in strict priority order:
 * 1. POST /api/gemini-tts (lang: "en-US")
 * 2. GET /api/podcast-tts?speaker=Google&lang=en-US (Google TTS tl=en-US)
 */
export async function fetchEnglishTtsBlob(chunk: string, signal?: AbortSignal): Promise<Blob | null> {
  const clean = chunk.trim().slice(0, 800);
  if (!clean || typeof fetch === "undefined") return null;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return null;

  // 1. Gemini TTS (en-US)
  const gemBlob = await fetchGeminiTtsBlob(clean, "en-US", signal);
  if (gemBlob) return gemBlob;
  if (signal?.aborted) return null;

  // 2. Google TTS (tl=en-US)
  try {
    const res = await fetchWithTimeout(
      resolveApiUrl(`/api/podcast-tts?speaker=Google&lang=en-US&slow=0&text=${encodeURIComponent(clean.slice(0, 600))}`),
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

function fetchTtsBlobForLang(chunk: string, lang: "vi" | "en", signal?: AbortSignal): Promise<Blob | null> {
  return lang === "en" ? fetchEnglishTtsBlob(chunk, signal) : fetchVietnameseTtsBlob(chunk, signal);
}

/** Pre-warms server TTS cache for the first segment in its detected language so playback starts faster. */
export function prefetchVietnameseTts(text: string): void {
  if (typeof window === "undefined" || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  const firstSeg = segmentBilingualText(text, "vi")[0];
  if (!firstSeg) return;
  const firstChunk = splitVietnameseSpeechChunks(firstSeg.text, 250)[0];
  if (!firstChunk) return;
  void fetchTtsBlobForLang(firstChunk, firstSeg.lang).catch(() => undefined);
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

interface SpeechTask {
  lang: "vi" | "en";
  text: string;
  pauseAfterMs: number;
}

/**
 * Speak arbitrary text (Vietnamese, English, mixed bilingual, math LaTeX, or vocabulary rows)
 * with STRICT per-segment language routing and cross-segment preloading:
 * - "vi": /api/gemini-tts (vi-VN) -> /api/podcast-tts (vi) -> Google TTS (tl=vi) -> Web Speech (ONLY if vi-VN voice exists)
 * - "en": /api/gemini-tts (en-US) -> Google TTS (tl=en-US) -> Web Speech (en-US voice only)
 * NEVER sends Vietnamese text to an English voice or English text to a Vietnamese voice.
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

  // Flatten segments into strictly single-language <= 250-char chunks preserving punctuation pauses
  const tasks: SpeechTask[] = [];
  for (const seg of segments) {
    const pieces = splitVietnameseSpeechChunks(seg.text, 250);
    for (let p = 0; p < pieces.length; p++) {
      tasks.push({
        lang: seg.lang,
        text: pieces[p],
        pauseAfterMs: p === pieces.length - 1 ? seg.pauseAfterMs || 0 : 0,
      });
    }
  }
  if (tasks.length === 0) {
    opts.onEnd?.();
    return true;
  }

  if (opts.skipChannelClaim) {
    bilingualToken += 1;
    clearBilingualKeepAlive();
    cleanupActiveBilingualAudio();
    activeBilingualUtterances.clear();
  } else {
    stopBilingualSpeech();
  }
  const channelGen = opts.skipChannelClaim ? 0 : claimAudioChannel("bilingual-tts", stopBilingualSpeech);
  if (!opts.skipChannelClaim) {
    bilingualChannelGen = channelGen;
  }
  const token = bilingualToken;
  const abortCtrl = new AbortController();
  activeBilingualAbort = abortCtrl;
  const isStillActive = () => token === bilingualToken && !abortCtrl.signal.aborted;

  const hasWebSpeech = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const syncVoices = hasWebSpeech ? window.speechSynthesis.getVoices() : [];
  const voices = !hasWebSpeech ? [] : syncVoices.length > 0 ? syncVoices : await waitForSystemVoices();
  if (!isStillActive()) {
    if (!opts.skipChannelClaim) releaseAudioChannel("bilingual-tts", channelGen);
    return false;
  }

  const viVoice = pickVoiceForLang(voices, "vi", opts.preferredViVoice);
  const enVoice = pickVoiceForLang(voices, "en", opts.preferredEnVoice);
  const rate = Math.max(0.5, Math.min(2, opts.rate ?? 1));
  const volume = Math.max(0, Math.min(1, opts.volume ?? 1));

  opts.onStart?.();

  try {
    let nextBlobP: Promise<Blob | null> | null = fetchTtsBlobForLang(tasks[0].text, tasks[0].lang, abortCtrl.signal);

    for (let i = 0; i < tasks.length; i++) {
      if (!isStillActive()) return false;
      const task = tasks[i];
      const blob = await nextBlobP;
      if (!isStillActive()) return false;

      // Preload next segment/chunk (vi or en) while the current chunk is playing
      nextBlobP =
        i + 1 < tasks.length
          ? fetchTtsBlobForLang(tasks[i + 1].text, tasks[i + 1].lang, abortCtrl.signal)
          : null;

      let played = false;
      if (blob) {
        played = await playAudioBlobWithStop(blob, rate, volume, isStillActive);
        if (!isStillActive()) return false;
      }

      if (!played && hasWebSpeech) {
        if (task.lang === "vi") {
          // STRICT: only use Web Speech for Vietnamese if a real vi-VN voice exists
          if (viVoice) {
            const subPieces = splitLongSegment(task.text, 180);
            for (const piece of subPieces) {
              if (!isStillActive()) return false;
              const ok = await speakWebUtterance(piece, viVoice.lang, viVoice, 0.96 * rate, volume, isStillActive, opts.onError);
              if (!ok || !isStillActive()) return false;
            }
          }
        } else {
          // STRICT: only use English Web Speech voice for English segments (never a vi voice)
          if (enVoice) {
            const subPieces = splitLongSegment(task.text, 180);
            for (const piece of subPieces) {
              if (!isStillActive()) return false;
              const ok = await speakWebUtterance(piece, enVoice.lang, enVoice, 0.94 * rate, volume, isStillActive, opts.onError);
              if (!ok || !isStillActive()) return false;
            }
          }
        }
      }

      if (task.pauseAfterMs > 0 && i < tasks.length - 1 && isStillActive()) {
        await sleepAbortable(task.pauseAfterMs, abortCtrl.signal);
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
      if (!opts.skipChannelClaim) releaseAudioChannel("bilingual-tts", channelGen);
    }
  }
}
