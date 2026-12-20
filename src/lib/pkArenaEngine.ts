import type { Question } from "../types";
import { bankQuestions, GATE_SUBJECTS, type GateQuestion } from "../data/studyGateBank";

export type PkDifficulty = "easy" | "medium" | "hard" | "legendary";

export interface PkQuestion extends Question {
  subject: string;
  difficulty: PkDifficulty;
  grade?: 6 | 7 | 8 | 9;
}

export interface PkFallbackRequest {
  primaryQuestions?: Array<Partial<PkQuestion>> | null;
  subject: string;
  grade?: number | string;
  difficulty: "easy" | "medium" | "hard";
  count?: number;
  rng?: () => number;
}

export interface PkRoundModifiers {
  scoreMultiplier: number;
  isBotFrozen: boolean;
  isShieldActive: boolean;
  isGoldenShieldActive: boolean;
  isShieldDrainActive: boolean;
  isStealActive: boolean;
  isMindSwapActive: boolean;
  isDoubleStrikeActive: boolean;
  isDoubleTimeActive: boolean;
  isEchoVoiceActive: boolean;
  previousRoundUserCorrect: boolean;
  isMagnetCoinActive: boolean;
  isPhoenixRebirthActive: boolean;
  venomRoundsLeft: number;
  godsJudgmentRoundsLeft: number;
  shadowStepRoundsLeft: number;
  userAnswerElapsedSec: number | null;
}

export interface PkRoundInput {
  difficulty: "easy" | "medium" | "hard";
  userScore: number;
  opponentScore: number;
  userCorrect: boolean;
  botCorrect: boolean;
  modifiers: PkRoundModifiers;
}

export interface PkRoundResult {
  nextUserScore: number;
  nextOpponentScore: number;
  userDelta: number;
  opponentDelta: number;
  bonusCoins: number;
  messages: string[];
  nextVenomRoundsLeft: number;
  nextGodsJudgmentRoundsLeft: number;
  nextShadowStepRoundsLeft: number;
}

export const SUPER_HARD_PK_POOL: PkQuestion[] = [
  {
    subject: "Toán Học",
    difficulty: "legendary",
    question: "Số tự nhiên nhỏ nhất chia hết cho tất cả các số nguyên từ 1 đến 10 là số nào?",
    options: ["2520", "5040", "1260", "10080"],
    correctIndex: 0,
    explanation: "Bội chung nhỏ nhất (BCNN) của các số tự nhiên liên tiếp từ 1 đến 10 là 2520.",
  },
  {
    subject: "Khoa Học",
    difficulty: "legendary",
    question: "Tốc độ ánh sáng trong chân không có giá trị chuẩn xác là bao nhiêu?",
    options: ["299.792.458 m/s", "300.000.000 m/s", "299.792.000 m/s", "299.800.000 m/s"],
    correctIndex: 0,
    explanation: "Tốc độ ánh sáng trong chân không là hằng số vật lý bằng chính xác 299.792.458 m/s.",
  },
  {
    subject: "Lịch Sử",
    difficulty: "legendary",
    question: "Triều đại phong kiến nào trong lịch sử Việt Nam có thời gian trị vì ngắn nhất?",
    options: ["Nhà Hồ (7 năm)", "Nhà Tiền Lê (29 năm)", "Nhà Tây Sơn (24 năm)", "Nhà Lý (216 năm)"],
    correctIndex: 0,
    explanation: "Nhà Hồ do Hồ Quý Ly lập năm 1400 và kết thúc năm 1407, tồn tại 7 năm.",
  },
];

