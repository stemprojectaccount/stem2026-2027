// Structured THCS (Grades 6–9) curriculum question bank across 6 non-Math subjects × 3 cognitive difficulties:
//   difficulty 1 = Dễ (Nhận biết)
//   difficulty 2 = Trung bình (Thông hiểu)
//   difficulty 3 = Khó (Vận dụng)
// Aligned with GDPT 2018 textbooks (Kết nối tri thức / Chân trời sáng tạo / Cánh diều / Global Success).
// LƯU Ý: Cần giáo viên bộ môn rà soát định kì trước khi phát hành chính thức.

export interface TaggedBankItem {
  grade: 6 | 7 | 8 | 9;
  difficulty: 1 | 2 | 3;
  topic: string;
  question: string;
  correct: string;
  wrong: [string, string, string];
  explanation: string;
}

export const CURRICULUM_BANK: Record<string, TaggedBankItem[]> = {
  // =========================================================================
  // 1. NGỮ VĂN (Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  "ngu-van": [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Truyền thuyết",
      question: "Truyện “Thánh Gióng” thuộc thể loại văn học dân gian nào?",
      correct: "Truyền thuyết",
      wrong: ["Truyện cổ tích", "Truyện ngụ ngôn", "Truyện cười"],
      explanation: "Truyền thuyết kể về nhân vật, sự kiện lịch sử thời quá khứ có yếu tố kì ảo (đánh giặc Ân thời Hùng Vương).",
    },
    {
      grade: 6, difficulty: 1, topic: "Truyền thuyết",
      question: "Truyện “Sơn Tinh, Thủy Tinh” giải thích hiện tượng tự nhiên nào ở nước ta?",
      correct: "Lũ lụt hằng năm",
      wrong: ["Hạn hán kéo dài", "Động đất", "Nhật thực toàn phần"],
      explanation: "Thủy Tinh hằng năm dâng nước đánh Sơn Tinh phản ánh hiện tượng mưa bão, lũ lụt vùng đồng bằng Bắc Bộ.",
    },
    {
      grade: 6, difficulty: 1, topic: "Truyện cổ tích",
      question: "Truyện “Thạch Sanh” thuộc thể loại nào?",
      correct: "Truyện cổ tích",
      wrong: ["Truyền thuyết", "Truyện ngụ ngôn", "Thần thoại"],
      explanation: "Thạch Sanh là truyện cổ tích thần kì ca ngợi người dũng sĩ hiền lành, dũng cảm.",
    },
    {
      grade: 6, difficulty: 1, topic: "Thơ lục bát",
      question: "Một cặp câu thơ lục bát gồm số tiếng lần lượt là:",
      correct: "6 tiếng và 8 tiếng",
      wrong: ["5 tiếng và 7 tiếng", "7 tiếng và 7 tiếng", "8 tiếng và 6 tiếng"],
      explanation: "Lục là 6 tiếng (dòng trên), bát là 8 tiếng (dòng dưới).",
    },
    {
      grade: 6, difficulty: 1, topic: "Từ vựng Tiếng Việt",
      question: "Trong các từ sau, từ nào là từ láy?",
      correct: "Long lanh",
      wrong: ["Bàn ghế", "Sách vở", "Nhà cửa"],
      explanation: "“Long lanh” láy phụ âm đầu l; các từ còn lại là từ ghép đẳng lập.",
    },
    {
      grade: 6, difficulty: 1, topic: "Văn học hiện đại",
      question: "Tác giả của tác phẩm “Dế Mèn phiêu lưu kí” là ai?",
      correct: "Tô Hoài",
      wrong: ["Nam Cao", "Võ Quảng", "Nguyễn Huy Tưởng"],
      explanation: "Nhà văn Tô Hoài sáng tác “Dế Mèn phiêu lưu kí” năm 1941.",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Biện pháp tu từ",
      question: "Câu thơ “Mặt trời xuống biển như hòn lửa” sử dụng biện pháp tu từ nào?",
      correct: "So sánh",
      wrong: ["Hoán dụ", "Điệp ngữ", "Nói quá"],
      explanation: "Hình ảnh “mặt trời” được đối chiếu với “hòn lửa” qua từ so sánh “như”.",
    },
    {
      grade: 6, difficulty: 2, topic: "Thơ lục bát",
      question: "Trong thể thơ lục bát truyền thống, tiếng thứ sáu của dòng lục bắt vần với tiếng thứ mấy của dòng bát?",
      correct: "Tiếng thứ sáu",
      wrong: ["Tiếng thứ tám", "Tiếng thứ hai", "Tiếng thứ tư"],
      explanation: "Quy luật gieo vần lục bát: tiếng 6 dòng lục vần với tiếng 6 dòng bát; tiếng 8 dòng bát vần với tiếng 6 dòng lục tiếp theo.",
    },
    {
      grade: 6, difficulty: 2, topic: "Ngôi kể",
      question: "Trong đoạn trích “Bài học đường đời đầu tiên”, việc để Dế Mèn tự xưng “tôi” là kể theo ngôi thứ mấy?",
      correct: "Ngôi thứ nhất",
      wrong: ["Ngôi thứ hai", "Ngôi thứ ba", "Không xác định ngôi kể"],
      explanation: "Người kể chuyện xưng “tôi” là ngôi thứ nhất, giúp bộc lộ trực tiếp suy nghĩ, ân hận của nhân vật.",
    },
    {
      grade: 6, difficulty: 2, topic: "Ngữ pháp lớp 6",
      question: "Chủ ngữ trong câu “Những bông hoa đào nở rộ trong vườn” là bộ phận nào?",
      correct: "Những bông hoa đào",
      wrong: ["Nở rộ", "Trong vườn", "Hoa đào nở"],
      explanation: "Chủ ngữ là cụm danh từ “Những bông hoa đào”, trả lời câu hỏi “Cái gì nở rộ trong vườn?”.",
    },
    {
      grade: 6, difficulty: 2, topic: "Biện pháp tu từ",
      question: "Câu “Ông trời mặc áo giáp đen ra trận” sử dụng biện pháp tu từ nào là chủ yếu?",
      correct: "Nhân hoá",
      wrong: ["So sánh", "Hoán dụ", "Chơi chữ"],
      explanation: "Tác giả gán hành động của con người (“mặc áo giáp”, “ra trận”) cho hiện tượng thiên nhiên (“ông trời”).",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Phân tích biện pháp tu từ",
      question: "Điểm khác biệt cốt lõi giữa ẩn dụ và hoán dụ là gì?",
      correct: "Ẩn dụ dựa trên nét tương đồng; hoán dụ dựa trên quan hệ gần gũi",
      wrong: [
        "Ẩn dụ luôn có từ “như”; hoán dụ không có từ “như”",
        "Ẩn dụ chỉ dùng trong thơ; hoán dụ chỉ dùng trong văn xuôi",
        "Ẩn dụ phóng đại sự vật; hoán dụ nói giảm nhẹ sự vật",
      ],
      explanation: "Ẩn dụ chuyển tên gọi theo quan hệ giống nhau (tương đồng), còn hoán dụ theo quan hệ đi liền/gần gũi (tương cận).",
    },
    {
      grade: 6, difficulty: 3, topic: "Đọc hiểu truyện dân gian",
      question: "Chi tiết Thánh Gióng vươn vai lớn bổng thành tráng sĩ khi có giặc Ân mang ý nghĩa nghệ thuật sâu sắc nhất là gì?",
      correct: "Thể hiện sức mạnh phi thường, tinh thần đoàn kết lớn dậy trước hiểm họa ngoại xâm",
      wrong: [
        "Cho thấy Thánh Gióng ăn rất khỏe nên cao lớn nhanh",
        "Chứng minh thời Hùng Vương đã có kĩ thuật luyện sắt hiện đại",
        "Khẳng định chỉ có thần linh mới bảo vệ được đất nước",
      ],
      explanation: "Chi tiết kì ảo biểu trưng cho sức mạnh tiềm tàng của cộng đồng dân tộc bùng lên khi Tổ quốc lâm nguy.",
    },
    {
      grade: 6, difficulty: 3, topic: "Nghĩa của từ",
      question: "Trong câu “Bác đã đi rồi sao, Bác ơi!” (Tố Hữu), từ “đi” được dùng theo hiện tượng ngôn ngữ nào?",
      correct: "Từ nhiều nghĩa (nghĩa chuyển chỉ sự qua đời)",
      wrong: ["Từ đồng âm khác nghĩa hoàn toàn", "Từ láy tượng hình", "Từ mượn gốc Hán"],
      explanation: "Từ “đi” ở đây mang nghĩa chuyển (ẩn dụ/nói giảm) chỉ việc mất đi, vẫn liên hệ nét nghĩa rời xa với nghĩa gốc.",
    },
    {
      grade: 6, difficulty: 3, topic: "Mở rộng thành phần câu",
      question: "So với câu “Gió thổi”, câu “Những cơn gió thu se lạnh thổi qua hàng cây” có ưu điểm gì về diễn đạt?",
      correct: "Mở rộng chủ ngữ và vị ngữ bằng cụm từ giúp hình ảnh cụ thể, giàu sắc thái hơn",
      wrong: [
        "Biến câu đơn thành câu ghép có hai vế độc lập",
        "Đổi mục đích nói từ câu kể sang câu cảm thán",
        "Lược bỏ chủ ngữ để câu ngắn gọn hơn",
      ],
      explanation: "Việc mở rộng thành phần chính bằng cụm danh từ và cụm động từ giúp bổ sung thông tin miêu tả sinh động.",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Truyện ngụ ngôn",
      question: "Truyện “Ếch ngồi đáy giếng” thuộc thể loại nào?",
      correct: "Truyện ngụ ngôn",
      wrong: ["Truyện cổ tích", "Truyền thuyết", "Truyện cười"],
      explanation: "Truyện ngụ ngôn mượn chuyện loài vật để gửi gắm bài học khuyên răn con người.",
    },
    {
      grade: 7, difficulty: 1, topic: "Tục ngữ",
      question: "Câu tục ngữ “Ăn quả nhớ kẻ trồng cây” khuyên chúng ta đức tính nào?",
      correct: "Lòng biết ơn người đi trước",
      wrong: ["Tính tiết kiệm lương thực", "Sự chăm chỉ trồng trọt", "Tinh thần cảnh giác"],
      explanation: "Tục ngữ nhắc nhở khi hưởng thành quả phải biết ơn người đã gây dựng.",
    },
    {
      grade: 7, difficulty: 1, topic: "Từ loại lớp 7",
      question: "Trong câu “Em đang đọc sách”, từ “đang” thuộc từ loại nào?",
      correct: "Phó từ",
      wrong: ["Danh từ", "Số từ", "Đại từ"],
      explanation: "“Đang” là phó từ đi kèm động từ “đọc” để bổ sung ý nghĩa thời gian tiếp diễn.",
    },
    {
      grade: 7, difficulty: 1, topic: "Văn bản thông tin",
      question: "Mục đích chính của văn bản thông tin giới thiệu một quy tắc hoặc luật lệ trong trò chơi là gì?",
      correct: "Cung cấp thông tin khách quan, hướng dẫn cách thực hiện đúng",
      wrong: ["Bày tỏ nỗi buồn sâu sắc", "Châm biếm thói hư tật xấu", "Kể chuyện kì ảo về nhân vật"],
      explanation: "Văn bản thông tin trình bày rõ ràng, chính xác, mạch lạc quy trình hoặc quy tắc để người đọc làm theo.",
    },
    {
      grade: 7, difficulty: 1, topic: "Biện pháp tu từ lớp 7",
      question: "Phóng đại mức độ, quy mô, tính chất của sự vật để nhấn mạnh gây ấn tượng là biện pháp tu từ nào?",
      correct: "Nói quá",
      wrong: ["Nói giảm nói tránh", "Hoán dụ", "Liệt kê"],
      explanation: "Nói quá (cường điệu) làm nổi bật tính chất, tăng sức biểu cảm cho lời nói.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Truyện ngụ ngôn",
      question: "Bài học trọng tâm rút ra từ truyện ngụ ngôn “Ếch ngồi đáy giếng” là gì?",
      correct: "Không được chủ quan, kiêu ngạo khi hiểu biết còn hạn hẹp",
      wrong: [
        "Không nên ra khỏi nơi ở quen thuộc khi trời mưa",
        "Loài vật nhỏ bé không bao giờ sống được trên mặt đất",
        "Phải đào giếng thật sâu để tránh nắng nóng",
      ],
      explanation: "Con ếch sống lâu trong giếng tưởng bầu trời chỉ bằng chiếc vung nên kiêu ngạo, dẫn đến hậu quả bị trâu giẫm bẹp.",
    },
    {
      grade: 7, difficulty: 2, topic: "Biện pháp tu từ lớp 7",
      question: "Câu tục ngữ “Đêm tháng Năm chưa nằm đã sáng / Ngày tháng Mười chưa cười đã tối” sử dụng biện pháp tu từ nào?",
      correct: "Nói quá",
      wrong: ["Nói giảm nói tránh", "Nhân hoá", "Chơi chữ"],
      explanation: "Tục ngữ phóng đại sự ngắn ngủi của đêm mùa hè và ngày mùa đông để dễ nhớ đặc điểm thời tiết.",
    },
    {
      grade: 7, difficulty: 2, topic: "Thành ngữ",
      question: "Cụm từ nào sau đây là thành ngữ?",
      correct: "Nước đổ đầu vịt",
      wrong: ["Uống nước nhớ nguồn", "Có công mài sắt có ngày nên kim", "Gần mực thì đen, gần đèn thì rạng"],
      explanation: "“Nước đổ đầu vịt” là cụm từ cố định biểu thị một khái niệm (thành ngữ); ba câu còn lại là tục ngữ hoàn chỉnh nêu kinh nghiệm/bài học.",
    },
    {
      grade: 7, difficulty: 2, topic: "Ngữ pháp lớp 7",
      question: "Trong câu “Trong lớp, các bạn học sinh đang chăm chú nghe giảng”, cụm “Trong lớp” giữ chức vụ gì?",
      correct: "Trạng ngữ chỉ nơi chốn",
      wrong: ["Chủ ngữ của câu", "Vị ngữ của câu", "Khởi ngữ"],
      explanation: "“Trong lớp” đứng đầu câu, ngăn cách bởi dấu phẩy, xác định địa điểm diễn ra sự việc → trạng ngữ.",
    },
    {
      grade: 7, difficulty: 2, topic: "Mạch lạc và liên kết",
      question: "Trong đoạn văn: “Lan rất thích đọc sách. Cô ấy dành một giờ mỗi tối ở thư viện.”, từ “Cô ấy” thực hiện phép liên kết nào?",
      correct: "Phép thế",
      wrong: ["Phép lặp", "Phép nối", "Phép đối"],
      explanation: "Đại từ “Cô ấy” thay thế cho danh từ riêng “Lan” ở câu trước để tránh lặp từ và liên kết hai câu.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Biện pháp tu từ lớp 7",
      question: "Khi nào người viết KHÔNG nên dùng biện pháp nói giảm nói tránh?",
      correct: "Khi cần phê phán thẳng thắn hành vi sai trái nghiêm trọng hoặc trình bày biên bản khoa học/pháp lí",
      wrong: [
        "Khi chia buồn với gia đình có người thân qua đời",
        "Khi góp ý nhẹ nhàng để giữ phép lịch sự với bạn bè",
        "Khi diễn đạt nỗi đau mất mát trong thơ ca",
      ],
      explanation: "Nói giảm nói tránh giúp lịch sự, giảm đau buồn; nhưng trong văn bản pháp lí, khoa học hoặc khi cần phê phán rõ ràng thì phải nói thẳng, chính xác.",
    },
    {
      grade: 7, difficulty: 3, topic: "Văn nghị luận lớp 7",
      question: "Để bài văn nghị luận về một vấn đề trong đời sống có sức thuyết phục cao, yếu tố nào là quan trọng nhất?",
      correct: "Ý kiến rõ ràng, lí lẽ sắc bén kết hợp bằng chứng xác thực, tiêu biểu",
      wrong: [
        "Dùng thật nhiều câu cảm thán và từ láy miêu tả cảnh vật",
        "Chỉ kể lại một câu chuyện dài mà không nêu nhận xét",
        "Lặp lại cùng một nhận định ở tất cả các đoạn văn",
      ],
      explanation: "Nghị luận thuyết phục người đọc bằng hệ thống ý kiến – lí lẽ logic – bằng chứng cụ thể, đáng tin cậy.",
    },
    {
      grade: 7, difficulty: 3, topic: "Phân biệt thành ngữ & tục ngữ",
      question: "Nhận định nào phân biệt ĐÚNG giữa thành ngữ và tục ngữ?",
      correct: "Thành ngữ tương đương một cụm từ làm thành phần câu; tục ngữ là câu hoàn chỉnh đúc kết kinh nghiệm hoặc đạo lí",
      wrong: [
        "Thành ngữ luôn dài hơn tục ngữ và có vần điệu chặt chẽ hơn",
        "Thành ngữ chỉ dùng trong văn nói, còn tục ngữ chỉ dùng trong thơ",
        "Thành ngữ không có nghĩa bóng, còn tục ngữ luôn có nghĩa bóng",
      ],
      explanation: "Về cấu trúc ngữ pháp, thành ngữ là cụm từ cố định, còn tục ngữ là một câu trọn vẹn diễn đạt một phán đoán/kinh nghiệm.",
    },
    {
      grade: 7, difficulty: 3, topic: "Ngữ pháp lớp 7",
      question: "Câu nào sau đây mắc lỗi dùng từ Hán Việt sai nghĩa?",
      correct: "Bạn Nam là một học sinh có nhiều yếu điểm nổi bật về môn Toán",
      wrong: [
        "Chúng ta cần giữ gìn bản sắc văn hoá dân tộc",
        "Cả lớp đồng lòng tham gia phong trào thiện nguyện",
        "Các chiến sĩ kiên cường bảo vệ chủ quyền biển đảo",
      ],
      explanation: "“Yếu điểm” nghĩa là điểm quan trọng, then chốt (không phải “điểm yếu”/nhược điểm), nhưng hay bị dùng nhầm; trong ngữ cảnh khen ưu điểm về Toán cần dùng “ưu điểm” hoặc “điểm mạnh”.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Văn học trung đại",
      question: "Tác giả của áng thiên cổ hùng văn “Bình Ngô đại cáo” là ai?",
      correct: "Nguyễn Trãi",
      wrong: ["Lý Thường Kiệt", "Trần Quốc Tuấn", "Nguyễn Du"],
      explanation: "Nguyễn Trãi thay lời Lê Lợi viết “Bình Ngô đại cáo” đầu năm 1428 sau chiến thắng quân Minh.",
    },
    {
      grade: 8, difficulty: 1, topic: "Truyện ngắn hiện thực",
      question: "Tác giả của truyện ngắn “Lão Hạc” là nhà văn nào?",
      correct: "Nam Cao",
      wrong: ["Ngô Tất Tố", "Kim Lân", "Vũ Trọng Phụng"],
      explanation: "“Lão Hạc” (1943) là kiệt tác truyện ngắn hiện thực của nhà văn Nam Cao.",
    },
    {
      grade: 8, difficulty: 1, topic: "Thơ Đường luật",
      question: "Một bài thơ thất ngôn bát cú Đường luật có bao nhiêu câu và mỗi câu bao nhiêu tiếng?",
      correct: "8 câu, mỗi câu 7 tiếng",
      wrong: ["4 câu, mỗi câu 7 tiếng", "8 câu, mỗi câu 5 tiếng", "6 câu, mỗi câu 8 tiếng"],
      explanation: "Thất ngôn = 7 chữ/câu, bát cú = 8 câu (gồm Đề – Thực – Luận – Kết).",
    },
    {
      grade: 8, difficulty: 1, topic: "Kiểu câu lớp 8",
      question: "Câu nghi vấn dùng để hỏi thường kết thúc bằng dấu câu nào?",
      correct: "Dấu chấm hỏi (?)",
      wrong: ["Dấu chấm than (!)", "Dấu chấm phẩy (;)", "Dấu hai chấm (:)"],
      explanation: "Hình thức tiêu biểu của câu nghi vấn là có từ nghi vấn và kết thúc bằng dấu chấm hỏi.",
    },
    {
      grade: 8, difficulty: 1, topic: "Thơ trung đại",
      question: "Bài thơ “Qua Đèo Ngang” là sáng tác của tác giả nào?",
      correct: "Bà Huyện Thanh Quan",
      wrong: ["Hồ Xuân Hương", "Đoàn Thị Điểm", "Nguyễn Khuyến"],
      explanation: "Bà Huyện Thanh Quan sáng tác “Qua Đèo Ngang” theo thể thất ngôn bát cú Đường luật.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Biện pháp tu từ lớp 8",
      question: "Hai câu thơ “Lom khom dưới núi, tiều vài chú / Lác đác bên sông, chợ mấy nhà” sử dụng nổi bật biện pháp tu từ nào?",
      correct: "Đảo ngữ kết hợp đối và từ láy gợi hình",
      wrong: ["Nói quá kết hợp chơi chữ", "Hoán dụ kết hợp liệt kê", "Ẩn dụ chuyển đổi cảm giác"],
      explanation: "Đưa vị ngữ “Lom khom”, “Lác đác” lên trước chủ ngữ tạo phép đảo ngữ nhấn mạnh sự thưa thớt, nhỏ bé, hoang vắng.",
    },
    {
      grade: 8, difficulty: 2, topic: "Nghị luận trung đại",
      question: "Mục đích sáng tác “Hịch tướng sĩ” của Trần Quốc Tuấn là gì?",
      correct: "Khích lệ lòng yêu nước, ý chí quyết chiến chống quân Mông – Nguyên của tướng sĩ",
      wrong: [
        "Ban bố chiếu dời kinh đô từ Hoa Lư ra Thăng Long",
        "Tuyên bố chiến thắng hoàn toàn trước quân xâm lược nhà Minh",
        "Kể lại hành trình đi sứ sang phương Bắc",
      ],
      explanation: "“Hịch tướng sĩ” được viết trước cuộc kháng chiến chống Mông – Nguyên lần thứ hai (1285) để kêu gọi tướng sĩ chăm luyện tập, quyết tâm đánh giặc.",
    },
    {
      grade: 8, difficulty: 2, topic: "Kiểu câu lớp 8",
      question: "Câu “Bạn có thể mở giúp mình cửa sổ được không?” có hình thức câu nghi vấn nhưng dùng để thực hiện hành động nói nào?",
      correct: "Cầu khiến (đề nghị lịch sự)",
      wrong: ["Hỏi thông tin thuần túy", "Cảm thán bộc lộ ngạc nhiên", "Phủ định một sự việc"],
      explanation: "Câu nghi vấn dùng với mục đích nhờ vả, đề nghị một cách lịch sự → hành động cầu khiến gián tiếp.",
    },
    {
      grade: 8, difficulty: 2, topic: "Từ vựng lớp 8",
      question: "Các từ như “ba”, “má”, “chén”, “heo” phổ biến ở miền Nam thuộc nhóm từ vựng nào?",
      correct: "Từ ngữ địa phương",
      wrong: ["Biệt ngữ xã hội", "Thuật ngữ khoa học", "Từ tượng thanh"],
      explanation: "Từ ngữ địa phương là những từ chỉ sử dụng ở một hoặc một số vùng miền nhất định.",
    },
    {
      grade: 8, difficulty: 2, topic: "Truyện hiện thực lớp 8",
      question: "Vì sao Lão Hạc chọn cái chết bằng bả chó trong truyện ngắn cùng tên của Nam Cao?",
      correct: "Để giữ trọn mảnh vườn cho con trai và giữ gìn nhân cách trong sạch, không làm phiền hàng xóm",
      wrong: [
        "Vì lão bị Binh Tư lừa ăn nhầm thức ăn hỏng",
        "Vì lão muốn trả thù ông giáo đã không mua mảnh vườn",
        "Vì lão không còn ai quen biết trong làng",
      ],
      explanation: "Cái chết dữ dội của Lão Hạc tố cáo xã hội thực dân nửa phong kiến đẩy người nông dân lương thiện vào đường cùng, đồng thời tỏa sáng vẻ đẹp nhân phẩm và tình phụ tử.",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Thơ Đường luật lớp 8",
      question: "Trong bài “Qua Đèo Ngang”, hai cặp câu nào bắt buộc phải tuân thủ phép đối chặt chẽ theo niêm luật thơ thất ngôn bát cú?",
      correct: "Cặp câu Thực (3–4) và cặp câu Luận (5–6)",
      wrong: [
        "Cặp câu Đề (1–2) và cặp câu Kết (7–8)",
        "Cặp câu Đề (1–2) và cặp câu Thực (3–4)",
        "Tất cả 4 cặp câu đều bắt buộc đối nhau",
      ],
      explanation: "Trong thất ngôn bát cú Đường luật, phép đối bắt buộc ở hai câu Thực (3–4) và hai câu Luận (5–6).",
    },
    {
      grade: 8, difficulty: 3, topic: "Phân tích nghệ thuật trào phúng",
      question: "Thủ pháp trào phúng phổ biến nhất trong truyện cười dân gian và hài kịch là gì?",
      correct: "Tạo mâu thuẫn bất ngờ giữa vẻ ngoài hào nhoáng với bản chất lố bịch, phóng đại thói xấu",
      wrong: [
        "Xây dựng không gian cổ tích thần kì với nhiều phép màu",
        "Kể chuyện theo trình tự biên niên sử khô khan",
        "Chỉ miêu tả thiên nhiên buồn bã để gợi thương cảm",
      ],
      explanation: "Tiếng cười trào phúng nảy sinh từ sự đối lập gay gắt giữa cái vỏ giả tạo và bản chất thật của nhân vật/tình huống.",
    },
    {
      grade: 8, difficulty: 3, topic: "Câu phủ định lớp 8",
      question: "Câu “Không phải tôi không muốn giúp bạn.” biểu thị ý nghĩa gì?",
      correct: "Khẳng định rằng người nói thật sự muốn giúp (phủ định của phủ định)",
      wrong: [
        "Từ chối thẳng thắn việc giúp đỡ bạn",
        "Đặt câu hỏi nghi ngờ thiện chí của người nghe",
        "Ra lệnh cho người nghe phải tự làm",
      ],
      explanation: "Hai yếu tố phủ định (“không phải” + “không muốn”) kết hợp tạo nghĩa khẳng định tinh tế.",
    },
    {
      grade: 8, difficulty: 3, topic: "Ngữ pháp lớp 8",
      question: "Xác định thành phần biệt lập trong câu: “Chắc chắn, chuyến đi trải nghiệm cuối tuần này sẽ rất bổ ích.”",
      correct: "Thành phần tình thái (“Chắc chắn”)",
      wrong: ["Thành phần gọi – đáp", "Thành phần phụ chú", "Thành phần cảm thán"],
      explanation: "“Chắc chắn” thể hiện mức độ tin cậy cao của người nói đối với sự việc nêu trong câu → thành phần tình thái.",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Truyện thơ Nôm",
      question: "Tác giả của kiệt tác “Truyện Kiều” (Đoạn trường tân thanh) là đại thi hào nào?",
      correct: "Nguyễn Du",
      wrong: ["Nguyễn Trãi", "Nguyễn Đình Chiểu", "Nguyễn Bỉnh Khiêm"],
      explanation: "Đại thi hào Nguyễn Du (1765–1820) sáng tác “Truyện Kiều” gồm 3.254 câu thơ lục bát.",
    },
    {
      grade: 9, difficulty: 1, topic: "Truyện ngắn hiện đại",
      question: "Tác giả của truyện ngắn “Chiếc lược ngà” là ai?",
      correct: "Nguyễn Quang Sáng",
      wrong: ["Kim Lân", "Nguyễn Thành Long", "Lê Minh Khuê"],
      explanation: "Nguyễn Quang Sáng viết “Chiếc lược ngà” năm 1966 tại chiến trường Nam Bộ, ca ngợi tình cha con thiêng liêng.",
    },
    {
      grade: 9, difficulty: 1, topic: "Thơ hiện đại lớp 9",
      question: "Bài thơ “Đồng chí” (1948) là sáng tác của nhà thơ nào?",
      correct: "Chính Hữu",
      wrong: ["Phạm Tiến Duật", "Huy Cận", "Tố Hữu"],
      explanation: "Chính Hữu sáng tác “Đồng chí” đầu năm 1948 sau chiến dịch Việt Bắc Thu – Đông 1947.",
    },
    {
      grade: 9, difficulty: 1, topic: "Truyện ngắn hiện đại",
      question: "Nhân vật chính trong truyện ngắn “Làng” của nhà văn Kim Lân là ai?",
      correct: "Ông Hai",
      wrong: ["Ông Sáu", "Lão Hạc", "Anh thanh niên"],
      explanation: "Ông Hai (làng Chợ Dầu) là nhân vật trung tâm với tình yêu làng hòa quyện sâu sắc với tình yêu nước.",
    },
    {
      grade: 9, difficulty: 1, topic: "Ngữ pháp lớp 9",
      question: "Dấu câu nào dùng để đánh dấu lời dẫn trực tiếp trong đoạn văn?",
      correct: "Dấu ngoặc kép",
      wrong: ["Dấu chấm phẩy", "Dấu ngoặc đơn", "Dấu chấm lửng"],
      explanation: "Lời dẫn trực tiếp nhắc lại nguyên văn lời nói/ý nghĩ và được đặt trong dấu ngoặc kép.",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Biện pháp tu từ lớp 9",
      question: "Trong câu thơ “Áo chàm đưa buổi phân li” (Tố Hữu), hình ảnh “áo chàm” sử dụng biện pháp tu từ nào?",
      correct: "Hoán dụ",
      wrong: ["So sánh", "Nói quá", "Chơi chữ"],
      explanation: "“Áo chàm” là trang phục đặc trưng dùng để chỉ đồng bào các dân tộc Việt Bắc → hoán dụ lấy dấu hiệu của sự vật gọi sự vật.",
    },
    {
      grade: 9, difficulty: 2, topic: "Nghĩa tường minh và hàm ý",
      question: "Khi mẹ hỏi “Con đã làm bài tập chưa?” và bạn trả lời “Sắp đến giờ đi học thêm rồi ạ.”, câu trả lời có hàm ý gì?",
      correct: "Người con chưa làm xong bài tập (hoặc nhắc khéo sắp phải đi)",
      wrong: [
        "Người con đã hoàn thành toàn bộ bài tập từ hôm qua",
        "Người con muốn rủ mẹ cùng đi học thêm",
        "Câu nói không có nghĩa tường minh",
      ],
      explanation: "Hàm ý là phần thông báo không diễn đạt trực tiếp bằng từ ngữ mà người nghe suy ra từ ngữ cảnh.",
    },
    {
      grade: 9, difficulty: 2, topic: "Truyện Kiều",
      question: "Bút pháp nghệ thuật nổi bật trong hai câu thơ “Cỏ non xanh tận chân trời / Cành lê trắng điểm một vài bông hoa” là gì?",
      correct: "Tả cảnh thiên nhiên tươi mới, hài hòa màu sắc bằng bút pháp chấm phá",
      wrong: [
        "Tả cảnh ngụ tình buồn bã, héo úa",
        "Phóng đại cường điệu để châm biếm",
        "Kể chuyện trực tiếp bằng lời thoại nhân vật",
      ],
      explanation: "Nguyễn Du chấm phá nền xanh non của cỏ và điểm xuyết sắc trắng tinh khôi của hoa lê, tạo bức tranh xuân sống động.",
    },
    {
      grade: 9, difficulty: 2, topic: "Ngữ pháp lớp 9",
      question: "Khi chuyển lời dẫn trực tiếp sang lời dẫn gián tiếp, người viết cần thực hiện thay đổi nào?",
      correct: "Bỏ dấu ngoặc kép, điều chỉnh đại từ nhân xưng và từ chỉ thời gian/nơi chốn cho phù hợp",
      wrong: [
        "Giữ nguyên dấu ngoặc kép và thêm dấu chấm than cuối câu",
        "Đổi toàn bộ động từ sang danh từ",
        "Lược bỏ chủ ngữ của câu dẫn",
      ],
      explanation: "Lời dẫn gián tiếp thuật lại ý người nói không dùng ngoặc kép và phải chuyển đổi ngôi xưng, trạng từ tương ứng.",
    },
    {
      grade: 9, difficulty: 2, topic: "Câu rút gọn & câu đặc biệt",
      question: "Câu “Mùa xuân!” đứng tách riêng thành một dòng trong văn bản thuộc kiểu câu nào?",
      correct: "Câu đặc biệt",
      wrong: ["Câu rút gọn vị ngữ", "Câu ghép đẳng lập", "Câu bị động"],
      explanation: "Câu đặc biệt không cấu tạo theo mô hình chủ ngữ – vị ngữ, thường dùng để xác định thời gian/cảnh tượng hoặc bộc lộ cảm xúc.",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Phân tích Truyện Kiều",
      question: "Trong đoạn trích “Kiều ở lầu Ngưng Bích”, điệp ngữ “Buồn trông” lặp lại bốn lần có tác dụng nghệ thuật sâu sắc nhất là gì?",
      correct: "Tạo âm hưởng trầm buồn, diễn tả nỗi cô đơn dâng trào theo từng lớp cảnh vật và tâm trạng bế tắc của Thúy Kiều",
      wrong: [
        "Nhấn mạnh Thúy Kiều rất thích ngắm phong cảnh biển chiều",
        "Thể hiện thái độ vui mừng khi chờ gia đình tới đón",
        "Liệt kê các địa danh đẹp dọc đường đi sứ",
      ],
      explanation: "Điệp ngữ “Buồn trông” mở đầu bốn cặp lục bát tả cảnh ngụ tình, nâng dần mức độ lo âu từ nỗi nhớ nhà đến dự cảm bão tố số phận.",
    },
    {
      grade: 9, difficulty: 3, topic: "Nghĩa tường minh và hàm ý",
      question: "Để sử dụng hàm ý thành công trong giao tiếp, cần đáp ứng đủ HAI điều kiện nào?",
      correct: "Người nói có ý thức đưa hàm ý vào câu và người nghe có năng lực giải đoán hàm ý đó",
      wrong: [
        "Câu nói phải thật dài và chứa ít nhất hai biện pháp tu từ",
        "Người nói dùng nhiều từ địa phương và đặt câu hỏi tu từ",
        "Cả hai người đều không nói trực tiếp bất kì từ nào",
      ],
      explanation: "Theo chương trình Ngữ văn 9, hàm ý chỉ thành công khi người nói chủ ý tạo hàm ý và người nghe hiểu được ngữ cảnh để giải mã.",
    },
    {
      grade: 9, difficulty: 3, topic: "Đọc hiểu thơ hiện đại",
      question: "Hình ảnh “Đầu súng trăng treo” ở cuối bài thơ “Đồng chí” (Chính Hữu) kết tinh vẻ đẹp nghệ thuật nào?",
      correct: "Sự hòa quyện giữa hiện thực chiến đấu khắc nghiệt (“súng”) và cảm hứng lãng mạn, khát vọng hòa bình (“trăng”)",
      wrong: [
        "Miêu tả thuần túy một hiện tượng thiên văn vào mùa đông",
        "Phê phán sự mệt mỏi của người lính khi đứng gác đêm",
        "Kể lại trận đánh lớn giải phóng thủ đô",
      ],
      explanation: "“Đầu súng trăng treo” là biểu tượng bất hủ vừa chân thực vừa lãng mạn về tình đồng chí và tâm hồn người lính cách mạng.",
    },
    {
      grade: 9, difficulty: 3, topic: "Nghị luận văn học",
      question: "Khi viết bài văn phân tích một tác phẩm truyện, cách triển khai nào thể hiện tư duy nghị luận văn học chuẩn xác nhất?",
      correct: "Kết hợp phân tích giá trị nội dung (chủ đề, nhân vật) với đặc sắc nghệ thuật (cốt truyện, ngôi kể, chi tiết tiêu biểu)",
      wrong: [
        "Kể lại toàn bộ cốt truyện từ đầu đến cuối bằng lời của mình",
        "Chỉ chép lại tiểu sử tác giả và năm xuất bản",
        "Bình luận cảm tính mà không dẫn bất kì chi tiết nào trong văn bản",
      ],
      explanation: "Nghị luận văn học luôn đòi hỏi gắn nội dung tư tưởng với hình thức nghệ thuật và minh chứng bằng dẫn chứng chọn lọc từ tác phẩm.",
    },
  ],

  // =========================================================================
  // 2. TIẾNG ANH (Global Success Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  "tieng-anh": [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Present Simple",
      question: "Choose the correct word: She ___ to school by bike every morning.",
      correct: "goes",
      wrong: ["go", "going", "gone"],
      explanation: "Thì Hiện tại đơn với chủ ngữ ngôi 3 số ít (She): go → goes.",
    },
    {
      grade: 6, difficulty: 1, topic: "Vocabulary – School",
      question: "What does “library” mean in Vietnamese?",
      correct: "thư viện",
      wrong: ["phòng thí nghiệm", "nhà sách", "căng tin"],
      explanation: "Library = thư viện; bookshop = nhà sách; lab = phòng thí nghiệm.",
    },
    {
      grade: 6, difficulty: 1, topic: "Countable & Uncountable",
      question: "There ___ some milk in the fridge.",
      correct: "is",
      wrong: ["are", "am", "be"],
      explanation: "“Milk” là danh từ không đếm được nên dùng “There is”.",
    },
    {
      grade: 6, difficulty: 1, topic: "Present Continuous",
      question: "Look! The children ___ football in the schoolyard.",
      correct: "are playing",
      wrong: ["play", "plays", "played"],
      explanation: "Dấu hiệu “Look!” chỉ hành động đang diễn ra lúc nói → Hiện tại tiếp diễn: are playing.",
    },
    {
      grade: 6, difficulty: 1, topic: "Opposite Adjectives",
      question: "Choose the opposite of “expensive”:",
      correct: "cheap",
      wrong: ["rich", "high", "noisy"],
      explanation: "Expensive (đắt) trái nghĩa với cheap (rẻ).",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Comparatives",
      question: "My brother is ___ than me.",
      correct: "taller",
      wrong: ["tall", "more tall", "tallest"],
      explanation: "Tính từ ngắn “tall” ở dạng so sánh hơn thêm -er → taller.",
    },
    {
      grade: 6, difficulty: 2, topic: "Prepositions of Place",
      question: "The lamp is ___ the sofa and the bookshelf.",
      correct: "between",
      wrong: ["under", "in", "on"],
      explanation: "Cấu trúc “between A and B” diễn tả vị trí ở giữa hai vật.",
    },
    {
      grade: 6, difficulty: 2, topic: "Modal Verbs – Advice",
      question: "We ___ turn off the lights before leaving the classroom to save electricity.",
      correct: "should",
      wrong: ["shouldn't", "mustn't", "don't"],
      explanation: "“Should” dùng để đưa ra lời khuyên nên làm việc tốt.",
    },
    {
      grade: 6, difficulty: 2, topic: "Everyday Communication",
      question: "“How often do you play badminton?” – “___”",
      correct: "Twice a week.",
      wrong: ["For two hours.", "At the park.", "With my sister."],
      explanation: "“How often” hỏi tần suất → trả lời “Twice a week” (hai lần một tuần).",
    },
    {
      grade: 6, difficulty: 2, topic: "First Conditional (Unit 11)",
      question: "If we plant more trees, the air ___ fresher.",
      correct: "will be",
      wrong: ["was", "is being", "would be"],
      explanation: "Câu điều kiện loại 1 (Tiếng Anh 6 Unit 11): If + Present Simple, S + will + V.",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Error Identification (Grade 6)",
      question: "Find the mistake in the sentence: “She don't have any brothers or sisters.”",
      correct: "don't → doesn't",
      wrong: ["have → has", "any → some", "or → and"],
      explanation: "Chủ ngữ “She” ngôi 3 số ít phải dùng trợ động từ “doesn't”; sau doesn't giữ nguyên động từ “have” và dùng “any” trong câu phủ định.",
    },
    {
      grade: 6, difficulty: 3, topic: "Sentence Rewriting (Grade 6)",
      question: "Which sentence has the SAME meaning as: “No river in Viet Nam is longer than the Mekong River”?",
      correct: "The Mekong River is the longest river in Viet Nam.",
      wrong: [
        "The Mekong River is shorter than other rivers in Viet Nam.",
        "The Mekong River is more long than other rivers.",
        "Viet Nam has no long rivers.",
      ],
      explanation: "Chuyển từ so sánh hơn phủ định sang so sánh nhất của tính từ ngắn: long → the longest.",
    },
    {
      grade: 6, difficulty: 3, topic: "Pronunciation (Grade 6)",
      question: "Choose the word whose underlined ‘-s/-es’ ending is pronounced /ɪz/:",
      correct: "watches",
      wrong: ["books", "pens", "lamps"],
      explanation: "Đuôi -es sau âm /tʃ/ (watch) phát âm là /ɪz/; books, lamps là /s/; pens là /z/.",
    },
    {
      grade: 6, difficulty: 3, topic: "Future Possibility (might)",
      question: "Choose the best sentence to express an uncertain future plan:",
      correct: "In the future, robots might help us do the housework.",
      wrong: [
        "In the future, robots might to help us do the housework.",
        "In the future, robots might helping us do the housework.",
        "In the future, robots mights help us do the housework.",
      ],
      explanation: "Động từ khuyết thiếu “might” không chia theo chủ ngữ và theo sau là động từ nguyên mẫu không “to”.",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Past Simple",
      question: "What is the past simple form of the irregular verb “buy”?",
      correct: "bought",
      wrong: ["buyed", "brought", "buied"],
      explanation: "Động từ bất quy tắc: buy – bought – bought (brought là quá khứ của bring).",
    },
    {
      grade: 7, difficulty: 1, topic: "Hobbies",
      question: "My sister enjoys ___ models in her free time.",
      correct: "building",
      wrong: ["build", "to build", "built"],
      explanation: "Sau “enjoy” dùng V-ing → enjoys building.",
    },
    {
      grade: 7, difficulty: 1, topic: "Traffic Vocabulary",
      question: "You must wear a ___ when riding a motorbike or electric bike.",
      correct: "helmet",
      wrong: ["scarf", "ticket", "seatbelt"],
      explanation: "Helmet = mũ bảo hiểm; seatbelt = dây an toàn trên ô tô.",
    },
    {
      grade: 7, difficulty: 1, topic: "Energy Sources",
      question: "Which of the following is a renewable energy source?",
      correct: "Solar energy",
      wrong: ["Coal", "Natural gas", "Oil"],
      explanation: "Năng lượng Mặt Trời (solar energy) là nguồn năng lượng tái tạo; than, dầu, khí đốt không tái tạo.",
    },
    {
      grade: 7, difficulty: 1, topic: "Possessive Pronouns",
      question: "This bicycle is not mine. It is ___.",
      correct: "hers",
      wrong: ["her", "she", "herself"],
      explanation: "Đại từ sở hữu đứng độc lập thay cho “her bicycle” là “hers”.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Comparisons (as...as / different from)",
      question: "Classical music is not ___ exciting as rock music.",
      correct: "as",
      wrong: ["more", "than", "same"],
      explanation: "Cấu trúc so sánh không bằng: not as + adj + as.",
    },
    {
      grade: 7, difficulty: 2, topic: "Connectors (Although / However)",
      question: "___ the film had a silly plot, many people still enjoyed it.",
      correct: "Although",
      wrong: ["However", "Because", "Despite"],
      explanation: "“Although” + mệnh đề (S + V) diễn tả sự tương phản; “Despite” đi với cụm danh từ/V-ing.",
    },
    {
      grade: 7, difficulty: 2, topic: "Past Simple vs Present Simple",
      question: "Last weekend, our class ___ old books to children in mountainous areas.",
      correct: "donated",
      wrong: ["donates", "will donate", "is donating"],
      explanation: "Trạng ngữ “Last weekend” chỉ thời điểm đã qua → thì Quá khứ đơn: donated.",
    },
    {
      grade: 7, difficulty: 2, topic: "Distance Questions (It)",
      question: "___ is it from your house to the nearest bus stop? – About 500 metres.",
      correct: "How far",
      wrong: ["How long", "How often", "How many"],
      explanation: "“How far is it from A to B?” dùng để hỏi khoảng cách địa lí.",
    },
    {
      grade: 7, difficulty: 2, topic: "Word Stress (Grade 7)",
      question: "Which two-syllable word has stress on the SECOND syllable?",
      correct: "begin",
      wrong: ["happy", "teacher", "window"],
      explanation: "“begin” /bɪˈɡɪn/ nhấn âm tiết thứ 2; happy, teacher, window nhấn âm tiết 1.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Sentence Transformation (Grade 7)",
      question: "Rewrite using “However” correctly: “Although he was tired, he finished his homework.”",
      correct: "He was tired; however, he finished his homework.",
      wrong: [
        "However he was tired, he finished his homework.",
        "He was tired, however he finished his homework.",
        "He was tired; although, he finished his homework.",
      ],
      explanation: "“However” là trạng từ liên kết: đứng giữa hai mệnh đề cần dấu chấm phẩy/dấu chấm trước và dấu phẩy sau.",
    },
    {
      grade: 7, difficulty: 3, topic: "Pronunciation ‘-ed’ (Grade 7)",
      question: "Choose the word whose ‘-ed’ ending is pronounced /ɪd/:",
      correct: "decided",
      wrong: ["watched", "played", "cleaned"],
      explanation: "Đuôi -ed sau âm /t/ hoặc /d/ (decide) phát âm là /ɪd/; watched là /t/; played và cleaned là /d/.",
    },
    {
      grade: 7, difficulty: 3, topic: "Comparisons Precision (Grade 7)",
      question: "Choose the grammatically CORRECT sentence:",
      correct: "My taste in music is quite different from yours.",
      wrong: [
        "My taste in music is quite different with you.",
        "My taste in music is the same with yours.",
        "My taste in music is as different as yours.",
      ],
      explanation: "Cấu trúc chuẩn: “different from + N/pronoun” và “the same as” (không dùng with).",
    },
    {
      grade: 7, difficulty: 3, topic: "Used to (Past Habit)",
      question: "Choose the correct negative form of “There used to be a cinema here”:",
      correct: "There didn't use to be a cinema here.",
      wrong: [
        "There didn't used to be a cinema here.",
        "There wasn't use to be a cinema here.",
        "There usedn't being a cinema here.",
      ],
      explanation: "Trong câu phủ định quá khứ với trợ động từ “didn't”, động từ trở về nguyên mẫu: didn't use to.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Leisure Activities",
      question: "Minh is keen ___ playing chess with his grandfather.",
      correct: "on",
      wrong: ["at", "in", "for"],
      explanation: "Cụm tính từ cố định: be keen on + V-ing/N (rất thích làm gì).",
    },
    {
      grade: 8, difficulty: 1, topic: "Natural Disasters",
      question: "A violent tropical storm with very strong winds is called a ___.",
      correct: "typhoon",
      wrong: ["drought", "earthquake", "landslide"],
      explanation: "Typhoon = bão nhiệt đới; drought = hạn hán; earthquake = động đất; landslide = sạt lở đất.",
    },
    {
      grade: 8, difficulty: 1, topic: "Comparative Adverbs",
      question: "Farmers work ___ during the harvest season than at other times.",
      correct: "harder",
      wrong: ["more hard", "hardly", "hardest"],
      explanation: "“Hard” là trạng từ ngắn → so sánh hơn là “harder” (“hardly” nghĩa là hầu như không).",
    },
    {
      grade: 8, difficulty: 1, topic: "Environmental Protection",
      question: "We should ___ plastic bottles instead of throwing them away.",
      correct: "recycle",
      wrong: ["pollute", "waste", "destroy"],
      explanation: "Recycle = tái chế, giúp giảm rác thải nhựa.",
    },
    {
      grade: 8, difficulty: 1, topic: "Articles (Grade 8)",
      question: "The Tay are one of ___ largest ethnic groups in Viet Nam.",
      correct: "the",
      wrong: ["a", "an", "zero article"],
      explanation: "Trước hình thức so sánh nhất (“largest”) bắt buộc dùng mạo từ “the”.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Past Continuous vs Past Simple",
      question: "We ___ dinner when the power suddenly went out.",
      correct: "were having",
      wrong: ["had", "have", "are having"],
      explanation: "Hành động đang diễn ra (Past Continuous: were having) thì hành động khác xen vào (Past Simple: went out).",
    },
    {
      grade: 8, difficulty: 2, topic: "Complex Sentences (Time Clauses)",
      question: "Please call me ___ you arrive at the station.",
      correct: "as soon as",
      wrong: ["during", "because of", "although"],
      explanation: "Liên từ chỉ thời gian “as soon as” (ngay khi) + mệnh đề.",
    },
    {
      grade: 8, difficulty: 2, topic: "Reported Speech (Statements)",
      question: "Nam said, “I am designing a new robot.” → Nam said that he ___ a new robot.",
      correct: "was designing",
      wrong: ["is designing", "designs", "will design"],
      explanation: "Câu tường thuật lùi thì: Present Continuous (am designing) → Past Continuous (was designing).",
    },
    {
      grade: 8, difficulty: 2, topic: "Prepositions of Time (Future)",
      question: "The science exhibition will open ___ 9 a.m. ___ Friday morning.",
      correct: "at / on",
      wrong: ["in / on", "on / at", "at / in"],
      explanation: "Dùng “at” trước giờ cụ thể (at 9 a.m.) và “on” trước thứ/buổi của thứ (on Friday morning).",
    },
    {
      grade: 8, difficulty: 2, topic: "Customs & Traditions",
      question: "In Viet Nam, people have the ___ of visiting relatives during Tet.",
      correct: "custom",
      wrong: ["costume", "customer", "consume"],
      explanation: "Custom = phong tục; costume = trang phục; customer = khách hàng.",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Reported Speech Precision (Grade 8)",
      question: "Choose the correct reported speech for: “We will visit Hue tomorrow,” the students said.",
      correct: "The students said that they would visit Hue the next day.",
      wrong: [
        "The students said that we would visit Hue tomorrow.",
        "The students said that they will visit Hue the next day.",
        "The students told that they would visit Hue the day before.",
      ],
      explanation: "Khi tường thuật: we → they, will → would, tomorrow → the next day / the following day; không dùng “told that” thiếu tân ngữ.",
    },
    {
      grade: 8, difficulty: 3, topic: "Comparative Adverbs Error (Grade 8)",
      question: "Which sentence uses a comparative adverb CORRECTLY?",
      correct: "She speaks English more fluently than she did last year.",
      wrong: [
        "She speaks English fluentlier than she did last year.",
        "She speaks English more fluent than she did last year.",
        "She speaks English most fluently than she did last year.",
      ],
      explanation: "Động từ thường “speaks” cần trạng từ “fluently” (đa âm tiết) → so sánh hơn là “more fluently”.",
    },
    {
      grade: 8, difficulty: 3, topic: "Compound vs Complex Sentences",
      question: "Identify the sentence that is a COMPLEX sentence (containing a dependent clause):",
      correct: "Unless we reduce carbon emissions, global temperatures will keep rising.",
      wrong: [
        "We should plant more trees, and we should save water.",
        "The storm hit the coast, so many flights were cancelled.",
        "Both students and teachers joined the clean-up day.",
      ],
      explanation: "Mệnh đề “Unless we reduce carbon emissions” là mệnh đề phụ thuộc điều kiện → câu phức (complex sentence).",
    },
    {
      grade: 8, difficulty: 3, topic: "Word Form in Context (Grade 8)",
      question: "Modern technology has brought great ___ to rural communities.",
      correct: "convenience",
      wrong: ["convenient", "conveniently", "inconvenient"],
      explanation: "Sau tính từ “great” cần danh từ → convenience (sự tiện lợi).",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Present Perfect",
      question: "I have lived in this neighbourhood ___ 2018.",
      correct: "since",
      wrong: ["for", "in", "during"],
      explanation: "“since” + mốc thời gian (2018) trong thì Hiện tại hoàn thành; “for” + khoảng thời gian.",
    },
    {
      grade: 9, difficulty: 1, topic: "Phrasal Verbs",
      question: "We should ___ the lights when we leave the room.",
      correct: "turn off",
      wrong: ["turn on", "turn up", "turn into"],
      explanation: "Turn off = tắt (thiết bị điện); turn on = bật; turn up = vặn to/xuất hiện.",
    },
    {
      grade: 9, difficulty: 1, topic: "Question Words + to-V",
      question: "Could you tell me where ___ traditional handicrafts in this village?",
      correct: "to buy",
      wrong: ["buying", "buy", "bought"],
      explanation: "Cấu trúc: Wh-word + to-infinitive (where to buy = mua ở đâu).",
    },
    {
      grade: 9, difficulty: 1, topic: "Relative Pronouns",
      question: "The tour guide ___ showed us around Hoi An was very knowledgeable.",
      correct: "who",
      wrong: ["which", "whose", "where"],
      explanation: "Đại từ quan hệ “who” thay cho danh từ chỉ người làm chủ ngữ (“The tour guide”).",
    },
    {
      grade: 9, difficulty: 1, topic: "Phrasal Verbs – Lifestyle",
      question: "To stay healthy, teens should ___ on sugary drinks and fast food.",
      correct: "cut down",
      wrong: ["pass down", "look around", "find out"],
      explanation: "Cut down on = cắt giảm; pass down = truyền lại (nghề truyền thống).",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Double Comparatives",
      question: "The ___ the city becomes, the ___ the traffic jams get.",
      correct: "more crowded / worse",
      wrong: ["crowdeder / badder", "most crowded / worst", "more crowded / badly"],
      explanation: "So sánh kép: The + comparative adj + S + V, the + comparative adj + S + V (bad → worse).",
    },
    {
      grade: 9, difficulty: 2, topic: "Wish Clauses (Present)",
      question: "I wish I ___ enough time to visit all the national parks in Viet Nam.",
      correct: "had",
      wrong: ["have", "will have", "am having"],
      explanation: "Câu ước ở hiện tại: S + wish(es) + S + V(past simple) → had.",
    },
    {
      grade: 9, difficulty: 2, topic: "Reported Yes/No Questions",
      question: "She asked me ___ I had ever been to Ha Long Bay.",
      correct: "whether",
      wrong: ["that", "what", "which"],
      explanation: "Tường thuật câu hỏi Yes/No dùng “if” hoặc “whether” + S + V (lùi thì).",
    },
    {
      grade: 9, difficulty: 2, topic: "Suggest / Recommend",
      question: "The doctor suggested ___ at least eight hours a night before exams.",
      correct: "sleeping",
      wrong: ["to sleep", "slept", "sleep"],
      explanation: "Cấu trúc: suggest + V-ing (hoặc suggest + that + S + (should) + V nguyên mẫu).",
    },
    {
      grade: 9, difficulty: 2, topic: "Relative Clauses (whose)",
      question: "That is the artisan ___ pottery products are exported to many countries.",
      correct: "whose",
      wrong: ["who", "which", "whom"],
      explanation: "“whose + N” biểu thị quan hệ sở hữu (sản phẩm gốm của nghệ nhân đó).",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Non-defining Relative Clauses",
      question: "Choose the sentence with a CORRECT non-defining relative clause:",
      correct: "Ha Long Bay, which is located in Quang Ninh, attracts millions of visitors.",
      wrong: [
        "Ha Long Bay, that is located in Quang Ninh, attracts millions of visitors.",
        "Ha Long Bay which is located in Quang Ninh attracts millions of visitors.",
        "Ha Long Bay, where is located in Quang Ninh, attracts millions of visitors.",
      ],
      explanation: "Mệnh đề quan hệ không xác định đứng sau danh từ riêng phải có dấu phẩy và KHÔNG được dùng “that”; cần chủ ngữ nên dùng “which” (không dùng “where”).",
    },
    {
      grade: 9, difficulty: 3, topic: "Reported Wh-Questions",
      question: "Change into reported speech: “Where did you learn English?” he asked Lan.",
      correct: "He asked Lan where she had learned English.",
      wrong: [
        "He asked Lan where did she learn English.",
        "He asked Lan where she learned English?",
        "He asked Lan if where she had learned English.",
      ],
      explanation: "Câu hỏi tường thuật giữ trật tự khẳng định (không đảo trợ động từ), bỏ dấu hỏi và lùi Past Simple → Past Perfect.",
    },
    {
      grade: 9, difficulty: 3, topic: "Complex Sentence Transformation (Grade 9)",
      question: "Which sentence means the same as: “Although the weather was stormy, the rescue team reached the village”?",
      correct: "Despite the stormy weather, the rescue team reached the village.",
      wrong: [
        "Despite the weather was stormy, the rescue team reached the village.",
        "In spite of it was stormy, the rescue team reached the village.",
        "Because of the stormy weather, the rescue team reached the village.",
      ],
      explanation: "“Despite / In spite of” đi với cụm danh từ (“the stormy weather”), không đi trực tiếp với mệnh đề.",
    },
    {
      grade: 9, difficulty: 3, topic: "Suggest + Subjunctive",
      question: "Choose the grammatically CORRECT sentence:",
      correct: "The teacher recommended that every student check the sources carefully.",
      wrong: [
        "The teacher recommended that every student checks the sources carefully.",
        "The teacher recommended every student checking the sources carefully.",
        "The teacher recommended to check the sources for every student.",
      ],
      explanation: "Cấu trúc giả định lớp 9: recommend/suggest + that + S + (should) + V nguyên mẫu (check, không thêm -s).",
    },
  ],

  // =========================================================================
  // 3. KHOA HỌC TỰ NHIÊN (Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  khtn: [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Đo lường (SI)",
      question: "Đơn vị đo khối lượng cơ bản trong hệ đo lường quốc tế (SI) là:",
      correct: "Kilôgam (kg)",
      wrong: ["Gam (g)", "Niutơn (N)", "Lít (L)"],
      explanation: "Trong hệ SI, đơn vị cơ bản của khối lượng là kilôgam (kg).",
    },
    {
      grade: 6, difficulty: 1, topic: "Sự chuyển thể của chất",
      question: "Ở áp suất tiêu chuẩn, nước tinh khiết sôi ở nhiệt độ bao nhiêu?",
      correct: "100 °C",
      wrong: ["0 °C", "50 °C", "37 °C"],
      explanation: "Ở áp suất khí quyển chuẩn, nước đông đặc ở 0 °C và sôi ở 100 °C.",
    },
    {
      grade: 6, difficulty: 1, topic: "Oxygen và không khí",
      question: "Khí nào chiếm tỉ lệ thể tích lớn nhất trong không khí (khoảng 78%)?",
      correct: "Nitrogen",
      wrong: ["Oxygen", "Carbon dioxide", "Hơi nước"],
      explanation: "Không khí gồm khoảng 78% khí nitrogen, 21% khí oxygen và 1% các khí khác.",
    },
    {
      grade: 6, difficulty: 1, topic: "Tế bào",
      question: "Đơn vị cấu trúc và chức năng cơ bản của mọi cơ thể sống là gì?",
      correct: "Tế bào",
      wrong: ["Mô", "Cơ quan", "Nguyên tử"],
      explanation: "Mọi cơ thể sống từ đơn bào đến đa bào đều được cấu tạo từ tế bào.",
    },
    {
      grade: 6, difficulty: 1, topic: "Lực",
      question: "Dụng cụ dùng để đo độ lớn của lực trong phòng thí nghiệm là:",
      correct: "Lực kế",
      wrong: ["Nhiệt kế", "Cân đồng hồ", "Ống đong"],
      explanation: "Lực kế (thường là lực kế lò xo) đo lực theo đơn vị Niutơn (N).",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Tách chất ra khỏi hỗn hợp",
      question: "Để tách cát không tan ra khỏi nước, phương pháp thích hợp và đơn giản nhất là:",
      correct: "Lọc qua giấy lọc",
      wrong: ["Cô cạn bằng đèn cồn", "Chiết bằng phễu chiết", "Dùng nam châm hút"],
      explanation: "Cát là chất rắn không tan trong nước nên dùng phương pháp lọc giữ cát trên giấy lọc, nước chảy qua.",
    },
    {
      grade: 6, difficulty: 2, topic: "Tế bào thực vật",
      question: "Bào quan nào có ở tế bào thực vật giúp cây thực hiện quang hợp nhưng KHÔNG có ở tế bào động vật?",
      correct: "Lục lạp",
      wrong: ["Nhân tế bào", "Ti thể", "Màng tế bào"],
      explanation: "Lục lạp chứa sắc tố diệp lục hấp thụ năng lượng ánh sáng để quang hợp.",
    },
    {
      grade: 6, difficulty: 2, topic: "Trọng lượng và khối lượng",
      question: "Một hộp sữa có khối lượng $0{,}5\\text{ kg}$ sẽ có trọng lượng xấp xỉ bằng bao nhiêu?",
      correct: "5 N",
      wrong: ["0,5 N", "50 N", "500 N"],
      explanation: "Liên hệ giữa trọng lượng và khối lượng ở lớp 6: $P = 10 \\cdot m = 10 \\cdot 0{,}5 = 5\\text{ N}$.",
    },
    {
      grade: 6, difficulty: 2, topic: "Sự chuyển thể",
      question: "Hiện tượng các giọt nước đọng bên ngoài thành cốc nước đá là do quá trình nào?",
      correct: "Sự ngưng tụ hơi nước trong không khí",
      wrong: ["Nước đá thấm xuyên qua thành cốc", "Sự nóng chảy của thuỷ tinh", "Sự bay hơi của nước trong cốc"],
      explanation: "Hơi nước trong không khí gặp thành cốc lạnh ngưng tụ thành các giọt nước lỏng.",
    },
    {
      grade: 6, difficulty: 2, topic: "Hệ Mặt Trời",
      question: "Hành tinh nào nằm gần Mặt Trời nhất trong Hệ Mặt Trời?",
      correct: "Sao Thuỷ",
      wrong: ["Sao Kim", "Trái Đất", "Sao Hoả"],
      explanation: "Thứ tự 8 hành tinh từ trong ra ngoài: Thuỷ, Kim, Trái Đất, Hoả, Mộc, Thổ, Thiên Vương, Hải Vương.",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Tách hỗn hợp nhiều bước",
      question: "Để tách riêng cả muối ăn và cát từ hỗn hợp khô gồm muối ăn lẫn cát, cần thực hiện đúng thứ tự nào?",
      correct: "Hoà tan vào nước → Lọc lấy cát → Cô cạn nước lọc thu muối ăn",
      wrong: [
        "Cô cạn hỗn hợp → Hoà tan vào nước → Lọc lấy muối",
        "Chiết bằng phễu chiết → Lọc lấy muối → Phơi khô cát",
        "Dùng nam châm hút muối → Rửa sạch cát",
      ],
      explanation: "Muối tan trong nước còn cát không tan: hoà tan rồi lọc giữ lại cát, sau đó cô cạn dung dịch muối thu muối rắn.",
    },
    {
      grade: 6, difficulty: 3, topic: "Lực đàn hồi lò xo",
      question: "Một lò xo có chiều dài tự nhiên $10\\text{ cm}$. Khi treo quả nặng $100\\text{ g}$ lò xo dài $12\\text{ cm}$. Nếu treo quả nặng $250\\text{ g}$ (trong giới hạn đàn hồi), lò xo dài bao nhiêu?",
      correct: "15 cm",
      wrong: ["14 cm", "17 cm", "12,5 cm"],
      explanation: "Độ dãn tỉ lệ thuận với khối lượng: $100\\text{ g}$ dãn $2\\text{ cm}$ → $250\\text{ g}$ dãn $2{,}5 \\cdot 2 = 5\\text{ cm}$. Chiều dài tổng: $10 + 5 = 15\\text{ cm}$.",
    },
    {
      grade: 6, difficulty: 3, topic: "Đa dạng sinh học",
      question: "Điểm khác biệt cơ bản giữa tế bào vi khuẩn (nhân sơ) và tế bào thực vật (nhân thực) là gì?",
      correct: "Tế bào nhân sơ chưa có màng nhân bao bọc vật chất di truyền, còn tế bào nhân thực có nhân hoàn chỉnh có màng nhân",
      wrong: [
        "Tế bào nhân sơ không có màng tế bào và tế bào chất",
        "Tế bào nhân thực không có vật chất di truyền",
        "Tế bào nhân sơ luôn có kích thước lớn hơn tế bào nhân thực",
      ],
      explanation: "Tế bào nhân sơ chỉ có vùng nhân (chưa có màng nhân), còn tế bào nhân thực có nhân được bao bọc bởi màng nhân.",
    },
    {
      grade: 6, difficulty: 3, topic: "Năng lượng và chuyển hoá",
      question: "Khi quạt điện đang quay, phần lớn điện năng đã chuyển hoá thành dạng năng lượng có ích nào và dạng năng lượng hao phí nào?",
      correct: "Có ích: cơ năng (động năng cánh quạt); hao phí: nhiệt năng làm nóng động cơ",
      wrong: [
        "Có ích: nhiệt năng; hao phí: quang năng",
        "Có ích: hoá năng; hao phí: cơ năng",
        "Toàn bộ 100% điện năng biến thành cơ năng không hao phí",
      ],
      explanation: "Mọi thiết bị thực tế đều có hao phí năng lượng; ở quạt điện, mục đích là tạo gió (cơ năng) còn nhiệt tỏa ra là hao phí.",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Nguyên tử",
      question: "Hạt nhân nguyên tử được tạo thành từ những loại hạt nào?",
      correct: "Proton và neutron",
      wrong: ["Proton và electron", "Neutron và electron", "Chỉ có electron"],
      explanation: "Hạt nhân mang điện dương gồm proton (+) và neutron (không mang điện); lớp vỏ gồm các electron (−).",
    },
    {
      grade: 7, difficulty: 1, topic: "Kí hiệu hoá học",
      question: "Kí hiệu hoá học đúng của nguyên tố Calcium là gì?",
      correct: "Ca",
      wrong: ["CA", "ca", "C"],
      explanation: "Kí hiệu hoá học gồm 2 chữ cái thì chữ đầu viết hoa, chữ sau viết thường: Ca (C là Carbon).",
    },
    {
      grade: 7, difficulty: 1, topic: "Tốc độ",
      question: "Công thức tính tốc độ chuyển động $v$ theo quãng đường $s$ và thời gian $t$ là:",
      correct: "v = s / t",
      wrong: ["v = s · t", "v = t / s", "v = s + t"],
      explanation: "Tốc độ bằng quãng đường đi được chia cho thời gian thực hiện quãng đường đó.",
    },
    {
      grade: 7, difficulty: 1, topic: "Âm thanh",
      question: "Âm thanh KHÔNG truyền được trong môi trường nào sau đây?",
      correct: "Chân không",
      wrong: ["Không khí", "Nước", "Thép"],
      explanation: "Sóng âm cần môi trường vật chất (rắn, lỏng, khí) để dao động truyền đi, không truyền qua chân không.",
    },
    {
      grade: 7, difficulty: 1, topic: "Quang hợp",
      question: "Quá trình quang hợp ở cây xanh hấp thụ khí nào và thải ra khí nào?",
      correct: "Hấp thụ carbon dioxide, thải ra oxygen",
      wrong: [
        "Hấp thụ oxygen, thải ra carbon dioxide",
        "Hấp thụ nitrogen, thải ra oxygen",
        "Hấp thụ oxygen, thải ra hơi nước",
      ],
      explanation: "Nước + Carbon dioxide (nhờ ánh sáng và diệp lục) → Glucose + Oxygen.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Tốc độ và đổi đơn vị",
      question: "Một xe đạp đi quãng đường $18\\text{ km}$ trong thời gian $1{,}5\\text{ giờ}$. Tốc độ của xe đạp là:",
      correct: "12 km/h",
      wrong: ["27 km/h", "9 km/h", "15 km/h"],
      explanation: "Áp dụng $v = s / t = 18 / 1{,}5 = 12\\text{ km/h}$.",
    },
    {
      grade: 7, difficulty: 2, topic: "Phản xạ ánh sáng",
      question: "Chiếu một tia sáng tới gương phẳng hợp với pháp tuyến một góc $35^\\circ$. Góc phản xạ bằng bao nhiêu?",
      correct: "35°",
      wrong: ["55°", "70°", "90°"],
      explanation: "Theo định luật phản xạ ánh sáng, góc phản xạ luôn bằng góc tới: $i' = i = 35^\\circ$.",
    },
    {
      grade: 7, difficulty: 2, topic: "Cấu tạo phân tử",
      question: "Công thức hoá học của khí carbon dioxide là gì?",
      correct: "CO₂",
      wrong: ["CO", "C₂O", "O₂"],
      explanation: "Phân tử carbon dioxide gồm 1 nguyên tử C liên kết với 2 nguyên tử O → CO₂.",
    },
    {
      grade: 7, difficulty: 2, topic: "Độ cao của âm",
      question: "Một vật thực hiện được $600$ dao động trong $2\\text{ giây}$. Tần số dao động của vật là:",
      correct: "300 Hz",
      wrong: ["1200 Hz", "600 Hz", "150 Hz"],
      explanation: "Tần số bằng số dao động thực hiện trong 1 giây: $f = 600 / 2 = 300\\text{ Hz}$.",
    },
    {
      grade: 7, difficulty: 2, topic: "Hoá trị",
      question: "Biết O có hoá trị II, hoá trị của nguyên tố Fe trong hợp chất $\\text{Fe}_2\\text{O}_3$ là:",
      correct: "III",
      wrong: ["II", "I", "IV"],
      explanation: "Theo quy tắc hoá trị: $2 \\cdot a = 3 \\cdot \\text{II} \\Rightarrow a = \\text{III}$.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Đổi đơn vị tốc độ & so sánh",
      question: "Vận động viên A chạy với tốc độ $10\\text{ m/s}$, xe đạp B đi với tốc độ $32{,}4\\text{ km/h}$. Nhận xét nào đúng?",
      correct: "Vận động viên A nhanh hơn vì $10\\text{ m/s} = 36\\text{ km/h} > 32{,}4\\text{ km/h}$",
      wrong: [
        "Xe đạp B nhanh hơn vì $32{,}4 > 10$",
        "Cả hai chuyển động với tốc độ bằng nhau",
        "Vận động viên A chậm hơn vì $10\\text{ m/s} = 27{,}8\\text{ km/h}$",
      ],
      explanation: "Đổi đơn vị: $1\\text{ m/s} = 3{,}6\\text{ km/h} \\Rightarrow 10\\text{ m/s} = 36\\text{ km/h} > 32{,}4\\text{ km/h}$.",
    },
    {
      grade: 7, difficulty: 3, topic: "Khối lượng phân tử",
      question: "Cho khối lượng nguyên tử: $\\text{Ca} = 40,\\text{ C} = 12,\\text{ O} = 16\\text{ (amu)}$. Khối lượng phân tử của đá vôi $\\text{CaCO}_3$ là:",
      correct: "100 amu",
      wrong: ["68 amu", "84 amu", "112 amu"],
      explanation: "$\\text{KLPT}(\\text{CaCO}_3) = 40 + 12 + 3 \\cdot 16 = 40 + 12 + 48 = 100\\text{ amu}$.",
    },
    {
      grade: 7, difficulty: 3, topic: "Phản xạ ánh sáng (góc hợp với gương)",
      question: "Một tia sáng tới hợp với mặt gương phẳng một góc $30^\\circ$. Góc tạo bởi tia tới và tia phản xạ bằng bao nhiêu?",
      correct: "120°",
      wrong: ["60°", "30°", "90°"],
      explanation: "Góc tới $i = 90^\\circ - 30^\\circ = 60^\\circ$. Góc phản xạ $i' = 60^\\circ$. Góc giữa tia tới và tia phản xạ là $i + i' = 120^\\circ$.",
    },
    {
      grade: 7, difficulty: 3, topic: "Cấu tạo nguyên tử",
      question: "Một nguyên tử trung hoà về điện có tổng số proton là $11$ và số neutron là $12$. Số electron ở lớp vỏ và khối lượng nguyên tử xấp xỉ là:",
      correct: "11 electron và xấp xỉ 23 amu",
      wrong: [
        "12 electron và xấp xỉ 23 amu",
        "11 electron và xấp xỉ 34 amu",
        "23 electron và xấp xỉ 11 amu",
      ],
      explanation: "Nguyên tử trung hoà nên số $e = \\text{số } p = 11$; khối lượng tập trung ở hạt nhân $\\approx p + n = 11 + 12 = 23\\text{ amu}$.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Thang pH",
      question: "Dung dịch có giá trị $pH < 7$ có môi trường gì?",
      correct: "Acid",
      wrong: ["Base", "Trung tính", "Không xác định"],
      explanation: "Thang pH: $pH < 7$ là acid, $pH = 7$ là trung tính, $pH > 7$ là base.",
    },
    {
      grade: 8, difficulty: 1, topic: "Điện học lớp 8",
      question: "Đơn vị đo cường độ dòng điện là gì?",
      correct: "Ampe (A)",
      wrong: ["Vôn (V)", "Ôm (Ω)", "Oát (W)"],
      explanation: "Cường độ dòng điện đo bằng ampe kế, đơn vị là Ampe (A); hiệu điện thế là Vôn (V).",
    },
    {
      grade: 8, difficulty: 1, topic: "Sinh học cơ thể người",
      question: "Cơ quan chính thực hiện quá trình trao đổi khí giữa cơ thể người với môi trường ngoài là:",
      correct: "Phổi",
      wrong: ["Tim", "Dạ dày", "Thận"],
      explanation: "Tại các phế nang trong phổi, $\\text{O}_2$ khuếch tán vào máu và $\\text{CO}_2$ thải ra ngoài.",
    },
    {
      grade: 8, difficulty: 1, topic: "Vật dẫn điện",
      question: "Chất liệu nào sau đây là chất cách điện tốt ở điều kiện thường?",
      correct: "Nhựa khô",
      wrong: ["Dây đồng", "Thanh nhôm", "Lõi sắt"],
      explanation: "Kim loại dẫn điện tốt; nhựa, cao su, thuỷ tinh, gỗ khô là vật cách điện.",
    },
    {
      grade: 8, difficulty: 1, topic: "Định luật bảo toàn khối lượng",
      question: "Trong một phản ứng hoá học, tổng khối lượng của các chất sản phẩm như thế nào so với tổng khối lượng các chất tham gia?",
      correct: "Bằng nhau",
      wrong: ["Luôn lớn hơn", "Luôn nhỏ hơn", "Giảm đi một nửa"],
      explanation: "Theo định luật bảo toàn khối lượng, tổng khối lượng chất tham gia bằng tổng khối lượng chất sản phẩm.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Khối lượng riêng",
      question: "Một khối sắt có thể tích $2\\text{ dm}^3$ ($0{,}002\\text{ m}^3$) và khối lượng $15{,}6\\text{ kg}$. Khối lượng riêng của sắt là:",
      correct: "7 800 kg/m³",
      wrong: ["780 kg/m³", "3 900 kg/m³", "15 600 kg/m³"],
      explanation: "Áp dụng $D = m / V = 15{,}6 / 0{,}002 = 7\\,800\\text{ kg/m}^3$.",
    },
    {
      grade: 8, difficulty: 2, topic: "Áp suất chất rắn",
      question: "Một vật tạo áp lực $400\\text{ N}$ lên diện tích mặt tiếp xúc $0{,}02\\text{ m}^2$. Áp suất tác dụng lên mặt tiếp xúc là:",
      correct: "20 000 Pa",
      wrong: ["8 Pa", "2 000 Pa", "800 Pa"],
      explanation: "Áp suất $p = F / S = 400 / 0{,}02 = 20\\,000\\text{ N/m}^2 = 20\\,000\\text{ Pa}$.",
    },
    {
      grade: 8, difficulty: 2, topic: "Số mol",
      question: "Số mol của $16\\text{ g}$ khí oxygen ($\\text{O}_2$, biết $M_{\\text{O}_2} = 32\\text{ g/mol}$) là:",
      correct: "0,5 mol",
      wrong: ["1 mol", "2 mol", "0,25 mol"],
      explanation: "Áp dụng $n = m / M = 16 / 32 = 0{,}5\\text{ mol}$.",
    },
    {
      grade: 8, difficulty: 2, topic: "Nồng độ phần trăm",
      question: "Hoà tan $20\\text{ g}$ muối ăn vào $80\\text{ g}$ nước thu được dung dịch có nồng độ phần trăm là:",
      correct: "20%",
      wrong: ["25%", "16%", "80%"],
      explanation: "Khối lượng dung dịch $m_{\\text{dd}} = 20 + 80 = 100\\text{ g} \\Rightarrow C\\% = \\frac{20}{100} \\cdot 100\\% = 20\\%$.",
    },
    {
      grade: 8, difficulty: 2, topic: "Hệ tuần hoàn người",
      question: "Trong cơ thể người, nhóm máu nào về nguyên tắc truyền máu cơ bản có thể truyền hồng cầu cho tất cả các nhóm máu khác (chuyên cho)?",
      correct: "Nhóm máu O",
      wrong: ["Nhóm máu AB", "Nhóm máu A", "Nhóm máu B"],
      explanation: "Hồng cầu nhóm máu O không có kháng nguyên A và B trên bề mặt nên không bị kết dính bởi kháng thể huyết tương người nhận.",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Lực đẩy Ác-si-mét",
      question: "Nhúng chìm hoàn toàn một khối kim loại thể tích $0{,}003\\text{ m}^3$ vào nước có trọng lượng riêng $d = 10\\,000\\text{ N/m}^3$. Lực đẩy Ác-si-mét tác dụng lên khối kim loại là:",
      correct: "30 N",
      wrong: ["3 N", "300 N", "0,3 N"],
      explanation: "Công thức lực đẩy Ác-si-mét: $F_A = d \\cdot V = 10\\,000 \\cdot 0{,}003 = 30\\text{ N}$.",
    },
    {
      grade: 8, difficulty: 3, topic: "Tính theo phương trình hoá học",
      question: "Đốt cháy hoàn toàn $6\\text{ g}$ carbon ($M = 12$) trong khí oxygen dư theo phản ứng $\\text{C} + \\text{O}_2 \\xrightarrow{t^\\circ} \\text{CO}_2$. Khối lượng $\\text{CO}_2$ ($M = 44$) thu được là:",
      correct: "22 g",
      wrong: ["44 g", "11 g", "16 g"],
      explanation: "$n_{\\text{C}} = 6 / 12 = 0{,}5\\text{ mol} \\Rightarrow n_{\\text{CO}_2} = 0{,}5\\text{ mol} \\Rightarrow m_{\\text{CO}_2} = 0{,}5 \\cdot 44 = 22\\text{ g}$.",
    },
    {
      grade: 8, difficulty: 3, topic: "Truyền nhiệt",
      question: "Vì sao ngăn đá của tủ lạnh thường được thiết kế đặt ở phía trên cùng của ngăn mát?",
      correct: "Vì không khí lạnh nặng hơn chìm xuống dưới, không khí nóng nhẹ hơn nổi lên trên tạo dòng đối lưu làm lạnh đều",
      wrong: [
        "Vì nhiệt chỉ truyền từ trên xuống dưới bằng bức xạ nhiệt",
        "Vì kim loại ở phía trên tủ lạnh dẫn điện tốt hơn",
        "Vì hơi nước không bao giờ bay lên phía trên",
      ],
      explanation: "Cơ chế đối lưu nhiệt trong chất khí giúp luân chuyển luồng khí lạnh xuống dưới tự nhiên, tiết kiệm điện năng.",
    },
    {
      grade: 8, difficulty: 3, topic: "Nhận biết dung dịch",
      question: "Chỉ dùng quỳ tím, có thể phân biệt được bộ 3 dung dịch không màu nào sau đây?",
      correct: "HCl, NaOH và NaCl",
      wrong: [
        "HCl, H₂SO₄ và HNO₃",
        "NaOH, KOH và Ba(OH)₂",
        "NaCl, KCl và Na₂SO₄",
      ],
      explanation: "Quỳ tím hoá đỏ trong acid (HCl), hoá xanh trong base (NaOH) và giữ nguyên màu tím trong muối trung tính (NaCl).",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Định luật Ôm",
      question: "Hệ thức đúng của định luật Ôm cho đoạn mạch có điện trở $R$, hiệu điện thế $U$ và cường độ dòng điện $I$ là:",
      correct: "I = U / R",
      wrong: ["I = U · R", "I = R / U", "U = I / R"],
      explanation: "Cường độ dòng điện tỉ lệ thuận với hiệu điện thế và tỉ lệ nghịch với điện trở: $I = U / R$.",
    },
    {
      grade: 9, difficulty: 1, topic: "Công cơ học",
      question: "Đơn vị đo công cơ học trong hệ SI là:",
      correct: "Jun (J)",
      wrong: ["Oát (W)", "Niutơn (N)", "Vôn (V)"],
      explanation: "Công đo bằng Jun (J), công suất đo bằng Oát (W).",
    },
    {
      grade: 9, difficulty: 1, topic: "Di truyền học Mendel",
      question: "Trong các kiểu gen sau, kiểu gen nào là thể dị hợp?",
      correct: "Aa",
      wrong: ["AA", "aa", "BB"],
      explanation: "Thể dị hợp chứa hai allele khác nhau của cùng một gen (Aa); AA, aa, BB là thể đồng hợp.",
    },
    {
      grade: 9, difficulty: 1, topic: "Hoá hữu cơ lớp 9",
      question: "Công thức phân tử của khí methane (thành phần chính của khí thiên nhiên) là:",
      correct: "CH₄",
      wrong: ["C₂H₄", "C₂H₅OH", "CH₃COOH"],
      explanation: "Methane là alkane đơn giản nhất có công thức $\\text{CH}_4$.",
    },
    {
      grade: 9, difficulty: 1, topic: "Quang học lớp 9",
      question: "Hiện tượng tia sáng bị gãy khúc tại mặt phân cách khi truyền xiên góc từ không khí vào nước gọi là:",
      correct: "Hiện tượng khúc xạ ánh sáng",
      wrong: ["Hiện tượng phản xạ toàn phần", "Hiện tượng truyền thẳng", "Hiện tượng nhiễu xạ"],
      explanation: "Khúc xạ ánh sáng xảy ra khi ánh sáng truyền xiên góc qua mặt phân cách hai môi trường trong suốt khác nhau.",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Đoạn mạch nối tiếp",
      question: "Hai điện trở $R_1 = 6\\,\\Omega$ và $R_2 = 12\\,\\Omega$ mắc nối tiếp vào hiệu điện thế $U = 9\\text{ V}$. Cường độ dòng điện chạy qua mạch là:",
      correct: "0,5 A",
      wrong: ["1,5 A", "2 A", "0,75 A"],
      explanation: "$R_{\\text{tđ}} = R_1 + R_2 = 6 + 12 = 18\\,\\Omega \\Rightarrow I = U / R_{\\text{tđ}} = 9 / 18 = 0{,}5\\text{ A}$.",
    },
    {
      grade: 9, difficulty: 2, topic: "Công suất cơ học",
      question: "Một cần cẩu nâng vật nặng $2\\,000\\text{ N}$ lên cao $6\\text{ m}$ trong $10\\text{ giây}$. Công suất của cần cẩu là:",
      correct: "1 200 W",
      wrong: ["12 000 W", "200 W", "120 W"],
      explanation: "Công $A = F \\cdot s = 2\\,000 \\cdot 6 = 12\\,000\\text{ J}$; công suất $P = A / t = 12\\,000 / 10 = 1\\,200\\text{ W}$.",
    },
    {
      grade: 9, difficulty: 2, topic: "Dãy hoạt động hoá học kim loại",
      question: "Kim loại nào sau đây KHÔNG tác dụng với dung dịch $\\text{HCl}$ loãng để giải phóng khí $\\text{H}_2$?",
      correct: "Cu (Đồng)",
      wrong: ["Zn (Kẽm)", "Fe (Sắt)", "Mg (Magie)"],
      explanation: "Cu đứng sau H trong dãy hoạt động hoá học của kim loại nên không đẩy được H ra khỏi dung dịch HCl loãng.",
    },
    {
      grade: 9, difficulty: 2, topic: "Di truyền phân li (Mendel)",
      question: "Ở đậu Hà Lan, hạt vàng (A) trội hoàn toàn so với hạt xanh (a). Phép lai $P: Aa \\times Aa$ cho tỉ lệ kiểu hình ở đời con $F_1$ là:",
      correct: "3 hạt vàng : 1 hạt xanh",
      wrong: ["1 hạt vàng : 1 hạt xanh", "100% hạt vàng", "1 hạt vàng : 3 hạt xanh"],
      explanation: "$Aa \\times Aa \\to 1\\,AA : 2\\,Aa : 1\\,aa$, suy ra 3 kiểu hình trội (vàng) : 1 kiểu hình lặn (xanh).",
    },
    {
      grade: 9, difficulty: 2, topic: "Ethylic alcohol & Acetic acid",
      question: "Chất nào sau đây vừa làm đổi màu quỳ tím sang đỏ, vừa tác dụng với $\\text{CaCO}_3$ giải phóng khí $\\text{CO}_2$?",
      correct: "CH₃COOH (Acetic acid)",
      wrong: ["C₂H₅OH (Ethylic alcohol)", "C₆H₁₂O₆ (Glucose)", "CH₄ (Methane)"],
      explanation: "Acetic acid có tính acid nên làm quỳ tím hoá đỏ và tác dụng với muối carbonate sinh khí $\\text{CO}_2$.",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Đoạn mạch song song & Công suất điện",
      question: "Hai điện trở $R_1 = 6\\,\\Omega$ và $R_2 = 3\\,\\Omega$ mắc song song vào hiệu điện thế $U = 6\\text{ V}$. Công suất tiêu thụ toàn mạch là:",
      correct: "18 W",
      wrong: ["4 W", "12 W", "9 W"],
      explanation: "$R_{\\text{tđ}} = \\frac{6 \\cdot 3}{6 + 3} = 2\\,\\Omega \\Rightarrow P = \\frac{U^2}{R_{\\text{tđ}}} = \\frac{36}{2} = 18\\text{ W}$.",
    },
    {
      grade: 9, difficulty: 3, topic: "Cơ năng (Động năng – Thế năng)",
      question: "Một vật khối lượng $2\\text{ kg}$ chuyển động với tốc độ $4\\text{ m/s}$. Động năng của vật bằng bao nhiêu?",
      correct: "16 J",
      wrong: ["8 J", "32 J", "4 J"],
      explanation: "Áp dụng công thức động năng: $W_đ = \\frac{1}{2} m v^2 = \\frac{1}{2} \\cdot 2 \\cdot 4^2 = 16\\text{ J}$.",
    },
    {
      grade: 9, difficulty: 3, topic: "Nguyên tắc bổ sung DNA",
      question: "Một đoạn mạch đơn của phân tử DNA có trình tự nucleotide là `– A – T – G – C – A –`. Trình tự mạch bổ sung tương ứng là:",
      correct: "– T – A – C – G – T –",
      wrong: [
        "– U – A – C – G – U –",
        "– A – T – G – C – A –",
        "– G – C – T – A – G –",
      ],
      explanation: "Trong DNA, A liên kết bổ sung với T và G liên kết bổ sung với C (U chỉ có ở RNA).",
    },
    {
      grade: 9, difficulty: 3, topic: "Hoá hữu cơ vận dụng",
      question: "Đốt cháy hoàn toàn $0{,}2\\text{ mol}$ ethylene ($\\text{C}_2\\text{H}_4$) cần bao nhiêu mol khí $\\text{O}_2$? (PT: $\\text{C}_2\\text{H}_4 + 3\\text{O}_2 \\to 2\\text{CO}_2 + 2\\text{H}_2\\text{O}$)",
      correct: "0,6 mol",
      wrong: ["0,4 mol", "0,2 mol", "0,8 mol"],
      explanation: "Theo hệ số phương trình, $n_{\\text{O}_2} = 3 \\cdot n_{\\text{C}_2\\text{H}_4} = 3 \\cdot 0{,}2 = 0{,}6\\text{ mol}$.",
    },
  ],

  // =========================================================================
  // 4. LỊCH SỬ VÀ ĐỊA LÍ (Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  "lich-su-dia-ly": [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Lịch sử 6 – Dựng nước",
      question: "Nhà nước đầu tiên của người Việt cổ là nhà nước nào?",
      correct: "Văn Lang",
      wrong: ["Âu Lạc", "Đại Việt", "Đại Cồ Việt"],
      explanation: "Nhà nước Văn Lang ra đời khoảng thế kỉ VII TCN do các Vua Hùng đứng đầu.",
    },
    {
      grade: 6, difficulty: 1, topic: "Lịch sử 6 – Bắc thuộc",
      question: "Chiến thắng trên sông Bạch Đằng năm 938 do ai lãnh đạo?",
      correct: "Ngô Quyền",
      wrong: ["Lý Thường Kiệt", "Trần Hưng Đạo", "Lê Lợi"],
      explanation: "Ngô Quyền đánh tan quân Nam Hán năm 938, chấm dứt hơn 1000 năm Bắc thuộc.",
    },
    {
      grade: 6, difficulty: 1, topic: "Lịch sử 6 – Khởi nghĩa",
      question: "Năm 40, Hai Bà Trưng phất cờ khởi nghĩa chống lại ách đô hộ của triều đại nào?",
      correct: "Nhà Đông Hán",
      wrong: ["Nhà Tống", "Nhà Minh", "Nhà Thanh"],
      explanation: "Hai Bà Trưng khởi nghĩa tại Hát Môn năm 40 chống lại nhà Đông Hán.",
    },
    {
      grade: 6, difficulty: 1, topic: "Địa lí 6 – Trái Đất",
      question: "Đường xích đạo (vĩ tuyến $0^\\circ$) chia Trái Đất thành hai phần nào?",
      correct: "Bán cầu Bắc và bán cầu Nam",
      wrong: ["Bán cầu Đông và bán cầu Tây", "Năm châu lục", "Bốn đại dương"],
      explanation: "Xích đạo là vòng tròn vĩ tuyến lớn nhất, chia Trái Đất thành nửa cầu Bắc và nửa cầu Nam.",
    },
    {
      grade: 6, difficulty: 1, topic: "Địa lí 6 – Chuyển động Trái Đất",
      question: "Trái Đất tự quay quanh trục một vòng hết khoảng bao lâu?",
      correct: "24 giờ",
      wrong: ["12 giờ", "365 ngày", "30 ngày"],
      explanation: "Một vòng tự quay quanh trục của Trái Đất tạo ra một ngày đêm dài khoảng 24 giờ.",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Địa lí 6 – Tỉ lệ bản đồ",
      question: "Trên bản đồ tỉ lệ $1 : 100\\,000$, khoảng cách giữa hai điểm là $5\\text{ cm}$. Khoảng cách thực tế giữa hai điểm đó là:",
      correct: "5 km",
      wrong: ["500 m", "50 km", "0,5 km"],
      explanation: "$5\\text{ cm} \\times 100\\,000 = 500\\,000\\text{ cm} = 5\\,000\\text{ m} = 5\\text{ km}$.",
    },
    {
      grade: 6, difficulty: 2, topic: "Lịch sử 6 – Cổ đại phương Đông",
      question: "Nền văn minh Ai Cập cổ đại hình thành và phát triển dọc theo lưu vực con sông lớn nào?",
      correct: "Sông Nin",
      wrong: ["Sông Ấn", "Sông Hoàng Hà", "Sông Ti-grơ"],
      explanation: "Sông Nin bồi đắp phù sa màu mỡ, tạo điều kiện cho nền nông nghiệp và văn minh Ai Cập cổ đại phát triển.",
    },
    {
      grade: 6, difficulty: 2, topic: "Lịch sử 6 – Tính thời gian",
      question: "Sự kiện khởi nghĩa Hai Bà Trưng năm 40 thuộc thế kỉ nào?",
      correct: "Thế kỉ I",
      wrong: ["Thế kỉ IV", "Thế kỉ I TCN", "Thế kỉ II"],
      explanation: "Các năm từ năm 1 đến năm 100 sau Công nguyên thuộc thế kỉ I.",
    },
    {
      grade: 6, difficulty: 2, topic: "Địa lí 6 – Khí hậu",
      question: "Hệ quả trực tiếp của chuyển động Trái Đất quay quanh Mặt Trời (với trục nghiêng không đổi) là gì?",
      correct: "Sinh ra các mùa trong năm và hiện tượng ngày đêm dài ngắn theo mùa",
      wrong: [
        "Sinh ra hiện tượng ngày đêm luân phiên hằng ngày",
        "Làm lệch hướng chuyển động của gió trên bề mặt đất",
        "Tạo ra thuỷ triều lên xuống hai lần một ngày",
      ],
      explanation: "Tự quay quanh trục sinh ra ngày đêm luân phiên; quay quanh Mặt Trời với trục nghiêng sinh ra các mùa.",
    },
    {
      grade: 6, difficulty: 2, topic: "Lịch sử 6 – Văn hoá cổ đại VN",
      question: "Văn hoá Óc Eo là nền văn hoá rực rỡ gắn liền với vương quốc cổ nào ở Nam Bộ?",
      correct: "Vương quốc Phù Nam",
      wrong: ["Vương quốc Champa", "Nước Âu Lạc", "Nước Đại Cồ Việt"],
      explanation: "Phù Nam là vương quốc cổ phát triển mạnh ở hạ lưu sông Mê Công với thương cảng Óc Eo.",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Lịch sử 6 – Tính khoảng cách thời gian",
      question: "Nhà nước Âu Lạc thành lập khoảng năm 208 TCN; chiến thắng Bạch Đằng diễn ra năm 938. Hai sự kiện cách nhau khoảng bao nhiêu năm?",
      correct: "1 146 năm",
      wrong: ["730 năm", "938 năm", "1 046 năm"],
      explanation: "Giữa một mốc TCN và một mốc sau Công nguyên, ta cộng hai trị số (khoảng $208 + 938 = 1\\,146$ năm theo quy ước học tập THCS).",
    },
    {
      grade: 6, difficulty: 3, topic: "Địa lí 6 – Múi giờ",
      question: "Khi ở kinh tuyến gốc (múi giờ 0 – Luân Đôn) đang là 12 giờ trưa, thì ở Việt Nam (múi giờ số 7, phía Đông) đang là mấy giờ?",
      correct: "19 giờ cùng ngày",
      wrong: ["5 giờ sáng cùng ngày", "7 giờ sáng hôm sau", "17 giờ cùng ngày"],
      explanation: "Phía Đông có giờ sớm hơn: $12 + 7 = 19$ giờ cùng ngày.",
    },
    {
      grade: 6, difficulty: 3, topic: "Lịch sử 6 – Ý nghĩa lịch sử",
      question: "Ý nghĩa lịch sử to lớn nhất của chiến thắng Bạch Đằng năm 938 là gì?",
      correct: "Chấm dứt vĩnh viễn hơn một nghìn năm Bắc thuộc, mở ra kỉ nguyên độc lập tự chủ lâu dài",
      wrong: [
        "Mở đầu thời kì dựng nước của các Vua Hùng",
        "Đánh bại hoàn toàn quân xâm lược Mông – Nguyên",
        "Dời kinh đô từ Hoa Lư ra thành Đại La",
      ],
      explanation: "Chiến thắng Bạch Đằng (938) khẳng định nền độc lập hoàn toàn của dân tộc Việt Nam.",
    },
    {
      grade: 6, difficulty: 3, topic: "Địa lí 6 – Nội lực & Ngoại lực",
      question: "Nhận định nào đúng về mối quan hệ giữa nội lực và ngoại lực trong việc hình thành địa hình bề mặt Trái Đất?",
      correct: "Tác động đồng thời nhưng đối nghịch: nội lực nâng cao, tạo gồ ghề; ngoại lực bào mòn, san bằng",
      wrong: [
        "Nội lực chỉ hoạt động ở đại dương còn ngoại lực chỉ hoạt động ở đất liền",
        "Nội lực luôn san bằng núi cao còn ngoại lực đẩy núi lên cao",
        "Ngoại lực ngừng hoạt động khi nội lực xảy ra",
      ],
      explanation: "Địa hình bề mặt Trái Đất là kết quả tác động đồng thời, đối lập của cả nội lực và ngoại lực.",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Lịch sử 7 – Nhà Lý",
      question: "Năm 1010, vua Lý Công Uẩn ban Chiếu dời đô, chuyển kinh đô từ Hoa Lư về đâu?",
      correct: "Thăng Long (Đại La)",
      wrong: ["Cổ Loa", "Phú Xuân", "Tây Đô"],
      explanation: "Lý Công Uẩn chọn thành Đại La ở trung tâm đồng bằng rộng lớn và đổi tên là Thăng Long.",
    },
    {
      grade: 7, difficulty: 1, topic: "Địa lí 7 – Các châu lục",
      question: "Châu lục nào có diện tích lớn nhất thế giới?",
      correct: "Châu Á",
      wrong: ["Châu Phi", "Châu Mỹ", "Châu Âu"],
      explanation: "Châu Á rộng khoảng 44,4 triệu km², là châu lục lớn nhất và đông dân nhất thế giới.",
    },
    {
      grade: 7, difficulty: 1, topic: "Lịch sử 7 – Nhà Trần",
      question: "Trong thế kỉ XIII, quân dân nhà Trần đã ba lần đánh thắng quân xâm lược nào?",
      correct: "Quân Mông – Nguyên",
      wrong: ["Quân Tống", "Quân Minh", "Quân Thanh"],
      explanation: "Nhà Trần ba lần đại thắng quân Mông – Nguyên vào các năm 1258, 1285 và 1287–1288.",
    },
    {
      grade: 7, difficulty: 1, topic: "Địa lí 7 – Đại dương",
      question: "Đại dương lớn nhất trên Trái Đất là đại dương nào?",
      correct: "Thái Bình Dương",
      wrong: ["Đại Tây Dương", "Ấn Độ Dương", "Bắc Băng Dương"],
      explanation: "Thái Bình Dương chiếm gần một nửa tổng diện tích các đại dương trên thế giới.",
    },
    {
      grade: 7, difficulty: 1, topic: "Lịch sử 7 – Khởi nghĩa Lam Sơn",
      question: "Ai là người dựng cờ khởi nghĩa Lam Sơn (1418) chống quân Minh xâm lược?",
      correct: "Lê Lợi",
      wrong: ["Đinh Bộ Lĩnh", "Trần Quốc Tuấn", "Quang Trung"],
      explanation: "Lê Lợi cùng Nguyễn Trãi và nghĩa quân Lam Sơn lãnh đạo cuộc khởi nghĩa thắng lợi năm 1427.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Lịch sử 7 – Kháng chiến chống Tống",
      question: "Phòng tuyến sông Như Nguyệt năm 1077 của Lý Thường Kiệt gắn liền với bài thơ thần nào?",
      correct: "Nam quốc sơn hà",
      wrong: ["Bình Ngô đại cáo", "Hịch tướng sĩ", "Cáo bệnh bảo mọi người"],
      explanation: "Bài thơ “Nam quốc sơn hà” khẳng định chủ quyền lãnh thổ, cổ vũ tinh thần quân dân nhà Lý đánh tan quân Tống.",
    },
    {
      grade: 7, difficulty: 2, topic: "Lịch sử 7 – Văn hoá Phục hưng",
      question: "Phong trào Văn hoá Phục hưng (thế kỉ XIV – XVII) ở Tây Âu khởi đầu từ quốc gia nào?",
      correct: "I-ta-li-a (Ý)",
      wrong: ["Anh", "Đức", "Nga"],
      explanation: "I-ta-li-a là quê hương của phong trào Văn hoá Phục hưng với các danh nhân như Leonardo da Vinci, Michelangelo.",
    },
    {
      grade: 7, difficulty: 2, topic: "Địa lí 7 – Châu Phi",
      question: "Hoang mạc nhiệt đới lớn nhất thế giới nằm ở phía Bắc châu Phi là hoang mạc nào?",
      correct: "Xa-ha-ra (Sahara)",
      wrong: ["Gô-bi", "A-ta-ca-ma", "Ca-la-ha-ri"],
      explanation: "Hoang mạc Sahara rộng hơn 9 triệu km² ở Bắc Phi.",
    },
    {
      grade: 7, difficulty: 2, topic: "Lịch sử 7 – Nhà Lê sơ",
      question: "Bộ luật thành văn nổi tiếng được ban hành dưới thời vua Lê Thánh Tông là:",
      correct: "Quốc triều hình luật (Luật Hồng Đức)",
      wrong: ["Hình thư", "Hoàng Việt luật lệ (Luật Gia Long)", "Chiếu dời đô"],
      explanation: "Bộ luật Hồng Đức có nhiều điều khoản tiến bộ bảo vệ quyền lợi phụ nữ và chủ quyền quốc gia.",
    },
    {
      grade: 7, difficulty: 2, topic: "Địa lí 7 – Châu Mỹ",
      question: "Rừng rậm nhiệt đới lớn nhất hành tinh, được ví như “lá phổi xanh của Trái Đất”, nằm ở lưu vực sông nào?",
      correct: "Sông A-ma-dôn (Nam Mỹ)",
      wrong: ["Sông Mi-xi-xi-pi (Bắc Mỹ)", "Sông Nin (Châu Phi)", "Sông Đa-nuýp (Châu Âu)"],
      explanation: "Đồng bằng A-ma-dôn ở Nam Mỹ có diện tích rừng mưa nhiệt đới lớn nhất thế giới.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Lịch sử 7 – Nghệ thuật quân sự nhà Trần",
      question: "Kế sách chiến lược độc đáo mà nhà Trần áp dụng xuyên suốt cả ba lần kháng chiến chống Mông – Nguyên là gì?",
      correct: "“Vườn không nhà trống”, tránh thế giặc mạnh ban đầu rồi phản công quyết liệt khi giặc suy yếu",
      wrong: [
        "Cố thủ toàn bộ lực lượng trong kinh thành Thăng Long từ đầu đến cuối",
        "Đem toàn quân đánh thẳng sang kinh đô địch trước khi địch tiến vào",
        "Cầu hoà cắt đất để giữ yên biên giới phía Bắc",
      ],
      explanation: "Chiến thuật “vườn không nhà trống” triệt tiêu nguồn lương thực của quân Mông – Nguyên, tạo thời cơ phản công tại Đông Bộ Đầu, Chương Dương, Hàm Tử, Bạch Đằng.",
    },
    {
      grade: 7, difficulty: 3, topic: "Địa lí 7 – Phân hoá khí hậu châu Á",
      question: "Nguyên nhân chủ yếu làm cho khí hậu châu Á phân hoá vô cùng đa dạng thành nhiều đới và nhiều kiểu là gì?",
      correct: "Lãnh thổ trải dài từ vùng cực Bắc đến gần Xích đạo, diện tích rộng lớn và địa hình núi cao chia cắt mạnh",
      wrong: [
        "Châu Á nằm hoàn toàn trong đới nóng quanh năm",
        "Châu Á không tiếp giáp với bất kì đại dương nào",
        "Châu Á có địa hình hoàn toàn là đồng bằng thấp phẳng",
      ],
      explanation: "Vị trí trải rộng nhiều vĩ độ + kích thước lục địa đồ sộ + các dãy núi cao chắn gió tạo nên sự phân hoá đa dạng bậc nhất thế giới.",
    },
    {
      grade: 7, difficulty: 3, topic: "Lịch sử 7 – Phát kiến địa lí",
      question: "Hệ quả tích cực mang tính toàn cầu của các cuộc phát kiến địa lí cuối thế kỉ XV – đầu thế kỉ XVI là gì?",
      correct: "Mở rộng hiểu biết về Trái Đất, thúc đẩy giao lưu kinh tế – văn hoá giữa các châu lục và thương mại thế giới",
      wrong: [
        "Chấm dứt hoàn toàn chế độ thuộc địa trên toàn thế giới",
        "Giúp người bản địa châu Mỹ giữ nguyên vương quốc cổ đại không bị xâm chiếm",
        "Làm suy tàn toàn bộ ngành hàng hải Tây Âu",
      ],
      explanation: "Bên cạnh mặt trái là nảy sinh chủ nghĩa thực dân và buôn bán nô lệ, phát kiến địa lí đã kết nối thị trường thế giới và mở rộng tri thức địa lí.",
    },
    {
      grade: 7, difficulty: 3, topic: "Lịch sử 7 – So sánh Lý và Trần",
      question: "Điểm giống nhau nổi bật về giáo dục và văn hoá dưới thời Lý – Trần là gì?",
      correct: "Đều coi trọng Nho học, tổ chức khoa cử tuyển chọn nhân tài và Phật giáo phát triển gắn với đời sống dân tộc",
      wrong: [
        "Đều cấm hoàn toàn việc mở trường học và thi cử",
        "Đều đặt kinh đô tại Phú Xuân (Huế)",
        "Đều xoá bỏ chữ Hán để chỉ dùng chữ Quốc ngữ",
      ],
      explanation: "Thời Lý dựng Văn Miếu – Quốc Tử Giám mở khoa thi đầu tiên (1075), thời Trần tiếp tục mở rộng giáo dục và phát triển Thiền phái Trúc Lâm Yên Tử.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Lịch sử 8 – Phong trào Tây Sơn",
      question: "Năm 1789, vua Quang Trung đại phá 29 vạn quân Thanh trong chiến thắng lịch sử nào?",
      correct: "Ngọc Hồi – Đống Đa",
      wrong: ["Rạch Gầm – Xoài Mút", "Chi Lăng – Xương Giang", "Bạch Đằng"],
      explanation: "Tết Kỷ Dậu năm 1789, nghĩa quân Tây Sơn dưới sự chỉ huy của Quang Trung đại phá quân Thanh tại Ngọc Hồi – Đống Đa.",
    },
    {
      grade: 8, difficulty: 1, topic: "Địa lí 8 – Vị trí địa lí VN",
      question: "Điểm cực Bắc trên đất liền của nước ta thuộc địa danh nổi tiếng nào?",
      correct: "Lũng Cú",
      wrong: ["Đất Mũi (Cà Mau)", "Mũi Đôi", "A Pa Chải"],
      explanation: "Cực Bắc ở Lũng Cú, cực Nam ở Đất Mũi, cực Tây ở A Pa Chải, cực Đông ở Mũi Đôi.",
    },
    {
      grade: 8, difficulty: 1, topic: "Địa lí 8 – Biển đảo VN",
      question: "Hai quần đảo xa bờ thuộc chủ quyền thiêng liêng của Việt Nam trên Biển Đông là:",
      correct: "Hoàng Sa và Trường Sa",
      wrong: ["Phú Quốc và Côn Đảo", "Cát Bà và Bạch Long Vĩ", "Lý Sơn và Phú Quý"],
      explanation: "Quần đảo Hoàng Sa (Đà Nẵng) và quần đảo Trường Sa (Khánh Hoà) là bộ phận lãnh thổ không thể tách rời của Việt Nam.",
    },
    {
      grade: 8, difficulty: 1, topic: "Lịch sử 8 – Pháp xâm lược",
      question: "Ngày 1/9/1858, liên quân Pháp – Tây Ban Nha nổ súng xâm lược Việt Nam tại địa điểm đầu tiên nào?",
      correct: "Bán đảo Sơn Trà (Đà Nẵng)",
      wrong: ["Gia Định", "Hà Nội", "Cửa biển Thuận An"],
      explanation: "Pháp chọn Đà Nẵng làm điểm tấn công đầu tiên nhằm đánh nhanh thắng nhanh ra kinh đô Huế nhưng bị chặn đứng.",
    },
    {
      grade: 8, difficulty: 1, topic: "Lịch sử 8 – Cách mạng công nghiệp",
      question: "Cách mạng công nghiệp lần thứ nhất (nửa sau thế kỉ XVIII) khởi phát đầu tiên ở quốc gia nào?",
      correct: "Nước Anh",
      wrong: ["Nước Pháp", "Nước Đức", "Nhật Bản"],
      explanation: "Cách mạng công nghiệp bắt đầu ở Anh từ ngành dệt với phát minh máy kéo sợi Gien-ni và máy hơi nước của Giêm Oát.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Địa lí 8 – Khí hậu Việt Nam",
      question: "Đặc điểm chung nổi bật nhất của khí hậu Việt Nam là gì?",
      correct: "Nhiệt đới ẩm gió mùa, có sự phân hoá theo Bắc – Nam, Đông – Tây và theo độ cao",
      wrong: [
        "Ôn đới hải dương quanh năm mát mẻ đồng đều",
        "Hoang mạc khô hạn ít mưa trên toàn lãnh thổ",
        "Hàn đới lạnh giá quanh năm ở miền Bắc",
      ],
      explanation: "Nằm trong vùng nội chí tuyến và tiếp giáp Biển Đông rộng lớn nên nước ta mang tính chất nhiệt đới ẩm gió mùa rõ rệt.",
    },
    {
      grade: 8, difficulty: 2, topic: "Lịch sử 8 – Cách mạng tư sản Pháp",
      question: "Sự kiện ngày 14/7/1789 mở đầu Cách mạng tư sản Pháp là sự kiện nào?",
      correct: "Quần chúng nhân dân Pa-ri tấn công chiếm pháo đài – nhà tù Ba-xti",
      wrong: [
        "Kí kết Tuyên ngôn Độc lập của 13 thuộc địa Bắc Mỹ",
        "Giêm Oát phát minh ra máy hơi nước",
        "Na-pô-lê-ông lên ngôi Hoàng đế",
      ],
      explanation: "Ngày 14/7 trở thành ngày Quốc khánh nước Cộng hoà Pháp.",
    },
    {
      grade: 8, difficulty: 2, topic: "Địa lí 8 – Địa hình Việt Nam",
      question: "Đỉnh núi cao nhất Việt Nam ($3\\,143\\text{ m}$), mệnh danh là “nóc nhà Đông Dương”, là đỉnh núi nào?",
      correct: "Phan-xi-păng (dãy Hoàng Liên Sơn)",
      wrong: ["Ngọc Linh", "Bà Đen", "Bạch Mã"],
      explanation: "Đỉnh Phan-xi-păng nằm trên dãy Hoàng Liên Sơn thuộc vùng núi Tây Bắc.",
    },
    {
      grade: 8, difficulty: 2, topic: "Lịch sử 8 – Phong trào Cần Vương",
      question: "Phong trào Cần Vương (1885–1896) bùng nổ gắn liền với tên tuổi vị vua yêu nước nào?",
      correct: "Vua Hàm Nghi",
      wrong: ["Vua Gia Long", "Vua Tự Đức", "Vua Bảo Đại"],
      explanation: "Tôn Thất Thuyết nhân danh vua Hàm Nghi ra Chiếu Cần Vương kêu gọi văn thân, sĩ phu và nhân dân đứng lên chống Pháp.",
    },
    {
      grade: 8, difficulty: 2, topic: "Địa lí 8 – Sông ngòi VN",
      question: "Vì sao chế độ nước sông ngòi Việt Nam chia thành hai mùa (mùa lũ và mùa cạn) rõ rệt?",
      correct: "Vì phụ thuộc trực tiếp vào chế độ mưa theo mùa của khí hậu gió mùa",
      wrong: [
        "Vì toàn bộ sông ở nước ta đều bắt nguồn từ băng tan ở đỉnh núi",
        "Vì nước ta không có hồ tự nhiên",
        "Vì lượng mưa phân bố hoàn toàn đều suốt 12 tháng",
      ],
      explanation: "Sông ngòi nước ta chủ yếu do nước mưa cung cấp nên mùa lũ trùng với mùa mưa và mùa cạn trùng với mùa khô.",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Lịch sử 8 – Ý nghĩa phong trào Tây Sơn",
      question: "Đóng góp lịch sử mang tầm vóc dân tộc lớn nhất của phong trào Tây Sơn cuối thế kỉ XVIII là gì?",
      correct: "Lật đổ các tập đoàn phong kiến chia cắt Đàng Trong – Đàng Ngoài, đặt nền tảng thống nhất đất nước và đánh tan quân Xiêm, quân Thanh",
      wrong: [
        "Kí hiệp ước cắt đất cầu hoà với thực dân phương Tây",
        "Duy trì ranh giới sông Gianh chia đôi đất nước lâu dài",
        "Mở đầu cuộc cách mạng công nghiệp nặng ở Đông Nam Á",
      ],
      explanation: "Phong trào Tây Sơn vừa hoàn thành sứ mệnh xoá bỏ cục diện chia cắt Trịnh – Nguyễn, vừa bảo vệ vững chắc nền độc lập dân tộc.",
    },
    {
      grade: 8, difficulty: 3, topic: "Địa lí 8 – Phân hoá khí hậu Bắc – Nam",
      question: "Ranh giới địa hình tự nhiên chủ yếu tạo nên sự khác biệt rõ rệt giữa miền khí hậu phía Bắc (có mùa đông lạnh) và phía Nam (nóng quanh năm) là:",
      correct: "Dãy núi Bạch Mã (khoảng vĩ tuyến 16°B)",
      wrong: ["Dãy Hoàng Liên Sơn", "Sông Hồng", "Đèo Cả"],
      explanation: "Dãy Bạch Mã đâm ngang ra biển chắn gió mùa Đông Bắc suy yếu, tạo ranh giới khí hậu Bắc – Nam rõ nét.",
    },
    {
      grade: 8, difficulty: 3, topic: "Lịch sử 8 – Khởi nghĩa Yên Thế vs Cần Vương",
      question: "Điểm khác biệt cơ bản của khởi nghĩa Yên Thế (1884–1913) so với các cuộc khởi nghĩa trong phong trào Cần Vương là gì?",
      correct: "Do nông dân (Hoàng Hoa Thám) lãnh đạo, mục tiêu tự vệ giữ đất giữ làng, không chịu chi phối bởi tư tưởng trung quân Cần Vương",
      wrong: [
        "Diễn ra trong thời gian rất ngắn chỉ vài tháng",
        "Do các quan lại triều Nguyễn ở kinh đô Huế trực tiếp chỉ huy",
        "Nhằm mục tiêu lập lại ngai vàng cho vua Hàm Nghi",
      ],
      explanation: "Khởi nghĩa Yên Thế là phong trào tự phát bền bỉ gần 30 năm của nông dân chống chính sách bình định, cướp đất của Pháp.",
    },
    {
      grade: 8, difficulty: 3, topic: "Địa lí 8 – Biển Đông & Khí hậu",
      question: "Biển Đông có tác động quyết định như thế nào khiến khí hậu Việt Nam không bị khô hạn như nhiều nước cùng vĩ độ ở Tây Á hay Bắc Phi?",
      correct: "Cung cấp nguồn ẩm dồi dào cho các khối khí đi qua biển, mang lại lượng mưa lớn và điều hoà nhiệt độ",
      wrong: [
        "Ngăn cản hoàn toàn mọi cơn bão đi vào đất liền",
        "Làm nhiệt độ trung bình năm ở miền Nam giảm xuống dưới 10 °C",
        "Hút hết hơi nước từ đất liền ra ngoài khơi",
      ],
      explanation: "Các khối khí gió mùa khi qua Biển Đông được bổ sung hơi ẩm, giúp thiên nhiên nước ta xanh tươi, giàu sức sống.",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Lịch sử 9 – Cách mạng tháng Tám",
      question: "Ngày Quốc khánh nước Việt Nam Dân chủ Cộng hoà là ngày tháng năm nào?",
      correct: "2/9/1945",
      wrong: ["30/4/1975", "19/8/1945", "7/5/1954"],
      explanation: "Ngày 2/9/1945, tại quảng trường Ba Đình (Hà Nội), Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập.",
    },
    {
      grade: 9, difficulty: 1, topic: "Lịch sử 9 – Kháng chiến chống Pháp",
      question: "Chiến thắng lịch sử Điện Biên Phủ kết thúc thắng lợi vào năm nào?",
      correct: "1954",
      wrong: ["1945", "1975", "1968"],
      explanation: "Chiến dịch Điện Biên Phủ toàn thắng ngày 7/5/1954, buộc thực dân Pháp kí Hiệp định Giơ-ne-vơ.",
    },
    {
      grade: 9, difficulty: 1, topic: "Lịch sử 9 – Thống nhất đất nước",
      question: "Chiến dịch Hồ Chí Minh toàn thắng, giải phóng hoàn toàn miền Nam vào ngày nào?",
      correct: "30/4/1975",
      wrong: ["2/9/1945", "7/5/1954", "3/2/1930"],
      explanation: "Trưa 30/4/1975, Quân Giải phóng tiến vào Dinh Độc Lập, kết thúc thắng lợi cuộc kháng chiến chống Mỹ, cứu nước.",
    },
    {
      grade: 9, difficulty: 1, topic: "Địa lí 9 – Vùng kinh tế",
      question: "Vùng nào có sản lượng lúa lớn nhất cả nước, đóng vai trò vựa lúa số một của Việt Nam?",
      correct: "Đồng bằng sông Cửu Long",
      wrong: ["Tây Nguyên", "Trung du và miền núi Bắc Bộ", "Đông Nam Bộ"],
      explanation: "Đồng bằng sông Cửu Long chiếm trên 50% sản lượng lúa và phần lớn lượng gạo xuất khẩu của cả nước.",
    },
    {
      grade: 9, difficulty: 1, topic: "Địa lí 9 – Cây công nghiệp",
      question: "Vùng chuyên canh cây cà phê lớn nhất nước ta là vùng nào?",
      correct: "Tây Nguyên",
      wrong: ["Đồng bằng sông Hồng", "Bắc Trung Bộ", "Đồng bằng sông Cửu Long"],
      explanation: "Tây Nguyên có đất badan màu mỡ rộng lớn và khí hậu cận xích đạo rất thích hợp cho cây cà phê.",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Lịch sử 9 – Đảng ra đời",
      question: "Hội nghị hợp nhất các tổ chức cộng sản thành lập Đảng Cộng sản Việt Nam đầu năm 1930 do ai chủ trì?",
      correct: "Nguyễn Ái Quốc",
      wrong: ["Trần Phú", "Phan Bội Châu", "Phan Châu Trinh"],
      explanation: "Nguyễn Ái Quốc triệu tập và chủ trì Hội nghị hợp nhất tại Cửu Long (Hương Cảng, Trung Quốc) đầu năm 1930.",
    },
    {
      grade: 9, difficulty: 2, topic: "Lịch sử 9 – Đổi mới",
      question: "Đường lối Đổi mới đất nước ở Việt Nam được khởi xướng tại Đại hội đại biểu toàn quốc lần thứ VI của Đảng vào năm nào?",
      correct: "1986",
      wrong: ["1975", "1995", "1954"],
      explanation: "Tháng 12/1986, Đại hội VI mở đầu công cuộc Đổi mới toàn diện, đưa nền kinh tế nước ta phát triển mạnh mẽ.",
    },
    {
      grade: 9, difficulty: 2, topic: "Địa lí 9 – Công nghiệp & Kinh tế",
      question: "Vùng kinh tế nào đóng góp tỉ trọng GRDP và giá trị sản xuất công nghiệp lớn nhất cả nước?",
      correct: "Đông Nam Bộ",
      wrong: ["Tây Nguyên", "Bắc Trung Bộ", "Trung du và miền núi Bắc Bộ"],
      explanation: "Đông Nam Bộ với trung tâm TP. Hồ Chí Minh là vùng kinh tế phát triển năng động nhất cả nước.",
    },
    {
      grade: 9, difficulty: 2, topic: "Lịch sử 9 – Lịch sử thế giới",
      question: "Tổ chức quốc tế lớn nhất được thành lập năm 1945 nhằm duy trì hoà bình và an ninh thế giới là:",
      correct: "Liên hợp quốc (UN)",
      wrong: ["ASEAN", "Liên minh châu Âu (EU)", "NATO"],
      explanation: "Liên hợp quốc (United Nations) chính thức thành lập tháng 10/1945 sau Chiến tranh thế giới thứ hai.",
    },
    {
      grade: 9, difficulty: 2, topic: "Địa lí 9 – Dân cư VN",
      question: "Cơ cấu dân số vàng mang lại lợi thế lớn nhất nào cho sự phát triển kinh tế Việt Nam?",
      correct: "Nguồn lao động dồi dào, trẻ, năng động trong độ tuổi lao động chiếm tỉ lệ cao",
      wrong: [
        "Không cần đầu tư cho giáo dục và đào tạo nghề",
        "Dân số ngừng tăng và không cần tạo thêm việc làm",
        "Mọi vùng lãnh thổ đều có mật độ dân số như nhau",
      ],
      explanation: "Thời kì cơ cấu dân số vàng có tỉ lệ người trong độ tuổi lao động cao gấp đôi nhóm phụ thuộc, tạo động lực tăng trưởng mạnh nếu đào tạo tốt.",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Lịch sử 9 – Cách mạng tháng Tám",
      question: "Vì sao thời cơ Tổng khởi nghĩa tháng Tám năm 1945 được đánh giá là “ngàn năm có một”?",
      correct: "Phát xít Nhật vừa đầu hàng Đồng minh (chính quyền địch rệu rã) trong khi quân Đồng minh chưa kịp kéo vào Đông Dương, còn lực lượng ta đã chuẩn bị chu đáo",
      wrong: [
        "Vì thực dân Pháp đã trao trả độc lập một cách hoà bình cho nhân dân ta",
        "Vì Chiến tranh thế giới thứ hai vừa mới bắt đầu nổ ra ở châu Âu",
        "Vì ta đã có sẵn nguồn viện trợ quân sự quy mô lớn từ bên ngoài",
      ],
      explanation: "Khoảng trống quyền lực ngắn ngủi giữa lúc Nhật đầu hàng (15/8/1945) và trước khi quân Đồng minh vào giải giáp là thời cơ lịch sử hiếm có mà Đảng và Bác Hồ đã chớp lấy kịp thời.",
    },
    {
      grade: 9, difficulty: 3, topic: "Địa lí 9 – Chuyển dịch cơ cấu kinh tế",
      question: "Xu hướng chuyển dịch cơ cấu kinh tế theo ngành ở nước ta trong quá trình công nghiệp hoá, hiện đại hoá là gì?",
      correct: "Giảm tỉ trọng nông – lâm – ngư nghiệp; tăng tỉ trọng công nghiệp – xây dựng và dịch vụ",
      wrong: [
        "Tăng mạnh tỉ trọng nông nghiệp thuần nông, giảm công nghiệp",
        "Giữ nguyên tỉ trọng 3 khu vực kinh tế không thay đổi qua các năm",
        "Loại bỏ hoàn toàn sản xuất nông nghiệp để chỉ làm dịch vụ",
      ],
      explanation: "Chuyển dịch theo hướng công nghiệp hoá giúp nâng cao năng suất lao động và giá trị gia tăng của nền kinh tế.",
    },
    {
      grade: 9, difficulty: 3, topic: "Lịch sử 9 – Hội nhập quốc tế",
      question: "Sự kiện Việt Nam chính thức gia nhập ASEAN năm 1995 có ý nghĩa chiến lược quan trọng nào?",
      correct: "Mở ra giai đoạn hoà bình, hợp tác, hội nhập sâu rộng vào khu vực Đông Nam Á và quốc tế",
      wrong: [
        "Đánh dấu việc Việt Nam chấm dứt quan hệ thương mại với các châu lục khác",
        "Mở đầu cuộc Chiến tranh lạnh ở khu vực châu Á – Thái Bình Dương",
        "Thành lập liên minh quân sự chung trong toàn khu vực",
      ],
      explanation: "Ngày 28/7/1995, Việt Nam trở thành thành viên thứ 7 của ASEAN, thúc đẩy hợp tác phát triển kinh tế – văn hoá và giữ vững ổn định khu vực.",
    },
    {
      grade: 9, difficulty: 3, topic: "Địa lí 9 – Biến đổi khí hậu ĐBSCL",
      question: "Thách thức môi trường nghiêm trọng nhất đe doạ sản xuất nông nghiệp của Đồng bằng sông Cửu Long hiện nay là gì?",
      correct: "Nước biển dâng, xâm nhập mặn sâu vào mùa khô và sụt lún, sạt lở bờ sông bờ biển",
      wrong: [
        "Băng tuyết bao phủ kéo dài vào mùa đông",
        "Núi lửa hoạt động mạnh và động đất thường xuyên",
        "Địa hình núi cao hiểm trở cản trở cơ giới hoá",
      ],
      explanation: "Địa hình thấp phẳng cộng với tác động biến đổi khí hậu và khai thác nước thượng nguồn làm xâm nhập mặn trở thành thách thức hàng đầu của ĐBSCL.",
    },
  ],

  // =========================================================================
  // 5. TIN HỌC (Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  "tin-hoc": [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Thông tin & Dữ liệu",
      question: "Đơn vị nhỏ nhất dùng để đo lượng thông tin trong máy tính là:",
      correct: "Bit",
      wrong: ["Byte", "Kilobyte", "Megabyte"],
      explanation: "Bit (binary digit) là đơn vị nhỏ nhất, chỉ nhận một trong hai giá trị 0 hoặc 1.",
    },
    {
      grade: 6, difficulty: 1, topic: "Đơn vị lưu trữ",
      question: "1 Byte bằng bao nhiêu Bit?",
      correct: "8 bit",
      wrong: ["2 bit", "10 bit", "16 bit"],
      explanation: "Theo quy ước chuẩn Tin học, 1 byte = 8 bit.",
    },
    {
      grade: 6, difficulty: 1, topic: "Internet & Web",
      question: "Phần mềm dùng để truy cập và xem các trang web trên Internet gọi là gì?",
      correct: "Trình duyệt web (như Chrome, Edge, Firefox)",
      wrong: ["Phần mềm bảng tính", "Trình soạn thảo văn bản", "Phần mềm vẽ tranh"],
      explanation: "Trình duyệt web (web browser) gửi yêu cầu và hiển thị nội dung các trang web.",
    },
    {
      grade: 6, difficulty: 1, topic: "Thư điện tử",
      question: "Một địa chỉ thư điện tử (Email) hợp lệ luôn bắt buộc có kí hiệu nào?",
      correct: "@",
      wrong: ["#", "&", "%"],
      explanation: "Cấu trúc địa chỉ email: <tên_người_dùng>@<tên_miền>, ví dụ hocsinh@gmail.com.",
    },
    {
      grade: 6, difficulty: 1, topic: "Soạn thảo văn bản",
      question: "Tổ hợp phím Ctrl + C dùng để thực hiện thao tác nào?",
      correct: "Sao chép (Copy)",
      wrong: ["Dán (Paste)", "Cắt (Cut)", "Hoàn tác (Undo)"],
      explanation: "Ctrl+C: Sao chép; Ctrl+V: Dán; Ctrl+X: Cắt; Ctrl+Z: Hoàn tác.",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Đơn vị lưu trữ",
      question: "1 MB (Megabyte) bằng bao nhiêu KB (Kilobyte) theo quy ước nhị phân trong Tin học phổ thông?",
      correct: "1024 KB",
      wrong: ["100 KB", "512 KB", "2048 KB"],
      explanation: "Trong Tin học phổ thông: $1\\text{ KB} = 1024\\text{ byte}$ và $1\\text{ MB} = 1024\\text{ KB}$.",
    },
    {
      grade: 6, difficulty: 2, topic: "An toàn thông tin lớp 6",
      question: "Trong các mật khẩu sau, mật khẩu nào an toàn nhất?",
      correct: "T@m#2026Xanh!",
      wrong: ["12345678", "matkhau", "ngaysinh2014"],
      explanation: "Mật khẩu mạnh đủ dài và kết hợp chữ hoa, chữ thường, chữ số và kí tự đặc biệt.",
    },
    {
      grade: 6, difficulty: 2, topic: "Thuật toán lớp 6",
      question: "Trong mô tả thuật toán, cấu trúc “Nếu <điều kiện đúng> thì <làm việc A>, ngược lại <làm việc B>” gọi là cấu trúc gì?",
      correct: "Cấu trúc rẽ nhánh",
      wrong: ["Cấu trúc tuần tự", "Cấu trúc lặp", "Cấu trúc bảng"],
      explanation: "Cấu trúc rẽ nhánh cho phép lựa chọn thao tác thực hiện phụ thuộc vào kết quả kiểm tra điều kiện.",
    },
    {
      grade: 6, difficulty: 2, topic: "Tìm kiếm thông tin",
      question: "Để tìm chính xác cụm từ “lịch sử Việt Nam” trên máy tìm kiếm Google, ta nên gõ từ khoá như thế nào?",
      correct: "Đặt cụm từ trong dấu ngoặc kép: \"lịch sử Việt Nam\"",
      wrong: [
        "Viết hoa toàn bộ chữ cái không có dấu cách",
        "Thêm dấu @ vào đầu mỗi chữ",
        "Gõ ngược thứ tự các chữ trong cụm từ",
      ],
      explanation: "Dấu ngoặc kép giúp máy tìm kiếm trả về các trang chứa chính xác cụm từ đúng thứ tự đó.",
    },
    {
      grade: 6, difficulty: 2, topic: "Sơ đồ tư duy",
      question: "Ưu điểm chính của việc trình bày bài học bằng sơ đồ tư duy là gì?",
      correct: "Giúp hệ thống hoá ý chính trực quan, dễ nhìn mối liên hệ giữa các nhánh kiến thức và dễ ghi nhớ",
      wrong: [
        "Chép nguyên văn toàn bộ sách giáo khoa dài hàng chục trang",
        "Thay thế hoàn toàn bảng tính để tính toán công thức",
        "Tự động kết nối mạng Internet nhanh hơn",
      ],
      explanation: "Sơ đồ tư duy dùng từ khoá, màu sắc và nhánh phân cấp để tóm tắt logic vấn đề.",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Tính dung lượng lưu trữ",
      question: "Một thẻ nhớ dung lượng $2\\text{ GB}$ có thể lưu trữ tối đa khoảng bao nhiêu tệp ảnh, biết mỗi ảnh nặng $4\\text{ MB}$? (lấy $1\\text{ GB} = 1024\\text{ MB}$)",
      correct: "512 tệp ảnh",
      wrong: ["256 tệp ảnh", "500 tệp ảnh", "1024 tệp ảnh"],
      explanation: "$2\\text{ GB} = 2 \\times 1024 = 2048\\text{ MB}$. Số tệp ảnh tối đa: $2048 : 4 = 512$ tệp.",
    },
    {
      grade: 6, difficulty: 3, topic: "Thông tin vs Dữ liệu",
      question: "Nhận định nào phân biệt ĐÚNG giữa “dữ liệu” và “thông tin”?",
      correct: "Dữ liệu là các con số, văn bản, hình ảnh được lưu trữ; thông tin là ý nghĩa rút ra từ dữ liệu giúp con người hiểu biết và ra quyết định",
      wrong: [
        "Dữ liệu chỉ gồm chữ số còn thông tin chỉ gồm hình ảnh",
        "Dữ liệu luôn chính xác hơn thông tin",
        "Thông tin và dữ liệu là hai tên gọi hoàn toàn đồng nhất trong mọi ngữ cảnh",
      ],
      explanation: "Cùng một dữ liệu (ví dụ con số 39), chỉ khi gắn ngữ cảnh (nhiệt độ cơ thể 39 °C → bị sốt) mới mang lại thông tin để hành động.",
    },
    {
      grade: 6, difficulty: 3, topic: "Bảo mật & OTP",
      question: "Khi nhận tin nhắn từ tài khoản lạ tự xưng nhân viên nhà mạng yêu cầu đọc mã OTP gửi về điện thoại để “nhận quà”, cách xử lí đúng là:",
      correct: "Tuyệt đối không cung cấp mã OTP, không bấm vào liên kết lạ và báo cho người lớn",
      wrong: [
        "Gửi mã OTP ngay để kịp thời hạn nhận thưởng",
        "Chuyển tiếp mã OTP cho bạn bè cùng lớp xem thử",
        "Nhập thêm mật khẩu tài khoản để xác minh",
      ],
      explanation: "Mã OTP là mã xác thực dùng một lần để bảo vệ tài khoản/giao dịch, tuyệt đối không chia sẻ cho bất kì ai.",
    },
    {
      grade: 6, difficulty: 3, topic: "Số hoá dữ liệu",
      question: "Vì sao máy tính biểu diễn mọi loại dữ liệu (văn bản, hình ảnh, âm thanh) dưới dạng dãy bit 0 và 1?",
      correct: "Vì mạch điện tử trong máy tính dễ dàng thể hiện ổn định hai trạng thái vật lí (tắt/bật, điện áp thấp/cao)",
      wrong: [
        "Vì con người chỉ nhớ được hai chữ số 0 và 1",
        "Vì bảng chữ cái tiếng Anh chỉ có hai kí tự",
        "Vì hệ nhị phân giúp tệp tin luôn nhỏ hơn 1 byte",
      ],
      explanation: "Hai trạng thái vật lí (0 và 1) giúp phần cứng xử lí cực nhanh, ít nhiễu và đáng tin cậy.",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Thiết bị vào – ra",
      question: "Thiết bị nào sau đây vừa là thiết bị vào, vừa là thiết bị ra?",
      correct: "Màn hình cảm ứng",
      wrong: ["Máy in", "Loa ngoài", "Chuột máy tính"],
      explanation: "Màn hình cảm ứng vừa hiển thị thông tin ra cho người dùng, vừa nhận lệnh chạm đưa vào máy.",
    },
    {
      grade: 7, difficulty: 1, topic: "Hệ điều hành",
      question: "Phần mềm nào sau đây là Hệ điều hành?",
      correct: "Windows",
      wrong: ["Microsoft Word", "Google Chrome", "PowerPoint"],
      explanation: "Windows, Linux, macOS, Android, iOS là hệ điều hành; các phần mềm còn lại là phần mềm ứng dụng.",
    },
    {
      grade: 7, difficulty: 1, topic: "Bảng tính lớp 7",
      question: "Trong phần mềm bảng tính (Excel / Google Sheets), mọi công thức đều phải bắt đầu bằng kí tự nào?",
      correct: "=",
      wrong: ["+", "#", "@"],
      explanation: "Dấu “=” báo cho phần mềm bảng tính biết nội dung phía sau là một công thức cần tính toán.",
    },
    {
      grade: 7, difficulty: 1, topic: "Hàm bảng tính cơ bản",
      question: "Trong bảng tính, hàm nào dùng để tính trung bình cộng của một vùng dữ liệu số?",
      correct: "AVERAGE",
      wrong: ["SUM", "MAX", "COUNT"],
      explanation: "AVERAGE tính trung bình cộng; SUM tính tổng; MAX tìm giá trị lớn nhất; COUNT đếm ô chứa số.",
    },
    {
      grade: 7, difficulty: 1, topic: "Ứng xử trên mạng",
      question: "Khi bị bắt nạt hoặc đe doạ qua mạng xã hội, hành động an toàn nhất của học sinh là gì?",
      correct: "Không đáp trả kích động, chụp ảnh lưu bằng chứng, chặn tài khoản xấu và báo cho cha mẹ, thầy cô",
      wrong: [
        "Chửi lại thật nặng nề cho hả giận",
        "Xoá toàn bộ lịch sử tin nhắn và giấu kín một mình",
        "Cung cấp thêm địa chỉ nhà để hẹn gặp giải quyết",
      ],
      explanation: "Giữ bằng chứng và nhờ người lớn tin cậy hỗ trợ là cách bảo vệ bản thân hiệu quả nhất.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Công thức bảng tính",
      question: "Giả sử ô A1 = 8, A2 = 10, A3 = 6. Công thức `=AVERAGE(A1:A3)` trả về kết quả bằng bao nhiêu?",
      correct: "8",
      wrong: ["24", "10", "6"],
      explanation: "Trung bình cộng của 8, 10, 6 là $(8 + 10 + 6) : 3 = 8$.",
    },
    {
      grade: 7, difficulty: 2, topic: "Thuật toán tìm kiếm nhị phân",
      question: "Điều kiện BẮT BUỘC để áp dụng thuật toán tìm kiếm nhị phân trên một danh sách là gì?",
      correct: "Danh sách phải được sắp xếp theo thứ tự tăng dần hoặc giảm dần trước",
      wrong: [
        "Danh sách chỉ được chứa tối đa 10 phần tử",
        "Tất cả các phần tử trong danh sách phải là số chẵn",
        "Danh sách phải chứa ít nhất một phần tử trùng lặp",
      ],
      explanation: "Tìm kiếm nhị phân dựa trên việc so sánh với phần tử giữa để loại bỏ một nửa danh sách nên bắt buộc danh sách đã có thứ tự.",
    },
    {
      grade: 7, difficulty: 2, topic: "Phần mềm trình chiếu",
      question: "Nguyên tắc thiết kế trang chiếu (slide) hiệu quả khi thuyết trình là gì?",
      correct: "Chữ ngắn gọn theo ý chính, cỡ chữ đủ lớn, màu chữ tương phản rõ với nền và dùng hình ảnh minh hoạ phù hợp",
      wrong: [
        "Dán toàn bộ đoạn văn dài vào một trang chiếu với cỡ chữ thật nhỏ",
        "Dùng tối đa hiệu ứng nhấp nháy xoay vòng cho từng chữ cái",
        "Đặt chữ màu vàng nhạt trên nền trắng",
      ],
      explanation: "Trang chiếu tốt giúp người nghe nắm nhanh ý trọng tâm thay vì phải đọc văn bản dày đặc.",
    },
    {
      grade: 7, difficulty: 2, topic: "Quản lí tệp và thư mục",
      question: "Đuôi mở rộng `.pptx` thường cho biết tệp tin đó thuộc loại nào?",
      correct: "Tệp bài trình chiếu (PowerPoint)",
      wrong: ["Tệp bảng tính (Excel)", "Tệp âm thanh", "Tệp văn bản (Word)"],
      explanation: "`.docx` là văn bản, `.xlsx` là bảng tính, `.pptx` là bài trình chiếu.",
    },
    {
      grade: 7, difficulty: 2, topic: "Thuật toán sắp xếp",
      question: "Khi sắp xếp dãy số `[5, 2, 8, 1]` theo thứ tự tăng dần, kết quả sau khi hoàn tất là:",
      correct: "[1, 2, 5, 8]",
      wrong: ["[8, 5, 2, 1]", "[2, 1, 5, 8]", "[1, 5, 2, 8]"],
      explanation: "Sắp xếp tăng dần đặt phần tử nhỏ hơn đứng trước phần tử lớn hơn: 1 < 2 < 5 < 8.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Hiệu quả tìm kiếm nhị phân",
      question: "Với danh sách gồm $16$ tên học sinh đã sắp xếp theo bảng chữ cái, tìm kiếm nhị phân cần tối đa khoảng bao nhiêu lần so sánh để biết một tên có trong danh sách hay không?",
      correct: "4 đến 5 lần",
      wrong: ["16 lần", "8 lần", "1 lần duy nhất"],
      explanation: "Mỗi bước chia đôi không gian tìm kiếm: $16 \\to 8 \\to 4 \\to 2 \\to 1$ ($\\log_2 16 = 4$, tối đa 5 phép so sánh), nhanh hơn rất nhiều so với tìm kiếm tuần tự (tối đa 16 lần).",
    },
    {
      grade: 7, difficulty: 3, topic: "Sao chép công thức bảng tính",
      question: "Tại ô C1 có công thức `=A1+B1`. Khi sao chép công thức từ ô C1 xuống ô C2, công thức tại ô C2 sẽ tự động đổi thành gì?",
      correct: "=A2+B2",
      wrong: ["=A1+B1", "=B2+C2", "=A1+B2"],
      explanation: "Địa chỉ tương đối tự động tăng chỉ số hàng thêm 1 khi sao chép xuống dưới 1 hàng.",
    },
    {
      grade: 7, difficulty: 3, topic: "Hàm COUNT vs COUNTA",
      question: "Trong vùng A1:A4 lần lượt chứa: `10`, `\"An\"`, `20`, (ô trống). Hàm `=COUNT(A1:A4)` cho kết quả bằng bao nhiêu?",
      correct: "2",
      wrong: ["3", "4", "30"],
      explanation: "Hàm `COUNT` chỉ đếm các ô chứa dữ liệu số (10 và 20 → 2 ô), bỏ qua ô văn bản và ô trống.",
    },
    {
      grade: 7, difficulty: 3, topic: "Vai trò hệ điều hành",
      question: "Vì sao máy tính không thể chạy các phần mềm ứng dụng như Word, Chrome nếu chưa có hệ điều hành?",
      correct: "Vì hệ điều hành đóng vai trò trung gian quản lí phần cứng (CPU, bộ nhớ, thiết bị vào ra) và cung cấp môi trường để phần mềm ứng dụng chạy",
      wrong: [
        "Vì hệ điều hành là thiết bị phần cứng gắn trong màn hình",
        "Vì không có hệ điều hành thì bàn phím không gõ được chữ Việt",
        "Vì phần mềm ứng dụng chỉ chạy được khi có Wi-Fi",
      ],
      explanation: "Hệ điều hành điều phối tài nguyên phần cứng và quản lí tệp, tiến trình cho mọi ứng dụng hoạt động.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Địa chỉ tuyệt đối bảng tính",
      question: "Trong bảng tính, kí hiệu nào đặt trước tên cột và tên hàng để tạo địa chỉ tuyệt đối (cố định khi sao chép)?",
      correct: "$ (ví dụ $B$1)",
      wrong: ["# (ví dụ #B#1)", "@ (ví dụ @B@1)", "& (ví dụ &B&1)"],
      explanation: "Kí hiệu `$` khoá cố định cột hoặc hàng, ví dụ `$B$1` không đổi khi sao chép công thức.",
    },
    {
      grade: 8, difficulty: 1, topic: "Đạo đức & Bản quyền số",
      question: "Hành vi nào sau đây VI PHẠM bản quyền trong môi trường số?",
      correct: "Tải bài viết/video của người khác rồi đăng lại nhận là do mình sáng tác mà không xin phép",
      wrong: [
        "Trích dẫn một câu nói và ghi rõ tên tác giả, nguồn tài liệu",
        "Sử dụng hình ảnh có giấy phép mở Creative Commons kèm ghi nguồn",
        "Mua sách điện tử từ nhà xuất bản chính thức để tự học",
      ],
      explanation: "Chiếm đoạt quyền tác giả, sao chép phân phối trái phép là vi phạm bản quyền.",
    },
    {
      grade: 8, difficulty: 1, topic: "Lập trình – Biến",
      question: "Trong lập trình, “biến” (variable) dùng để làm gì?",
      correct: "Lưu trữ một giá trị dữ liệu có thể thay đổi trong quá trình thực hiện chương trình",
      wrong: [
        "Trang trí màu nền cho cửa sổ phần mềm",
        "Tắt nguồn máy tính sau khi chạy xong",
        "Cố định một giá trị không bao giờ thay đổi được",
      ],
      explanation: "Biến là tên gọi đại diện cho một vùng nhớ lưu dữ liệu có thể cập nhật khi chương trình chạy.",
    },
    {
      grade: 8, difficulty: 1, topic: "Độ tin cậy thông tin",
      question: "Tiêu chí nào giúp kiểm tra độ tin cậy của một bài viết tin tức trên mạng?",
      correct: "Kiểm tra nguồn xuất bản uy tín, tác giả rõ ràng, thời điểm đăng và đối chiếu nhiều nguồn chính thống",
      wrong: [
        "Chỉ cần bài viết có nhiều lượt thích và tiêu đề giật gân",
        "Thấy bạn bè chia sẻ lại là tin ngay",
        "Bài viết càng nhiều hình ảnh sặc sỡ càng đáng tin",
      ],
      explanation: "Thông tin đáng tin cậy cần có nguồn kiểm chứng rõ ràng và đối chiếu chéo.",
    },
    {
      grade: 8, difficulty: 1, topic: "Lọc dữ liệu bảng tính",
      question: "Tính năng Lọc dữ liệu (Filter) trong bảng tính dùng để làm gì?",
      correct: "Chỉ hiển thị các hàng thoả mãn điều kiện nhất định mà không xoá dữ liệu khác",
      wrong: [
        "Xoá vĩnh viễn các hàng không thoả mãn điều kiện",
        "Sửa toàn bộ chữ thường thành chữ hoa",
        "Tự động vẽ sơ đồ tư duy",
      ],
      explanation: "Filter tạm ẩn các dòng không khớp điều kiện lọc, giúp xem và phân tích nhóm dữ liệu cần thiết.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Địa chỉ tuyệt đối vận dụng",
      question: "Ô `D1` chứa đơn giá chung là `5000`. Ở cột B là số lượng (B2, B3, B4...). Công thức đúng tại ô C2 để tính thành tiền và sao chép xuống C3, C4 mà không sai là:",
      correct: "=B2*$D$1",
      wrong: ["=B2*D1", "=$B$2*D1", "=B2+$D$1"],
      explanation: "Số lượng `B2` cần thay đổi theo dòng (tương đối), còn đơn giá chung `$D$1` phải giữ cố định (tuyệt đối).",
    },
    {
      grade: 8, difficulty: 2, topic: "Biểu thức logic lập trình",
      question: "Với `x = 7`, giá trị của biểu thức logic `(x > 5) AND (x < 10)` là gì?",
      correct: "Đúng (True)",
      wrong: ["Sai (False)", "7", "15"],
      explanation: "Vì `7 > 5` đúng và `7 < 10` đúng, phép AND của hai mệnh đề đúng cho kết quả Đúng (True).",
    },
    {
      grade: 8, difficulty: 2, topic: "Cấu trúc lặp có điều kiện",
      question: "Khi chưa biết trước chính xác số lần lặp nhưng biết điều kiện dừng, ta nên dùng loại vòng lặp nào?",
      correct: "Lặp với số lần chưa biết trước (lặp cho đến khi / while)",
      wrong: ["Lặp với số lần biết trước cố định 10 lần", "Cấu trúc tuần tự", "Không thể dùng vòng lặp"],
      explanation: "Vòng lặp có điều kiện kiểm tra điều kiện lặp ở mỗi lượt cho tới khi điều kiện thoả mãn mới dừng.",
    },
    {
      grade: 8, difficulty: 2, topic: "Biểu đồ bảng tính",
      question: "Loại biểu đồ nào thích hợp nhất để minh hoạ tỉ lệ phần trăm các khoản chi tiêu trong tổng ngân sách 100%?",
      correct: "Biểu đồ hình tròn (Pie chart)",
      wrong: ["Biểu đồ đường (Line chart)", "Biểu đồ phân tán (Scatter)", "Bảng chữ thuần tuý"],
      explanation: "Biểu đồ hình tròn thể hiện trực quan cơ cấu tỉ trọng các thành phần trong một tổng thể.",
    },
    {
      grade: 8, difficulty: 2, topic: "Lịch sử máy tính",
      question: "Xu hướng phát triển nổi bật của các thế hệ máy tính điện tử từ thế hệ 1 đến nay là:",
      correct: "Kích thước ngày càng nhỏ gọn, tốc độ xử lí ngày càng nhanh và tiết kiệm điện năng hơn",
      wrong: [
        "Kích thước ngày càng to bằng cả căn phòng để chạy nhanh hơn",
        "Dung lượng bộ nhớ ngày càng thu nhỏ lại",
        "Chỉ dùng riêng cho mục đích tính toán quân sự",
      ],
      explanation: "Từ đèn điện tử chân không → bóng bán dẫn → mạch tích hợp (IC) → vi xử lí siêu tích hợp (VLSI).",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Theo dõi vết thuật toán",
      question: "Cho đoạn thuật toán: `S = 0`; lặp `i` từ `1` đến `4`: `S = S + 2 * i`. Sau khi kết thúc vòng lặp, giá trị của `S` bằng bao nhiêu?",
      correct: "20",
      wrong: ["10", "16", "12"],
      explanation: "Các lượt lặp cộng vào S: $2\\cdot 1 + 2\\cdot 2 + 2\\cdot 3 + 2\\cdot 4 = 2 + 4 + 6 + 8 = 20$.",
    },
    {
      grade: 8, difficulty: 3, topic: "Địa chỉ hỗn hợp bảng tính",
      question: "Khi sao chép công thức `=$A2 + B$1` từ ô `C2` sang ô `D3` (sang phải 1 cột, xuống dưới 1 hàng), công thức tại `D3` trở thành:",
      correct: "=$A3 + C$1",
      wrong: ["=$B3 + C$2", "=$A2 + B$1", "=B3 + C2"],
      explanation: "Trong `$A2`, cột A cố định, hàng 2 tăng thành 3 → `$A3`. Trong `B$1`, cột B tăng thành C, hàng 1 cố định → `C$1`.",
    },
    {
      grade: 8, difficulty: 3, topic: "Gỡ lỗi chương trình (Debug)",
      question: "Một chương trình tính chu vi hình chữ nhật không báo lỗi cú pháp nhưng với dài = 5, rộng = 3 lại in ra kết quả `11` thay vì `16`. Khả năng cao lập trình viên đã viết nhầm công thức nào?",
      correct: "Viết `dai + rong * 2` (thiếu dấu ngoặc nên nhân trước cộng sau)",
      wrong: [
        "Viết `(dai + rong) * 2`",
        "Viết `dai * rong`",
        "Viết `2 * dai + 2 * rong`",
      ],
      explanation: "`5 + 3 * 2 = 5 + 6 = 11` (lỗi logic do thứ tự ưu tiên phép toán). Cần dùng ngoặc `(dai + rong) * 2 = 16`.",
    },
    {
      grade: 8, difficulty: 3, topic: "Phân loại dữ liệu & Bảo vệ quyền riêng tư",
      question: "Khi tạo bài thuyết trình nhóm có sử dụng ảnh chụp khuôn mặt bạn cùng lớp để đăng công khai trên website trường, em cần làm gì trước tiên?",
      correct: "Xin sự đồng ý của các bạn có mặt trong ảnh và tuân thủ quy định quyền riêng tư",
      wrong: [
        "Đăng ngay vì mình là người bấm máy chụp",
        "Ghi đầy đủ số điện thoại và địa chỉ nhà của các bạn dưới ảnh",
        "Không cần hỏi vì ảnh chụp ở sân trường",
      ],
      explanation: "Quyền đối với hình ảnh cá nhân được pháp luật bảo vệ; đăng tải công khai cần có sự đồng ý của người trong ảnh.",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Hàm điều kiện IF",
      question: "Trong bảng tính, cú pháp đúng của hàm điều kiện `IF` là:",
      correct: "=IF(điều_kiện, giá_trị_khi_đúng, giá_trị_khi_sai)",
      wrong: [
        "=IF(giá_trị_khi_đúng, điều_kiện)",
        "=IF(vùng_dữ_liệu)",
        "=IF(điều_kiện + giá_trị)",
      ],
      explanation: "Hàm IF kiểm tra điều kiện logic ở tham số thứ nhất, trả về tham số thứ hai nếu đúng và thứ ba nếu sai.",
    },
    {
      grade: 9, difficulty: 1, topic: "Hàm thống kê có điều kiện",
      question: "Hàm nào trong bảng tính dùng để ĐẾM số ô trong một vùng thoả mãn một điều kiện cho trước?",
      correct: "COUNTIF",
      wrong: ["SUMIF", "AVERAGE", "COUNT"],
      explanation: "COUNTIF đếm theo điều kiện; SUMIF tính tổng theo điều kiện.",
    },
    {
      grade: 9, difficulty: 1, topic: "Phần mềm mô phỏng",
      question: "Lợi ích lớn nhất của phần mềm mô phỏng thí nghiệm (như PhET) trong học tập là gì?",
      correct: "Giúp quan sát trực quan các hiện tượng khó/nguy hiểm hoặc tốn kém, dễ dàng thay đổi thông số để khám phá quy luật",
      wrong: [
        "Thay thế hoàn toàn việc học lí thuyết trên lớp",
        "Tự động giải hết mọi đề thi văn học",
        "Làm tăng tốc độ đường truyền Internet",
      ],
      explanation: "Phần mềm mô phỏng cho phép thử nghiệm an toàn, trực quan các tình huống Vật lí, Hoá học, Sinh học, Toán học.",
    },
    {
      grade: 9, difficulty: 1, topic: "Chất lượng thông tin",
      question: "Bốn tiêu chí cơ bản thường dùng để đánh giá chất lượng thông tin khi giải quyết vấn đề là:",
      correct: "Tính chính xác, tính mới (cập nhật), tính đầy đủ và tính sử dụng được",
      wrong: [
        "Tính ngắn gọn, tính giải trí, nhiều màu sắc và miễn phí",
        "Chỉ cần có nhiều lượt xem và bình luận",
        "Độ dài trang web, cỡ chữ, kiểu chữ và số quảng cáo",
      ],
      explanation: "Thông tin chất lượng cao phải đúng sự thật, cập nhật, đầy đủ khía cạnh cần thiết và phù hợp mục đích sử dụng.",
    },
    {
      grade: 9, difficulty: 1, topic: "An ninh mạng",
      question: "Hành vi tung tin giả gây hoang mang dư luận trên mạng xã hội có thể chịu hậu quả gì?",
      correct: "Vi phạm pháp luật (Luật An ninh mạng), có thể bị xử phạt hành chính hoặc truy cứu trách nhiệm tuỳ mức độ",
      wrong: [
        "Không bị xử lí vì mạng xã hội là không gian ảo",
        "Chỉ bị nhắc nhở nếu bài viết dưới 100 chữ",
        "Được coi là quyền tự do ngôn luận không giới hạn",
      ],
      explanation: "Không gian mạng vẫn chịu sự điều chỉnh đầy đủ của pháp luật Việt Nam.",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Ứng dụng hàm COUNTIF",
      question: "Cột `C2:C10` ghi xếp loại học lực (`\"Giỏi\"`, `\"Khá\"`, `\"Đạt\"`). Công thức đúng để đếm số học sinh xếp loại Giỏi là:",
      correct: "=COUNTIF(C2:C10, \"Giỏi\")",
      wrong: [
        "=COUNT(C2:C10, \"Giỏi\")",
        "=SUMIF(C2:C10, \"Giỏi\")",
        "=IF(C2:C10=\"Giỏi\", 1, 0)",
      ],
      explanation: "`COUNTIF(range, criteria)` đếm số ô trong vùng `C2:C10` khớp chính xác chuỗi `\"Giỏi\"`.",
    },
    {
      grade: 9, difficulty: 2, topic: "Ứng dụng hàm SUMIF",
      question: "Cột `A2:A10` ghi mục chi (`\"Sách\"`, `\"Ăn uống\"`), cột `B2:B10` ghi số tiền. Công thức tính tổng tiền đã chi cho mục `\"Sách\"` là:",
      correct: "=SUMIF(A2:A10, \"Sách\", B2:B10)",
      wrong: [
        "=SUMIF(B2:B10, \"Sách\", A2:A10)",
        "=COUNTIF(A2:A10, \"Sách\")",
        "=SUM(A2:A10, \"Sách\")",
      ],
      explanation: "Cú pháp `SUMIF(vùng_điều_kiện, điều_kiện, vùng_tính_tổng)` → vùng điều kiện là A2:A10, vùng tính tổng là B2:B10.",
    },
    {
      grade: 9, difficulty: 2, topic: "Hàm IF xếp loại",
      question: "Ô `B2` chứa điểm trung bình môn. Công thức `=IF(B2>=8, \"Giỏi\", \"Khá\")` sẽ trả về gì khi `B2 = 7,5`?",
      correct: "Khá",
      wrong: ["Giỏi", "7,5", "Lỗi #NAME?"],
      explanation: "Điều kiện `7,5 >= 8` là Sai (False) nên hàm IF trả về nhánh thứ ba: `\"Khá\"`.",
    },
    {
      grade: 9, difficulty: 2, topic: "Giải quyết bài toán bằng máy tính",
      question: "Thứ tự chuẩn của quá trình giải quyết một bài toán bằng máy tính là:",
      correct: "Xác định bài toán (Input/Output) → Thiết kế thuật toán → Viết chương trình → Kiểm thử và hiệu chỉnh",
      wrong: [
        "Viết chương trình trước → Chạy thử → Mới xác định bài toán",
        "Kiểm thử → Xác định bài toán → Thiết kế thuật toán",
        "Vẽ trang chiếu → Lọc bảng tính → Tắt máy",
      ],
      explanation: "Hiểu rõ đầu vào/đầu ra và thuật toán trước khi viết mã giúp giảm sai sót và dễ kiểm thử.",
    },
    {
      grade: 9, difficulty: 2, topic: "Định hướng nghề nghiệp CNTT",
      question: "Nhóm nghề nào chuyên thiết kế giao diện, viết mã nguồn, kiểm thử và bảo trì các ứng dụng web/di động?",
      correct: "Kĩ sư phần mềm / Lập trình viên",
      wrong: ["Kĩ thuật viên sửa chữa phần cứng máy in", "Nhân viên nhập liệu văn phòng", "Nhân viên bán hàng siêu thị"],
      explanation: "Phát triển phần mềm thuộc nhóm nghề Tin học ứng dụng/Khoa học máy tính chuyên xây dựng và vận hành hệ thống phần mềm.",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Hàm IF lồng nhau",
      question: "Với công thức `=IF(B2>=8, \"Tốt\", IF(B2>=6.5, \"Khá\", \"Đạt\"))`, nếu `B2 = 6,5` thì kết quả trả về là gì?",
      correct: "Khá",
      wrong: ["Tốt", "Đạt", "Báo lỗi công thức"],
      explanation: "Kiểm tra `6,5 >= 8` (Sai) → đi vào hàm IF bên trong kiểm tra `6,5 >= 6,5` (Đúng) → trả về `\"Khá\"`.",
    },
    {
      grade: 9, difficulty: 3, topic: "Điều kiện so sánh trong COUNTIF",
      question: "Để đếm số học sinh có điểm trong vùng `D2:D40` đạt từ `8` điểm trở lên, công thức chuẩn là:",
      correct: "=COUNTIF(D2:D40, \">=8\")",
      wrong: [
        "=COUNTIF(D2:D40, >=8)",
        "=COUNT(D2:D40, \">=8\")",
        "=SUMIF(D2:D40, \">=8\")",
      ],
      explanation: "Trong COUNTIF/SUMIF, biểu thức điều kiện có toán tử so sánh (`>=8`) bắt buộc đặt trong cặp dấu nháy kép `\">=8\"`.",
    },
    {
      grade: 9, difficulty: 3, topic: "Kiểm thử biên (Boundary Testing)",
      question: "Một chương trình phân loại học sinh “Đạt” khi điểm $\\ge 5$ và “Chưa đạt” khi điểm $< 5$. Bộ dữ liệu kiểm thử nào phát hiện tốt nhất lỗi nhầm giữa `>` và `>=`?",
      correct: "Các giá trị biên: 4.9, 5.0 và 5.1",
      wrong: [
        "Chỉ thử hai số 0 và 10",
        "Chỉ thử các số 7, 8, 9",
        "Chỉ thử các số âm -1, -2",
      ],
      explanation: "Kiểm thử giá trị biên ngay tại điểm chuyển tiếp (`5.0`) sẽ lập tức phát hiện lỗi viết sai điều kiện `>` thay vì `>=`.",
    },
    {
      grade: 9, difficulty: 3, topic: "Tích hợp đa phương tiện & Bản quyền",
      question: "Khi làm video giới thiệu di tích địa phương bằng công cụ dựng phim, cách chọn nhạc nền nào vừa hợp pháp vừa chuyên nghiệp?",
      correct: "Dùng nhạc tự thu âm hoặc nhạc thuộc thư viện miễn phí bản quyền (Creative Commons / Royalty-free) và ghi rõ nguồn tác giả",
      wrong: [
        "Tải bất kì bài hát nổi tiếng nào trên mạng chèn vào mà không ghi nguồn",
        "Tăng tốc độ bài hát có bản quyền lên 1,1 lần để lách hệ thống kiểm duyệt",
        "Xoá tên nhạc sĩ khỏi phần giới thiệu cuối video",
      ],
      explanation: "Tôn trọng quyền sở hữu trí tuệ bằng cách sử dụng nguồn âm thanh được cấp phép hợp lệ và ghi nhận tác giả.",
    },
  ],

  // =========================================================================
  // 6. GDCD (Lớp 6 – 9 × Dễ / Trung bình / Khó)
  // =========================================================================
  gdcd: [
    // --- Lớp 6 · Dễ (1) ---
    {
      grade: 6, difficulty: 1, topic: "Quyền trẻ em",
      question: "Tổng đài điện thoại quốc gia bảo vệ trẻ em miễn phí hoạt động 24/7 tại Việt Nam là số nào?",
      correct: "111",
      wrong: ["113", "114", "115"],
      explanation: "111: Tổng đài quốc gia bảo vệ trẻ em; 113: Cảnh sát; 114: Cứu hoả; 115: Cấp cứu y tế.",
    },
    {
      grade: 6, difficulty: 1, topic: "Tự lập",
      question: "Hành vi nào sau đây thể hiện tính tự lập của học sinh lớp 6?",
      correct: "Tự giác sắp xếp sách vở và hoàn thành bài tập về nhà",
      wrong: ["Chờ bố mẹ soạn cặp sách hộ mỗi sáng", "Chép bài của bạn khi gặp bài khó", "Bỏ dở việc trực nhật để bạn làm thay"],
      explanation: "Tự lập là tự làm lấy, tự giải quyết công việc của bản thân phù hợp lứa tuổi, không ỷ lại.",
    },
    {
      grade: 6, difficulty: 1, topic: "Tôn trọng sự thật",
      question: "Việc làm nào thể hiện đức tính tôn trọng sự thật?",
      correct: "Dũng cảm nhận lỗi khi mình vô tình làm vỡ chậu hoa của lớp",
      wrong: ["Đổ lỗi cho bạn ngồi bàn bên cạnh", "Nói dối bố mẹ về điểm kiểm tra", "Bao che cho hành vi gian lận"],
      explanation: "Tôn trọng sự thật là suy nghĩ, nói và làm theo đúng sự thật, bảo vệ lẽ phải.",
    },
    {
      grade: 6, difficulty: 1, topic: "Tiết kiệm",
      question: "Thế nào là sống tiết kiệm?",
      correct: "Sử dụng hợp lí, đúng mức của cải, thời gian, sức lực của bản thân và gia đình",
      wrong: [
        "Không bao giờ tiêu tiền dù cần thiết cho sức khoẻ, học tập",
        "Keo kiệt, không giúp đỡ ai khi khó khăn",
        "Mua thật nhiều đồ giảm giá dù không dùng đến",
      ],
      explanation: "Tiết kiệm là sử dụng hợp lí, tránh lãng phí, khác hoàn toàn với keo kiệt bủn xỉn.",
    },
    {
      grade: 6, difficulty: 1, topic: "Công dân Việt Nam",
      question: "Căn cứ pháp lí cơ bản xác định một người là công dân nước Cộng hoà xã hội chủ nghĩa Việt Nam là gì?",
      correct: "Có quốc tịch Việt Nam",
      wrong: [
        "Đang đi du lịch tại Việt Nam",
        "Biết nói tiếng Việt",
        "Từ đủ 18 tuổi trở lên mới là công dân",
      ],
      explanation: "Theo Luật Quốc tịch Việt Nam, người có quốc tịch Việt Nam là công dân nước CHXHCN Việt Nam (kể cả trẻ em).",
    },
    // --- Lớp 6 · Trung bình (2) ---
    {
      grade: 6, difficulty: 2, topic: "Ứng phó tình huống nguy hiểm",
      question: "Khi đang đi học về bất ngờ gặp dông sét lớn và mưa to, cách xử lí an toàn nhất là gì?",
      correct: "Tìm nơi trú ẩn kiên cố như nhà cửa, tránh xa cây cao đơn độc, cột điện và vùng nước ngập sâu",
      wrong: [
        "Đứng núp ngay dưới gốc cây cổ thụ cao nhất ven đường",
        "Lội nhanh qua đoạn đường đang ngập nước chảy xiết",
        "Đứng giữa cánh đồng trống cầm ô có khung kim loại giơ cao",
      ],
      explanation: "Cây cao, vật kim loại và nước dễ thu sét hoặc gây nguy hiểm cuốn trôi khi mưa bão.",
    },
    {
      grade: 6, difficulty: 2, topic: "Tự nhận thức bản thân",
      question: "Ý nghĩa tích cực nhất của việc tự nhận thức đúng về điểm mạnh và điểm yếu của bản thân là gì?",
      correct: "Giúp phát huy thế mạnh, tự tin hơn và chủ động rèn luyện khắc phục hạn chế",
      wrong: [
        "Khiến mình tự ti, không dám tham gia hoạt động tập thể",
        "Giúp khoe khoang bản thân giỏi hơn tất cả các bạn",
        "Chỉ cần tập trung che giấu mọi khuyết điểm",
      ],
      explanation: "Hiểu rõ mình là nền tảng để đặt mục tiêu phù hợp và tiến bộ bền vững.",
    },
    {
      grade: 6, difficulty: 2, topic: "Quyền và bổn phận trẻ em",
      question: "Bên cạnh quyền được học tập và vui chơi, trẻ em có bổn phận nào đối với gia đình và nhà trường?",
      correct: "Kính trọng ông bà cha mẹ, lễ phép với thầy cô, chăm chỉ học tập và chấp hành nội quy",
      wrong: [
        "Trẻ em chỉ có quyền lợi, không có bất kì bổn phận nào",
        "Phải nghỉ học sớm để đi làm kiếm tiền",
        "Được phép làm bất cứ điều gì mình thích kể cả ảnh hưởng người khác",
      ],
      explanation: "Quyền luôn đi đôi với bổn phận theo Luật Trẻ em Việt Nam.",
    },
    {
      grade: 6, difficulty: 2, topic: "Yêu thương con người",
      question: "Trong giờ ra chơi, thấy một bạn mới chuyển lớp bị các bạn khác trêu chọc vì giọng nói vùng miền, em nên làm gì?",
      correct: "Nhắc nhở các bạn ngừng trêu chọc, đến làm quen động viên bạn mới và báo thầy cô nếu cần",
      wrong: [
        "Cười theo để hoà đồng với đám đông",
        "Quay video đăng lên mạng xã hội",
        "Lờ đi coi như không thấy gì",
      ],
      explanation: "Yêu thương và tôn trọng con người thể hiện qua sự đồng cảm, bảo vệ bạn trước hành vi thiếu tôn trọng.",
    },
    {
      grade: 6, difficulty: 2, topic: "Siêng năng, kiên trì",
      question: "Biểu hiện nào thể hiện sự kiên trì trong học tập?",
      correct: "Gặp bài toán khó vẫn bình tĩnh đọc lại lí thuyết, thử nhiều cách giải và nhờ thầy cô gợi ý đến khi hiểu",
      wrong: [
        "Thấy đề hơi dài là bỏ qua luôn",
        "Tìm đáp án trên mạng chép nguyên văn cho xong",
        "Chỉ học môn mình thích, bỏ hẳn các môn khác",
      ],
      explanation: "Kiên trì là quyết tâm bền bỉ vượt qua khó khăn để đạt mục tiêu tốt đẹp.",
    },
    // --- Lớp 6 · Khó (3) ---
    {
      grade: 6, difficulty: 3, topic: "Phân biệt Tiết kiệm vs Keo kiệt",
      question: "Nhận định nào phân biệt chính xác ranh giới giữa “tiết kiệm” và “keo kiệt”?",
      correct: "Tiết kiệm chi tiêu hợp lí, sẵn sàng sẻ chia khi cần; keo kiệt bủn xỉn quá mức, ngay cả việc chính đáng hay giúp người khó khăn cũng không chịu chi",
      wrong: [
        "Tiết kiệm chỉ áp dụng cho người nghèo còn keo kiệt áp dụng cho người giàu",
        "Tiết kiệm là không mua sách vở còn keo kiệt là mua đồ đắt tiền",
        "Hai khái niệm này hoàn toàn giống nhau về bản chất",
      ],
      explanation: "Tiết kiệm xuất phát từ sự trân trọng giá trị lao động và biết dùng đúng chỗ; keo kiệt xuất phát từ ích kỉ.",
    },
    {
      grade: 6, difficulty: 3, topic: "Ứng xử với truyền thống gia đình",
      question: "Cách ứng xử nào đúng đắn nhất trước các truyền thống của gia đình, dòng họ?",
      correct: "Tự hào, giữ gìn và phát huy truyền thống tốt đẹp (hiếu học, nhân ái), đồng thời mạnh dạn loại bỏ hủ tục lạc hậu",
      wrong: [
        "Giữ nguyên tất cả mọi tập tục xưa cũ kể cả những thói quen gây hại sức khoẻ",
        "Bỏ hết mọi truyền thống gia đình vì cho rằng đã lỗi thời",
        "Chỉ tự hào khoe khoang thành tích của ông bà mà không cần tự cố gắng",
      ],
      explanation: "Kế thừa có chọn lọc giúp phát huy giá trị tốt đẹp phù hợp thời đại mới.",
    },
    {
      grade: 6, difficulty: 3, topic: "Xử lí tình huống an toàn cá nhân",
      question: "Khi ở nhà một mình, có người lạ gõ cửa tự xưng là bạn của bố mẹ nhờ mở cửa vào lấy đồ, em xử lí đúng nhất là:",
      correct: "Tuyệt đối không mở cửa, gọi điện ngay cho bố mẹ để xác minh trực tiếp",
      wrong: [
        "Mở cửa mời vào nhà uống nước rồi mới gọi bố mẹ",
        "Đưa chìa khoá dự phòng cho người lạ",
        "Nói to cho người lạ biết mình đang ở nhà một mình",
      ],
      explanation: "Không mở cửa cho người lạ và xác minh qua kênh liên lạc trực tiếp của bố mẹ là nguyên tắc an toàn cơ bản.",
    },
    {
      grade: 6, difficulty: 3, topic: "Mối quan hệ công dân – Nhà nước",
      question: "Vì sao trẻ em dưới 18 tuổi vẫn được khẳng định là công dân nước CHXHCN Việt Nam dù chưa có quyền bầu cử?",
      correct: "Vì tư cách công dân xác lập ngay khi có quốc tịch Việt Nam, được Nhà nước bảo hộ các quyền cơ bản và thực hiện nghĩa vụ phù hợp lứa tuổi",
      wrong: [
        "Vì trẻ em có đầy đủ mọi quyền giống hệt người trưởng thành kể cả lái xe phân khối lớn",
        "Vì mọi người sinh sống tại Việt Nam đều tự động có quốc tịch Việt Nam",
        "Vì chỉ khi đi học lớp 6 mới bắt đầu trở thành công dân",
      ],
      explanation: "Quốc tịch xác lập tư cách công dân từ khi mới sinh; một số quyền chính trị đặc thù như bầu cử gắn với độ tuổi luật định (đủ 18 tuổi).",
    },

    // --- Lớp 7 · Dễ (1) ---
    {
      grade: 7, difficulty: 1, topic: "Phòng chống bạo lực học đường",
      question: "Hành vi nào sau đây thuộc biểu hiện của bạo lực học đường?",
      correct: "Đánh bạn, đe doạ, cô lập hoặc lăng mạ, tung tin xấu bôi nhọ bạn trên mạng",
      wrong: [
        "Góp ý thẳng thắn nhưng lịch sự khi làm việc nhóm",
        "Nhắc bạn giữ trật tự trong giờ học",
        "Thi đua giành điểm cao trong lớp",
      ],
      explanation: "Bạo lực học đường gồm cả bạo lực thể chất, tinh thần và bạo lực trên không gian mạng.",
    },
    {
      grade: 7, difficulty: 1, topic: "Giữ chữ tín",
      question: "Hành động nào thể hiện đức tính giữ chữ tín?",
      correct: "Trả sách mượn của bạn đúng ngày đã hẹn và giữ sách sạch đẹp",
      wrong: [
        "Hứa làm phần việc nhóm nhưng sát giờ nộp mới báo quên",
        "Mượn đồ dùng học tập rồi làm hỏng nhưng không nói",
        "Hẹn đi học nhóm lúc 8 giờ nhưng 9 giờ mới đến không báo trước",
      ],
      explanation: "Giữ chữ tín là coi trọng lòng tin của mọi người đối với mình, biết trọng lời hứa và làm tròn trách nhiệm.",
    },
    {
      grade: 7, difficulty: 1, topic: "Bảo tồn di sản văn hoá",
      question: "Trong các địa danh sau, đâu là di sản văn hoá – thiên nhiên cần được bảo tồn của Việt Nam?",
      correct: "Vịnh Hạ Long, Phố cổ Hội An, Quần thể di tích Cố đô Huế",
      wrong: [
        "Trung tâm thương mại vừa khai trương",
        "Bãi rác tập trung của khu công nghiệp",
        "Biển quảng cáo ven đường",
      ],
      explanation: "Các di sản vật thể và phi vật thể là tài sản quý giá phản ánh lịch sử, bản sắc dân tộc.",
    },
    {
      grade: 7, difficulty: 1, topic: "Quản lí tiền lớp 7",
      question: "Nguyên tắc quan trọng khi học sinh lớp 7 quản lí tiền tiêu vặt là gì?",
      correct: "Phân biệt rõ thứ “cần” và thứ “muốn”, ưu tiên khoản thiết yếu và dành một phần tiết kiệm",
      wrong: [
        "Có bao nhiêu tiền tiêu hết ngay trong ngày bấy nhiêu",
        "Vay mượn tiền bạn bè để mua đồ chơi đắt tiền",
        "Không bao giờ ghi chép các khoản đã chi",
      ],
      explanation: "Quản lí tiền hiệu quả giúp hình thành thói quen tài chính lành mạnh từ sớm.",
    },
    {
      grade: 7, difficulty: 1, topic: "Phòng chống tệ nạn xã hội",
      question: "Hành vi nào sau đây là tệ nạn xã hội cần tuyệt đối tránh xa?",
      correct: "Cờ bạc, ma tuý, mê tín dị đoan, sử dụng thuốc lá điện tử trái phép",
      wrong: ["Tham gia câu lạc bộ thể thao", "Đọc sách tại thư viện", "Hoạt động tình nguyện xanh"],
      explanation: "Tệ nạn xã hội gây tổn hại nghiêm trọng tới sức khoẻ, tương lai cá nhân và trật tự an toàn xã hội.",
    },
    // --- Lớp 7 · Trung bình (2) ---
    {
      grade: 7, difficulty: 2, topic: "Ứng phó căng thẳng tâm lí",
      question: "Trước kì thi cuối kì cảm thấy rất lo lắng và áp lực, cách giải toả tâm lí lành mạnh nhất là gì?",
      correct: "Lập kế hoạch ôn tập hợp lí, nghỉ ngơi đủ giấc, hít thở sâu, vận động nhẹ và chia sẻ với bố mẹ/thầy cô",
      wrong: [
        "Thức trắng cả đêm uống thật nhiều nước tăng lực",
        "Đóng cửa phòng chơi game xuyên đêm để quên lo âu",
        "Giữ kín mọi áp lực và cáu gắt với mọi người",
      ],
      explanation: "Cân bằng giữa học tập, nghỉ ngơi và tìm sự hỗ trợ tinh thần giúp vượt qua căng thẳng tích cực.",
    },
    {
      grade: 7, difficulty: 2, topic: "Học tập tự giác, tích cực",
      question: "Biểu hiện nào chứng tỏ học sinh có tinh thần học tập tự giác, tích cực?",
      correct: "Chủ động chuẩn bị bài trước khi đến lớp, đặt câu hỏi khi chưa hiểu và tìm thêm bài tập mở rộng",
      wrong: [
        "Chỉ mở vở khi bố mẹ ngồi bên cạnh giám sát",
        "Học thuộc lòng máy móc không cần hiểu bản chất",
        "Chỉ ôn bài đúng một tối trước khi kiểm tra",
      ],
      explanation: "Học tập tự giác, tích cực là chủ động chiếm lĩnh tri thức vì mục tiêu phát triển bản thân, không đợi nhắc nhở.",
    },
    {
      grade: 7, difficulty: 2, topic: "Quan tâm, cảm thông, chia sẻ",
      question: "Điểm cốt lõi tạo nên sự “cảm thông” trong ứng xử với người khác là gì?",
      correct: "Biết đặt mình vào hoàn cảnh của người khác để thấu hiểu cảm xúc và khó khăn của họ",
      wrong: [
        "Bố thí tiền bạc kèm thái độ coi thường",
        "Tò mò hỏi han chuyện riêng tư để kể cho người khác",
        "Chỉ giúp đỡ khi chắc chắn được đền đáp",
      ],
      explanation: "Cảm thông xuất phát từ lòng chân thành, tôn trọng và sự thấu hiểu nỗi niềm của người khác.",
    },
    {
      grade: 7, difficulty: 2, topic: "Bảo tồn di sản văn hoá",
      question: "Khi đi tham quan khu di tích lịch sử, việc làm nào của học sinh góp phần bảo vệ di sản?",
      correct: "Giữ vệ sinh chung, không viết vẽ bậy lên tường/bia đá và giới thiệu nét đẹp di tích tới bạn bè",
      wrong: [
        "Khắc tên mình lên cây cổ thụ hoặc tường đá để làm kỉ niệm",
        "Tự ý chạm vào hiện vật trưng bày có biển cấm",
        "Bẻ cành hoa trong khuôn viên di tích mang về",
      ],
      explanation: "Mọi hành động viết vẽ bậy, xâm hại hiện vật đều phá hoại giá trị nguyên gốc của di sản.",
    },
    {
      grade: 7, difficulty: 2, topic: "Xử lí tình huống bạo lực học đường",
      question: "Khi chứng kiến một nhóm học sinh đang dồn ép, bắt nạt bạn cùng trường sau giờ học, em nên làm gì?",
      correct: "Báo ngay cho thầy cô, bảo vệ nhà trường hoặc người lớn gần nhất; không đứng cổ vũ hay quay clip phát tán",
      wrong: [
        "Rút điện thoại quay video đăng lên mạng câu lượt xem",
        "Một mình lao vào đánh nhau với cả nhóm",
        "Đứng xem rồi đi về không nói với ai",
      ],
      explanation: "Báo kịp thời cho người có trách nhiệm vừa đảm bảo an toàn cho bản thân vừa ngăn chặn bạo lực hiệu quả.",
    },
    // --- Lớp 7 · Khó (3) ---
    {
      grade: 7, difficulty: 3, topic: "Giữ chữ tín trong tình huống khó khăn",
      question: "Nam hứa chiều Chủ nhật đến hướng dẫn Minh ôn Toán, nhưng sáng Chủ nhật nhà Nam có việc đột xuất rất gấp không thể đi được. Cách xử lí giữ chữ tín nhất là:",
      correct: "Gọi điện xin lỗi Minh từ sớm, giải thích rõ lí do và chủ động hẹn lại thời gian bù cụ thể",
      wrong: [
        "Im lặng không đến để tránh bị bạn trách",
        "Tắt điện thoại suốt cả ngày Chủ nhật",
        "Nhờ người khác nói dối là mình bị ốm nặng",
      ],
      explanation: "Khi gặp hoàn cảnh bất khả kháng, sự trung thực, báo trước sớm và có phương án bù đắp chính là cách bảo vệ uy tín và lòng tin.",
    },
    {
      grade: 7, difficulty: 3, topic: "Phòng ngừa cạm bẫy tệ nạn",
      question: "Khi một người quen mời dùng thử “kẹo lạ” hoặc thuốc lá điện tử mùi trái cây với lời rủ rê “thử một lần cho biết, không nghiện đâu”, nhận thức đúng đắn nhất là:",
      correct: "Kiên quyết từ chối và rời khỏi nơi đó ngay vì các chất gây nghiện thường ngụy trang tinh vi, thử một lần đã tiềm ẩn nguy cơ lệ thuộc",
      wrong: [
        "Thử một hơi nhỏ cho khỏi mất lòng người quen",
        "Cầm mang về chia cho bạn khác dùng thử trước",
        "Tin rằng hương trái cây hoàn toàn vô hại",
      ],
      explanation: "Thuốc lá điện tử và ma tuý núp bóng thực phẩm/đồ uống có thể chứa nicotine nồng độ cao hoặc chất ma tuý tổng hợp cực độc.",
    },
    {
      grade: 7, difficulty: 3, topic: "Phân loại di sản văn hoá",
      question: "Nhóm nào sau đây chỉ gồm các Di sản văn hoá PHI VẬT THỂ của Việt Nam?",
      correct: "Dân ca Quan họ Bắc Ninh, Nhã nhạc cung đình Huế, Đờn ca tài tử Nam Bộ",
      wrong: [
        "Hoàng thành Thăng Long, Thành nhà Hồ, Thánh địa Mỹ Sơn",
        "Vịnh Hạ Long, Phong Nha – Kẻ Bàng, Quần thể Tràng An",
        "Phố cổ Hội An, Đền Hùng, Văn Miếu – Quốc Tử Giám",
      ],
      explanation: "Di sản phi vật thể là các giá trị tinh thần (âm nhạc, lễ hội, tiếng nói, nghề thủ công); các công trình kiến trúc và danh thắng là di sản vật thể/thiên nhiên.",
    },
    {
      grade: 7, difficulty: 3, topic: "Hậu quả pháp lí của bạo lực mạng",
      question: "Vì sao việc chia sẻ, bình luận hùa theo bài đăng bôi nhọ danh dự bạn học trên mạng xã hội cũng là hành vi sai trái?",
      correct: "Vì hành vi phát tán làm tổn thương tinh thần nạn nhân nghiêm trọng hơn và có thể vi phạm quy định pháp luật về bảo vệ danh dự, nhân phẩm",
      wrong: [
        "Chỉ người viết bài đầu tiên mới có lỗi, người chia sẻ vô can",
        "Nếu xoá bình luận sau 1 ngày thì không gây hậu quả gì",
        "Chỉ bị coi là sai khi nạn nhân biết tên thật của người bình luận",
      ],
      explanation: "Tiếp tay phát tán thông tin xúc phạm nhân phẩm người khác là hành vi vi phạm đạo đức và pháp luật.",
    },

    // --- Lớp 8 · Dễ (1) ---
    {
      grade: 8, difficulty: 1, topic: "Bảo vệ môi trường",
      question: "Hành động nào sau đây góp phần thiết thực bảo vệ môi trường sống?",
      correct: "Phân loại rác tại nguồn, hạn chế đồ nhựa dùng một lần và trồng thêm cây xanh",
      wrong: ["Đốt rác thải nhựa ở vườn nhà", "Xả nước thải chưa xử lí xuống ao hồ", "Hái phá cây xanh nơi công cộng"],
      explanation: "Phân loại rác giúp tái chế hiệu quả và giảm ô nhiễm đất, nước, không khí.",
    },
    {
      grade: 8, difficulty: 1, topic: "Bảo vệ lẽ phải",
      question: "Bảo vệ lẽ phải là gì?",
      correct: "Ủng hộ, bảo vệ điều đúng đắn, phù hợp với đạo đức và pháp luật; phê phán điều sai trái",
      wrong: [
        "Luôn bênh vực bạn thân dù bạn làm sai",
        "Nghe theo số đông dù biết việc đó trái quy định",
        "Im lặng trước mọi sai phạm để giữ yên thân",
      ],
      explanation: "Lẽ phải là những điều đúng đắn, công bằng, phù hợp lợi ích chung của xã hội.",
    },
    {
      grade: 8, difficulty: 1, topic: "Tôn trọng sự đa dạng dân tộc",
      question: "Thái độ đúng đắn đối với sự đa dạng văn hoá của 54 dân tộc Việt Nam và các dân tộc trên thế giới là:",
      correct: "Tôn trọng, tìm hiểu và học hỏi nét đẹp văn hoá của các dân tộc, không kì thị phân biệt",
      wrong: [
        "Cho rằng chỉ văn hoá vùng mình mới tiến bộ",
        "Chế giễu trang phục và ngôn ngữ của dân tộc khác",
        "Bắt chước mù quáng mọi trào lưu nước ngoài",
      ],
      explanation: "Tôn trọng sự đa dạng tạo nên khối đại đoàn kết và làm phong phú văn hoá nhân loại.",
    },
    {
      grade: 8, difficulty: 1, topic: "Phòng ngừa tai nạn cháy nổ",
      question: "Khi phát hiện mùi khí gas rò rỉ nồng nặc trong bếp, việc TUYỆT ĐỐI KHÔNG ĐƯỢC LÀM là gì?",
      correct: "Bật công tắc điện, bật lửa hoặc dùng điện thoại ngay tại khu vực rò rỉ gas",
      wrong: [
        "Khoá van bình gas nếu an toàn",
        "Mở rộng cửa sổ thông thoáng tự nhiên",
        "Di chuyển ra khỏi khu vực nguy hiểm và báo người lớn/114",
      ],
      explanation: "Tia lửa điện từ công tắc hay bật lửa có thể kích nổ hỗn hợp khí gas ngay lập tức.",
    },
    {
      grade: 8, difficulty: 1, topic: "Lao động cần cù, sáng tạo",
      question: "Biểu hiện của sự sáng tạo trong học tập và lao động là:",
      correct: "Luôn suy nghĩ tìm tòi cách làm mới khoa học, hiệu quả hơn thay vì rập khuôn máy móc",
      wrong: [
        "Làm việc cẩu thả cho nhanh xong",
        "Phá bỏ mọi quy tắc an toàn lao động",
        "Sao chép y nguyên bài của người khác",
      ],
      explanation: "Cần cù kết hợp sáng tạo giúp nâng cao năng suất và chất lượng công việc.",
    },
    // --- Lớp 8 · Trung bình (2) ---
    {
      grade: 8, difficulty: 2, topic: "Lập kế hoạch mục tiêu cá nhân",
      question: "Một mục tiêu học tập cá nhân hiệu quả cần đảm bảo những yếu tố nào?",
      correct: "Cụ thể, đo lường được, vừa sức, có thời hạn rõ ràng và đi kèm kế hoạch hành động",
      wrong: [
        "Càng chung chung càng dễ thực hiện",
        "Đặt mục tiêu vượt xa khả năng thực tế để tự tạo áp lực",
        "Chỉ nghĩ trong đầu, không cần xác định mốc thời gian",
      ],
      explanation: "Mục tiêu rõ ràng theo nguyên tắc SMART giúp theo dõi tiến độ và dễ đạt kết quả thật.",
    },
    {
      grade: 8, difficulty: 2, topic: "Phòng chống bạo lực gia đình",
      question: "Hành vi nào sau đây CŨNG được pháp luật xác định là bạo lực gia đình (không chỉ đánh đập thể xác)?",
      correct: "Lăng mạ, xúc phạm danh dự nhân phẩm, bỏ mặc không chăm sóc hoặc cưỡng ép thành viên gia đình",
      wrong: [
        "Cha mẹ nhắc nhở con cái học bài đúng giờ",
        "Các thành viên phân công nhau làm việc nhà phù hợp sức khoẻ",
        "Gia đình họp bàn kế hoạch chi tiêu hằng tháng",
      ],
      explanation: "Luật Phòng, chống bạo lực gia đình quy định rõ các hình thức bạo lực thể chất, tinh thần, kinh tế và tình dục.",
    },
    {
      grade: 8, difficulty: 2, topic: "Quyền và nghĩa vụ lao động",
      question: "Theo Bộ luật Lao động Việt Nam, người lao động dưới 15 tuổi có được làm công việc nặng nhọc, độc hại, nguy hiểm không?",
      correct: "Bị nghiêm cấm theo pháp luật nhằm bảo vệ sự phát triển thể chất và tinh thần của trẻ em",
      wrong: [
        "Được phép làm bình thường nếu trả lương cao",
        "Được phép làm ca đêm từ 22 giờ đến 6 giờ sáng",
        "Không có quy định nào giới hạn độ tuổi lao động",
      ],
      explanation: "Pháp luật lao động bảo vệ đặc biệt người chưa thành niên, cấm sử dụng lao động trẻ em vào việc nặng nhọc, độc hại.",
    },
    {
      grade: 8, difficulty: 2, topic: "Lập kế hoạch chi tiêu",
      question: "Khi lập kế hoạch chi tiêu hằng tháng cho bản thân, bước đầu tiên cần thực hiện là gì?",
      correct: "Xác định rõ tổng nguồn thu hiện có và liệt kê các mục tiêu/nhu cầu chi tiêu theo thứ tự ưu tiên",
      wrong: [
        "Mua hết các món đồ yêu thích trước rồi còn bao nhiêu mới tiết kiệm",
        "Ghi số tiền chi lớn hơn số tiền mình có",
        "Vay tiền bạn bè để tăng nguồn thu",
      ],
      explanation: "Cân đối thu – chi dựa trên nguồn lực thực tế giúp tránh bội chi và lãng phí.",
    },
    {
      grade: 8, difficulty: 2, topic: "Tài nguyên thiên nhiên",
      question: "Hành vi săn bắt, mua bán động vật hoang dã quý hiếm trái phép sẽ dẫn đến hậu quả nào?",
      correct: "Làm suy giảm đa dạng sinh học, mất cân bằng hệ sinh thái và bị xử phạt nghiêm khắc theo pháp luật",
      wrong: [
        "Giúp phát triển du lịch bền vững",
        "Không ảnh hưởng gì đến con người",
        "Chỉ bị nhắc nhở nhẹ vì động vật sống trong rừng tự nhiên",
      ],
      explanation: "Bảo vệ động vật hoang dã là trách nhiệm chung và được quy định chặt chẽ trong Bộ luật Hình sự & Luật Đa dạng sinh học.",
    },
    // --- Lớp 8 · Khó (3) ---
    {
      grade: 8, difficulty: 3, topic: "Bảo vệ lẽ phải có bản lĩnh và văn hoá",
      question: "Trong cuộc họp lớp, nhóm trưởng là bạn thân của Lan chấm sai điểm thi đua thiên vị cho tổ mình. Để bảo vệ lẽ phải một cách văn minh, Lan nên:",
      correct: "Trao đổi thẳng thắn, đưa ra minh chứng cụ thể một cách bình tĩnh, tôn trọng để đề nghị chấm lại công bằng",
      wrong: [
        "Im lặng cho qua vì sợ mất tình bạn",
        "Nói xấu bạn thân sau lưng với các tổ khác",
        "To tiếng xúc phạm danh dự bạn ngay trước lớp",
      ],
      explanation: "Bảo vệ lẽ phải cần sự khách quan, dũng cảm nhưng vẫn giữ thái độ xây dựng, lịch sự và có căn cứ.",
    },
    {
      grade: 8, difficulty: 3, topic: "An toàn cháy nổ trong chung cư",
      question: "Khi xảy ra cháy lớn ở tầng dưới của toà nhà chung cư và khói dày đặc, biện pháp thoát nạn đúng kĩ năng là gì?",
      correct: "Dùng khăn ướt che mũi miệng, cúi thấp người men theo tường ra cầu thang bộ thoát hiểm, tuyệt đối không dùng thang máy",
      wrong: [
        "Chạy nhanh vào thang máy để xuống tầng trệt cho nhanh",
        "Đứng thẳng người chạy qua vùng khói đặc để hít thở",
        "Mở tung tất cả các cửa phòng khi hành lang đang cháy lớn",
      ],
      explanation: "Thang máy dễ mất điện gây kẹt chết người; khói độc bay lên cao nên cần cúi sát sàn và che khăn ẩm.",
    },
    {
      grade: 8, difficulty: 3, topic: "Hội nhập văn hoá có chọn lọc",
      question: "Học sinh lớp 8 nên thể hiện thái độ nào trước làn sóng giao lưu văn hoá toàn cầu hiện nay?",
      correct: "Hoà nhập nhưng không hoà tan: tiếp thu tinh hoa văn hoá tiến bộ của nhân loại đồng thời giữ gìn bản sắc dân tộc Việt Nam",
      wrong: [
        "Từ chối học ngoại ngữ và không tìm hiểu văn hoá nước ngoài",
        "Bắt chước mọi lối sống ngoại lai kể cả trào lưu phản cảm",
        "Chỉ coi trọng văn hoá phương Tây hơn truyền thống dân tộc",
      ],
      explanation: "Giao lưu văn hoá tích cực giúp mở mang tri thức nhưng vẫn giữ vững cốt cách và giá trị truyền thống tốt đẹp.",
    },
    {
      grade: 8, difficulty: 3, topic: "Quyền lao động & Giao kết hợp đồng",
      question: "Theo quy định pháp luật lao động, khi làm việc bán thời gian phù hợp độ tuổi (từ đủ 15 đến dưới 18 tuổi), người lao động cần lưu ý nguyên tắc nào?",
      correct: "Phải có giao kết hợp đồng rõ ràng, làm việc không quá 8 giờ/ngày và không ảnh hưởng đến thời gian học tập",
      wrong: [
        "Chỉ cần thoả thuận miệng, không cần biết mức lương hay giờ làm",
        "Có thể làm tăng ca 12 giờ/ngày vào ban đêm",
        "Người sử dụng lao động có quyền giữ bản chính căn cước công dân",
      ],
      explanation: "Pháp luật bảo vệ quyền làm việc an toàn, công bằng, đúng thời giờ cho lao động chưa thành niên.",
    },

    // --- Lớp 9 · Dễ (1) ---
    {
      grade: 9, difficulty: 1, topic: "Hiến pháp",
      question: "Trong hệ thống pháp luật nước Cộng hoà xã hội chủ nghĩa Việt Nam, văn bản nào là luật cơ bản có hiệu lực pháp lí cao nhất?",
      correct: "Hiến pháp",
      wrong: ["Nghị định của Chính phủ", "Thông tư của Bộ", "Nội quy cơ quan"],
      explanation: "Hiến pháp là đạo luật gốc; mọi văn bản pháp luật khác đều phải phù hợp với Hiến pháp.",
    },
    {
      grade: 9, difficulty: 1, topic: "Sống có lí tưởng",
      question: "Lí tưởng sống cao đẹp của thanh niên, học sinh Việt Nam hiện nay là gì?",
      correct: "Phấn đấu học tập, rèn luyện để hoàn thiện bản thân, xây dựng và bảo vệ Tổ quốc giàu mạnh, văn minh",
      wrong: [
        "Chỉ chạy theo hưởng thụ vật chất cá nhân bằng mọi giá",
        "Sống buông xuôi không cần kế hoạch tương lai",
        "Thờ ơ với các vấn đề chung của cộng đồng",
      ],
      explanation: "Lí tưởng sống là mục đích sống tốt đẹp, cao cả tạo động lực vươn lên cống hiến cho gia đình và xã hội.",
    },
    {
      grade: 9, difficulty: 1, topic: "Khoan dung",
      question: "Biểu hiện nào thể hiện đức tính khoan dung?",
      correct: "Sẵn sàng tha thứ khi bạn đã nhận ra lỗi lầm và chân thành sửa chữa",
      wrong: [
        "Cố chấp, ghi thù lâu dài dù bạn đã xin lỗi",
        "Dung túng, bao che cho bạn tiếp tục vi phạm nội quy",
        "Gây gổ trả đũa khi xảy ra va chạm nhỏ",
      ],
      explanation: "Khoan dung là rộng lòng tha thứ cho người biết hối cải, không đồng nghĩa với dung túng sai trái.",
    },
    {
      grade: 9, difficulty: 1, topic: "Bảo vệ hoà bình",
      question: "Hành động nào của học sinh thể hiện tinh thần yêu chuộng và bảo vệ hoà bình trong đời sống hằng ngày?",
      correct: "Giải quyết mâu thuẫn bằng đối thoại thiện chí, tôn trọng bạn bè và tham gia hoạt động kết nối hữu nghị",
      wrong: [
        "Kích động xô xát khi xảy ra bất đồng ý kiến",
        "Phân biệt đối xử với các bạn khác hoàn cảnh",
        "Ủng hộ bạo lực để giải quyết tranh chấp",
      ],
      explanation: "Xây dựng hoà bình bắt đầu từ lối sống thân thiện, tôn trọng và giải quyết xung đột bằng thương lượng hoà bình.",
    },
    {
      grade: 9, difficulty: 1, topic: "Tiêu dùng thông minh",
      question: "Hành vi nào thể hiện thói quen tiêu dùng thông minh?",
      correct: "Kiểm tra nguồn gốc, hạn sử dụng, so sánh giá – chất lượng và chỉ mua đúng nhu cầu",
      wrong: [
        "Mua ồ ạt theo trào lưu quảng cáo mà không xem thông tin sản phẩm",
        "Chỉ chọn hàng rẻ nhất dù không rõ xuất xứ",
        "Bỏ qua hoá đơn và chính sách bảo hành khi mua đồ điện tử",
      ],
      explanation: "Tiêu dùng thông minh bảo vệ sức khoẻ, quyền lợi người tiêu dùng và tiết kiệm tài chính.",
    },
    // --- Lớp 9 · Trung bình (2) ---
    {
      grade: 9, difficulty: 2, topic: "Khách quan và công bằng",
      question: "Biểu hiện nào thể hiện sự khách quan và công bằng trong công việc tập thể?",
      correct: "Đánh giá kết quả dựa trên tiêu chí rõ ràng, sự thật và đóng góp thực tế, không thiên vị người quen",
      wrong: [
        "Chia đều điểm tối đa cho cả người làm tích cực lẫn người không làm gì",
        "Ưu ái chấm điểm cao hơn cho bạn thân",
        "Chỉ nghe lời kể từ một phía rồi vội vàng kết luận",
      ],
      explanation: "Khách quan là nhìn nhận đúng sự thật không định kiến; công bằng là đối xử bình đẳng theo đúng công sức và quy định.",
    },
    {
      grade: 9, difficulty: 2, topic: "Quản lí thời gian hiệu quả",
      question: "Theo ma trận quản lí thời gian, nhóm công việc nào cần được ưu tiên giải quyết TRƯỚC TIÊN?",
      correct: "Công việc vừa QUAN TRỌNG vừa KHẨN CẤP",
      wrong: [
        "Công việc không quan trọng và không khẩn cấp",
        "Công việc giải trí tuỳ hứng",
        "Trì hoãn việc quan trọng để làm việc vặt trước",
      ],
      explanation: "Ưu tiên việc quan trọng – khẩn cấp, đồng thời lên lịch sớm cho việc quan trọng nhưng chưa khẩn cấp để tránh bị động.",
    },
    {
      grade: 9, difficulty: 2, topic: "Quyền tự do kinh doanh & Nghĩa vụ thuế",
      question: "Theo Hiến pháp và pháp luật Việt Nam, công dân thực hiện quyền tự do kinh doanh phải tuân thủ nguyên tắc nào?",
      correct: "Kinh doanh những ngành, nghề mà pháp luật không cấm và thực hiện đầy đủ nghĩa vụ nộp thuế",
      wrong: [
        "Được phép kinh doanh mọi mặt hàng kể cả hàng cấm nếu có lãi",
        "Có quyền tự chọn nộp thuế hoặc không nộp thuế",
        "Không cần đăng kí kinh doanh theo quy định",
      ],
      explanation: "Tự do kinh doanh trong khuôn khổ pháp luật đi đôi với nghĩa vụ đóng thuế xây dựng đất nước.",
    },
    {
      grade: 9, difficulty: 2, topic: "Vi phạm pháp luật",
      question: "Hành vi học sinh điều khiển xe máy điện vượt đèn đỏ và không đội mũ bảo hiểm thuộc loại vi phạm pháp luật nào?",
      correct: "Vi phạm hành chính",
      wrong: ["Vi phạm dân sự", "Vi phạm kỉ luật lao động", "Không phải vi phạm pháp luật"],
      explanation: "Xâm phạm các quy tắc quản lí nhà nước về trật tự an toàn giao thông (chưa đến mức truy cứu hình sự) là vi phạm hành chính.",
    },
    {
      grade: 9, difficulty: 2, topic: "Thích ứng với thay đổi",
      question: "Khi chuyển lên môi trường học tập mới (THPT) với phương pháp học khác biệt, cách thích ứng tích cực nhất là gì?",
      correct: "Giữ tâm thế cởi mở, chủ động tìm hiểu quy định mới, điều chỉnh phương pháp học và tìm kiếm sự hỗ trợ khi cần",
      wrong: [
        "Giữ nguyên thói quen cũ và từ chối hợp tác với bạn mới",
        "Lo âu thụ động, thu mình lại không tham gia hoạt động lớp",
        "Đổ lỗi cho hoàn cảnh mới quá khó khăn",
      ],
      explanation: "Chấp nhận thay đổi là tất yếu và chủ động học hỏi giúp biến thách thức thành cơ hội trưởng thành.",
    },
    // --- Lớp 9 · Khó (3) ---
    {
      grade: 9, difficulty: 3, topic: "Phân biệt các loại trách nhiệm pháp lí",
      question: "Anh K vay tiền ngân hàng đến hạn nhưng cố tình trốn tránh không trả theo hợp đồng vay đã kí. Anh K phải chịu trách nhiệm pháp lí nào?",
      correct: "Trách nhiệm dân sự",
      wrong: ["Trách nhiệm kỉ luật", "Trách nhiệm hành chính giao thông", "Không phải chịu trách nhiệm nào"],
      explanation: "Vi phạm nghĩa vụ tài sản trong hợp đồng vay mượn giữa các chủ thể bình đẳng làm phát sinh trách nhiệm dân sự.",
    },
    {
      grade: 9, difficulty: 3, topic: "Bản chất của Khoan dung",
      question: "Sự khác biệt căn bản giữa “khoan dung” và “dễ dãi, bao che” là gì?",
      correct: "Khoan dung chỉ ra cái sai để người phạm lỗi nhận thức và sửa chữa rồi mới tha thứ; còn bao che là lờ đi cái sai khiến họ tiếp tục tái phạm",
      wrong: [
        "Khoan dung chỉ dành cho người lớn, học sinh không cần thực hiện",
        "Bao che giúp tình bạn bền vững hơn khoan dung",
        "Khoan dung nghĩa là không bao giờ góp ý lỗi sai của ai",
      ],
      explanation: "Khoan dung luôn gắn với nguyên tắc đạo đức, hướng tới sự tiến bộ và sửa sai chân thành.",
    },
    {
      grade: 9, difficulty: 3, topic: "Vai trò của thuế đối với xã hội",
      question: "Vì sao nộp thuế đầy đủ, trung thực không chỉ là nghĩa vụ bắt buộc mà còn mang lại lợi ích trực tiếp cho mọi công dân?",
      correct: "Vì nguồn thu từ thuế tạo ngân sách Nhà nước đầu tư trường học, bệnh viện, đường sá, quốc phòng và an sinh xã hội",
      wrong: [
        "Vì tiền thuế sẽ được hoàn trả 100% bằng tiền mặt vào cuối tháng",
        "Vì nộp thuế giúp doanh nghiệp được miễn mọi quy định bảo vệ môi trường",
        "Vì thuế chỉ dùng để chi cho các công ty tư nhân",
      ],
      explanation: "Thuế là nguồn lực tài chính chủ yếu để Nhà nước vận hành dịch vụ công thiết yếu phục vụ toàn dân.",
    },
    {
      grade: 9, difficulty: 3, topic: "Cấu thành vi phạm pháp luật",
      question: "Một hành vi bị coi là vi phạm pháp luật khi hội tụ đủ các dấu hiệu cơ bản nào?",
      correct: "Là hành vi trái pháp luật, có lỗi của chủ thể và do người có năng lực trách nhiệm pháp lí thực hiện",
      wrong: [
        "Chỉ cần có suy nghĩ xấu trong đầu dù chưa hành động",
        "Bất kì hành động nào gây thiệt hại kể cả do thiên tai bất khả kháng",
        "Chỉ khi hành vi đó bị quay video đăng lên mạng",
      ],
      explanation: "Pháp luật chỉ xử lí hành vi cụ thể trái pháp luật, có yếu tố lỗi (cố ý/vô ý) và chủ thể có năng lực trách nhiệm pháp lí theo độ tuổi/nhận thức.",
    },
  ],
};
