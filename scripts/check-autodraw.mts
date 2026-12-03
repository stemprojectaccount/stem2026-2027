// Kiểm tra "Vẽ từ đề bài" trên các cách viết đề THCS hay gặp (đề vào 10, Toán 7–8).
// Chạy: npm run check:autodraw   — thoát mã 1 nếu có đề vẽ thiếu điểm, có cảnh báo, hoặc sai quan hệ.
import assert from "node:assert";
import { parseProblem } from "../src/features/geomath/autodraw/parseVi.ts";
import { solvePlan } from "../src/features/geomath/autodraw/solve.ts";

// Chỉ giữ phần dựng hình của đề (phần hỏi rút gọn)
const PROBLEMS = [
  "Cho nửa đường tròn (O) đường kính AB = 2R. Kẻ hai tiếp tuyến Ax, By của nửa đường tròn (O). Tiếp tuyến thứ ba tiếp xúc với nửa đường tròn (O) tại M cắt Ax, By lần lượt tại D và E. Chứng minh tam giác DOE vuông.",
  "Cho đường tròn (O;R) đường kính AB cố định. Trên tia đối của tia AB lấy điểm C sao cho AC = R. Qua C kẻ đường thẳng d vuông góc với CA. Lấy điểm M bất kỳ trên đường tròn (O) không trùng với A, B. Tia BM cắt đường thẳng d tại P. Tia CM cắt đường tròn (O) tại điểm thứ hai là N, tia PA cắt đường tròn (O) tại điểm thứ hai là Q. Chứng minh tứ giác ACPM nội tiếp.",
  "Cho tam giác đều ABC có đường cao AH, lấy điểm M tùy ý thuộc đoạn HC (M không trùng với H, C). Hình chiếu vuông góc của M lên các cạnh AB, AC lần lượt là P và Q. Chứng minh APMQ nội tiếp.",
  "Cho tam giác ABC có ba góc nhọn nội tiếp trong đường tròn tâm O, bán kính R. Hạ các đường cao AH, BK của tam giác. Các tia AH, BK lần lượt cắt (O) tại các điểm thứ hai là D và E. Chứng minh HK // DE.",
  "Cho điểm A nằm bên ngoài đường tròn (O). Từ A kẻ hai tiếp tuyến AB, AC với đường tròn đó (B, C là các tiếp điểm). Gọi M là trung điểm của AB. Đường thẳng MC cắt đường tròn (O) tại N (N khác C). Tia AN cắt đường tròn (O) tại D (D khác N). Chứng minh MB² = MN.MC.",
  "Cho hình thang vuông ABCD (vuông tại A và D) với đáy lớn AB. Gọi H là chân đường vuông góc kẻ từ A đến BD. Gọi M, N lần lượt là trung điểm của HA, HB và I là trung điểm của AB. Chứng minh MN ⊥ AD.",
  "Cho đường tròn tâm O đường kính AB. Gọi C là trung điểm của OA; qua C kẻ đường thẳng vuông góc với OA cắt đường tròn đó tại hai điểm phân biệt M và N. Trên cung nhỏ BM lấy điểm K (K khác B và M), trên tia KN lấy điểm I sao cho KI = KM. Gọi H là giao điểm của AK và MN. Chứng minh tứ giác BCHK nội tiếp.",
  "Cho đường tròn (O;R), điểm M nằm ngoài đường tròn. Vẽ các tiếp tuyến MC, MD (C, D là các tiếp điểm) và cát tuyến MAB đi qua tâm O của đường tròn. Chứng minh MC² = MA.MB.",
  "Cho nửa đường tròn tâm O đường kính AB. Điểm H cố định thuộc đoạn thẳng AO (H khác A và O). Đường thẳng đi qua điểm H và vuông góc với AO cắt nửa đường tròn (O) tại C. Trên cung BC lấy điểm D bất kỳ (D khác B và C). Tiếp tuyến của nửa đường tròn (O) tại D cắt đường thẳng HC tại E. Gọi I là giao điểm của AD và HC. Chứng minh tam giác DEI cân.",
  "Cho nửa đường tròn tâm O đường kính AB và C là một điểm trên nửa đường tròn (C khác A, B). Trên cung AC lấy D (D khác A và C). Gọi H là hình chiếu vuông góc của C lên AB và E là giao điểm của BD và CH. Chứng minh ADEH nội tiếp.",
  "Cho tam giác ABC có ba góc nhọn nội tiếp đường tròn (O). Các đường cao AD, BE, CF cắt nhau tại H và cắt đường tròn (O) lần lượt tại M, N, P. Chứng minh tứ giác CEHD nội tiếp.",
  "Cho đường tròn (O; R) đường kính AB. Kẻ tiếp tuyến Ax và lấy trên tiếp tuyến đó một điểm P sao cho AP > R, từ P kẻ tiếp tuyến tiếp xúc với (O) tại M. Đường thẳng vuông góc với AB ở O cắt tia BM tại N. Chứng minh BM // OP.",
  "Cho đường tròn (O) có hai đường kính AB và MN vuông góc với nhau. Trên tia đối của tia MA lấy điểm C khác điểm M. Kẻ MH vuông góc với BC (H thuộc BC). MB cắt OH tại E. Chứng minh BOMH nội tiếp.",
  "Cho hình thang cân ABCD (CD là đáy lớn). Kẻ các đường cao AE, BF của hình thang. Chứng minh rằng DE = CF.",
  "Cho tam giác ABC. Các tia phân giác của các góc B và C cắt nhau tại I. Qua I kẻ đường thẳng song song với BC, cắt các cạnh AB, AC lần lượt tại D và E.",
  "Cho tam giác nhọn ABC. Gọi M, N lần lượt là trung điểm AB, AC. Chứng minh rằng tứ giác BMNC là hình thang.",
  "Cho tam giác ABC nhọn. Gọi M, N, P lần lượt là trung điểm của AB, AC, BC. Kẻ đường cao AH. Chứng minh MNPH là hình thang cân.",
  "Cho tam giác ABC cân tại A có AM là đường trung tuyến. Điểm D đối xứng với điểm A qua M. Hỏi tứ giác ABDC là hình gì?",
  "Cho tam giác ABC vuông ở A, trung tuyến AM. Gọi D là trung điểm của AB, M' là điểm đối xứng với M qua D.",
  "Cho tam giác ABC vuông tại A. Gọi M, N, P lần lượt là trung điểm của AB; AC và BC.",
  "Cho tam giác ABC vuông tại A, điểm M thuộc cạnh BC. Gọi D, E theo thứ tự là các chân đường vuông góc kẻ từ M đến AB, AC. Chứng minh ADME là hình chữ nhật.",
  "Cho tam giác ABC với ba trung tuyến AI, BD, CE đồng quy tại G. M và N lần lượt là trung điểm của GC và GB.",
  "Cho hình bình hành ABCD. Gọi E, F là trung điểm của các cạnh AD và BC. Các đường BE, DF cắt đường chéo AC tại P và Q.",
  "Tứ giác ABCD có E, F, G, H theo thứ tự là trung điểm của các cạnh AB, BC, CD, DA.",
  "Cho hình bình hành ABCD. Gọi I, K theo thứ tự là trung điểm của CD, AB. Đường chéo BD cắt AI, CK theo thứ tự ở M và N. Chứng minh DM = MN = NB.",
  "Cho nửa đường tròn (O) đường kính AB. Điểm M nằm trên nửa đường tròn (M ≠ A; B). Tiếp tuyến tại M cắt tiếp tuyến tại A và B của đường tròn (O) lần lượt tại C và D. Gọi P là giao điểm CD và AB. Chứng minh ACMO nội tiếp.",
  "Cho tam giác ABC có ba góc nhọn (AB < AC) nội tiếp đường tròn (O; R). Ba đường cao AD, BE, CF của tam giác ABC cắt nhau tại H. Gọi M, N lần lượt là giao điểm của (O) với các tia BE, AD (M khác B, N khác A). Kẻ đường kính CK của (O). Chứng minh AKBH là hình bình hành.",
  "Cho tam giác ABC cân tại A. Kẻ AH vuông góc với BC tại H. Chứng minh HB = HC.",
  "Cho tam giác ABC, M là trung điểm của BC. Trên tia đối của tia MA lấy điểm D sao cho MD = MA. Chứng minh AB // CD.",
  "Cho tam giác ABC vuông tại A, tia phân giác của góc B cắt AC tại D. Kẻ DE vuông góc với BC tại E. Chứng minh BA = BE.",
  "Cho góc xOy, trên tia Ox lấy điểm A, trên tia Oy lấy điểm B sao cho OA = OB. Tia phân giác của góc xOy cắt AB tại C. Chứng minh C là trung điểm của AB.",
  "Cho tứ giác ABCD có AD bằng BC và AD song song với BC. Chứng minh tứ giác ABCD là hình bình hành.",
];

