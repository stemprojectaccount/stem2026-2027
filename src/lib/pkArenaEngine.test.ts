import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMatchQuestions,
  computeDisabledOptions,
  evaluatePkRound,
  isActiveMatchSession,
  type PkRoundModifiers,
} from "./pkArenaEngine";

const baseModifiers = (overrides: Partial<PkRoundModifiers> = {}): PkRoundModifiers => ({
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
  userAnswerElapsedSec: 4,
  ...overrides,
});

test("isActiveMatchSession blocks stale callbacks after match cancel", () => {
  assert.equal(isActiveMatchSession(2, 1), false);
  assert.equal(isActiveMatchSession(0, 0), false);
  assert.equal(isActiveMatchSession(3, 3), true);
});

test("buildMatchQuestions guarantees 3 valid unique questions even on broken/empty primary source", () => {
  const broken = [
    { question: "", options: ["A", "B", "C", "D"], correctIndex: 0 },
    { question: "Bad index", options: ["A", "B"], correctIndex: 9 },
    { question: "Dup options", options: ["A", "A", "B", "C"], correctIndex: 0 },
  ];
  for (const subject of ["Toán Học", "Ngữ Văn", "Tiếng Anh", "Khoa Học", "Lịch Sử", "Địa Lý", "GDCD"]) {
    const qs = buildMatchQuestions({
      primaryQuestions: broken,
      subject,
      grade: 7,
      difficulty: "medium",
      count: 3,
      rng: () => 0.37,
    });
    assert.equal(qs.length, 3, `Expected 3 questions for ${subject}`);
    const uniqueTexts = new Set(qs.map((q) => q.question));
    assert.equal(uniqueTexts.size, 3);
    for (const q of qs) {
      assert.ok(q.question.length >= 4);
      assert.ok(q.options.length >= 2);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      assert.ok(q.explanation.length > 0);
    }
  }
});

test("computeDisabledOptions never disables the correct answer", () => {
  const disabled = computeDisabledOptions(2, 4, 2, [], () => 0.1);
  assert.equal(disabled.length, 2);
  assert.equal(disabled.includes(2), false);
});

test("evaluatePkRound handles shadow_step, double_time, magnet_coin, venom_bite, phoenix_rebirth, gods_judgment", () => {
  const r1 = evaluatePkRound({
    difficulty: "medium",
    userScore: 20,
    opponentScore: 30,
    userCorrect: true,
    botCorrect: false,
    modifiers: baseModifiers({
      isDoubleTimeActive: true,
      userAnswerElapsedSec: 2,
      isMagnetCoinActive: true,
      shadowStepRoundsLeft: 2,
      venomRoundsLeft: 3,
    }),
  });
  assert.equal(r1.nextUserScore, 60); // 20 + 20 base + 20 double_time
  assert.equal(r1.nextOpponentScore, 25); // 30 - 5 venom
  assert.equal(r1.bonusCoins, 5);
  assert.equal(r1.nextShadowStepRoundsLeft, 1);
  assert.equal(r1.nextVenomRoundsLeft, 2);

  const r2 = evaluatePkRound({
    difficulty: "hard",
    userScore: 40,
    opponentScore: 40,
    userCorrect: false,
    botCorrect: false,
    modifiers: baseModifiers({
      isPhoenixRebirthActive: true,
      godsJudgmentRoundsLeft: 2,
    }),
  });
  assert.equal(r2.nextUserScore, 280); // (40 + 100 phoenix) * 2 gods_judgment
  assert.equal(r2.nextGodsJudgmentRoundsLeft, 1);
});
