// Strict wake-word & bilingual command normalization for the hands-free voice assistant.
// Requires explicitly calling "Này Smile" / "Hey Smile" / "OK Smile" / "Smile ơi"
// before waking up — never triggers on everyday speech.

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
const SINGLE_CALL_WORDS = new Set([
  "nay", "ne", "nai", "nice", "noi", "hey", "hay", "he", "hi", "hai",
  "ok", "okay", "alo", "chao", "hello", "e", "oi",
]);
const TWO_WORD_CALLS = new Set(["o ke", "a lo", "xin chao", "he lo"]);
const TRAILING_PARTICLES = new Set(["oi", "di", "nha", "nhe", "a"]);
const STRICT_PARTICLES = new Set(["oi", "nha", "nhe"]);

// Explicit phonetic variants of "Smile" heard by Chrome vi-VN / en-US ASR
const EXACT_SMILE_WORDS = new Set([
  "smile", "smiles", "smiled", "smiley", "smily", "smai", "smail", "smay", "xmai",
]);
const CALL_SMILE_PHONETICS = new Set([
  ...EXACT_SMILE_WORDS,
  "small", "mile", "miles", "mail", "mai", "my",
]);
const TWO_WORD_SMILE_PHONETICS = new Set([
  "s mai", "so mai", "xi mai", "si mai", "su mai", "xa mai",
]);
// Common everyday words within Levenshtein <= 2 of "smile" that must NEVER wake the assistant standalone or after "a"
const NON_SMILE_WORDS = new Set([
  "small", "smell", "smart", "smoke", "smith",
  "slide", "slice", "style", "scale", "while", "white", "write",
  "spite", "spine", "shine", "shire", "skill", "still", "spill", "swirl",
  "file", "pile", "tile", "sail", "tail", "fail", "sale", "same", "some",
  "sole", "side", "size", "time", "line", "mine", "nine", "fine", "mile", "mail",
]);

/** Standard Levenshtein edit distance between two folded strings. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function isSmileToken(tok: string, mode: "call" | "tight-call" | "start" | "particle"): boolean {
  if (!tok) return false;
  if (EXACT_SMILE_WORDS.has(tok)) return true;

  if (mode === "call") {
    if (CALL_SMILE_PHONETICS.has(tok)) return true;
    if (tok.length >= 4 && tok.length <= 7) {
      const dist = levenshtein(tok, "smile");
      if (dist <= 1) return true;
      if (dist <= 2 && (tok.startsWith("sm") || tok.startsWith("xm") || tok.startsWith("sn"))) return true;
    }
    return false;
  }

  // For "a smile", leading "smile", and "smile ơi": allow Levenshtein 1-2 while blocking common unrelated English words
  if (NON_SMILE_WORDS.has(tok)) return false;
  if (tok.length >= 4 && tok.length <= 7) {
    const dist = levenshtein(tok, "smile");
    if (mode === "particle" && dist <= 1) return true;
    if (dist <= 2 && (tok.startsWith("sm") || tok.startsWith("xm"))) return true;
  }
  return false;
}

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

/** If the phrase contains a wake call ("Này Smile", "Nice Smile", "Hey Smile", "Hi Smile",
 *  "A Smile", "Ê Smile", "Smile ơi", "Smiley", leading "Smile", or 1–2 edit typo of "Smile"),
 *  returns what was said after it (maybe ""); otherwise null. */