type Pt = { x: number; y: number };
const figs = PROBLEMS.map((p) => {
  const plan = parseProblem(p);
  const r = solvePlan(plan, 1);
  const named = new Set((p.replace(/\([^)]*(?:≠|khác)[^)]*\)/g, " ").match(/(?<![\p{L}])[A-Z']+(?![\p{L}])/gu) || []).flatMap((w) => w.match(/[A-Z]'?/g) || []).filter((n) => n !== "R"));
  const missing = [...named].filter((n) => !r.figure.points[n]);
  assert.deepEqual(missing, [], `thiếu điểm ${missing.join(" ")}: ${p}`);
  assert.deepEqual(r.warnings, [], `cảnh báo: ${p}`);
  return r.figure.points as Record<string, Pt>;
});

// Quan hệ hình học phải đúng (mỗi dòng là một lỗi từng gặp)
const d = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const collinear = (a: Pt, b: Pt, c: Pt) => Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) < 1e-6 * d(a, b) * d(a, c) + 1e-6;
const at = (start: string) => figs[PROBLEMS.findIndex((p) => p.startsWith(start))];
let f = at("Cho đường tròn (O;R), điểm M");
assert.ok(collinear(f.M, f.A, f.O) && collinear(f.M, f.B, f.O), "cát tuyến MAB phải đi qua tâm O");
f = at("Cho nửa đường tròn tâm O đường kính AB. Điểm H");
assert.ok(f.C.y < f.O.y, "giao với nửa đường tròn phải ở nửa trên");
f = at("Cho đường tròn (O; R) đường kính AB. Kẻ tiếp tuyến Ax");
assert.ok(d(f.M, f.A) > 1, "tiếp tuyến thứ hai từ P không được trùng tiếp điểm A");
f = at("Cho hình bình hành ABCD. Gọi E, F");
assert.ok(d(f.P, f.Q) > 1, "BE và DF cắt AC tại hai điểm khác nhau");
f = at("Cho góc xOy");
assert.ok(Math.abs(d(f.O, f.A) - d(f.O, f.B)) < 1e-6, "OA = OB");
f = at("Cho tứ giác ABCD có AD bằng BC");
assert.ok(Math.abs(f.A.x + f.C.x - f.B.x - f.D.x) < 1e-6 && Math.abs(f.A.y + f.C.y - f.B.y - f.D.y) < 1e-6, "AD // BC, AD = BC phải vẽ ra hình bình hành");

