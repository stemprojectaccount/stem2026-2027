// Gom các bản build cũ trong release/ vào release/cac-ban-cu/<phiên bản>/, mỗi thư mục có CAP-NHAT.txt.
// Bản đang ghi trong package.json ở lại release/ vì trang tải (build-download-page) đọc nó ở đó.
// Chạy: npm run organize:release   (chạy lại bao nhiêu lần cũng được; file đã gom thì bỏ qua)
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const REL = path.join(ROOT, "release");
const OLD = path.join(REL, "cac-ban-cu");
const current = require(path.join(ROOT, "package.json")).version;

// Ghi chú cập nhật theo phiên bản (bản không có trong danh sách: xem ke-hoach/DANH-GIA-KHKT.md)
const NOTES = {
  "1.6.17": "Tinh chỉnh giao diện, sửa lỗi nhỏ.",
  "1.6.18": "Tinh chỉnh giao diện, sửa lỗi nhỏ.",
  "1.6.19": "Giao diện sáng hơn; bỏ dòng mô tả thừa ở Hộp công cụ, Trò chơi, Trang chủ.",
  "1.6.20": "Khung Trợ lý AI sáng; trợ lý ngoại tuyến mạnh hơn (180 mục kiến thức SGK THCS); sửa 21 câu hỏi trùng.",
  "1.6.21": "Phối màu xanh dương và xanh lá; nút đổi màu theo giao diện; đổi ký tự & thành chữ “và”.",
  "1.6.22": "AI chạy trong máy (Qwen3, tải 1 lần rồi dùng không cần mạng); chọn 3 mô hình Nhẹ / Cân bằng / Mạnh; chống lặp chữ, từ chối câu ngoài học tập.",
  "1.6.23": "Logo nét hơn (tách nền); giao diện phẳng, dịu; AI trong máy nạp sẵn, trả lời gọn, nhớ câu hỏi trước.",
  "1.6.24": "Giao diện xanh như 1.6.16 nhưng sáng hơn; sửa nút mờ ở chế độ tối; trợ lý ngoại tuyến giải hệ phương trình, đổi đơn vị; hỗ trợ tập trung khiếm thính và vận động; điều khiển bằng giọng nói.",
  "1.6.25": "AI trong máy chạy bằng card đồ họa trên bản máy tính (llama.cpp gốc, nhanh hơn khoảng 12 lần); trả lời trong vài giây.",
  "1.6.26": "Màn hình vào app tách 2 chế độ: Tiêu chuẩn và Hỗ trợ (khiếm thính, khó vận động); trợ lý giọng nói luôn nghe, gọi “Này SmartStudy” để nói thay bấm và hỏi bài, nhận giọng ngay trong máy không cần mạng; tự tải AI về máy khi mở app.",
  "1.6.27": "Trợ lý giọng nói: bấm nút micro để nói ngay không cần gọi tên, hiện chữ máy đang nghe được, báo khi micro không thu được tiếng; nút micro tròn gọn trên điện thoại; sửa thẻ chọn chế độ bị méo trên bản máy tính.",
  "1.6.28": "Ký hiệu tay qua camera: giơ 1–4 ngón chọn đáp án A–D; 👍 em hiểu rồi, 👎 em chưa hiểu, ✋ em muốn hỏi, 🤟 cảm ơn được hiện chữ và đọc to; nhận ngay trong máy, không cần mạng.",
  "1.6.29": "Giọng nói nhận chính xác hơn: thêm bộ nhận theo danh sách từ nên gọi “Này/Hello SmartStudy” và ra lệnh không còn bị dịch lung tung; không bấm nhầm nút khi nghe cụt; chỉ báo lỗi micro khi micro thật sự không có tiếng.",
  "1.6.30": "Ký hiệu tay nổi bật ở màn hình chọn chế độ: thẻ Chế độ hỗ trợ có dải ký hiệu ☝️ ✌️ 👍 ✋ 🤟; công tắc Ký hiệu tay xếp đầu danh sách.",
  "1.6.31": "Màn hình chọn chế độ làm mới theo thiết kế của nhóm: tranh lớp học, thẻ Chế độ hỗ trợ khiếm thính có ký hiệu tay, công tắc bật nhanh phụ đề và ký hiệu tay, đăng nhập ngay bên dưới; bớt chữ, nút gọn.",
  "1.6.32": "Đỡ lag: bản web và Android không tự tải AI 1,3 GB ở nền nữa (tải khi em bấm trong Trợ lý AI); báo tiến độ tải gọn hơn. Gọi “Này/Hello SmartStudy” nhận được cả khi máy nghe thành “xoa sơ mi”; nút micro ở màn đăng nhập điện thoại dời lên thanh trên.",
  "1.6.41": "Chữ trên các nút luôn nằm 1 dòng (rút gọn vài nhãn dài); trang tải có 2 bản Windows: bản nhẹ và bản đầy đủ có AI.",
  "1.6.40": "Chế độ hỗ trợ tối giản: chọn Khó nghe hoặc Khó vận động, chỉ bật hỗ trợ cho phần đó; menu gọn còn các mục học chính; tạo bài học chỉ chọn khối, bỏ chọn bộ sách.",
  "1.6.39": "Bỏ ký hiệu tay qua camera khỏi chế độ hỗ trợ; thẻ Chế độ hỗ trợ hiện 4 biểu tượng: báo bằng hình, rung thông báo, ra lệnh bằng giọng, không tính giờ.",
  "1.6.38": "Chọn chế độ (Tiêu chuẩn / Hỗ trợ) rồi mới đăng nhập; 2 thẻ chế độ nằm ngang trên điện thoại; nhãn hỗ trợ rõ nghĩa hơn (Không tính giờ, Ra lệnh bằng giọng…); ô trợ lý giọng nói ẩn, bật trong Cài đặt (trợ lý vẫn luôn nghe); thẻ bài học ở Trang chủ bỏ ghi chú bộ sách.",
  "1.6.37": "Chạy nhanh hơn: các tab chính được tải sẵn khi app rảnh nên bấm vào mở ngay; khởi động nhẹ hơn (mã QR, pháo giấy chỉ tải khi cần); bản máy tính dùng card đồ hoạ cho game và hiệu ứng.",
  "1.6.36": "Chế độ tối: màn đăng nhập và chọn chế độ tự chuyển nền, nút, nhãn và khung linh thú sang màu tối.",
  "1.6.35": "Trở lại bảng màu xanh dương cũ (như 1.6.32); màn đăng nhập có lại linh thú mèo; thẻ chọn chế độ bỏ ảnh chụp: một bên là mèo, một bên là các ký hiệu tay; màn ngoài ít chữ hơn, nền sáng và nhiều màu hơn.",
  "1.6.34":"Trợ lý AI tự giới thiệu là SmartStudy; màn hình vào gọn hơn, không hình; bỏ Góc giáo viên; trợ lý giọng nói bỏ qua tiếng quạt và tiếng nói vọng xa; màu xám đổi sang tông Teal.",
  "1.6.33": "Giao diện mới theo bảng màu 3 “Thân thiện & Dễ chịu”: xanh Teal cho menu và nút, vàng nắng làm điểm nhấn, nền bạc hà dịu mắt; màn hình chọn chế độ làm lại theo thiết kế của nhóm.",
};