export const PK_FALLBACK_POOL: PkQuestion[] = [
  {
    subject: "Toán Học",
    difficulty: "easy",
    grade: 6,
    question: "Số tự nhiên nhỏ nhất có hai chữ số là số nào?",
    options: ["10", "11", "99", "1"],
    correctIndex: 0,
    explanation: "Số 10 là số tự nhiên nhỏ nhất có hai chữ số.",
  },
  {
    subject: "Toán Học",
    difficulty: "medium",
    grade: 6,
    question: "Tổng các số tự nhiên từ 1 đến 10 bằng bao nhiêu?",
    options: ["45", "50", "55", "60"],
    correctIndex: 2,
    explanation: "Áp dụng công thức (1 + 10) × 10 / 2 = 55.",
  },
  {
    subject: "Toán Học",
    difficulty: "hard",
    grade: 8,
    question: "Giá trị của biểu thức x² − 2x + 1 tại x = 11 là bao nhiêu?",
    options: ["100", "121", "99", "120"],
    correctIndex: 0,
    explanation: "x² − 2x + 1 = (x − 1)² = (11 − 1)² = 100.",
  },
  {
    subject: "Ngữ Văn",
    difficulty: "easy",
    grade: 6,
    question: "Trong câu 'Mặt trời xuống biển như hòn lửa', tác giả đã sử dụng biện pháp tu từ nào?",
    options: ["So sánh", "Ẩn dụ", "Hoán dụ", "Điệp ngữ"],
    correctIndex: 0,
    explanation: "Từ 'như' kết nối hai vế so sánh mặt trời với hòn lửa.",
  },
  {
    subject: "Ngữ Văn",
    difficulty: "medium",
    grade: 7,
    question: "Từ láy toàn bộ nào sau đây có sự biến đổi thanh điệu ở tiếng đầu?",
    options: ["Đo đỏ", "Xanh xanh", "Lấp lánh", "Bâng khuâng"],
    correctIndex: 0,
    explanation: "'Đo đỏ' là từ láy toàn bộ có biến đổi thanh điệu để giảm nhẹ mức độ màu sắc.",
  },
  {
    subject: "Ngữ Văn",
    difficulty: "hard",
    grade: 9,
    question: "Tác phẩm 'Truyện Kiều' của Nguyễn Du được viết bằng thể thơ nào?",
    options: ["Lục bát", "Thất ngôn bát cú", "Song thất lục bát", "Tự do"],
    correctIndex: 0,
    explanation: "Truyện Kiều gồm 3.254 câu thơ viết theo thể lục bát truyền thống của dân tộc.",
  },
  {
    subject: "Tiếng Anh",
    difficulty: "easy",
    grade: 6,
    question: "Choose the synonym of 'Happy':",
    options: ["Sad", "Joyful", "Angry", "Tired"],
    correctIndex: 1,
    explanation: "'Joyful' means very happy and cheerful.",
  },
  {
    subject: "Tiếng Anh",
    difficulty: "medium",
    grade: 7,
    question: "My sister _____ to school by bicycle every morning.",
    options: ["go", "goes", "going", "went"],
    correctIndex: 1,
    explanation: "Với chủ ngữ ngôi thứ 3 số ít ('My sister') ở thì hiện tại đơn, động từ thêm '-es': 'goes'.",
  },
  {
    subject: "Tiếng Anh",
    difficulty: "hard",
    grade: 9,
    question: "If I _____ enough time tomorrow, I will help you revise for the exam.",
    options: ["have", "had", "will have", "having"],
    correctIndex: 0,
    explanation: "Câu điều kiện loại 1 dùng thì hiện tại đơn ở mệnh đề 'If': If + S + V(s/es), S + will + V.",
  },
  {
    subject: "Khoa Học",
    difficulty: "easy",
    grade: 6,
    question: "Khí nào chiếm thể tích lớn nhất trong không khí Trái Đất?",
    options: ["Khí Oxygen (O₂)", "Khí Carbon dioxide (CO₂)", "Khí Nitrogen (N₂)", "Khí Argon (Ar)"],
    correctIndex: 2,
    explanation: "Khí Nitrogen chiếm khoảng 78% thể tích không khí, còn Oxygen chiếm khoảng 21%.",
  },
  {
    subject: "Khoa Học",
    difficulty: "medium",
    grade: 7,
    question: "Một vật chuyển động đều đi được 150 m trong 30 giây. Tốc độ của vật là bao nhiêu?",
    options: ["3 m/s", "5 m/s", "10 m/s", "45 m/s"],
    correctIndex: 1,
    explanation: "Tốc độ v = s / t = 150 / 30 = 5 m/s.",
  },
  {
    subject: "Khoa Học",
    difficulty: "hard",
    grade: 8,
    question: "Dung dịch có giá trị pH = 2 thuộc môi trường nào?",
    options: ["Môi trường acid mạnh", "Môi trường trung tính", "Môi trường base yếu", "Môi trường base mạnh"],
    correctIndex: 0,
    explanation: "Dung dịch có pH < 7 là môi trường acid; pH càng nhỏ thì tính acid càng mạnh.",
  },
  {
    subject: "Lịch Sử",
    difficulty: "easy",
    grade: 6,
    question: "Ai là vị anh hùng lãnh đạo chiến thắng trên sông Bạch Đằng năm 938?",
    options: ["Ngô Quyền", "Lý Thường Kiệt", "Trần Hưng Đạo", "Quang Trung"],
    correctIndex: 0,
    explanation: "Ngô Quyền đánh tan quân Nam Hán trên sông Bạch Đằng năm 938, mở ra thời kỳ độc lập tự chủ.",
  },
  {
    subject: "Lịch Sử",
    difficulty: "medium",
    grade: 7,
    question: "Ai là người anh hùng thiếu niên bóp nát quả cam vì không được dự Hội nghị Bình Than?",
    options: ["Trần Quốc Toản", "Kim Đồng", "Lê Văn Tám", "Nguyễn Bá Ngọc"],
    correctIndex: 0,
    explanation: "Hoài Văn Hầu Trần Quốc Toản vì tuổi nhỏ không được dự bàn việc nước đã bóp nát quả cam trong tay.",
  },
  {
    subject: "Lịch Sử",
    difficulty: "hard",
    grade: 9,
    question: "Chiến dịch Điện Biên Phủ giành thắng lợi lịch sử vào ngày tháng năm nào?",
    options: ["7/5/1954", "19/8/1945", "30/4/1975", "2/9/1945"],
    correctIndex: 0,
    explanation: "Ngày 7/5/1954, quân dân ta giành toàn thắng tại Điện Biên Phủ, kết thúc 9 năm kháng chiến chống Pháp.",
  },
  {
    subject: "Địa Lý",
    difficulty: "easy",
    grade: 6,
    question: "Tỉnh nào có diện tích lớn nhất Việt Nam?",
    options: ["Nghệ An", "Thanh Hóa", "Gia Lai", "Sơn La"],
    correctIndex: 0,
    explanation: "Nghệ An là tỉnh có diện tích lớn nhất Việt Nam (khoảng 16.490 km²).",
  },
  {
    subject: "Địa Lý",
    difficulty: "medium",
    grade: 7,
    question: "Dòng sông nào dài nhất thế giới hiện nay theo số liệu phổ thông?",
    options: ["Sông Amazon", "Sông Nile", "Sông Mê Kông", "Sông Dương Tử"],
    correctIndex: 1,
    explanation: "Sông Nile ở châu Phi dài khoảng 6.650 km.",
  },
  {
    subject: "Địa Lý",
    difficulty: "hard",
    grade: 8,
    question: "Đỉnh núi cao nhất Việt Nam và khu vực Đông Dương là đỉnh nào?",
    options: ["Phan-xi-păng", "Ngọc Linh", "Bạch Mã", "Pu Ta Leng"],
    correctIndex: 0,
    explanation: "Đỉnh Phan-xi-păng (3.143 m) thuộc dãy Hoàng Liên Sơn được mệnh danh là nóc nhà Đông Dương.",
  },
  {
    subject: "GDCD",
    difficulty: "easy",
    grade: 6,
    question: "Hành vi nào thể hiện tính tự giác trong học tập?",
    options: [
      "Chủ động lập thời gian biểu và tự làm bài tập không cần nhắc nhở",
      "Chờ bố mẹ nhắc mới mở vở học bài",
      "Chép bài của bạn trước giờ kiểm tra",
      "Chỉ học bài khi sắp có điểm kém",
    ],
    correctIndex: 0,
    explanation: "Tự giác là chủ động thực hiện nhiệm vụ học tập mà không cần ai ép buộc hay nhắc nhở.",
  },
  {
    subject: "GDCD",
    difficulty: "medium",
    grade: 7,
    question: "Khi chứng kiến bạn cùng lớp bị bắt nạt trên mạng, em nên làm gì trước tiên?",
    options: [
      "Báo ngay cho thầy cô, phụ huynh và động viên bạn, không chia sẻ nội dung xấu",
      "Bấm thích và chia sẻ thêm để nhiều người xem",
      "Bình luận chửi bới lại người bắt nạt",
      "Làm ngơ vì không liên quan đến mình",
    ],
    correctIndex: 0,
    explanation: "Báo người lớn có trách nhiệm và bảo vệ nạn nhân là cách ứng xử đúng pháp luật và nhân văn.",
  },
  {
    subject: "GDCD",
    difficulty: "hard",
    grade: 9,
    question: "Quyền nào sau đây là quyền cơ bản của công dân Việt Nam được quy định trong Hiến pháp?",
    options: [
      "Quyền học tập, quyền bình đẳng trước pháp luật và quyền tự do ngôn luận theo pháp luật",
      "Quyền tự ý xâm phạm chỗ ở của người khác",
      "Quyền từ chối mọi nghĩa vụ thuế",
      "Quyền đăng thông tin sai sự thật lên mạng xã hội",
    ],
    correctIndex: 0,
    explanation: "Hiến pháp bảo đảm các quyền cơ bản của công dân gắn liền với nghĩa vụ tuân thủ pháp luật.",
  },
];