// "tứ giác ABCD có ...": giả thiết quyết định hình phải vẽ
const QUADS: [string, string][] = [
  ["cho tứ giác ABCD có AB bằng DC , AB song song với DC và AD vuông góc với DC\na) chứng minh ABCD là hình bình hành", "rectangle"],
  ["Cho tứ giác ABCD có AB // CD và AB = CD, góc A vuông.", "rectangle"],
  ["Cho tứ giác ABCD có AB // CD, AD // BC và AC = BD.", "rectangle"],
  ["Cho tứ giác ABCD có AB // CD, AD // BC và AC vuông góc với BD.", "rhombus"],
  ["Cho tứ giác ABCD có AB = CD, AD = BC và AB = BC.", "rhombus"],
  ["Cho tứ giác ABCD có AB song song với CD, BC vuông góc với CD.", "right_trapezoid"],
  ["Cho tứ giác ABCD có AB song song với CD, AD = BC.", "isosceles_trapezoid"],
  // gõ toàn chữ thường
  ["cho tứ giác abcd có ab bằng cd và ab song song với cd biết ad vuông góc với dc\nchứng minh abcd là hình chữ nhật", "rectangle"],
  ["cho tứ giác abcd có ab // cd, ad // bc và ac = bd\na) chứng minh abcd là hình chữ nhật", "rectangle"],
];
// chữ thường: viết hoa tên điểm, giữ từ tiếng Việt, nhãn câu, tia Ax, đường thẳng d
const lower = parseProblem("cho tam giác abc vuông tại a, đường cao ah. kẻ tia ax. đường thẳng d qua b song song với ac\na) chứng minh ab² = bh.bc");
const lowerPts = solvePlan(lower, 1).figure.points;
assert.ok(["A", "B", "C", "H"].every((n) => lowerPts[n]), "đề chữ thường phải dựng đủ A, B, C, H");
assert.equal(lower.goals.length, 1, "đề chữ thường vẫn đọc được câu a)");
for (const [p, kind] of QUADS) {
  const plan = parseProblem(p);
  const q = plan.steps.find((s) => s.op === "quad");
  assert.equal(q?.op === "quad" && q.kind, kind, p);
  assert.deepEqual(solvePlan(plan, 1).warnings, [], `cảnh báo: ${p}`);
}

console.log(`OK: ${PROBLEMS.length} đề vẽ đủ điểm, đúng quan hệ; ${QUADS.length} đề tứ giác đúng loại`);
