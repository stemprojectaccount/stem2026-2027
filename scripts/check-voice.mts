// Voice assistant wake call: what the offline model really heard (see src/lib/voice/wake.ts).
// Run: npm run check:voice
const { afterWake, afterWakeGrammar, cleanCommand, isGoodbye, wakeGrammar } = await import("../src/lib/voice/wake.ts");
// [heard, expected text after the wake call, or null = must not wake]
const T: [string, string | null][] = [
  ["này mắt", ""], ["này mắt tu mới trò chơi", "mo tro choi"], ["trợ lý lê", ""], ["tạo mắt tu", ""], ["mark tu", ""],
  ["này smartstudy mở hộp công cụ", "mo hop cong cu"], ["trợ lý ơi vì sao có ngày và đêm", "vi sao co ngay va dem"],
  ["mở hộp công cụ", null], ["vì sao có ngày và đêm", null], ["mắt là cơ quan thị giác", null], ["bộ phận của mắt", null],
  // a real voice (27/11): "này SmartStudy" -> "này xoa sơ mi r ra vô"
  ["này xoa sơ mi r ra vô", "r ra vo"], ["này xoa sơ mi mở luyện đề", "mo luyen de"], ["hê lô sa mát tu", ""], ["hello xoa mi", ""],
  ["áo sơ mi này đẹp", null], ["này xem mình làm", null], ["xoa mi tay", null],
];
let bad = 0;
for (const [heard, want] of T) {
  const got = afterWake(heard)?.cmd ?? null;
  if (got !== want) bad++, console.log("FAIL:", heard, "| want:", want, "| got:", got);
}
if (afterWake("trợ lý ơi vì sao có ngày và đêm")?.raw !== "vì sao có ngày và đêm") bad++, console.log("FAIL raw");
const C: [string, string][] = [["mới trò chơi", "mo tro choi"], ["ơi mở luyện đề", "mo luyen de"], ["mở giúp hộp công cụ", "mo hop cong cu"]];
for (const [a, want] of C) if (cleanCommand(a) !== want) bad++, console.log("FAIL clean:", a, cleanCommand(a));
// grammar recogniser output measured on TTS clips (npm run check:voice keeps these working)
const G: [string, string | null, number?][] = [
  ["này mát tu", "", 3], ["hãy luôn mát tu", "", 4], ["toán chào mát tu", "", 4], ["mát tu ơi", "", 3], ["xin chào mát xuống", "", 4], ["xin chào mát xu", "", 4], ["hệ luôn mát tu", "", 4], ["này mát tu đi mở hộp công cụ", "mo hop cong cu", 4],
  ["này mát tu mở trò chơi", "mo tro choi", 3], ["trợ lý ơi mở luyện đề", "mo luyen de", 3],
  ["này xoa sơ mi", "", 4], ["này xoa sơ mi mở trò chơi", "mo tro choi", 4], ["xoa sơ mi tu đi cuộn xuống", "cuon xuong", 5],
  ["mới luyện đề", null], ["cuộn xuống", null], ["vì sao có ngày và đêm", null], ["hôm này trời đẹp quá", null],
];
for (const [heard, want, n] of G) {
  const got = afterWakeGrammar(heard);
  if ((got?.cmd ?? null) !== want || (n !== undefined && got?.n !== n)) bad++, console.log("FAIL gram:", heard, "| want:", want, n, "| got:", got);
}
const g = wakeGrammar(["Luyện", "Podcast", "AI-Chat", "đề"]);
if (!g.includes("luyện") || !g.includes("podcast") || g.includes("ai-chat") || g.filter((x) => x === "đề").length !== 1) bad++, console.log("FAIL grammar list");
if (!isGoodbye("tạm biệt nhé") || isGoodbye("thời tiết hôm nay")) bad++, console.log("FAIL goodbye");
// loudness gate: a steady fan (with jitter) and a quiet distant voice never count; a voice near the mic does
const { isSpeech, nextFloor } = await import("../src/lib/voice/gate.ts");
const run = (levels: number[]) => { let f = 0, hit = false; for (const r of levels) { if (isSpeech(r, f)) hit = true; f = nextFloor(r, f); } return hit; };
const fan = Array.from({ length: 400 }, (_, i) => 0.02 * (1 + 0.3 * Math.sin(i * 1.7)));
if (run(fan)) bad++, console.log("FAIL gate: fan counted as speech");
if (run([...fan, 0.03, 0.035, 0.03])) bad++, console.log("FAIL gate: distant voice counted");
if (!run([...fan, 0.09, 0.12, 0.1])) bad++, console.log("FAIL gate: near voice dropped");
if (!run([...Array(40).fill(0.001), 0.02, 0.03])) bad++, console.log("FAIL gate: voice in a quiet room dropped");
console.log(bad ? `${bad} failed` : `voice ${T.length + C.length + G.length + 7} ok`);
if (bad) process.exit(1);