export function isActiveMatchSession(activeSessionId: number, callbackSessionId: number): boolean {
  return activeSessionId > 0 && activeSessionId === callbackSessionId;
}

export function normalizeGradeNumber(grade?: number | string): 6 | 7 | 8 | 9 {
  const raw = typeof grade === "number" ? grade : parseInt(String(grade || "").replace(/\D/g, ""), 10);
  if (raw === 7 || raw === 8 || raw === 9) return raw;
  return 6;
}

export function normalizeSubjectKey(subject: string): string {
  const s = (subject || "").toLowerCase();
  if (s.includes("toán") || s.includes("math")) return "Toán";
  if (s.includes("văn") || s.includes("ngữ")) return "Ngữ văn";
  if (s.includes("anh") || s.includes("english")) return "Tiếng Anh";
  if (s.includes("tin") || s.includes("máy tính") || s.includes("lập trình")) return "Tin học";
  if (s.includes("khoa") || s.includes("khtn") || s.includes("lý") || s.includes("hóa") || s.includes("sinh")) {
    if (s.includes("địa")) return "Địa lí";
    return "KHTN";
  }
  if (s.includes("sử")) return "Lịch sử";
  if (s.includes("địa")) return "Địa lí";
  if (s.includes("gdcd") || s.includes("công dân")) return "GDCD";
  return "";
}

