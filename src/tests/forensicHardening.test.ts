import test from "node:test";
import assert from "node:assert/strict";
import { prepareSpeechText, segmentBilingualText } from "../lib/voice/bilingualTts";
import {
  afterWake,
  afterWakeAlternatives,
  afterWakeGrammar,
  levenshtein,
  wakeGrammar,
} from "../lib/voice/wake";
import {
  claimAudioChannel,
  getActiveAudioChannel,
  releaseAudioChannel,
  stopAllAudio,
} from "../lib/voice/audioCoordinator";
import { localAnswer } from "../lib/localMind";
import {
  computeNextStreak,
  getLocalDateKey,
  hasMergedGuestSession,
  markMergedGuestSession,
  sanitizeLessons,
} from "../lib/progressSafe";
import { analyzeEssay } from "../features/tools/essay/analyzer";

test("TTS01-TTS13 & CHAOS06: prepareSpeechText strips LaTeX, markdown, IPA and protects dates", () => {
  // TTS01: product and power
  const t1 = prepareSpeechText("$5\\cdot5\\cdot5\\cdot5=5^4$");
  assert.match(t1, /5 nhân 5 nhân 5 nhân 5 bằng 5 mũ 4/);
  assert.ok(!/[\\$]/.test(t1));

  // TTS02: exponent subtraction & ge
  const t2 = prepareSpeechText("$m\\ge n, a^m:a^n=a^{m-n}$");
  assert.match(t2, /m lớn hơn hoặc bằng n/);
  assert.match(t2, /a mũ m chia a mũ n bằng a mũ m trừ n/);

  // TTS03: nested latex frac
  const t3 = prepareSpeechText("$\\frac{3}{4} + \\frac{5}{6}$");
  assert.match(t3, /3 phần 4 cộng 5 phần 6/);

  // TTS04: parenthesized exponent
  const t4 = prepareSpeechText("$(x-1)^2 = 9$");
  assert.match(t4, /x trừ 1 tất cả bình phương bằng 9/);

  // TTS05: root
  const t5 = prepareSpeechText("$\\sqrt{16} = 4$");
  assert.match(t5, /căn bậc hai của 16 bằng 4/);

  // TTS06: inequality + sqrt[n]
  const t6 = prepareSpeechText("$\\sqrt[3]{27} \\le 5$");
  assert.match(t6, /căn bậc 3 của 27 nhỏ hơn hoặc bằng 5/);

  // TTS07: unary negative
  const t7 = prepareSpeechText("$-5 + 3 = -2$");
  assert.match(t7, /âm 5 cộng 3 bằng âm 2/);

  // TTS08: IPA removal while keeping meaning
  const t8 = prepareSpeechText("uniform; /ˈjuːnɪfɔːm/; đồng phục");
  assert.ok(!t8.includes("ˈ"));
  assert.match(t8, /uniform; đồng phục/);

  // TTS11: Calendar date protection (NOT "17 phần 12")
  const t11 = prepareSpeechText("Ngày 17/12/2026 lớp em học toán phân số 3/4.");
  assert.match(t11, /17 tháng 12 năm 2026/);
  assert.match(t11, /3 phần 4/);
  assert.ok(!t11.includes("17 phần 12"));

  // TTS12: Markdown headings, bold, code ticks stripped cleanly
  const t12 = prepareSpeechText("## **Quan trọng:** Tính `2x + 1 = 5` nhé!");
  assert.ok(!/[*#`]/.test(t12));
  assert.match(t12, /Quan trọng: Tính 2x cộng 1 bằng 5/);

  // CHAOS06: Complex algebraic equation
  const c6 = prepareSpeechText("$2x + 3 = 11$ và $x^2 + y^3 = 9$");
  assert.match(c6, /2x cộng 3 bằng 11/);
  assert.match(c6, /x bình phương cộng y lập phương bằng 9/);
});

test("TTS13: segmentBilingualText enforces strict vi/en separation and punctuation pauses", () => {
  const noPunct = (segs: { text: string }[]) => {
    for (const s of segs) {
      assert.ok(!/[.,;:!?…]/.test(s.text), `Punctuation must not appear in spoken text: ${JSON.stringify(s.text)}`);
    }
  };

  // Existing regressions
  const segs = segmentBilingualText("em hoc nam 6 ten la Lan", "vi");
  assert.equal(segs.length, 1);
  assert.equal(segs[0].lang, "vi");
  noPunct(segs);

  const mixed = segmentBilingualText("Xin chào, my name is Lan.", "vi");
  assert.ok(mixed.some((s) => s.lang === "vi" && /Xin chào/i.test(s.text)));
  assert.ok(mixed.some((s) => s.lang === "en" && /my name is Lan/i.test(s.text)));
  noPunct(mixed);

  // Case 1: "Xin chào, mình là Smile." -> vi "Xin chào" (pause 180ms), vi "mình là", en "Smile"
  const c1 = segmentBilingualText("Xin chào, mình là Smile.", "vi");
  assert.deepEqual(c1, [
    { lang: "vi", text: "Xin chào", pauseAfterMs: 180 },
    { lang: "vi", text: "mình là" },
    { lang: "en", text: "Smile" },
  ]);
  noPunct(c1);

  // Case 2: "Từ apple nghĩa là quả táo." -> vi "Từ", en "apple", vi "nghĩa là quả táo"
  const c2 = segmentBilingualText("Từ apple nghĩa là quả táo.", "vi");
  assert.deepEqual(c2, [
    { lang: "vi", text: "Từ" },
    { lang: "en", text: "apple" },
    { lang: "vi", text: "nghĩa là quả táo" },
  ]);
  noPunct(c2);

  // Case 3: "Hôm nay chúng ta học thì hiện tại đơn: I go to school every day."
  const c3 = segmentBilingualText("Hôm nay chúng ta học thì hiện tại đơn: I go to school every day.", "vi");
  assert.deepEqual(c3, [
    { lang: "vi", text: "Hôm nay chúng ta học thì hiện tại đơn", pauseAfterMs: 180 },
    { lang: "en", text: "I go to school every day" },
  ]);
  noPunct(c3);

  // Case 4: "Nguoi ta noi rang hoc tap rat quan trong" -> single vi segment
  const c4 = segmentBilingualText("Nguoi ta noi rang hoc tap rat quan trong", "vi");
  assert.deepEqual(c4, [
    { lang: "vi", text: "Nguoi ta noi rang hoc tap rat quan trong" },
  ]);
  noPunct(c4);

  // Case 5: "Unit 3: My friends" -> all en, pause 180ms after colon
  const c5 = segmentBilingualText("Unit 3: My friends", "vi");
  assert.deepEqual(c5, [
    { lang: "en", text: "Unit 3", pauseAfterMs: 180 },
    { lang: "en", text: "My friends" },
  ]);
  noPunct(c5);

  // Case 6: "uniform; /ˈjuːnɪfɔːm/; đồng phục" -> en "uniform" (pause 180ms), vi "đồng phục"
  const c6 = segmentBilingualText("uniform; /ˈjuːnɪfɔːm/; đồng phục", "vi");
  assert.deepEqual(c6, [
    { lang: "en", text: "uniform", pauseAfterMs: 180 },
    { lang: "vi", text: "đồng phục" },
  ]);
  noPunct(c6);

  // Extra checks: Vietnamese clusters (qu, th, tr, ch, nh, ph, kh) & 350ms sentence pause & numbers
  const c7 = segmentBilingualText("qua quyen sach thu ba trong chuong trinh", "vi");
  assert.equal(c7.length, 1);
  assert.equal(c7[0].lang, "vi");

  const c8 = segmentBilingualText("Câu một. Câu hai!", "vi");
  assert.deepEqual(c8, [
    { lang: "vi", text: "Câu một", pauseAfterMs: 350 },
    { lang: "vi", text: "Câu hai" },
  ]);
  noPunct(c8);

  const c9 = segmentBilingualText("Hôm nay lớp 8 có 25 học sinh.", "vi");
  assert.deepEqual(c9, [
    { lang: "vi", text: "Hôm nay lớp 8 có 25 học sinh" },
  ]);
  noPunct(c9);
});

test("localAnswer solves wrapped math expressions, rejects division by zero cleanly, and stays deterministic", async () => {
  const frac = await localAnswer("tính 3/4 + 5/6 giúp em");
  assert.equal(frac.found, true);
  assert.match(frac.answer, /19\/12/);

  const divZero = await localAnswer("1/0 + 1/2");
  assert.equal(divZero.found, true);
  assert.match(divZero.answer, /không thể chia cho 0/i);

  const linear = await localAnswer("2x + 6 = 14");
  assert.equal(linear.found, true);
  assert.match(linear.answer, /x = 4/);
});

test("TOOL17: bilingual essay analyzer flags both Vietnamese contextual typos and English grammar/spelling errors", () => {
  const res = analyzeEssay("Hôm nay tôi học môn nay. She go to shool with my freind.");
  const wrongs = res.issues.map((i) => i.wrongText.toLowerCase());
  assert.ok(wrongs.some((w) => w.includes("môn nay")), `Expected 'môn nay' in ${JSON.stringify(wrongs)}`);
  assert.ok(wrongs.some((w) => w.includes("shool")), `Expected 'shool' in ${JSON.stringify(wrongs)}`);
  assert.ok(wrongs.some((w) => w.includes("freind")), `Expected 'freind' in ${JSON.stringify(wrongs)}`);
  assert.ok(wrongs.some((w) => w.includes("go") || w.includes("she go")), `Expected 'She go' in ${JSON.stringify(wrongs)}`);
});

test("AudioCoordinator enforces strict single active channel and generational release", () => {
  let stoppedFirst = 0;
  const gen1 = claimAudioChannel("lesson-reader", () => {
    stoppedFirst += 1;
  });
  assert.equal(getActiveAudioChannel(), "lesson-reader");

  const gen2 = claimAudioChannel("podcast", () => {});
  assert.equal(stoppedFirst, 1);
  assert.equal(getActiveAudioChannel(), "podcast");

  // Releasing old generation must not clear newer channel
  releaseAudioChannel("lesson-reader", gen1);
  assert.equal(getActiveAudioChannel(), "podcast");

  releaseAudioChannel("podcast", gen2);
  assert.equal(getActiveAudioChannel(), null);

  claimAudioChannel("voice-control", () => {});
  stopAllAudio();
  assert.equal(getActiveAudioChannel(), null);
});

test("Local calendar streak, draft lesson filtering, and idempotent guest merge work safely", () => {
  const day1 = new Date(2026, 11, 16, 23, 50, 0);
  const day2 = new Date(2026, 11, 17, 0, 5, 0);
  const k1 = getLocalDateKey(day1);
  const k2 = getLocalDateKey(day2);
  assert.equal(k1, "2026-12-16");
  assert.equal(k2, "2026-12-17");

  const s1 = computeNextStreak(1, k1, day1);
  assert.equal(s1.streak, 1);
  const s2 = computeNextStreak(s1.streak, s1.lastActive, day2);
  assert.equal(s2.streak, 2);

  // sanitizeLessons removes empty legacy `# Bài nháp:` entries
  const cleaned = sanitizeLessons([
    {
      id: "draft_empty",
      title: "# Bài nháp: Nháp trống",
      bookName: "Toán học",
      grade: "Lớp 6",
      curriculum: "GDPT 2018",
      content: "   ",
      notes: "",
      completed: false,
      createdAt: Date.now(),
    },
    {
      id: "real_1",
      title: "Lũy thừa với số mũ tự nhiên",
      bookName: "Toán học",
      grade: "Lớp 6",
      curriculum: "GDPT 2018",
      content: "Nội dung bài học đầy đủ",
      notes: "",
      completed: false,
      createdAt: Date.now(),
    },
  ]);
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].id, "real_1");

  // Guest merge check outside window stays safe (no throw)
  assert.equal(hasMergedGuestSession("u_1", "g_1"), false);
  assert.doesNotThrow(() => markMergedGuestSession("u_1", "g_1"));
});

