import test from "node:test";
import assert from "node:assert/strict";
import { createQuestionSource, type Difficulty, type GameSubject } from "../games/shared/questionEngine";
import { isValidGateQuestion, GATE_SUBJECTS, type GateQuestion } from "../data/studyGateBank";
import {
  buildMatchQuestions,
  evaluatePkRound,
  isActiveMatchSession,
  computeDisabledOptions,
  type PkRoundModifiers,
} from "../lib/pkArenaEngine";

const GRADES = ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"] as const;
const SUBJECTS: GameSubject[] = GATE_SUBJECTS.map((s) => s.id as GameSubject);
const DIFFICULTIES: Difficulty[] = [1, 2, 3];

function makeSeededRng(seedInit: number): () => number {
  let seed = seedInit >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function defaultModifiers(overrides: Partial<PkRoundModifiers> = {}): PkRoundModifiers {
  return {
    scoreMultiplier: 1,
    isBotFrozen: false,
    isShieldActive: false,
    isGoldenShieldActive: false,
    isShieldDrainActive: false,
    isStealActive: false,
    isMindSwapActive: false,
    isDoubleStrikeActive: false,
    isDoubleTimeActive: false,
    isEchoVoiceActive: false,
    previousRoundUserCorrect: false,
    isMagnetCoinActive: false,
    isPhoenixRebirthActive: false,
    venomRoundsLeft: 0,
    godsJudgmentRoundsLeft: 0,
    shadowStepRoundsLeft: 0,
    userAnswerElapsedSec: 5,
    ...overrides,
  };
}

test("84-combo matrix (4 grades x 7 subjects x 3 difficulties x 30 draws = 2,520 questions) passes strict quality gates", async () => {
  let totalDrawn = 0;
  let totalDistinctPrompts = 0;
  const easyPromptsByPair = new Map<string, Set<string>>();
  const hardPromptsByPair = new Map<string, Set<string>>();
  const grade6Prompts: string[] = [];

  for (let gi = 0; gi < GRADES.length; gi++) {
    const grade = GRADES[gi];
    for (let si = 0; si < SUBJECTS.length; si++) {
      const subject = SUBJECTS[si];
      for (const difficulty of DIFFICULTIES) {
        const rng = makeSeededRng((gi + 1) * 1000 + (si + 1) * 100 + difficulty);
        const src = createQuestionSource({
          grade,
          subject,
          difficulty,
          aiShare: 0,
          memoryKey: `matrix-${grade}-${subject}-d${difficulty}`,
          random: rng,
        });

        const seenInCell = new Set<string>();
        const pairKey = `${grade}|${subject}`;

        for (let draw = 0; draw < 30; draw++) {
          const q = await src.next();
          totalDrawn++;

          assert.equal(q.grade, grade, `grade mismatch on ${pairKey} d${difficulty}`);
          assert.equal(q.difficulty, difficulty, `difficulty mismatch on ${pairKey} d${difficulty}`);
          assert.ok(q.prompt.trim().length >= 4, `empty/short prompt on ${pairKey} d${difficulty}`);
          assert.ok(q.options.length >= 4, `fewer than 4 options on ${pairKey} d${difficulty}: ${q.prompt}`);
          assert.ok(
            Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length,
            `invalid correctIndex on ${pairKey} d${difficulty}`
          );

          const trimmedOptions = q.options.map((o) => o.trim());
          assert.ok(
            trimmedOptions.every((o) => o.length > 0),
            `blank option found on ${pairKey} d${difficulty}: ${q.prompt}`
          );
          assert.equal(
            new Set(trimmedOptions).size,
            trimmedOptions.length,
            `duplicate options found on ${pairKey} d${difficulty}: ${q.prompt} -> ${JSON.stringify(trimmedOptions)}`
          );
          assert.ok(
            q.explanation.trim().length >= 4,
            `missing explanation on ${pairKey} d${difficulty}: ${q.prompt}`
          );

          seenInCell.add(q.prompt.trim());
          if (difficulty === 1) {
            if (!easyPromptsByPair.has(pairKey)) easyPromptsByPair.set(pairKey, new Set());
            easyPromptsByPair.get(pairKey)!.add(q.prompt.trim());
          }
          if (difficulty === 3) {
            if (!hardPromptsByPair.has(pairKey)) hardPromptsByPair.set(pairKey, new Set());
            hardPromptsByPair.get(pairKey)!.add(q.prompt.trim());
          }
          if (grade === "Lớp 6") {
            grade6Prompts.push(q.prompt);
          }
        }

        assert.ok(
          seenInCell.size >= 4,
          `too few unique questions (${seenInCell.size}) in ${pairKey} d${difficulty}`
        );
        totalDistinctPrompts += seenInCell.size;
      }
    }
  }

  assert.equal(totalDrawn, 2520, "Must draw exactly 2,520 questions across 84 combos");
  assert.ok(totalDistinctPrompts >= 400, `Expected rich distinct question coverage, got ${totalDistinctPrompts}`);

  // Verify 0% Easy vs Hard prompt overlap across all 28 (grade x subject) pairs
  for (const [pairKey, easySet] of easyPromptsByPair.entries()) {
    const hardSet = hardPromptsByPair.get(pairKey) || new Set<string>();
    const overlap = [...easySet].filter((p) => hardSet.has(p));
    assert.equal(
      overlap.length,
      0,
      `Easy vs Hard prompt overlap on ${pairKey}: ${JSON.stringify(overlap.slice(0, 3))}`
    );
  }

  // Verify Grade 6 never leaks Grade 9 exclusive topics
  const grade9Exclusive = /Truyện Kiều|Chiếc lược ngà|Điện Biên Phủ|Định luật Ôm|hệ thức Vi-ét|COUNTIF|Hiến pháp 2013|Lục Vân Tiên/i;
  const leaked = grade6Prompts.filter((p) => grade9Exclusive.test(p));
  assert.equal(
    leaked.length,
    0,
    `Grade 9 topics leaked into Grade 6: ${JSON.stringify(leaked.slice(0, 3))}`
  );
});

test("Case-sensitive option validation preserves scientific/genetic symbols (Ca/CA, AA/Aa) and rejects duplicates", () => {
  const validChem: GateQuestion = {
    id: "chem-ca",
    subject: "khtn",
    grade: 7,
    difficulty: 1,
    question: "Kí hiệu hóa học đúng của nguyên tố Calcium là gì?",
    options: ["Ca", "CA", "ca", "C"],
    correctIndex: 0,
    explanation: "Kí hiệu hóa học viết hoa chữ cái đầu, chữ thứ hai viết thường: Ca.",
  };
  const validBio: GateQuestion = {
    id: "bio-aa",
    subject: "khtn",
    grade: 9,
    difficulty: 2,
    question: "Kiểu gen dị hợp một cặp gen được kí hiệu là gì?",
    options: ["Aa", "AA", "aa", "BB"],
    correctIndex: 0,
    explanation: "Kiểu gen dị hợp gồm 1 alen trội và 1 alen lặn: Aa.",
  };
  const duplicateOpt: GateQuestion = {
    id: "dup-1",
    subject: "lich-su-dia-ly",
    grade: 6,
    difficulty: 1,
    question: "Thủ đô của Việt Nam là gì?",
    options: ["Hà Nội", "Hà Nội", "Huế", "Đà Nẵng"],
    correctIndex: 0,
    explanation: "Hà Nội là thủ đô Việt Nam.",
  };
  const blankOpt: GateQuestion = {
    id: "blank-1",
    subject: "toan",
    grade: 6,
    difficulty: 1,
    question: "2 + 2 bằng bao nhiêu?",
    options: ["4", "   ", "5", "6"],
    correctIndex: 0,
    explanation: "2 + 2 = 4.",
  };

  assert.equal(isValidGateQuestion(validChem), true);
  assert.equal(isValidGateQuestion(validBio), true);
  assert.equal(isValidGateQuestion(duplicateOpt), false);
  assert.equal(isValidGateQuestion(blankOpt), false);
});

test("30-match PK Arena stress simulation (10 normal, 5 slow, 5 offline, 5 broken source, 5 cancel/edge/skill)", () => {
  const subjects = ["Toán Học", "Ngữ Văn", "Tiếng Anh", "Khoa Học", "Lịch Sử", "Địa Lý", "Tin học", "GDCD"];
  const diffs: Array<"easy" | "medium" | "hard"> = ["easy", "medium", "hard"];
  let matchesCompleted = 0;

  const playThreeRoundMatch = (questions: ReturnType<typeof buildMatchQuestions>, diff: "easy" | "medium" | "hard", mods?: Partial<PkRoundModifiers>) => {
    assert.equal(questions.length, 3, "Every PK match must supply 3 valid unique questions");
    const uniquePrompts = new Set(questions.map((q) => q.question.toLowerCase()));
    assert.equal(uniquePrompts.size, 3, "Match must not duplicate prompts across the 3 rounds");
    for (const q of questions) {
      assert.ok(q.options.length >= 2);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      assert.equal(new Set(q.options).size, q.options.length);
    }

    let uScore = 0;
    let oScore = 0;
    let totalBonusCoins = 0;
    let venom = mods?.venomRoundsLeft ?? 0;
    let gods = mods?.godsJudgmentRoundsLeft ?? 0;
    let shadow = mods?.shadowStepRoundsLeft ?? 0;
    let prevCorrect = false;

    for (let r = 0; r < 3; r++) {
      const res = evaluatePkRound({
        difficulty: diff,
        userScore: uScore,
        opponentScore: oScore,
        userCorrect: true,
        botCorrect: r % 2 === 0,
        modifiers: defaultModifiers({
          ...mods,
          venomRoundsLeft: venom,
          godsJudgmentRoundsLeft: gods,
          shadowStepRoundsLeft: shadow,
          previousRoundUserCorrect: prevCorrect,
        }),
      });
      uScore = res.nextUserScore;
      oScore = res.nextOpponentScore;
      totalBonusCoins += res.bonusCoins;
      venom = res.nextVenomRoundsLeft;
      gods = res.nextGodsJudgmentRoundsLeft;
      shadow = res.nextShadowStepRoundsLeft;
      prevCorrect = true;
    }

    assert.ok(Number.isFinite(uScore) && uScore >= 0);
    assert.ok(Number.isFinite(oScore) && oScore >= 0);
    return { uScore, oScore, totalBonusCoins, shadow };
  };

  // 1) 10 normal matches across subjects, grades 6-9, and difficulties
  for (let i = 0; i < 10; i++) {
    const subject = subjects[i % subjects.length];
    const diff = diffs[i % diffs.length];
    const grade = 6 + (i % 4);
    const qs = buildMatchQuestions({
      subject,
      grade,
      difficulty: diff,
      count: 3,
      rng: makeSeededRng(100 + i),
    });
    const out = playThreeRoundMatch(qs, diff);
    assert.ok(out.uScore > 0);
    matchesCompleted++;
  }

  // 2) 5 slow-source/timeout matches (primaryQuestions: [])
  for (let i = 0; i < 5; i++) {
    const diff = diffs[i % diffs.length];
    const qs = buildMatchQuestions({
      primaryQuestions: [],
      subject: subjects[(i + 2) % subjects.length],
      grade: 6 + (i % 4),
      difficulty: diff,
      count: 3,
      rng: makeSeededRng(200 + i),
    });
    playThreeRoundMatch(qs, diff);
    matchesCompleted++;
  }

  // 3) 5 offline matches (primaryQuestions: null)
  for (let i = 0; i < 5; i++) {
    const diff = diffs[i % diffs.length];
    const qs = buildMatchQuestions({
      primaryQuestions: null,
      subject: subjects[(i + 4) % subjects.length],
      grade: 6 + (i % 4),
      difficulty: diff,
      count: 3,
      rng: makeSeededRng(300 + i),
    });
    playThreeRoundMatch(qs, diff);
    matchesCompleted++;
  }

  // 4) 5 broken/malformed source matches (invalid JSON entries, duplicate options, out-of-bounds index)
  for (let i = 0; i < 5; i++) {
    const diff = diffs[i % diffs.length];
    const qs = buildMatchQuestions({
      primaryQuestions: [
        { question: "", options: ["A", "B"], correctIndex: 0 },
        { question: "Broken index?", options: ["A", "B", "C", "D"], correctIndex: 9 },
        { question: "Duplicate opts?", options: ["X", "X", "Y", "Z"], correctIndex: 0 },
        { question: "Valid injected question #" + i, options: ["Đúng", "Sai 1", "Sai 2", "Sai 3"], correctIndex: 0, subject: "Toán Học" },
      ],
      subject: "Toán Học",
      grade: 7,
      difficulty: diff,
      count: 3,
      rng: makeSeededRng(400 + i),
    });
    playThreeRoundMatch(qs, diff);
    matchesCompleted++;
  }

  // 5) 5 cancel / replay / edge-timer / magic-card matches (shadow_step, double_time, magnet_coin, venom_bite, hint)
  // 5a: Cancel mid-match invalidates stale session callbacks cleanly
  const sessionA = 1;
  const sessionAfterCancel = 2;
  assert.equal(isActiveMatchSession(sessionAfterCancel, sessionA), false);
  assert.equal(isActiveMatchSession(sessionAfterCancel, sessionAfterCancel), true);
  matchesCompleted++;

  // 5b: shadow_step lasts 2 rounds without crashing and decrements cleanly
  const qsShadow = buildMatchQuestions({ subject: "Khoa Học", grade: 8, difficulty: "medium", count: 3, rng: makeSeededRng(501) });
  const resShadow = playThreeRoundMatch(qsShadow, "medium", { shadowStepRoundsLeft: 2 });
  assert.equal(resShadow.shadow, 0);
  matchesCompleted++;

  // 5c: double_time rewards fast answers (<= 3s) and does not double slow answers (> 3s)
  const fastRes = evaluatePkRound({
    difficulty: "medium",
    userScore: 0,
    opponentScore: 0,
    userCorrect: true,
    botCorrect: false,
    modifiers: defaultModifiers({ isDoubleTimeActive: true, userAnswerElapsedSec: 2.1 }),
  });
  const slowRes = evaluatePkRound({
    difficulty: "medium",
    userScore: 0,
    opponentScore: 0,
    userCorrect: true,
    botCorrect: false,
    modifiers: defaultModifiers({ isDoubleTimeActive: true, userAnswerElapsedSec: 6.5 }),
  });
  assert.equal(fastRes.nextUserScore, 40);
  assert.equal(slowRes.nextUserScore, 20);
  matchesCompleted++;

  // 5d: magnet_coin grants +5 bonus coins per correct round
  const qsCoin = buildMatchQuestions({ subject: "Tiếng Anh", grade: 9, difficulty: "hard", count: 3, rng: makeSeededRng(504) });
  const resCoin = playThreeRoundMatch(qsCoin, "hard", { isMagnetCoinActive: true });
  assert.equal(resCoin.totalBonusCoins, 15);
  matchesCompleted++;

  // 5e: Hint / Sniper Focus never disables the correct option
  const qsHint = buildMatchQuestions({ subject: "Lịch Sử", grade: 8, difficulty: "easy", count: 3, rng: makeSeededRng(505) });
  for (const q of qsHint) {
    const disabled = computeDisabledOptions(q.correctIndex, q.options.length, 2, [], makeSeededRng(99));
    assert.equal(disabled.includes(q.correctIndex), false);
    assert.equal(disabled.length, 2);
  }
  playThreeRoundMatch(qsHint, "easy", { venomRoundsLeft: 2, isShieldActive: true });
  matchesCompleted++;

  assert.equal(matchesCompleted, 30, "Must execute all 30 simulated PK Arena matches");
});