function subjectKeyToGateId(subjectKey: string): string | null {
  switch (subjectKey) {
    case "Toán": return "toan";
    case "Ngữ văn": return "ngu-van";
    case "Tiếng Anh": return "tieng-anh";
    case "KHTN": return "khtn";
    case "Lịch sử":
    case "Địa lí": return "lich-su-dia-ly";
    case "Tin học": return "tin-hoc";
    case "GDCD": return "gdcd";
    default: return null;
  }
}

export function sanitizePkQuestion(raw: Partial<PkQuestion> | null | undefined, fallbackSubject: string, fallbackDifficulty: PkDifficulty): PkQuestion | null {
  if (!raw || typeof raw.question !== "string") return null;
  const question = raw.question.trim();
  if (question.length < 4) return null;
  if (!Array.isArray(raw.options) || raw.options.length < 2) return null;
  const options = raw.options.map((o) => String(o ?? "").trim());
  if (options.some((o) => !o)) return null;
  // Preserve case-sensitive distinctions (e.g. Ca vs CA, AA vs Aa) while rejecting exact duplicates
  if (new Set(options).size !== options.length) return null;
  const idx = typeof raw.correctIndex === "number" && Number.isInteger(raw.correctIndex) ? raw.correctIndex : -1;
  if (idx < 0 || idx >= options.length) return null;
  const explanation =
    typeof raw.explanation === "string" && raw.explanation.trim().length > 0
      ? raw.explanation.trim()
      : `Đáp án đúng là "${options[idx]}".`;
  const subject = typeof raw.subject === "string" && raw.subject.trim() ? raw.subject.trim() : fallbackSubject;
  const difficulty: PkDifficulty =
    raw.difficulty === "easy" || raw.difficulty === "medium" || raw.difficulty === "hard" || raw.difficulty === "legendary"
      ? raw.difficulty
      : fallbackDifficulty;

  return {
    question,
    options,
    correctIndex: idx,
    explanation,
    subject,
    difficulty,
    grade: raw.grade,
  };
}