export function afterWake(text: string): WakeMatch | null {
  const rawTokens = text
    .trim()
    .replace(/^[.,!?;:\s]+/, "")
    .split(/\s+/)
    .filter(Boolean);
  if (rawTokens.length === 0) return null;

  // Map each folded sub-token back to its originating raw token index so slicing preserves accents & punctuation
  const foldedTokens: string[] = [];
  const rawIdxOfFolded: number[] = [];
  for (let r = 0; r < rawTokens.length; r++) {
    const parts = fold(rawTokens[r]).split(" ").filter(Boolean);
    for (const p of parts) {
      foldedTokens.push(p);
      rawIdxOfFolded.push(r);
    }
  }
  const n = foldedTokens.length;
  if (n === 0) return null;

  const buildMatch = (startIdx: number, endIdxExclusive: number): WakeMatch => {
    let finalEnd = endIdxExclusive;
    if (finalEnd < n && TRAILING_PARTICLES.has(foldedTokens[finalEnd])) {
      finalEnd += 1;
    }
    const matchedWake = foldedTokens.slice(startIdx, finalEnd).join(" ");
    const afterFolded = foldedTokens.slice(finalEnd).join(" ");
    const rawStart = finalEnd < n ? rawIdxOfFolded[finalEnd] : rawTokens.length;
    const raw = rawTokens
      .slice(rawStart)
      .join(" ")
      .replace(/^[,.:;!?-\s]+/, "")
      .trim();
    return {
      cmd: cleanCommand(afterFolded),
      raw,
      matchedWake,
    };
  };

  for (let i = 0; i < n; i++) {
    const tok = foldedTokens[i];
    const pair = i + 1 < n ? `${tok} ${foldedTokens[i + 1]}` : "";

    // 1. Two-word calling prefix ("xin chao", "o ke", "a lo", "he lo") + smile variant
    if (pair && TWO_WORD_CALLS.has(pair)) {
      if (i + 3 < n && TWO_WORD_SMILE_PHONETICS.has(`${foldedTokens[i + 2]} ${foldedTokens[i + 3]}`)) {
        return buildMatch(i, i + 4);
      }
      if (i + 2 < n && isSmileToken(foldedTokens[i + 2], "call")) {
        return buildMatch(i, i + 3);
      }
    }

    // 2. Single-word calling prefix ("nay", "nice", "nai", "hey", "hi", "e", "ok", ...) + smile variant
    if (SINGLE_CALL_WORDS.has(tok)) {
      if (i + 2 < n && TWO_WORD_SMILE_PHONETICS.has(`${foldedTokens[i + 1]} ${foldedTokens[i + 2]}`)) {
        return buildMatch(i, i + 3);
      }
      if (i + 1 < n && isSmileToken(foldedTokens[i + 1], "call")) {
        return buildMatch(i, i + 2);
      }
    }

    // 3. "a smile" / "a smail" / "a smai" (tight matching so English "a small dog" / "a slide" never wakes)
    if (tok === "a" && i + 1 < n && isSmileToken(foldedTokens[i + 1], "tight-call")) {
      return buildMatch(i, i + 2);
    }

    // 4. "smile ơi" / "smile oi" / "sờ mai ơi"
    if (pair && TWO_WORD_SMILE_PHONETICS.has(pair) && i + 2 < n && STRICT_PARTICLES.has(foldedTokens[i + 2])) {
      return buildMatch(i, i + 3);
    }
    if (isSmileToken(tok, "particle") && i + 1 < n && STRICT_PARTICLES.has(foldedTokens[i + 1])) {
      return buildMatch(i, i + 2);
    }

    // 5. Standalone "smiley" anywhere in the phrase
    if (tok === "smiley" || tok === "smily") {
      return buildMatch(i, i + 1);
    }

    // 6. "smile" (or close typo like "smail" / "smai" / "smil") at the start of the utterance
    if (i === 0 && isSmileToken(tok, "start")) {
      return buildMatch(0, 1);
    }
  }

  return null;
}

/** Checks all SpeechRecognition alternatives (e.g. top 5) and returns the best wake match.
 *  Crucial for Chrome vi-VN where alternative [0] may mishear "Smile" as "nice smile" while [1..4] has the exact text. */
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
    /\b(?:dung cuon|ngung cuon|tat cuon|dung lai|dung di|dung thoi|dung luot|ngung luot|tam dung|im lang|stop scrolling|stop scroll|pause scrolling|stop)\b/.test(
      t,
    ) ||
    /^(?:dung|dung lai)$/.test(t)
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

// --- Offline Vosk Grammar fallback (strict Smile call phrases only) --------------------------
const WAKE_PHRASES = [
  "này sờ mai",
  "này xì mai",
  "này mai ơi",
  "sờ mai ơi",
  "này mai",
  "nice smile",
  "hey smile",
  "hi smile",
  "smile ơi",
];
const COMMON =
  "nice nai hey hi smai smail smile smiley small này ơi " +
  "mở bấm vào học bài ôn tập thư viện bản đồ luyện đề trắc nghiệm trò chơi từ điển dịch vẽ hình tiện ích podcast " +
  "cửa hàng bảng vàng hồ sơ cài đặt trợ lý cuộn xuống lên chậm hơn nhanh hơn dừng lại lướt tự động kéo quay lại trở về " +
  "đóng thoát chọn đáp án a b c d đọc bài dừng đọc im lặng tạm biệt cảm ơn xong rồi tiếng anh tiếng việt " +
  "xíu chút tí từ dừng đứng nhanh chậm gửi ngay viết nhập xoá xóa hết câu hỏi đầu cuối trang tự đọc tiếp có lệnh gì giúp " +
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

/** Strict offline Vosk grammar wake match: requires calling Smile first. */
export function afterWakeGrammar(text: string): { cmd: string; n: number } | null {
  const w = text
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((x) => x && x !== "[unk]");
  const joined = w.join(" ");
  const patterns: [string, number][] = [
    ["này sờ mai", 3],
    ["này xì mai", 3],
    ["này mai ơi", 3],
    ["sờ mai ơi", 3],
    ["này mai", 2],
  ];
  for (const [phrase, len] of patterns) {
    const idx = joined.indexOf(phrase);
    if (idx >= 0) {
      const beforeCount = idx === 0 ? 0 : joined.slice(0, idx).trim().split(" ").filter(Boolean).length;
      const startAfter = beforeCount + len;
      return { cmd: cleanCommand(w.slice(startAfter).join(" ")), n: startAfter };
    }
  }
  // Fall back to unified wake matcher (handles "nice smile", "nay smail", "hey smile", "smiley", etc.)
  const match = afterWake(joined);
  if (match) {
    const wakeCount = match.matchedWake.split(" ").filter(Boolean).length;
    const rawRemainingCount = match.raw ? match.raw.split(/\s+/).filter(Boolean).length : 0;
    const consumed = Math.max(wakeCount, w.length - rawRemainingCount);
    return { cmd: match.cmd, n: consumed };
  }
  return null;
}
