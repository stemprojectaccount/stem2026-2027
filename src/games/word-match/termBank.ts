// Short term ↔ definition pairs for "Máy Gắp Thuật Ngữ" (terms must fit on a capsule: ≤ 24 chars).
// Tagged with minimum THCS grade (6–9) so lower grades never receive higher-grade terminology.
// LƯU Ý: Cần giáo viên bộ môn kiểm tra định kì.
import type { GameQuestion, GameSubject } from "../shared/questionEngine";

type Pair = [term: string, definition: string, explanation?: string, minGrade?: 6 | 7 | 8 | 9];

const TERMS: Partial<Record<GameSubject, Pair[]>> = {
  toan: [
    ["Số nguyên tố", "Số tự nhiên lớn hơn 1, chỉ có hai ước là 1 và chính nó", "Ví dụ: 2, 3, 5, 7, 11.", 6],
    ["Hợp số", "Số tự nhiên lớn hơn 1, có nhiều hơn hai ước", "Ví dụ: 4, 6, 8, 9.", 6],
    ["Ước chung lớn nhất", "Số lớn nhất trong tập hợp các ước chung của hai hay nhiều số", undefined, 6],
    ["Bội chung nhỏ nhất", "Số nhỏ nhất khác 0 trong tập hợp các bội chung", undefined, 6],
    ["Số đối", "Hai số có tổng bằng 0", "Số đối của 5 là −5.", 6],
    ["Tam giác đều", "Tam giác có ba cạnh bằng nhau", undefined, 6],
    ["Hình thoi", "Tứ giác có bốn cạnh bằng nhau", undefined, 6],
    ["Số hữu tỉ", "Số viết được dưới dạng phân số a/b với a, b nguyên, b ≠ 0", undefined, 7],
    ["Tia phân giác", "Tia nằm giữa hai cạnh và chia góc thành hai góc bằng nhau", undefined, 7],
    ["Hai góc kề bù", "Hai góc kề nhau có tổng số đo bằng 180°", undefined, 7],
    ["Đường trung trực", "Đường thẳng vuông góc với đoạn thẳng tại trung điểm của nó", undefined, 7],
    ["Tỉ lệ thức", "Đẳng thức của hai tỉ số a/b = c/d", undefined, 7],
    ["Hệ số góc", "Số a trong hàm số y = ax + b", undefined, 8],
    ["Căn bậc hai", "Số x sao cho x² = a", "Ví dụ: 3 và −3 là căn bậc hai của 9.", 9],
  ],
  khtn: [
    ["Tế bào", "Đơn vị cấu trúc và chức năng cơ bản của cơ thể sống", undefined, 6],
    ["Sự bay hơi", "Chất chuyển từ thể lỏng sang thể hơi", undefined, 6],
    ["Sự ngưng tụ", "Chất chuyển từ thể hơi sang thể lỏng", undefined, 6],
    ["Lực ma sát", "Lực xuất hiện ở bề mặt tiếp xúc, cản trở chuyển động", undefined, 6],
    ["Trọng lực", "Lực hút của Trái Đất tác dụng lên vật", undefined, 6],
    ["Dung dịch", "Hỗn hợp đồng nhất của chất tan và dung môi", undefined, 6],
    ["Quang hợp", "Quá trình lá cây dùng ánh sáng tạo chất hữu cơ và thải khí oxygen", undefined, 7],
    ["Hô hấp tế bào", "Quá trình phân giải chất hữu cơ để giải phóng năng lượng", undefined, 7],
    ["Nguyên tử", "Hạt vô cùng nhỏ, trung hoà về điện, tạo nên chất", undefined, 7],
    ["Phân tử", "Hạt đại diện cho chất, gồm các nguyên tử liên kết với nhau", undefined, 7],
    ["Chất xúc tác", "Chất làm tăng tốc độ phản ứng mà không bị biến đổi sau phản ứng", undefined, 8],
    ["Acid", "Chất làm quỳ tím chuyển sang màu đỏ", undefined, 8],
    ["Base (kiềm)", "Chất tan trong nước làm quỳ tím chuyển sang màu xanh", undefined, 8],
    ["Hệ sinh thái", "Quần xã sinh vật cùng với môi trường sống của chúng", undefined, 8],
  ],
  "ngu-van": [
    ["So sánh", "Đối chiếu sự vật này với sự vật khác có nét tương đồng", undefined, 6],
    ["Nhân hoá", "Gọi, tả con vật, đồ vật bằng từ ngữ dùng cho con người", undefined, 6],
    ["Ẩn dụ", "Gọi tên sự vật này bằng tên sự vật khác có nét tương đồng", undefined, 6],
    ["Hoán dụ", "Gọi tên sự vật bằng tên sự vật khác có quan hệ gần gũi", undefined, 6],
    ["Từ láy", "Từ có các tiếng lặp lại âm hoặc vần", "Ví dụ: long lanh, lấp lánh.", 6],
    ["Từ ghép", "Từ gồm các tiếng có quan hệ về nghĩa ghép lại", undefined, 6],
    ["Truyền thuyết", "Truyện dân gian kể về nhân vật, sự kiện gắn với lịch sử", undefined, 6],
    ["Thơ lục bát", "Thể thơ có cặp câu 6 tiếng và 8 tiếng", undefined, 6],
    ["Ngôi kể thứ nhất", "Người kể xưng “tôi”, trực tiếp kể điều mình thấy, nghe", undefined, 6],
    ["Điệp ngữ", "Lặp lại từ ngữ để nhấn mạnh, tạo nhịp điệu", undefined, 7],
    ["Nói quá", "Phóng đại mức độ, quy mô của sự vật để gây ấn tượng", undefined, 7],
    ["Truyện ngụ ngôn", "Truyện ngắn mượn chuyện loài vật, đồ vật để nêu bài học", undefined, 7],
    ["Văn nghị luận", "Văn bản dùng lí lẽ và bằng chứng để thuyết phục", undefined, 7],
  ],
  "lich-su-dia-ly": [
    ["Văn Lang", "Nhà nước đầu tiên của người Việt, do các Vua Hùng đứng đầu", undefined, 6],
    ["Âu Lạc", "Nhà nước do An Dương Vương lập, kinh đô Cổ Loa", undefined, 6],
    ["Bạch Đằng (938)", "Trận thắng của Ngô Quyền mở ra thời kì độc lập lâu dài", undefined, 6],
    ["Kinh tuyến", "Đường nối liền cực Bắc với cực Nam trên quả Địa Cầu", undefined, 6],
    ["Vĩ tuyến", "Vòng tròn trên bề mặt Địa Cầu vuông góc với kinh tuyến", undefined, 6],
    ["Xích đạo", "Vĩ tuyến lớn nhất, chia Trái Đất thành hai bán cầu Bắc và Nam", undefined, 6],
    ["Khí hậu", "Trạng thái thời tiết lặp lại nhiều năm ở một nơi", undefined, 6],
    ["Đồng bằng", "Dạng địa hình thấp, bằng phẳng, thường do sông bồi đắp", undefined, 6],
    ["Núi lửa", "Nơi mắc-ma phun trào lên mặt đất", undefined, 6],
    ["Bản đồ", "Hình vẽ thu nhỏ một phần hay toàn bộ bề mặt Trái Đất", undefined, 6],
    ["Tỉ lệ bản đồ", "Mức độ thu nhỏ khoảng cách trên bản đồ so với thực tế", undefined, 6],
    ["Chiếu dời đô", "Văn bản Lý Công Uẩn ban năm 1010 khi dời đô về Thăng Long", undefined, 7],
    ["Điện Biên Phủ", "Chiến thắng năm 1954 kết thúc kháng chiến chống Pháp", undefined, 9],
  ],
  "tieng-anh": [
    ["Library", "Thư viện", undefined, 6],
    ["Neighbourhood", "Khu phố, hàng xóm láng giềng", undefined, 6],
    ["Recycle", "Tái chế", undefined, 6],
    ["Present simple", "Thì diễn tả thói quen, sự thật hiển nhiên", undefined, 6],
    ["Present continuous", "Thì diễn tả hành động đang xảy ra lúc nói", undefined, 6],
    ["Healthy", "Khoẻ mạnh, tốt cho sức khoẻ", undefined, 7],
    ["Volunteer", "Tình nguyện viên", undefined, 7],
    ["Festival", "Lễ hội", undefined, 7],
    ["Traffic jam", "Tắc đường", undefined, 7],
    ["Countryside", "Vùng nông thôn", undefined, 8],
    ["Environment", "Môi trường", undefined, 8],
    ["Natural disaster", "Thiên tai", undefined, 8],
    ["Invention", "Phát minh", undefined, 8],
    ["Career", "Nghề nghiệp, sự nghiệp", undefined, 9],
  ],
  "tin-hoc": [
    ["Thuật toán", "Dãy hữu hạn các bước giải quyết một bài toán", undefined, 6],
    ["Bit", "Đơn vị nhỏ nhất để lưu trữ thông tin", undefined, 6],
    ["Byte", "Đơn vị lưu trữ bằng 8 bit", undefined, 6],
    ["Trình duyệt web", "Phần mềm dùng để truy cập các trang web", undefined, 6],
    ["Thư điện tử", "Dịch vụ gửi nhận thư qua Internet (email)", undefined, 6],
    ["Mật khẩu", "Chuỗi kí tự bí mật dùng để xác thực tài khoản", undefined, 6],
    ["Cấu trúc lặp", "Cấu trúc lặp lại một nhóm lệnh nhiều lần", undefined, 6],
    ["Cấu trúc rẽ nhánh", "Cấu trúc chọn việc thực hiện dựa vào điều kiện", undefined, 6],
    ["Phần cứng", "Các thiết bị vật lí của máy tính", undefined, 7],
    ["Phần mềm", "Các chương trình chạy trên máy tính", undefined, 7],
    ["Bảng tính", "Phần mềm xử lí dữ liệu dạng bảng, có công thức", undefined, 7],
    ["Virus máy tính", "Chương trình độc hại tự lây lan, phá hoại dữ liệu", undefined, 8],
  ],
  gdcd: [
    ["Tự lập", "Tự làm lấy, tự giải quyết công việc của mình", undefined, 6],
    ["Tiết kiệm", "Sử dụng hợp lí của cải, thời gian, sức lực", undefined, 6],
    ["Biết ơn", "Ghi nhớ và đền đáp công ơn của người khác", undefined, 6],
    ["Tôn trọng sự thật", "Suy nghĩ, nói và làm theo đúng sự thật", undefined, 6],
    ["Quyền trẻ em", "Các quyền được pháp luật bảo đảm để trẻ em phát triển toàn diện", undefined, 6],
    ["Lòng nhân ái", "Yêu thương, giúp đỡ người khác", undefined, 6],
    ["Siêng năng", "Cần cù, tự giác làm việc thường xuyên", undefined, 6],
    ["Công dân", "Người dân của một nước, có quyền và nghĩa vụ theo pháp luật", undefined, 6],
    ["Ứng phó tình huống nguy hiểm", "Biết cách phòng tránh và xử lí khi gặp nguy hiểm", undefined, 6],
    ["Bạo lực học đường", "Hành vi gây tổn hại thể chất, tinh thần trong trường học", undefined, 7],
  ],
};