if (!fs.existsSync(REL)) {
  console.log("Chưa có thư mục release/.");
  process.exit(0);
}
const pattern = /^SmartStudy-(?:Setup-)?(\d+\.\d+\.\d+)(?:-portable)?\.(?:exe|apk|aab)(?:\.blockmap)?$/;
let moved = 0;
for (const name of fs.readdirSync(REL)) {
  const m = pattern.exec(name);
  if (!m || m[1] === current) continue;
  const dir = path.join(OLD, m[1]);
  fs.mkdirSync(dir, { recursive: true });
  fs.renameSync(path.join(REL, name), path.join(dir, name));
  const notes = path.join(dir, "CAP-NHAT.txt");
  if (!fs.existsSync(notes)) fs.writeFileSync(notes, `SmartStudy ${m[1]}\n\n${NOTES[m[1]] || "Xem ke-hoach/DANH-GIA-KHKT.md để biết thay đổi của bản này."}\n`, "utf8");
  moved++;
}
// One changelog for every version, newest first, next to the builds
const ver = (v) => v.split(".").map(Number);
const all = Object.keys(NOTES).sort((a, b) => { const x = ver(a), y = ver(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
fs.writeFileSync(
  path.join(REL, "NHAT-KY-CAP-NHAT.txt"),
  `NHẬT KÝ CẬP NHẬT SMARTSTUDY\nBản mới nhất (${current}) nằm ngay trong release/. Các bản cũ: release/cac-ban-cu/<phiên bản>/.\n\n` +
    all.map((v) => `${v}${v === current ? " (mới nhất)" : ""}\n  ${NOTES[v]}`).join("\n\n") + "\n",
  "utf8"
);
console.log(`Đã gom ${moved} file vào release/cac-ban-cu/. Bản ${current} vẫn ở release/. Nhật ký: release/NHAT-KY-CAP-NHAT.txt`);