test("WAKE01: Smile wake-word matching handles 'nice smile', phonetic/Levenshtein variants, combined commands, and rejects non-wake speech", () => {
  assert.equal(levenshtein("smile", "smile"), 0);
  assert.equal(levenshtein("smil", "smile"), 1);
  assert.equal(levenshtein("small", "smile"), 2);

  // All explicitly required wake phrases must trigger
  const mustWake = [
    "nay smile",
    "Này Smile",
    "nice smile",
    "nai smile",
    "nay smai",
    "nay smail",
    "nay small",
    "hey smile",
    "hi smile",
    "a smile",
    "ê smile",
    "smile ơi",
    "smile oi",
    "smiley",
    "smile",
    "smil",       // Levenshtein 1 at start
    "smale",      // Levenshtein 1 at start
    "này smol",   // Levenshtein 2 after call
    "này smyl",   // Levenshtein 2 after call
  ];
  for (const phrase of mustWake) {
    const m = afterWake(phrase);
    assert.ok(m !== null, `Expected wake match for: ${JSON.stringify(phrase)}`);
    assert.equal(m.cmd, "");
  }

  // Wake + command in the same sentence must wake AND extract the trailing command
  const c1 = afterWake("nice smile mở trợ lý AI");
  assert.ok(c1 !== null);
  assert.equal(c1.cmd, "mo tro ly ai");
  assert.equal(c1.raw, "mở trợ lý AI");

  const c2 = afterWake("Smile mở từ điển");
  assert.ok(c2 !== null);
  assert.equal(c2.cmd, "mo tu dien");
  assert.equal(c2.raw, "mở từ điển");

  const c3 = afterWakeAlternatives(["mở trợ lý", "nice smile mở trợ lý AI"]);
  assert.ok(c3 !== null);
  assert.equal(c3.cmd, "mo tro ly ai");

  // Grammar includes nice, nai, hey, hi, smai, smail and matches them
  const gram = new Set(wakeGrammar());
  for (const w of ["nice", "nai", "hey", "hi", "smai", "smail"]) {
    assert.ok(gram.has(w), `Expected '${w}' in wakeGrammar()`);
  }
  const g1 = afterWakeGrammar("nice smile mở học bài");
  assert.ok(g1 !== null);
  assert.equal(g1.cmd, "mo hoc bai");

  // Sentences without anything close to "smile" must NEVER wake
  const mustNotWake = [
    "hôm nay trời đẹp quá",
    "mở trợ lý AI",
    "xin chào các bạn học sinh",
    "a small dog is running",
    "small house on the hill",
    "smart study app",
    "time to do homework",
    "file bài tập toán lớp 6",
    "while I am studying",
    "mình thích bài học này lắm",
  ];
  for (const phrase of mustNotWake) {
    assert.equal(afterWake(phrase), null, `Must NOT wake on: ${JSON.stringify(phrase)}`);
  }
});