function gateToPkQuestion(q: GateQuestion, difficulty: "easy" | "medium" | "hard"): PkQuestion | null {
  const subjectLabel = GATE_SUBJECTS.find((s) => s.id === q.subject)?.label || q.subject;
  return sanitizePkQuestion(
    {
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      subject: subjectLabel,
      difficulty,
      grade: q.grade,
    },
    subjectLabel,
    difficulty
  );
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Multi-tier resilient question builder for Đấu trường PK.
 * Never returns fewer than `count` valid unique questions even when network/API fails or returns malformed data.
 */
export function buildMatchQuestions(req: PkFallbackRequest): PkQuestion[] {
  const count = Math.max(1, req.count ?? 3);
  const rng = req.rng ?? Math.random;
  const targetGrade = normalizeGradeNumber(req.grade);
  const subjectKey = normalizeSubjectKey(req.subject);
  const gateId = subjectKeyToGateId(subjectKey);
  const diffLevel: 1 | 2 | 3 = req.difficulty === "hard" ? 3 : req.difficulty === "medium" ? 2 : 1;
  const seen = new Set<string>();
  const picked: PkQuestion[] = [];

  const pushUnique = (candidates: PkQuestion[]) => {
    for (const q of shuffleWithRng(candidates, rng)) {
      if (picked.length >= count) break;
      const key = q.question.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push(q);
    }
  };

  // Tier 1: Valid primary API questions matching subject (or any valid primary if subject is generic)
  if (Array.isArray(req.primaryQuestions) && req.primaryQuestions.length > 0) {
    const validPrimary = req.primaryQuestions
      .map((item) => sanitizePkQuestion(item, req.subject || "Tổng Hợp", req.difficulty))
      .filter((q): q is PkQuestion => q !== null);
    const matchedPrimary = subjectKey
      ? validPrimary.filter((q) => normalizeSubjectKey(q.subject) === subjectKey)
      : validPrimary;
    pushUnique(matchedPrimary);
  }

  // Tier 2: Curriculum bank matching exact grade + subject + difficulty
  if (picked.length < count && gateId) {
    const exact = bankQuestions(gateId, targetGrade, diffLevel)
      .map((g) => gateToPkQuestion(g, req.difficulty))
      .filter((q): q is PkQuestion => q !== null);
    pushUnique(exact);
  }

  // Tier 2b: Same subject + same grade across adjacent difficulties (never higher grade!)
  if (picked.length < count && gateId) {
    const sameGrade = bankQuestions(gateId, targetGrade)
      .map((g) => gateToPkQuestion(g, req.difficulty))
      .filter((q): q is PkQuestion => q !== null);
    pushUnique(sameGrade);
  }

  // Tier 3: Built-in PK fallback pool matching subject & difficulty, then same subject
  if (picked.length < count && subjectKey) {
    const fallbackSameSubjectDiff = PK_FALLBACK_POOL.filter(
      (q) => normalizeSubjectKey(q.subject) === subjectKey && q.difficulty === req.difficulty && (!q.grade || q.grade <= targetGrade)
    );
    pushUnique(fallbackSameSubjectDiff);
  }
  if (picked.length < count && subjectKey) {
    const fallbackSameSubject = PK_FALLBACK_POOL.filter(
      (q) => normalizeSubjectKey(q.subject) === subjectKey && (!q.grade || q.grade <= targetGrade)
    );
    pushUnique(fallbackSameSubject);
  }

  // Tier 4: Same grade across all 7 curriculum subjects (keeps grade-appropriate even for generic topics)
  if (picked.length < count) {
    const sameGradeAll = GATE_SUBJECTS.flatMap((s) =>
      bankQuestions(s.id, targetGrade, diffLevel)
        .map((g) => gateToPkQuestion(g, req.difficulty))
        .filter((q): q is PkQuestion => q !== null)
    );
    pushUnique(sameGradeAll);
  }

  // Tier 5: Final unconditional fallback pool
  if (picked.length < count) {
    pushUnique(PK_FALLBACK_POOL);
  }

  return picked.slice(0, count);
}

/**
 * Computes wrong option indices to disable for Hint (1) or Sniper Focus (2).
 * Never disables the correct answer.
 */
export function computeDisabledOptions(
  correctIndex: number,
  optionCount: number,
  removeCount: number,
  alreadyDisabled: number[] = [],
  rng: () => number = Math.random
): number[] {
  const wrongCandidates = Array.from({ length: optionCount }, (_, i) => i).filter(
    (idx) => idx !== correctIndex && !alreadyDisabled.includes(idx)
  );
  const chosen = shuffleWithRng(wrongCandidates, rng).slice(0, Math.max(0, removeCount));
  return [...new Set([...alreadyDisabled, ...chosen])];
}

export function getBaseRoundPoints(difficulty: "easy" | "medium" | "hard"): number {
  if (difficulty === "hard") return 40;
  if (difficulty === "medium") return 20;
  return 10;
}

/**
 * Pure round scoring engine supporting all PK magic cards (including shadow_step, double_time,
 * venom_bite, magnet_coin, phoenix_rebirth, gods_judgment, echo_voice, etc.).
 */
export function evaluatePkRound(input: PkRoundInput): PkRoundResult {
  const base = getBaseRoundPoints(input.difficulty);
  const m = input.modifiers;
  let userScore = input.userScore;
  let opponentScore = input.opponentScore;
  let bonusCoins = 0;
  const messages: string[] = [];

  const answeredWithinThreeSec = m.userAnswerElapsedSec !== null && m.userAnswerElapsedSec <= 3;

  // Player scoring
  if (m.isMindSwapActive) {
    if (!input.userCorrect && input.botCorrect) {
      userScore += base;
      messages.push(`Thoán Đoạt Tư Duy: Bạn nhận +${base}đ của đối thủ!`);
    } else if (input.userCorrect) {
      let add = Math.round(base * m.scoreMultiplier);
      if (m.isDoubleTimeActive && answeredWithinThreeSec) {
        add += base;
        messages.push(`Tốc Độ Kép: Trả lời đúng trong 3 giây đầu, cộng thêm +${base}đ!`);
      }
      if (m.isEchoVoiceActive && m.previousRoundUserCorrect) {
        add += 10;
        messages.push("Tiếng Vọng Vô Hình: Chuỗi đúng liên tiếp thưởng thêm +10đ!");
      }
      userScore += add;
    }
  } else if (input.userCorrect) {
    let add = Math.round(base * m.scoreMultiplier);
    if (m.isDoubleTimeActive && answeredWithinThreeSec) {
      add += base;
      messages.push(`Tốc Độ Kép: Trả lời đúng trong 3 giây đầu, cộng thêm +${base}đ!`);
    }
    if (m.isEchoVoiceActive && m.previousRoundUserCorrect) {
      add += 10;
      messages.push("Tiếng Vọng Vô Hình: Chuỗi đúng liên tiếp thưởng thêm +10đ!");
    }
    if (m.isDoubleStrikeActive) {
      add += 100;
      opponentScore = Math.max(0, opponentScore - 100);
      messages.push("Song Kích Trí Tuệ: Trừ 100đ đối thủ và cộng +100đ cho bạn!");
    }
    if (m.isMagnetCoinActive) {
      bonusCoins += 5;
      messages.push("Nam Châm Xu Vàng: Cộng thưởng +5 Xu ngay lập tức!");
    }
    userScore += add;
  } else if (m.isPhoenixRebirthActive) {
    userScore += 100;
    messages.push("Phượng Hoàng Tái Sinh: Hồi sinh mạnh mẽ +100đ bù đắp!");
  }

  // Opponent scoring & defensive cards
  if (input.botCorrect && !m.isBotFrozen) {
    if (m.isMindSwapActive && !input.userCorrect) {
      // Swapped to user
    } else if (m.isShieldDrainActive) {
      userScore += base;
      messages.push(`Giáp Hấp Thụ: Hấp thụ trọn vẹn +${base}đ của đối thủ!`);
    } else if (m.isShieldActive || m.isGoldenShieldActive) {
      messages.push("Khiên bảo vệ đã ngăn đối thủ cộng điểm lượt này!");
    } else {
      opponentScore += base;
    }

    if (m.isStealActive && (!m.isMindSwapActive || input.userCorrect)) {
      const stolen = Math.round(base * 0.5);
      userScore += stolen;
      messages.push(`Tinh Linh Trộm Điểm: Nhận thêm +${stolen}đ từ đối thủ!`);
    }
  } else if (!input.botCorrect && m.godsJudgmentRoundsLeft > 0) {
    userScore = Math.max(userScore, 1) * 2;
    messages.push("Phán Quyết Thần Thánh: Đối thủ trả lời sai, nhân đôi điểm của bạn!");
  }

  // Venom DoT tick
  let nextVenomRoundsLeft = m.venomRoundsLeft;
  if (m.venomRoundsLeft > 0) {
    opponentScore = Math.max(0, opponentScore - 5);
    nextVenomRoundsLeft = Math.max(0, m.venomRoundsLeft - 1);
    messages.push("Răng Nanh Độc Tố: Đối thủ bị trừ -5đ cuối vòng!");
  }

  const nextGodsJudgmentRoundsLeft = Math.max(0, m.godsJudgmentRoundsLeft - 1);
  const nextShadowStepRoundsLeft = Math.max(0, m.shadowStepRoundsLeft - 1);

  return {
    nextUserScore: userScore,
    nextOpponentScore: opponentScore,
    userDelta: userScore - input.userScore,
    opponentDelta: opponentScore - input.opponentScore,
    bonusCoins,
    messages,
    nextVenomRoundsLeft,
    nextGodsJudgmentRoundsLeft,
    nextShadowStepRoundsLeft,
  };
}