function shuffle<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const hasTermBank = (subject: GameSubject) => (TERMS[subject]?.length || 0) >= 4;

/** All term ↔ definition pairs of a subject filtered by max grade (never leaks higher-grade terms). */
export const termPairs = (subject: GameSubject, grade?: string | number): Pair[] => {
  const list = TERMS[subject] || [];
  if (grade === undefined || grade === null) return list;
  const g = Number(String(grade).replace(/\D/g, ""));
  if (!g) return list;
  const allowed = list.filter((p) => (p[3] ?? 6) <= g);
  return allowed.length >= 4 ? allowed : list.filter((p) => (p[3] ?? 6) <= Math.max(6, g));
};

/** One definition → term question (the correct term + 3 other terms of the same subject). */
export function termQuestion(subject: GameSubject, grade: string, avoid: Set<string>): GameQuestion | null {
  const list = termPairs(subject, grade);
  if (!list || list.length < 4) return null;
  const fresh = list.filter(([t]) => !avoid.has(t));
  const pool = fresh.length ? fresh : list;
  const [term, def, expl] = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffle(list.filter(([t]) => t !== term)).slice(0, 3).map(([t]) => t);
  const options = shuffle([term, ...others]);
  return {
    id: `term-${subject}-${term}`,
    subject,
    grade,
    topic: "Thuật ngữ",
    difficulty: 1,
    prompt: def,
    options,
    correctIndex: options.indexOf(term),
    explanation: `${term}: ${def}.${expl ? ` ${expl}` : ""}`,
    source: "bank",
  };
}

export const TERM_SUBJECTS = Object.keys(TERMS) as GameSubject[];
