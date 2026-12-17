// Strict wake-word & bilingual command normalization for the hands-free voice assistant.
// Requires explicitly calling "Này SmartStudy" / "Hey SmartStudy" (or the short easy alias
// "Này Smart" / "Hey Smart" / "OK Smart") before waking up — never triggers on everyday speech.

export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[-–—_/]/g, " ")
    .replace(/[.?!,;:"“”'’()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Calling prefixes in Vietnamese & English (including common Chrome vi-VN ASR spellings of "Này" / "Hey" / "OK")
const CALL =
  "(?:nay|ne|nai|noi|hey|hay|he|hi|hai|ok|okay|o ke|alo|a lo|chao|xin chao|hello|he lo|e|oi)";

// Strict wake patterns:
// 1. Full "Này SmartStudy" / "Hey SmartStudy" / "OK SmartStudy" (plus common Chrome vi-VN & en-US mishearings of "SmartStudy")
// 2. "SmartStudy ơi" (explicit calling particle after full name)
// 3. Short, easy-to-say alias: "Này Smart" / "Hey Smart" / "OK Smart" (ALWAYS requires the calling prefix so bare "smart" never triggers)
const SMARTSTUDY_VARIANTS =
  "(?:smart ?stud(?:y|ies|i|io)|smart ?steady|smart ?buddy|smart ?story|smart ?tidy|smart ?today|smart ?daddy|smart ?tv|smart ?tivi|smart ?(?:ta|to|tu|te|da) ?(?:di|dy|ti|ty)|smart ?(?:di|dy|ti|ty)|smarty|smartly|smat ?stud(?:y|i)|smat ?(?:ta|to|tu) ?(?:di|dy|ti)|smat ?(?:di|dy)|(?:xi|si|so|xo|sa) ?(?:mat|mart|mark|mac) ?(?:ta|to|tu|te|xa|da) ?(?:di|dy|ti|ty|ni|ri|li)|(?:mat|mart|mark|mac) (?:ta|to|tu|te|xa|da) (?:di|dy|ti|ty|ni|ri|li))";

const SMART_SHORT_VARIANTS =
  "(?:smart|smat|(?:xi|si|so|xo) ?(?:mat|mart|mark))";

const WAKE = new RegExp(
  [
    // Explicit call + SmartStudy (or phonetic variant)
    `\\b${CALL} ${SMARTSTUDY_VARIANTS}(?: (?:oi|di|nha|nhe|a))?\\b`,
    // Full SmartStudy + calling particle ("SmartStudy ơi")
    `\\b(?:smart ?stud(?:y|ies|i)|(?:xi|si|so|xo) ?mat ?(?:ta|to|tu) ?(?:di|dy)) (?:oi|nha|nhe)\\b`,
    // Short easy-to-recognize alias with REQUIRED calling prefix ("Này Smart", "Hey Smart", "OK Smart", "Này xì mát")
    `\\b${CALL} ${SMART_SHORT_VARIANTS}(?: (?:oi|nha|nhe))?\\b`,
  ].join("|"),
);

/** Fixes common Vietnamese Chrome ASR confusions on school/navigation commands. */
export function normalizeSpokenCommand(text: string): string {
  return fold(text)
    .replace(/\b(?:cuon cham|cuon chamm|cuon tram|cuon cam|cuon dam|cuon tam|quan cham|cuon cham)\b/g, "cuon cham")
    .replace(/\b(?:luot tram|luot cam|luot tam|luot cham)\b/g, "luot cham")
    .replace(/\b(?:dung cuon|dung quan|dung luot|dung cuon|dung con|dung cuong|dung tron)\b/g, "dung cuon")
    .replace(/\b(?:thu vien|tu vien|thu viem|thu dien)\b/g, "thu vien")
    .replace(/\b(?:hoc bai|hoc vai|hoc mai|hoc tai|hoc ban)\b/g, "hoc bai")
    .replace(/\b(?:luyen de|luyen be|luyen te|luyen ve)\b/g, "luyen de")
    .replace(/\b(?:ban do|ban to|ban do tri thuc|ban to tri thuc)\b/g, "ban do")
    .replace(/\b(?:flash card|lat cat|pho lat cat|flas card|flascat)\b/g, "flashcard")
    .replace(/\b(?:tu dien|tu vien tieng anh)\b/g, "tu dien")
    .replace(/\b(?:ve hinh|ve inh|ve thinh)\b/g, "ve hinh")
    .replace(/\b(?:cai dat|cai dac|cai tac)\b/g, "cai dat")
    .replace(/\b(?:tro choi|cho choi|tro troi)\b/g, "tro choi")
    .replace(/\b(?:doc bai|doc vai|doc tai)\b/g, "doc bai")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fixes polite filler words at the start of a spoken Vietnamese or English command. */
export const cleanCommand = (t: string) =>
  normalizeSpokenCommand(t)
    .replace(
      /^(?:oi|di|a|nhe|nha|em oi|ban oi|may oi|please|can you|could you|please help me|help me|i want to|giup minh|giup em|giup toi|cho minh|cho em|cho toi|minh muon|em muon|toi muon|hay|vui long|lam on)\b\s*/g,
      "",
    )
    .replace(
      /^(?:giup minh|giup em|giup toi|cho minh|cho em|cho toi|minh muon|em muon|toi muon|hay|vui long|lam on|please)\b\s*/g,
      "",
    )
    .replace(
      /^(?:moi|muon mo|hay mo|mo giup|mo cho (?:minh|em|toi)|vao muc|vao trang|vao phan|chuyen sang|chuyen den|di den|di toi|sang trang|sang muc|go to|open the|open up|switch to|show me)\b/,
      "mo",
    )
    .trim();

export interface WakeMatch {
  cmd: string;
  raw: string;
  matchedWake: string;
}

/** If the phrase contains a strict wake call ("Này SmartStudy", "Hey SmartStudy", "Này Smart", "Hey Smart"),
 *  returns what was said after it (maybe ""); otherwise null. */
export function afterWake(text: string): WakeMatch | null {
  const t = fold(text);
  const m = WAKE.exec(t);
  if (!m) return null;
  const matchedWake = m[0];
  const prefixWords = t
    .slice(0, m.index + matchedWake.length)
    .split(" ")
    .filter(Boolean).length;
  const rawTokens = text
    .trim()
    .replace(/^[.,!?;:\s]+/, "")
    .split(/\s+/)
    .filter(Boolean);
  const raw = rawTokens
    .slice(prefixWords)
    .join(" ")
    .replace(/^[,.:;!?-\s]+/, "")
    .trim();
  const cmd = cleanCommand(t.slice(m.index + matchedWake.length));
  return { cmd, raw, matchedWake };
}

/** Checks all SpeechRecognition alternatives (e.g. top 5) and returns the best wake match.
 *  Crucial for Chrome vi-VN where alternative [0] may mishear "SmartStudy" while [1..4] has the exact text. */
export function afterWakeAlternatives(alternatives: string[]): WakeMatch | null {
  let best: WakeMatch | null = null;
  for (const alt of alternatives) {
    if (!alt?.trim()) continue;
    const match = afterWake(alt);
    if (!match) continue;
    if (!best) {
      best = match;
    } else if (match.cmd.length > best.cmd.length) {
      best = match;
    }
  }
  return best;
}

/** Ends the active awake window and returns to sleeping mode. */
export const isGoodbye = (t: string) =>
  /^(?:tam biet|cam on|xong roi|di ngu|ngu di|tat di|tat tro ly|nghi di|dung nghe|thoi cam on|bye|goodbye|thank you|thanks|sleep|go to sleep|never mind|cancel)\b|^thoi(?: nhe| nha)?$/.test(
    fold(t),
  );

/** Direct stop / speed commands allowed WITHOUT wake phrase ONLY while slow auto-scrolling is active. */
export type DirectScrollAction = "stop" | "slower" | "faster" | null;
export function matchActiveScrollCommand(text: string): DirectScrollAction {
  const t = normalizeSpokenCommand(text);
  if (
    /\b(?:dung cuon|ngung cuon|tat cuon|dung lai|dung luot|ngung luot|tam dung|im lang|stop scrolling|stop scroll|pause scrolling|stop)\b/.test(
      t,
    ) ||
    /^dung$/.test(t)
  ) {
    return "stop";
  }
  if (/\b(?:cham hon|cham lai|giam toc do|cuon cham hon|slower|scroll slower|slow down)\b/.test(t)) return "slower";
  if (/\b(?:nhanh hon|nhanh len|tang toc do|cuon nhanh hon|faster|scroll faster|speed up)\b/.test(t)) return "faster";
  return null;
}

/** Lightweight heuristic to detect whether a spoken query is English (for bilingual AI replies & TTS). */
export function isLikelyEnglish(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Vietnamese diacritics immediately indicate Vietnamese
  if (/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(trimmed)) {
    return false;
  }
  const f = fold(trimmed);
  const enWords = f.match(
    /\b(?:what|why|how|when|where|who|explain|tell|help|open|scroll|stop|read|translate|define|meaning|please|thank|hello|english|lesson|library|quiz|flashcard|math|science|history|geography|can|could|would|should|is|are|the|this|that|about)\b/g,
  );
  return (enWords?.length ?? 0) >= 1;
}

// --- Offline Vosk Grammar fallback (strict SmartStudy / Smart call phrases only) --------------------------
const WAKE_PHRASES = [
  "này mát tu đi",
  "này mát ta đi",
  "này xì mát",
  "này sờ mát",
  "này mát ơi",
];
const COMMON =
  "mở bấm vào học bài ôn tập thư viện bản đồ luyện đề trắc nghiệm trò chơi từ điển dịch vẽ hình tiện ích podcast " +
  "cửa hàng bảng vàng hồ sơ cài đặt trợ lý cuộn xuống lên chậm hơn nhanh hơn dừng lại lướt tự động kéo quay lại trở về " +
  "đóng thoát chọn đáp án a b c d đọc bài dừng đọc im lặng tạm biệt cảm ơn xong rồi tiếng anh tiếng việt " +
  "vì sao có ngày và đêm hôm nay trời đẹp quá xin chào hãy luôn mua sách bài học em là không một hai ba bốn năm " +
  "thì được cho của người với tôi bạn cái gì ở đâu khi nào bao nhiêu tại làm thế nào nước đất cây con mẹ bố thầy cô lớp " +
  "sáu bảy tám chín toán văn anh sử địa lý hóa sinh tin học tiếp theo trang chủ";

export function wakeGrammar(extraWords: string[] = []): string[] {
  const words = new Set([
    ...COMMON.split(" "),
    ...extraWords.map((w) => w.toLowerCase()).filter((w) => /^\p{L}+$/u.test(w)),
  ]);
  return [...WAKE_PHRASES, ...words, "[unk]"];
}

/** Strict offline Vosk grammar wake match: requires calling SmartStudy / Smart first. */
export function afterWakeGrammar(text: string): { cmd: string; n: number } | null {
  const w = text
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((x) => x && x !== "[unk]");
  const joined = w.join(" ");
  const patterns: [string, number][] = [
    ["này mát tu đi", 4],
    ["này mát ta đi", 4],
    ["này xì mát", 3],
    ["này sờ mát", 3],
    ["này mát ơi", 3],
  ];
  for (const [phrase, len] of patterns) {
    const idx = joined.indexOf(phrase);
    if (idx >= 0) {
      const beforeCount = idx === 0 ? 0 : joined.slice(0, idx).trim().split(" ").filter(Boolean).length;
      const startAfter = beforeCount + len;
      return { cmd: cleanCommand(w.slice(startAfter).join(" ")), n: startAfter };
    }
  }
  return null;
}
