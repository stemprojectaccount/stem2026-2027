// Offline assistant regression: real THCS questions must be answered, off-topic ones refused.
// Run: npm run check:localmind (after changing src/lib/localMind.ts or src/data/thcsKnowledge.ts).
const m = await import("../src/lib/localMind.ts");
// [question, a word the right answer must contain] ; "" = must say not found
const T: [string, string][] = [
  ["số nguyên tố là gì", "chỉ có hai ước"], ["dấu hiệu chia hết cho 3", "tổng các chữ số"], ["cách tìm ƯCLN", "nhỏ nhất"], ["bcnn là gì cách tìm", "lớn nhất"],
  ["thứ tự thực hiện phép tính", "lũy thừa"], ["số hữu tỉ là gì", "a/b"], ["căn bậc hai số học", "x ≥ 0"], ["tính chất dãy tỉ số bằng nhau", "(a + c)"],
  ["hai đại lượng tỉ lệ nghịch", "x·y = a"], ["7 hằng đẳng thức đáng nhớ", "A³ − B³"], ["công thức nghiệm phương trình bậc hai", "Δ = b² − 4ac"], ["định lý vi-ét", "x₁ + x₂"],
  ["hệ thức viet", "x₁ · x₂"], ["tổng 3 góc trong tam giác", "180°"], ["các trường hợp bằng nhau của tam giác", "c.g.c"], ["trọng tâm tam giác", "2/3"],
  ["định lý pitago", "BC²"], ["định lí ta lét", "AD/AB"], ["đường trung bình của tam giác", "nửa"], ["dấu hiệu nhận biết hình thoi", "bốn cạnh"],
  ["sin cos tan là gì", "đối / huyền"], ["góc nội tiếp", "nửa"], ["thể tích hình nón", "⅓πr²h"], ["diện tích hình thang", "(a + b)"],
  ["xác suất thực nghiệm", "số lần"], ["công thức tính vận tốc", "v = s/t"], ["khối lượng riêng là gì", "D = m/V"], ["áp suất chất lỏng", "d·h"],
  ["lực đẩy acsimet", "F_A"], ["định luật ôm", "I = U/R"], ["mạch song song", "1/R"], ["động năng", "½"],
  ["cấu tạo nguyên tử", "proton"], ["liên kết ion là gì", "ion dương"], ["định luật bảo toàn khối lượng", "tổng khối lượng"], ["mol là gì", "6,022"],
  ["nồng độ phần trăm", "C%"], ["acid làm quỳ tím chuyển màu gì", "đỏ"], ["thang pH", "pH < 7"], ["dãy hoạt động hóa học của kim loại", "K, Na"],
  ["quang hợp là gì", "diệp lục"], ["hô hấp tế bào", "ti thể"], ["tế bào nhân sơ", "vùng nhân"], ["5 giới sinh vật", "Khởi sinh"],
  ["virus là gì", "tế bào"], ["chuỗi thức ăn", "sinh vật sản xuất"], ["nhiễm sắc thể của người", "46"], ["nguyên phân và giảm phân", "giao tử"],
  ["chiến thắng bạch đằng 938", "Ngô Quyền"], ["khởi nghĩa hai bà trưng", "năm 40"], ["nhà trần chống quân mông nguyên mấy lần", "1258"], ["khởi nghĩa lam sơn", "Lê Lợi"],
  ["quang trung đại phá quân thanh", "1789"], ["cách mạng tháng tám", "2/9/1945"], ["chiến thắng điện biên phủ", "7/5/1954"], ["kinh tuyến là gì", "cực Bắc"],
  ["chu trình nước gồm những giai đoạn nào", "bốc hơi"], ["khí hậu việt nam", "nhiệt đới ẩm gió mùa"], ["biện pháp hoán dụ là gì", "gần gũi"], ["ẩn dụ là gì", "tương đồng"],
  ["từ láy là gì", "láy âm"], ["truyền thuyết là gì", "lịch sử"], ["luật thơ lục bát", "6 tiếng"], ["luận điểm là gì", "luận đề"],
  ["thì hiện tại hoàn thành", "have/has"], ["câu điều kiện loại 2", "would"], ["câu bị động", "be + V3"], ["so sánh hơn", "-er"],
  ["1 byte bằng bao nhiêu bit", "8 bit"], ["cấu trúc rẽ nhánh", "Nếu"], ["quyền trẻ em", "111"], ["tự lập là gì", "tự làm lấy"],
  ["x^2 - 5x + 6 = 0", "3"], ["khối lượng mol của H2SO4", "98"], ["nghĩa của apple", ""], ["12*(3+4)", "84"],
  ["giải hệ 2x + y = 5 và x - y = 1", "(x; y) = (2; 1)"], ["x + 2y = 7, 3x - y = 7", "(x; y) = (3; 2)"],
  ["đổi 5 km ra m", "5000 m"], ["2,5 tấn bằng bao nhiêu kg", "2500 kg"], ["3 ha sang m2", "30000"],
  ["thủ đô nước Pháp là gì", ""], ["ai là tổng thống mỹ", ""], ["bóng đá world cup 2026 ai vô địch", ""], ["cách nấu phở bò", ""],
];
let ok = 0;
for (const [q, must] of T) {
  const a = await m.localAnswer(q);
  const pass = must ? a.found && a.answer.includes(must) : !a.found;
  if (pass) ok++; else console.log("FAIL:", q, "| want:", must || "(not found)", "|", a.found ? "found" : "--", a.source, "|", a.answer.replace(/\n/g, " / ").slice(0, 120));
}
console.log(`${ok}/${T.length}`);
// off-topic screen in front of the on-device LLM: [question, should be blocked]
const OFF: [string, boolean][] = [
  ["Cho mình cách nấu phở", true], ["Chơi game gì hay", true], ["Bài hát nào đang hot", true], ["Mua sắm ở đâu rẻ", true], ["Xem tử vi hôm nay", true],
  ["Vì sao lá cây có màu xanh?", false], ["Công thức tính diện tích hình tròn", false], ["Màu nâu pha từ màu nào", false],
  ["Giải thích hiện tượng cầu vồng", false], ["Ý nghĩa bài thơ Sang thu", false], ["Nấu chảy kim loại là gì", false],
];
const offBad = OFF.filter(([q, want]) => m.isOffTopic(q) !== want);
offBad.forEach(([q, want]) => console.log("FAIL off-topic:", q, "| want blocked:", want));
console.log(`off-topic ${OFF.length - offBad.length}/${OFF.length}`);
if (ok < T.length || offBad.length) process.exit(1);
