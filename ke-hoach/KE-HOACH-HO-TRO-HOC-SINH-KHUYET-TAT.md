<!-- Bản sao từ tài liệu Claude Docs: https://claude.ai/artifact/E77B8Ntd8UzSNdPEa54E88 (20/11/2026). Sửa ở tài liệu gốc rồi xuất lại nếu cần. -->

# Kế hoạch SmartStudy hỗ trợ học sinh khuyết tật

Nov 20, 2026 · @Lê Hương

**Tóm tắt.** Bắt đầu từ vòng thi KHKT cấp trường (bản 1.5.0, cuối 12/2026), SmartStudy thêm một gói “Hỗ trợ học tập” bật/tắt được và 11 tính năng ít app nào ở Việt Nam có, để học sinh THCS thuộc 9 dạng khuyết tật tự học được cùng app với bạn bè. Ưu tiên số một là học sinh khiếm thính: Việt Nam có khoảng 116.000 trẻ khiếm thính, nhưng tài liệu ngôn ngữ ký hiệu chỉ có đến lớp 5. Kế hoạch dựa trên nghiên cứu về từng dạng khuyết tật, cách các tấm gương vượt khó đã học, và một vòng đóng vai 7 bạn học sinh để loại những thứ các bạn sẽ không dùng.

Bốn điểm khác biệt:

- **Phụ đề lớp học và bảng trò chuyện hai chiều** cho học sinh điếc học hòa nhập.
- **Ký hiệu cho thuật ngữ THCS** và **nhìn thấy 6 thanh điệu tiếng Việt**.
- **Bản Dễ hiểu, giải nghĩa bóng trong Ngữ văn, Toán không cần nhìn**.
- **Kế hoạch giáo dục cá nhân trên app**, nối học sinh với phụ huynh và nhà trường.

## Bối cảnh và số liệu

Cứ khoảng 36 trẻ thì có 1 trẻ khuyết tật, và hầu hết các em học chung lớp với bạn bình thường, nên một app học phổ thông có tuỳ chọn hỗ trợ sẽ chạm đến đúng chỗ các em học.

| Chỉ số | Con số | Nguồn |
| --- | --- | --- |
| Trẻ 2–17 tuổi có khuyết tật | 2,79% (5–17 tuổi: 2,81%) | [Điều tra quốc gia người khuyết tật 2016, UNICEF](https://www.unicef.org/vietnam/press-releases/launch-key-findings-viet-nams-first-large-scale-national-survey-people-disabilities) |
| Trẻ khuyết tật có giấy xác nhận khuyết tật | 16,8% | cùng nguồn |
| Trẻ khuyết tật độ tuổi tiểu học được đi học | 66,5% (trẻ nói chung: 97%) | [Tuổi Trẻ, 21/04/2026](https://tuoitre.vn/2-5-trieu-tre-khiem-thinh-khong-can-thiep-ngay-dau-doi-tre-se-ngheo-ngon-ngu-20260420084504232.htm) |
| Người khuyết tật nghe, nói | khoảng 2,5 triệu | Tuổi Trẻ, 21/04/2026 |
| Trẻ khiếm thính | khoảng 116.000, phần lớn học bằng đọc môi và máy trợ thính | [Ngân hàng Thế giới, 2022](https://www.worldbank.org/vi/news/feature/2022/11/17/how-vietnam-opened-new-doors-for-deaf-children.print) |
| Từ vựng ngôn ngữ ký hiệu đã biên soạn cho học sinh | 4.000 từ + 150 video Toán, Tiếng Việt – chỉ cho lớp 1–5 | Ngân hàng Thế giới, dự án QIPEDC |
| Học sinh khuyết tật học ở lớp bình thường | 94,2% (Tổng cục Thống kê 2018, qua một nghiên cứu trích lại – cần kiểm bản gốc) | tạp chí giáo dục trên vjol.info.vn |

Ba điều này quyết định hướng của kế hoạch:

- **Khoảng trống cấp THCS.** Tài liệu ngôn ngữ ký hiệu dừng ở lớp 5. Một bài báo nhận định Việt Nam chưa có trường chuyên biệt cho học sinh khiếm thính từ cấp 2 trở lên ([Báo Pháp Luật](https://baophapluat.vn/nguoi-nghe-bang-mat-post106323.html)). SmartStudy dạy đúng lớp 6–9.
- **Kế hoạch giáo dục cá nhân.** Các trường làm kế hoạch này cho từng học sinh khuyết tật theo [Thông tư 03/2018/TT-BGDĐT](https://luatvietnam.vn/giao-duc/thong-tu-03-2018-tt-bgddt-quy-dinh-ve-giao-duc-hoa-nhap-doi-voi-nguoi-khuyet-tat-160422-d1.html), và giáo viên phải theo dõi, đánh giá. App có sẵn tài khoản phụ huynh, nên có thể làm việc này dễ hơn.
- **Đa số trẻ khuyết tật chưa có giấy xác nhận khuyết tật.** Vì vậy app không được yêu cầu giấy tờ hay chẩn đoán mới cho bật hỗ trợ: ai cần thì tự bật.

## Mục tiêu và nguyên tắc

Mục tiêu: đến hết học kỳ II (05/2027), học sinh khiếm thính, nhìn kém, khó đọc, tăng động giảm chú ý hoặc khó vận động tự học được các chức năng chính của SmartStudy: bài học, luyện đề, flashcard, podcast, hộp công cụ. App cần đạt chuẩn WCAG 2.2 mức AA trên các trang đó.

- **Bật khi cần, không đổi bố cục.** Mọi hỗ trợ nằm trong một mục “Hỗ trợ học tập” ở Cài đặt. Học sinh bình thường thấy app y như cũ. Đây là bài học từ lần gỡ “SmartStudy Hubs” ngày 18/11/2026: gộp 17 mục thành 5 hub đã làm đảo lộn app và phải gỡ toàn bộ.
- **Mỗi nhóm khuyết tật có một gói bật sẵn.** Ví dụ chọn “Khiếm thính” là bật phụ đề, thông báo bằng hình và rung cùng lúc. Học sinh vẫn chỉnh từng mục riêng được.
- **Làm từng giai đoạn nhỏ.** Mỗi giai đoạn build được, thử được và bỏ riêng được nếu không hợp.
- **Dùng lại cái đã có.** App đã có đọc to bài học, nhập bằng giọng nói và lời thoại podcast; kế hoạch mở rộng chúng thay vì viết lại.
- **Thử với học sinh thật** trước khi coi là xong, có giáo viên giáo dục hòa nhập đi cùng.

## Hiện trạng app (bản 1.4.6)

App đã có nền tốt cho học sinh nhìn kém và khó đọc, nhưng gần như chưa có gì riêng cho học sinh khiếm thính.

| Đã có | Nằm ở đâu | Dùng cho |
| --- | --- | --- |
| Đọc to bài học (giọng máy) | LessonReader | Nhìn kém, khó đọc |
| Podcast có lời thoại hiện theo câu đang nói | PodcastPage | Khiếm thính (gần giống phụ đề) |
| Nhập bằng giọng nói, lệnh giọng nói | useVoiceToText, VoiceCommandOverlay | Khó vận động |
| Phát âm + phiên âm IPA trong Tra từ | features/dictionary | Khiếm thính nhẹ (nhìn phiên âm) |
| Khoảng 680 nhãn aria-label, role, alt | 105 file trong src | Người dùng trình đọc màn hình |
| Đồng hồ Pomodoro, Khoá học tập | PomodoroTimer, StudyLock | Tăng động giảm chú ý |

Khoảng trống chính:

- **Khiếm thính:** âm thanh đúng/sai trong game và luyện đề không có tín hiệu hình thay thế. English Pop và phần luyện phát âm bắt phải nghe. Chưa có ngôn ngữ ký hiệu.
- **Nhìn kém:** chưa có nút chỉnh cỡ chữ và chế độ tương phản cao. Lần kiểm tra axe-core ngày 18/11 tìm ra khoảng 150 phần tử thiếu tương phản màu trên 42 trang.
- **Khó đọc:** chưa có phông dễ đọc, giãn dòng, tô sáng từng câu khi đọc to.
- **Tăng động giảm chú ý:** hiệu ứng chuyển động nhiều (spotlight, pháo hoa), chưa có nút tắt gọn.
- **Khó vận động:** game cần bấm nhanh, có đếm giờ; chưa có tuỳ chọn thêm thời gian.

## Hiểu từng dạng khuyết tật: khó hơn các bạn ở đâu

Điểm chung của 9 dạng dưới đây: các bạn không kém thông minh hơn, mà bị chặn ở một “con đường vào” của kiến thức: nghe, nhìn, đọc, giữ tập trung, cầm nắm hay hiểu nghĩa bóng. App thắng khi mở được con đường khác cho cùng một bài học.

| Dạng | Khó hơn các bạn ở đâu | Điểm mạnh hay gặp | Giải pháp có bằng chứng | App cần làm |
| --- | --- | --- | --- | --- |
| Khiếm thính, nghe kém | Thiếu vốn ngôn ngữ từ nhỏ nên đọc hiểu chậm; tiếng Việt viết là ngôn ngữ thứ hai với bạn dùng ký hiệu; đọc môi cả tiết rất mệt; không theo kịp thảo luận lớp; 6 thanh điệu khó phát âm | Quan sát, trí nhớ hình ảnh | Ngôn ngữ đầy đủ (ký hiệu hoặc lời nói có hỗ trợ) là yếu tố dự báo mạnh nhất cho khả năng đọc; phụ đề; tài liệu chữ + hình | Mọi âm thanh có chữ; phụ đề lớp học; bài “Dễ hiểu” có hình; ký hiệu cho thuật ngữ; luyện thanh điệu bằng hình |
| Khiếm thị (mù) | Hình vẽ, đồ thị, hình học; tài liệu chưa số hoá; đọc bằng tai hoặc chữ nổi chậm hơn; hình nổi phải làm tay mất nhiều giờ | Trí nhớ, nghe nhanh | Tài liệu số + trình đọc màn hình (NVDA + giọng VNVoice của Sao Mai); đồ thị bằng âm thanh giúp hiểu tốt hơn giấy nổi | Nhãn đầy đủ; đọc công thức thành lời; đồ thị bằng âm thanh; xuất chữ nổi |
| Nhìn kém | Mỏi mắt; phóng to thì mất bối cảnh; chữ nhạt không đọc được | Dùng được màn hình nếu đủ to | Chữ to, tương phản cao, bố cục tự xếp lại khi phóng | Cỡ chữ đến 200% không vỡ trang; tương phản cao; chế độ đọc |
| Khó đọc (dyslexia) | Tiếng Việt viết sao đọc vậy, nên các bạn thường đọc đúng nhưng rất chậm và tốn sức; viết chính tả sai | Hiểu tốt khi nghe, ý tưởng tốt | Nghe kèm nhìn chữ, chia nhỏ văn bản, giãn chữ; phông “dành cho người khó đọc” không được chứng minh | Đọc to kèm tô sáng từng câu; chia đoạn; giãn chữ; nói thay gõ |
| Tăng động giảm chú ý (ADHD) | Giữ tập trung, trí nhớ làm việc, tự sắp xếp việc, ước lượng thời gian | Hăng say với điều mình thích, sáng tạo | Chia nhỏ việc; công cụ bên ngoài (đồng hồ, danh sách); khen ngay | Nhiệm vụ 5 phút; đồng hồ hình; nhắc nhẹ; giữ phần thưởng, bớt hiệu ứng thừa |
| Tự kỷ | Hiểu nghĩa bóng, thành ngữ (sách Ngữ văn rất nhiều); quá tải âm thanh, ánh sáng; thay đổi bất ngờ; làm việc nhóm | Chi tiết, quy luật, trí nhớ; có bạn tư duy bằng hình | Dạy rõ nghĩa bóng chứ không né tránh; lịch trình trực quan; môi trường dịu | Giải thích nghĩa bóng ngay trong bài; chế độ dịu cảm giác; báo trước khi chuyển màn |
| Khó vận động (bại não, liệt, thiếu chi) | Bấm nút nhỏ, bấm nhanh, kéo thả, viết; mau mệt; nhiều bạn nói khó nên máy nhận giọng nói sai khoảng 1/3 số từ | Tư duy bình thường, bền bỉ | Một công tắc + quét; dự đoán từ; thêm thời gian; điều khiển bằng đầu | Chế độ một nút; bỏ kéo thả bắt buộc; tắt giờ; vùng bấm lớn |
| Khuyết tật trí tuệ, chậm phát triển | Khái niệm trừu tượng, ghi nhớ, đoạn văn dài | Học tốt qua ví dụ cụ thể và lặp lại | Ví dụ cụ thể; lặp lại có hệ thống; học không lỗi (gợi ý mạnh trước); đọc to bằng máy giúp hiểu nhanh hơn | Bài “Dễ hiểu”; gợi ý trước khi làm; ôn lặp lại (đã có flashcard FSRS) |
| Mù màu | Phân biệt đúng/sai, biểu đồ chỉ bằng màu xanh, đỏ | Bình thường | Không dùng màu làm tín hiệu duy nhất | Luôn kèm biểu tượng ✓ ✗ và chữ |

Nguồn cho bảng: khoảng cách đọc của học sinh điếc ([Nuffield Foundation](https://www.nuffieldfoundation.org/news/too-many-deaf-children-are-still-failing-to-learn-to-read-says-new-study)); khó đọc ở chữ viết “nông” như tiếng Việt là vấn đề tốc độ ([PMC7963025](https://pmc.ncbi.nlm.nih.gov/articles/PMC7963025)); phông dành cho người khó đọc không giúp đọc nhanh hơn ([Annals of Dyslexia 2016](https://link.springer.com/article/10.1007/s11881-016-0127-1)); tự kỷ và ngôn ngữ bóng bẩy ([tổng quan 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12649625/)); nhận giọng nói khi nói khó, sai 36% so với 3,4% ([ASHA 2024](https://pubs.asha.org/doi/abs/10.1044/2024_JSLHR-24-00122), [Project Euphonia](https://research.google/blog/project-euphonias-personalized-speech-recognition-for-non-standard-speech/)); đồ thị bằng âm thanh cho học sinh mù ([AudioFunctions](https://research.unipd.it/retrieve/0dae4c0f-a5fe-4723-9a00-e907c207a105/Accessible_Mathematics_Representation_of_Functions_Through_Sound_and_Touch.pdf)); giọng đọc tiếng Việt cho trình đọc màn hình ([Sao Mai VNVoice](https://saomaicenter.org/en/smsoft/vnvoice)).

## Tấm gương vượt khó và bài học cho app

Không ai trong các tấm gương dưới đây thành công chỉ nhờ nghị lực: ai cũng có một cách tiếp cận kiến thức phù hợp với mình và có người đỡ bên cạnh.

| Người | Khó khăn | Thành công | Nhờ cách nào, đã cần hỗ trợ gì | Bài học cho app |
| --- | --- | --- | --- | --- |
| [Thầy Nguyễn Ngọc Ký](https://www.sggp.org.vn/vinh-biet-thay-giao-nguyen-ngoc-ky-nguoi-thay-dau-tien-viet-chu-bang-chan-post652904.html) (1947–2022) | Liệt hai tay từ năm 4 tuổi | Đỗ ĐH Tổng hợp Hà Nội, thành nhà giáo | Tự tập viết bằng chân; thầy cô cho vào lớp và cho viết theo cách của mình | Cho nhập bằng bất kỳ cách nào học sinh làm được, không ép một kiểu |
| Thu Hương ([UNDP](https://www.undp.org/vi/node/384816)) | Khiếm thị | Tuyển thẳng, thủ khoa khoa Tiếng Anh, ĐHSP Hà Nội | Máy tính đọc to “cả ngày”: học bằng tài liệu số và giọng đọc | Mọi nội dung phải đọc được bằng máy; không để chữ nằm trong ảnh |
| [Nguyễn Thị Hồng](https://tuyensinhso.vn/goc-sinh-vien/co-gai-khiem-thi-tro-thanh-thu-khoa-xuat-sac-tot-nghiep-truoc-thoi-han-cua-dh-khoa-hoc-xh-va-nv-c45731.html) | Mất thị lực năm 14 tuổi | Thủ khoa ĐH KHXH&NV Hà Nội, tốt nghiệp sớm (3,5 năm, điểm 3,71/4) | Phương pháp học phù hợp và bạn bè trong lớp giúp đỡ | Có tính năng cho bạn cùng lớp giúp (chia sẻ ghi chép, đọc hộ) |
| Thầy giáo vẽ câm điếc bẩm sinh ([SGGP](https://www.sggp.org.vn/uoc-mo-day-ve-cho-tre-em-khuyet-tat-cua-nguoi-thay-cam-diec-bam-sinh-post515906.html)) | Điếc bẩm sinh | Được báo gọi là người câm điếc đầu tiên có bằng đại học ở Việt Nam (Mỹ thuật, 2006) | Chọn ngành học bằng mắt, nơi điểm mạnh hình ảnh phát huy | Bài học nhiều hình; để hình ảnh gánh phần chữ |
| Chị khự khiếm thính học Hóa, ĐH Bách khoa TP.HCM ([Báo Pháp Luật](https://baophapluat.vn/nguoi-nghe-bang-mat-post106323.html)) | Khiếm thính | Tốt nghiệp kỹ sư, đi làm | Tự học tiếng Anh qua sách, học thêm từ đồng nghiệp | Tài liệu tự học được, không cần nghe giảng |
| [Haben Girma](https://en.wikipedia.org/wiki/Haben_Girma) | Vừa điếc vừa mù | Người điếc-mù đầu tiên tốt nghiệp Luật Harvard (2013) | Mọi tài liệu ở dạng số, đọc bằng màn hình chữ nổi; người khác gõ phím để trò chuyện với cô; nhà trường phải điều chỉnh theo luật | Tài liệu số chuẩn; “gõ để trò chuyện” với bạn nghe; hỗ trợ nhà trường ghi nhận điều chỉnh |
| [Stephen Hawking](https://www.washington.edu/doit/dr-stephen-hawking-case-study-using-technology-communicate-world) | Liệt gần toàn thân (ALS) | Nhà vật lý lý thuyết hàng đầu | Một cảm biến ở má điều khiển máy tính quét chữ, có dự đoán từ; chậm (khoảng 1 từ/phút) nhưng đáng tin | Chế độ một công tắc + quét + gợi ý sẵn; không giới hạn thời gian |
| [Temple Grandin](https://en.wikipedia.org/wiki/Temple_Grandin) | Tự kỷ, chậm nói khi nhỏ | Giáo sư, chuyên gia thiết kế chuồng trại | Trị liệu ngôn ngữ từ 2,5 tuổi; tư duy bằng hình ảnh; được khuyến khích biến sở thích thành thí nghiệm | Giải thích bằng hình, nối bài học với sở thích riêng của học sinh |

Năm quy luật rút ra, dùng để chọn tính năng ở phần sau:

1. **Một con đường vào đáng tin quan trọng hơn nhiều tính năng hay.** Hawking chỉ cần một cảm biến; Thu Hương chỉ cần giọng đọc. App phải làm thật chắc một cách truy cập cho mỗi dạng trước khi làm thêm.
2. **Tài liệu số, không khoá trong ảnh hay âm thanh.** Chữ đọc được bằng máy thì chuyển được sang giọng nói, chữ nổi, chữ to hay bản dễ hiểu.
3. **Có người đỡ bên cạnh.** Bạn bè (Hồng), thầy cô (Ngọc Ký), gia đình và nhà trị liệu (Grandin). App nên kết nối học sinh với những người này, không thay thế họ.
4. **Phát huy điểm mạnh thay vì chỉ bù điểm yếu.** Người điếc học bằng mắt, Grandin bằng hình ảnh.
5. **Điều chỉnh cần được nhà trường ghi nhận.** Haben có luật đứng sau; ở Việt Nam là kế hoạch giáo dục cá nhân. App giúp ghi lại và báo cáo cho giáo viên.

## Nền tảng bắt buộc (WCAG 2.2 mức AA)

Những việc này không “mới” nhưng thiếu chúng thì mọi tính năng phía sau đều vô ích với học sinh dùng trình đọc màn hình hoặc bàn phím. WCAG 2.2 thêm 6 tiêu chí mức A/AA so với bản 2.1 ([W3C](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)).

- [ ] Tương phản chữ tối thiểu 4,5:1 (chữ lớn 3:1); sửa \~150 phần tử axe-core đã báo ngày 18/11/2026.
- [ ] Mọi nút, ảnh, ô nhập có tên đọc được; không còn điểm bấm dạng `div` thiếu vai trò.
- [ ] Dùng được toàn bộ bằng bàn phím; hộp thoại giữ focus bên trong và trả focus khi đóng. (21/11: Trang chủ đi hết bằng Tab, mọi chỗ đều có viền focus; chọn đề và trả lời Luyện đề bằng Tab + Enter được; hộp Cài đặt giữ focus và trả focus khi đóng (`useModalFocus`). Các hộp thoại khác chưa kiểm.)
- [ ] **2.4.11** Focus không bị che: thanh dưới đáy và thanh trên cùng không che ô đang được chọn. (21/11: trên điện thoại thanh dưới không còn che ô đang chọn ở Trang chủ, nhờ `scroll-pb-28` của vùng nội dung.)
- [ ] **2.5.7** Mọi thao tác kéo thả (Vẽ hình nháp, game xếp thẻ) có cách làm bằng bấm.
- [ ] **2.5.8** Vùng bấm tối thiểu 24×24 px; app đặt mục tiêu 44×44 px như đã làm cho điện thoại. (21/11: Trang chủ 0 nút dưới 24 px khi đi bằng Tab; đã nới nút 20p/30p/45p, “Luyện 5 câu”, “Thẻ cần ôn”, nút thu gọn thanh bên.)
- [ ] **3.2.6** Nút trợ giúp (Trợ lý AI) luôn ở cùng một chỗ trên mọi trang.
- [ ] **3.3.7** Không bắt nhập lại thông tin đã nhập (lớp, tên) trong cùng một quy trình.
- [ ] **3.3.8** Đăng nhập không đòi ghi nhớ hay gõ lại mã: mã liên kết phụ huynh 6 số thêm cách quét QR và cho dán.
- [x] Phóng chữ 200% không tràn ngang; tôn trọng cài đặt “giảm chuyển động” của máy. (21/11: quét tự động 19 tab × khổ 390 và 1400, cùng màn chơi của 10 game: 0 tràn ngang, 0 cột chữ bị bóp còn 1 chữ/dòng.)
- [ ] Công thức KaTeX có MathML đi kèm để NVDA đọc được; đồ thị, hình minh họa có mô tả chữ.
- [ ] Chạy mượt trên điện thoại Android 3 GB RAM và mạng yếu: nhiều gia đình có con khuyết tật khó khăn về kinh tế.

## Tính năng đề xuất

Tính năng chia hai lớp: một gói hỗ trợ cơ bản ai cũng cần, và 11 tính năng ít app học tập nào ở Việt Nam làm, mỗi cái gắn với một khó khăn cụ thể ở bảng trên.

### Lớp 1 – Gói “Hỗ trợ học tập” trong Cài đặt

| Mục | Làm gì | Cho ai |
| --- | --- | --- |
| Bắt đầu không cần đọc | Lần đầu mở app hỏi “Bạn cần hỗ trợ gì?” bằng 6 biểu tượng lớn, có giọng đọc và chữ; chọn xong là bật gói tương ứng | Mọi nhóm |
| Phản hồi đa giác quan | Mỗi tiếng đúng/sai/hết giờ/thông báo kèm viền màu, biểu tượng ✓ ✗ và kiểu rung riêng (Android); sửa một chỗ chung `useSound` | Khiếm thính, mù màu |
| Chữ & màu | Cỡ chữ 100–200%, giãn dòng/chữ, tương phản cao, chọn phông | Nhìn kém, khó đọc |
| Đọc to có tô sáng | Đọc mọi nội dung (bài, câu hỏi, đáp án), tô câu đang đọc, chỉnh tốc độ; phụ đề cho mọi câu máy đọc | Khó đọc, nhìn kém, khiếm thính |
| Thời gian & hình động | Tắt/nhân đôi đồng hồ làm bài và game; tắt pháo hoa, spotlight, âm thanh nền | Vận động, ADHD, tự kỷ |
| Đồng bộ & phụ huynh bật từ xa | Hồ sơ hỗ trợ lưu theo tài khoản; phụ huynh bật giúp con từ tài khoản phụ huynh (dùng `families/{id}.settings` sẵn có) | Mọi nhóm, nhất là HS nhỏ tuổi |

### Lớp 2 – Tính năng ít ai làm

**1. Phụ đề lớp học trực tiếp (“Tai thứ hai”)**

- *Cho ai, vì sao:* học sinh khiếm thính học hòa nhập phần lớn dựa vào đọc môi và máy trợ thính, rất mệt và bỏ lỡ lời giảng. Phụ đề còn giúp cả học sinh nghe bình thường hiểu bài ([nghiên cứu về phụ đề](https://www.sciencedaily.com/releases/2013/10/131011135355.htm)).
- *Cách làm:* điện thoại đặt trên bàn nghe giáo viên bằng bộ nhận giọng nói Android (plugin `@capacitor-community/speech-recognition` đã có, tiếng Việt), hiện chữ to, tự tô các từ khoá trùng với bài đang học. Hết tiết, AI tóm tắt và tạo flashcard từ bản chữ. Có “chế độ giáo viên”: máy tính nối máy chiếu hiện phụ đề cho cả lớp. Không lưu âm thanh, chỉ lưu chữ.
- *Độ khó, rủi ro:* trung bình. Lớp ồn làm sai chữ; Web Speech API ngắt giữa chừng và cần mạng ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)), nên ưu tiên app Android; nhiều trường cấm điện thoại trong giờ → cần giấy đề nghị từ tính năng 11.

**2. Bảng trò chuyện hai chiều**

- *Cho ai, vì sao:* giúp bạn điếc nói chuyện với bạn nghe trong giờ thảo luận nhóm. Ý tưởng lấy từ Haben Girma: người khác gõ phím để trò chuyện với cô.
- *Cách làm:* một điện thoại chia đôi màn hình, nửa trên xoay ngược. Bạn nghe nói → chữ hiện cho bạn điếc; bạn điếc gõ hoặc chọn câu mẫu → máy đọc to và hiện chữ lớn cho bạn kia.
- *Độ khó, rủi ro:* nhỏ; dùng lại nhận giọng nói và đọc to sẵn có.

**3. Ký hiệu cho thuật ngữ THCS**

- *Cho ai, vì sao:* tài liệu ngôn ngữ ký hiệu chính thức dừng ở lớp 5, trong khi lớp 6–9 có hàng trăm thuật ngữ mới (phân số, quang hợp, nguyên tử…).
- *Cách làm:* thư viện video ngắn (3–5 giây) do giáo viên dạy trẻ điếc và người điếc thành thạo quay, có kiểm duyệt. Video hiện cạnh từ khoá trong bài học và trong Tra từ. Chỉ liên kết tới bộ từ của dự án QIPEDC, không chép lại.
- *Độ khó, rủi ro:* lớn về nội dung, nhỏ về code. Ký hiệu khác nhau giữa Hà Nội, TP.HCM, Hải Phòng, nên ghi rõ vùng; không tự “sáng tác” ký hiệu.

**4. Học đánh vần tay bằng camera**

- *Cho ai, vì sao:* học sinh điếc luyện bảng chữ cái ngón tay, và quan trọng hơn là bạn nghe học để nói chuyện với bạn điếc, giúp hòa nhập từ hai phía.
- *Cách làm:* MediaPipe nhận bàn tay (thư viện `@mediapipe/tasks-vision` app đã có), chạy trên máy, không gửi hình đi. Một mô hình nhỏ nhận 23 chữ cái và dấu thanh, huấn luyện từ bộ dữ liệu công khai ([bảng chữ cái ngón tay, ĐH Bách khoa HN 2025](https://jst.hust.edu.vn/journals/jst.179.ssad.2025.35.1.2), [VOYA\_VSL](https://huggingface.co/datasets/Kateht/VOYA_VSL)). Làm thành mini-game trong mục Trò chơi.
- *Độ khó, rủi ro:* lớn. Phải kiểm tra giấy phép dữ liệu và nhờ người điếc kiểm tra độ đúng trước khi đưa cho học sinh.

**5. Nhìn thấy thanh điệu**

- *Cho ai, vì sao:* học sinh nghe kém đang học nói thường sai 6 thanh tiếng Việt vì không nghe rõ cao độ giọng. App học tiếng Việt hiếm khi xử lý điều này.
- *Cách làm:* đo cao độ giọng ngay trên máy (Web Audio, không cần mạng), vẽ đường cao độ của em chồng lên đường mẫu của từng thanh (ngang, huyền, sắc, hỏi, ngã, nặng). Dùng thêm cho trọng âm tiếng Anh.
- *Độ khó, rủi ro:* trung bình. Ghi rõ đây là công cụ luyện tập, không thay nhà trị liệu ngôn ngữ.

**6. Bản “Dễ hiểu” một chạm**

- *Cho ai, vì sao:* tiếng Việt viết là ngôn ngữ thứ hai với nhiều bạn điếc; bạn khuyết tật trí tuệ cần ví dụ cụ thể; bạn khó đọc cần văn bản ngắn.
- *Cách làm:* AI viết lại bài học: câu ≤15 từ, từ thông dụng, mỗi ý một ví dụ đời thường, thuật ngữ có hình minh họa. Lưu kèm bài để không tốn lượt AI lần sau. Biểu tượng: bộ riêng của app; [ARASAAC](https://aulaabierta.arasaac.org/en/terms-of-use) chỉ dùng được khi app phi thương mại và ghi nguồn.
- *Độ khó, rủi ro:* trung bình. AI có thể làm sai kiến thức khi rút gọn → hiện bản gốc ngay bên cạnh và cho báo lỗi.

**7. Giải nghĩa bóng trong Ngữ văn**

- *Cho ai, vì sao:* học sinh tự kỷ và học sinh điếc gặp khó với thành ngữ, ẩn dụ, hoán dụ. Nghiên cứu khuyên nên dạy rõ nghĩa bóng chứ không né tránh.
- *Cách làm:* trong bài đọc, cụm từ bóng bẩy được gạch chân nhẹ. Chạm vào sẽ thấy ba dòng: nghĩa đen, nghĩa bóng, vì sao tác giả viết vậy. Mở rộng từ Tra nhanh và Tra từ AI sẵn có.
- *Độ khó, rủi ro:* trung bình. Cần giáo viên Ngữ văn duyệt mẫu.

**8. Luyện đọc trôi chảy**

- *Cho ai, vì sao:* học sinh khó đọc tiếng Việt chủ yếu đọc chậm, không phải đọc sai.
- *Cách làm:* chữ chạy theo nhịp vừa sức (từ/phút tăng dần); đọc lặp lại đoạn ngắn; biểu đồ tốc độ đọc theo tuần cho em và phụ huynh xem.
- *Độ khó, rủi ro:* nhỏ – trung bình. Không được biến thành cuộc đua gây áp lực.

**9. Một nút điều khiển và điều khiển bằng đầu**

- *Cho ai, vì sao:* bạn bại não, liệt: bấm khó, nói khó, nên nhận giọng nói không đáng tin. Hawking đã làm việc cả đời với một cảm biến.
- *Cách làm:* chế độ quét: vùng sáng chạy lần lượt qua các lựa chọn, bấm một phím bất kỳ (hoặc nút âm lượng, công tắc rời) để chọn; tốc độ quét chỉnh được. Thêm con trỏ theo hướng đầu bằng MediaPipe nhận khuôn mặt, chọn bằng cách dừng lại (dwell). Luyện đề và flashcard làm trước vì ít nút.
- *Độ khó, rủi ro:* trung bình – lớn. Webcam chỉ đủ chính xác cho nút to; điều khiển bằng đầu mau mỏi cổ.

**10. Toán không cần nhìn**

- *Cho ai, vì sao:* hình vẽ và đồ thị là rào cản lớn nhất của học sinh mù trong môn Toán.
- *Cách làm:* (a) đọc công thức thành lời tiếng Việt (“x bình phương trừ 5x cộng 6 bằng 0”) trong Giải phương trình và bài học; (b) đồ thị nghe được: di theo trục x, cao độ âm thanh = giá trị y, tiếng “clíc” khi cắt trục (theo hướng AudioFunctions); (c) xuất bài học ra chữ nổi tiếng Việt bằng bảng liblouis ([vi-g1](https://third-party-mirror.googlesource.com/liblouis_for_aas/+/refs/heads/master/liblouis/tables/vi-g1.ctb)) để in nổi hoặc mở bằng Sao Mai Braille.
- *Độ khó, rủi ro:* trung bình. Bảng chữ nổi tiếng Việt của liblouis ghi là chưa được xác minh đầy đủ → nhờ [Trung tâm Sao Mai](https://saomaicenter.org/en/about) kiểm tra.

**11. Kế hoạch giáo dục cá nhân trên app**

- *Cho ai, vì sao:* giáo viên phải lập và theo dõi kế hoạch này cho từng học sinh khuyết tật nhưng thường làm trên giấy. Đây cũng là cách điều chỉnh được nhà trường ghi nhận (bài học từ Haben Girma).
- *Cách làm:* trong tài khoản phụ huynh, đặt 3–5 mục tiêu cho học kỳ (ví dụ “đọc 60 từ/phút”, “hiểu 50 thuật ngữ KHTN”). App tự ghi tiến độ theo từng mục tiêu. Xuất PDF gồm: tiến độ, các hỗ trợ em đang dùng, và giấy đề nghị nhà trường cho dùng điện thoại để xem phụ đề, cho thêm thời gian làm bài.
- *Độ khó, rủi ro:* trung bình; dựa trên `families/{id}` và bảng điều khiển phụ huynh đã có. Dữ liệu nhạy cảm: chỉ phụ huynh đã liên kết mới xem được.

Ngoài ra có một việc nhỏ lấy cảm hứng từ Nguyễn Thị Hồng: **Bạn đồng hành** – bạn cùng lớp gửi ghi chép cho bạn điếc hoặc mù qua Chia sẻ nhanh sẵn có (mã 6 ký tự hoặc QR).

## Đóng vai kiểm tra: các bạn có dùng thật không?

Mình đóng vai 7 bạn học sinh hư cấu, dựa trên khó khăn ở bảng “Hiểu từng dạng”, rồi đi qua app như các bạn sẽ đi. Kết luận chính: các bạn sẽ bỏ tính năng nào bắt chờ mạng hoặc AI, làm bạn bị để ý, hay chỉ chạy được nửa vời. Đây là suy luận, chưa thay được việc thử với học sinh thật ở giai đoạn 4.

**Minh An – lớp 7, điếc nặng bẩm sinh.** Bố mẹ nghe bình thường, chỉ biết ít ký hiệu; học hòa nhập ở trường xã; điện thoại Android cũ 3 GB RAM, 4G yếu; đọc tiếng Việt ngang mức lớp 3–4.

- *Đi qua app:* màn chọn hỗ trợ bằng biểu tượng thì dùng được. Mở bài KHTN thấy quá nhiều chữ, bấm “Dễ hiểu” nhưng mạng yếu, phải chờ AI 20 giây nên bỏ. Trường cấm điện thoại trong giờ. Lớp ồn khiến phụ đề sai nhiều, mà em không biết chữ nào sai. Video ký hiệu thuật ngữ là thứ em thích nhất, nhưng chỉ có 20 từ thì sẽ thất vọng.
- *Có dùng không:* có, với bản Dễ hiểu và ký hiệu nếu có sẵn trên máy. Phụ đề lớp chỉ dùng khi giáo viên đồng ý và điện thoại đặt gần giáo viên.

**Thu Hà – lớp 8, nghe kém, đeo máy trợ thính.** Nói được nhưng hay sai thanh; ngại bị bạn chú ý.

- *Đi qua app:* không muốn bật thứ gì tên “Khiếm thính” khi bạn ngồi cạnh. Luyện thanh điệu thì thích vì riêng tư, nhưng nhìn đường cao độ mà không biết sửa thế nào. Lời thoại podcast dùng tốt.
- *Có dùng không:* có, nếu tên gọi trung tính và có lời gợi ý sửa bằng chữ.

**Quang – lớp 6, nhìn kém nặng.** Dùng máy tính bảng và phóng to.

- *Đi qua app:* ở cỡ chữ 200%, thẻ ở Trang chủ và vài game bị vỡ hoặc phải cuộn ngang. Game có hình nhỏ thì không chơi được. Đọc to thì giúp nhiều.
- *Có dùng không:* có, với bài học và luyện đề. Game thì chỉ chơi nếu được ghi rõ game nào hợp với bạn nhìn kém.

**Lan – lớp 9, mù hoàn toàn.** Dùng NVDA + VNVoice trên laptop, TalkBack trên điện thoại; mục tiêu thi vào lớp 10.

- *Đi qua app:* Trang chủ có quá nhiều thẻ, nút thiếu tên, nghe rất mệt. Luyện đề dùng được nếu đáp án có nhãn, nhưng công thức bị đọc lộn xộn. Game gần như không chơi, và em cũng không cần. Xuất chữ nổi ít dùng vì nhà không có máy in nổi.
- *Có dùng không:* có, cho luyện đề thi vào 10 và tra từ, nếu đi được bằng phím tắt và công thức được đọc thành lời.

**Bảo – lớp 6, khó đọc và tăng động giảm chú ý.**

- *Đi qua app:* thích game và xu. Bài học dài thì bỏ sau 2 phút. Đọc to kèm tô câu giúp đọc hết bài. Nếu tắt hết hiệu ứng thì thấy chán. Luyện đọc mà giống bài kiểm tra thì ngại.
- *Có dùng không:* có, nếu bài được chia đoạn 5 phút và vẫn giữ phần thưởng.

**Khôi – lớp 8, bại não thể co cứng.** Tay run, nói chậm và khó nghe; ngồi xe lăn, máy tính bảng gắn giá.

- *Đi qua app:* nút nhỏ nên hay bấm nhầm. Máy không nhận được giọng em. Chế độ một nút dùng được, nhưng Trang chủ có khoảng 40 mục nên quét hết mất cả phút. Điều khiển bằng đầu thì mỏi cổ sau 10 phút.
- *Có dùng không:* có, với luyện đề và flashcard nếu quét theo nhóm và chống bấm nhầm. Điều khiển bằng đầu thì chỉ là lựa chọn phụ.

**Nhi – lớp 7, tự kỷ.** Nhạy cảm với tiếng động; giỏi Toán, yếu Ngữ văn.

- *Đi qua app:* pháo hoa và âm thanh mở quà gây khó chịu. Sau mỗi lần app cập nhật lại đổi giao diện, em hoảng. Giải nghĩa bóng rất hợp với em. Trợ lý AI trả lời dài và vòng vo nên em không hiểu.
- *Có dùng không:* có, nếu chế độ dịu giữ nguyên sau cập nhật và AI có kiểu trả lời ngắn, theo nghĩa đen.

### Kế hoạch phải sửa sau khi đóng vai

| Phát hiện | Sửa trong kế hoạch |
| --- | --- |
| Chờ AI trên mạng yếu là bỏ (Minh An) | Bản Dễ hiểu được tạo sẵn cho mọi bài trong thư viện và tải về máy, không tạo lúc học sinh bấm |
| Phụ đề sai mà không biết (Minh An) | Chữ máy không chắc hiện mờ; khuyên đặt điện thoại trên bàn giáo viên; có chế độ máy chiếu cho cả lớp |
| Trường cấm điện thoại (Minh An) | Kế hoạch giáo dục cá nhân (tính năng 11) xuất sẵn giấy đề nghị; đưa lên sớm hơn. Đã làm dưới tên “Đề xuất kế hoạch học tập của gia đình” (bản chính thức do nhà trường lập) |
| Ký hiệu quá ít thì thất vọng (Minh An) | Bắt đầu bằng 100 thuật ngữ Toán và KHTN lớp 6, đo tỉ lệ bài học được phủ |
| Ngại bị để ý (Thu Hà) | Đặt tên gói theo việc nó làm (“Phụ đề & hình”, “Chữ to”), không theo tên khuyết tật; không hiện gì liên quan lên Bảng vàng hay hồ sơ công khai |
| Nhìn đường cao độ mà không biết sửa (Thu Hà) | Thêm lời gợi ý bằng chữ cho từng lần thử |
| 200% vỡ trang (Quang) | Biến “phóng 200% không vỡ” thành cổng bắt buộc; gắn nhãn mức phù hợp cho từng game (đã gắn 21/11, xem mục Đã làm) |
| Game không cần với bạn mù (Lan) | Ưu tiên luyện đề thi vào 10, bài học, tra từ cho trình đọc màn hình; thêm phím tắt chuyển câu; xuất chữ nổi hạ xuống giai đoạn cuối, làm cùng Sao Mai |
| Tắt hết hiệu ứng thì chán (Bảo) | Tách “bớt hiệu ứng” và “tắt phần thưởng”; luyện đọc dạng trò chơi, chỉ so với chính mình tuần trước |
| Quét 40 mục quá lâu (Khôi) | Quét theo nhóm (vùng → mục); chỉ bật quét ở các trang gọn; chống bấm nhầm (giữ 0,5 giây mới tính) và cho hoàn tác đáp án |
| Đổi giao diện gây hoảng (Nhi) | Cài đặt hỗ trợ giữ nguyên qua cập nhật; báo trước khi giao diện đổi |
| AI trả lời vòng vo (Nhi) | Thêm kiểu trợ lý “Ngắn, rõ, nghĩa đen” vào phần chọn phong cách có sẵn |

### Điện thoại đã làm sẵn chưa? (kiểm 21/11/2026)

Trước khi làm thêm, mỗi tính năng được so với những gì Android và iPhone đã có sẵn trong Cài đặt → Hỗ trợ tiếp cận. Nếu điện thoại đã làm tốt thì app không làm lại, chỉ cần không cản đường (nút có tên, bấm được bằng bàn phím và công tắc). Bảng dựa trên tài liệu của Android và iOS, chưa thử trên máy thật.

| Tính năng trong kế hoạch | Điện thoại có sẵn | Kết luận |
| --- | --- | --- |
| Cỡ chữ to | Có: Android “Cỡ phông chữ” (đến 200% từ Android 14), iPhone “Chữ lớn hơn” | Vẫn giữ nút trong app: bản Windows/web không có, máy Android cũ chỉ đến khoảng 130%, và app đã chỉnh để 200% không vỡ trang. Cần thử máy thật xem WebView có tự phóng theo máy không |
| Tương phản cao | Một phần: “Chữ có độ tương phản cao” của Android chỉ áp cho chữ của hệ thống | Giữ trong app |
| Giãn chữ, giãn dòng | Không có | **Làm trong app** (xong) |
| Bớt hiệu ứng | Có: “Xoá ảnh động” (Android), “Giảm chuyển động” (iPhone) | App **tự theo cài đặt của máy** (xong), vẫn giữ công tắc riêng cho bản Windows |
| Báo đúng/sai bằng hình và rung | Chỉ có đèn flash khi có thông báo, không có trong app | **Làm trong app** (xong, 9 game) |
| Thêm/tắt đồng hồ làm bài | Không có | **Làm trong app** (xong) |
| Đọc to có tô sáng từng câu | Có: Android “Chọn để nói”, iPhone “Đọc màn hình” đọc tiếng Việt và tô từng từ | **Không làm riêng trên điện thoại**; hướng dẫn học sinh bật “Chọn để nói”. Chỉ cân nhắc cho bản Windows |
| Phụ đề lớp học trực tiếp (tính năng 1) | Có: “Tạo phụ đề trực tiếp” (Live Transcribe) của Google, có tiếng Việt, có ô gõ để trả lời | **Bỏ khỏi kế hoạch**, hướng dẫn dùng app của Google; app chỉ giữ phần tạo flashcard từ bản chữ nếu có thời gian |
| Bảng trò chuyện hai chiều | Một phần: Live Transcribe có ô gõ trả lời nhưng không đọc to | Giữ (đã làm): app đọc to câu của bạn điếc và có câu mẫu |
| Trình đọc màn hình | Có: TalkBack, VoiceOver, NVDA | App chỉ cần đủ nhãn: quét axe-core 0 lỗi nặng (xong) |
| Một nút điều khiển, điều khiển bằng đầu (tính năng 9) | Có: “Điều khiển bằng công tắc” và “Công tắc camera” (Android), “Điều khiển bằng công tắc”, “Theo dõi đầu” (iPhone) | **Bỏ khỏi kế hoạch**; thay bằng giữ mọi nút là nút thật có tên để công tắc của máy chọn được |
| Mù màu | Có: “Chỉnh màu” | App vẫn luôn kèm ✓ ✗ và chữ (đã có) |
| Nhập bằng giọng nói | Có: Gboard nói tiếng Việt | Không làm thêm |
| Trả lời AI ngắn, nghĩa đen | Không có | **Làm trong app** (xong: kiểu “Ngắn, rõ”) |
| Bản Dễ hiểu, giải nghĩa bóng, thanh điệu, ký hiệu, kế hoạch giáo dục cá nhân | Không có | Giữ trong kế hoạch, làm tiếp |

Kết luận: bỏ 2 tính năng lớn (phụ đề lớp học, một nút + điều khiển bằng đầu) và hạ “đọc to có tô sáng” vì điện thoại đã làm tốt. Thời gian dồn cho những thứ chỉ app làm được: bản Dễ hiểu, giải nghĩa bóng, kế hoạch giáo dục cá nhân, phụ huynh bật từ xa.

Thứ tự ưu tiên sau đóng vai: làm chắc gói hỗ trợ và nền tảng trước. Tiếp theo là các tính năng chạy được không cần mạng hoặc tạo sẵn: Dễ hiểu, Giải nghĩa bóng, Bảng trò chuyện, Kế hoạch giáo dục cá nhân. Điều khiển bằng đầu, nhận đánh vần tay và xuất chữ nổi để sau cùng.

![Ưu tiên sau đóng vai: tác động × công sức](anh-ke-hoach-khuyet-tat/uu-tien-tac-dong-cong-suc.png)

Các tính năng chỉ được xếp vào ô, không chấm điểm chi tiết. Ô “Làm ngay” gồm những thứ chạy được không cần mạng hoặc tạo sẵn, và chủ yếu dùng lại code app đã có.

## Lộ trình theo giai đoạn

Bốn giai đoạn từ 12/2026 đến 04/2027, sắp theo thứ tự ưu tiên sau đóng vai (bản dự thi vòng trường là một phần của GĐ1–GĐ2, chi tiết ở phần Làm app theo tuần); mỗi giai đoạn chỉ sang bước sau khi qua cổng kiểm tra của nó.

![Lộ trình 4 giai đoạn, 4 cổng kiểm tra](anh-ke-hoach-khuyet-tat/lo-trinh-4-giai-doan.png)

1. **GĐ1 · Nền hỗ trợ (12/2026)**
   - Sửa hết danh sách WCAG 2.2 ở trên, đặc biệt phóng chữ 200% và nhãn cho trình đọc màn hình.
   - Gói “Hỗ trợ học tập” (Lớp 1): màn chọn bằng biểu tượng, phản hồi đa giác quan, chữ & màu, đọc to có tô sáng, thời gian & hiệu ứng, phụ huynh bật từ xa.
   - Tên các mục theo việc nó làm, không theo tên khuyết tật; cài đặt giữ nguyên qua cập nhật.
2. **GĐ2 · Làm ngay (01–02/2027)**
   - Bản Dễ hiểu tạo sẵn cho các bài trong thư viện, lưu trên máy.
   - Giải nghĩa bóng trong bài đọc Ngữ văn; kiểu trợ lý AI “Ngắn, rõ, nghĩa đen”.
   - Bảng trò chuyện hai chiều; luyện đọc trôi chảy; đọc công thức Toán thành lời.
   - Kế hoạch giáo dục cá nhân trong tài khoản phụ huynh, xuất PDF kèm giấy đề nghị nhà trường.
3. **GĐ3 · Đầu tư (02–03/2027)**
   - Phụ đề lớp học trên app Android + chế độ máy chiếu; thử trước ở một lớp có giáo viên đồng ý.
   - 100 video ký hiệu cho thuật ngữ Toán và KHTN lớp 6, làm cùng giáo viên dạy trẻ điếc.
   - Một nút điều khiển, quét theo nhóm, chống bấm nhầm – bắt đầu ở Luyện đề và Flashcard.
4. **GĐ4 · Thử nghiệm (03–04/2027)**
   - Thử với học sinh thật theo phần Kiểm thử; so kết quả thật với phần đóng vai để biết mình đoán sai ở đâu.
   - Nếu còn thời gian: nhìn thấy thanh điệu, đồ thị nghe được, Bạn đồng hành.
   - Cập nhật báo cáo và số liệu nếu dự án đi tiếp các vòng sau.
5. **Sau KHKT (2027–2028):** đánh vần tay bằng camera, điều khiển bằng đầu, xuất chữ nổi cùng Trung tâm Sao Mai.

## Làm app theo tuần (bản dự thi vòng trường)

Bản dự thi vòng trường chỉ cần 5 tuần: làm chắc gói Hỗ trợ học tập và 3 tính năng “làm ngay” dễ trình diễn nhất, rồi dành tuần cuối cho thử nghiệm và hồ sơ. Phần còn lại của lộ trình làm sau vòng trường. Tuần 1 bắt đầu từ 23/11/2026; nếu ngày thi của trường sớm hơn, cắt bớt các dòng “nên có”.

| Tuần | Việc | Nơi sửa trong code | Xong khi | Trạng thái |
| --- | --- | --- | --- | --- |
| 1 (23–29/11) | Chạy axe-core, sửa nhãn và tương phản ở 6 trang chính | `Dashboard`, `QuizArena`, `Flashcards`, `LessonReader`, `Sidebar`, `ToolsHub` | 0 lỗi critical/serious trên 6 trang | Xong (21/11): 0 lỗi nặng ở Trang chủ, Luyện đề, Flashcard, Đọc hiểu, Học, Công cụ, Viết luận, khổ 390 và 1400 (có thanh bên). Chưa quét màn đọc một bài cụ thể |
| 1 | Kho lưu cài đặt hỗ trợ + đồng bộ tài khoản | mới `src/lib/supportProfile.ts` | Bật 1 mục, đổi máy vẫn giữ | Xong (code): lưu trên máy ở `src/lib/support/profile.ts`, đồng bộ theo tài khoản Google qua `useFirestoreSync` (`users/{uid}.support`, bản mới hơn thắng). Chưa thử với 2 máy thật |
| 1 | Màn “Bạn cần hỗ trợ gì?” bằng 6 biểu tượng + thẻ trong Cài đặt | mới `src/components/support/*`, `App.tsx` | Chọn xong trong 3 lần chạm, không cần đọc chữ | Xong: 5 gói + “Như bình thường” trong `SupportSettingsCard`, chạm là đọc to tên gói. Màn hỏi lần đầu `SupportFirstRun` (có nút nghe câu hỏi): chọn gói + “Xong” = 2 chạm; không hỏi máy phụ huynh hoặc máy đã được bố mẹ bật sẵn (test headless) |
| 2 (30/11–6/12) | Chữ & màu: cỡ chữ 100–200%, giãn chữ, tương phản cao | `index.css` (lớp trên `html`) | Phóng 200% không tràn ngang ở 6 trang chính | Một phần: cỡ chữ 100–200% (0 tràn ngang ở Trang chủ, Luyện đề, Flashcard, Đọc bài, Học, Công cụ, Cài đặt; khổ 390 và 1400), tương phản cao, giãn chữ (khoảng cách chữ, từ, dòng theo WCAG 1.4.12, chỉ trong vùng bài đọc; có trong gói “Đọc thong thả”). 21/11: luật cũ cho phép mọi khối co lại để khỏi tràn ngang, nhưng lại bóp cột chữ bên cạnh biểu tượng còn 0–20 px (ví dụ màn chơi game chỉ thấy khung trắng). Đã sửa trong `index.css`: các hàng được xuống dòng thay vì bóp. Quét lại 19 tab × 2 khổ và 10 game: 0 tràn, 0 bóp |
| 2 | Phản hồi đa giác quan: viền màu + ✓ ✗ + rung cho mọi âm báo | `hooks/useSound.ts` | Tắt tiếng vẫn biết đúng/sai trong Luyện đề và 1 game | Xong: Luyện đề, khi xong bài và 9 game (Hồ Bơi, Kho Báu, Bản đồ, Phòng thủ, English Pop, Ink Siege, Pixel Vanguard, Máy gắp, Sử ca); khung báo hiện cả khi game chạy toàn màn hình. (21/11: English Pop trước đó chỉ có màu nút, nay đã gọi khung báo chung + rung.) Học Viện Cáo (nghe – viết) vẫn dựa vào nghe, đã gắn nhãn “Cần nghe” |
| 2 | Nhãn mức phù hợp cho từng game | `games/types.ts` (`access`), `registry.ts`, `GameHub` | Mỗi thẻ game cho biết có hợp với em không | Xong 21/11: 10 game có 3 nhãn: Không cần nghe / Cần nghe; Không tính giờ / Chỉnh được giờ; Chơi chậm được / Cần bấm nhanh / Cần canh chính xác (nhãn đòi hỏi tô vàng). Lấy theo code từng game. Không tràn ngang ở 390, axe 0 lỗi nặng |
| 2 | Tắt/nhân đôi đồng hồ; bớt hiệu ứng tách riêng phần thưởng | `QuizArena`, game có giờ, pháo hoa | Luyện đề không giới hạn giờ khi bật | Xong: Luyện đề và 5 game có giờ (Kho Báu, Hồ Bơi, Bản đồ – Nhớ bản đồ, English Pop, Pixel Vanguard) theo Bình thường / Gấp đôi / Không giới hạn; bớt hiệu ứng vẫn giữ xu. 21/11: “Bớt hiệu ứng” (trong gói “Dễ tập trung”) còn bỏ bảng thăng cấp toàn màn hình và thông báo “xong nhiệm vụ” bật lên giữa lúc làm bài; xu và cấp vẫn cộng đủ, thông báo cuối bài vẫn hiện. Hồ Bơi 2 người: “Không giới hạn” thành gấp đôi để cuộc đua có điểm dừng |
| 3 (7–13/12) | Đọc to có tô sáng từng câu + thanh phụ đề chung | `LessonReader`, TTS hiện có | Đọc trọn 1 bài, câu đang đọc luôn được tô | Hạ ưu tiên: điện thoại đã có “Chọn để nói” (xem bảng “Điện thoại đã làm sẵn chưa?”) |
| 3 | Bảng trò chuyện hai chiều (công cụ mới trong Hộp công cụ) | mới `features/tools/conversation/*` | Hai bạn nói chuyện 5 lượt trên 1 máy | Xong: công cụ trong Hộp công cụ |
| 3 | Phụ huynh bật hỗ trợ từ xa | `ParentDashboard` (thẻ "Hỗ trợ học tập của con"), `ParentCommands` (nghe realtime), `ParentSync` (báo cài đặt hiện tại), `families/{id}.support` | Bật từ máy phụ huynh, máy con đổi trong 10 giây | Xong 21/11: máy con đổi trong ~1 giây (test headless), hiện thông báo cho con, con vẫn tự chỉnh lại được. Cần publish `firestore.rules` mới. Chưa test phía phụ huynh với tài khoản Google thật |
| 4 (14–20/12) | Giải nghĩa bóng cho 10 bài đọc Ngữ văn lớp 6–7 (tạo sẵn, giáo viên duyệt) | `LessonReader`, dữ liệu bài học | Chạm cụm từ thấy nghĩa đen / nghĩa bóng / vì sao | Một phần: nút “Nghĩa bóng” trong màn đọc bài (`EasyReadPanel`) liệt kê từng cụm với 3 dòng nghĩa đen / ý thật / vì sao viết vậy; AI tìm trong mọi bài em tạo. App chưa có sẵn bài Ngữ văn nào để tạo trước, và chưa gạch chân ngay trong bài. Cần giáo viên Ngữ văn duyệt mẫu |
| 4 | Bản Dễ hiểu tạo sẵn cho 10 bài mẫu, lưu trên máy | server AI chạy một lần, lưu vào dữ liệu bài | Mở được khi tắt mạng | Xong: 6 bài mẫu có bản tạo sẵn trong `src/data/easyLessons.ts` (mở ngay, không cần mạng); bài em tự tạo thì AI viết 1 lần (`/api/tools/easy-read`), lưu trên máy (30 bài gần nhất). Bài gốc luôn hiện ngay bên dưới. Server tự hỏi lại khi AI trả chữ không dấu |
| 4 | (Nên có) Kiểu trợ lý AI “Ngắn, rõ, nghĩa đen” | `AIChatBot` (phần chọn phong cách) | Trả lời ≤ 3 câu, không dùng thành ngữ | Xong: kiểu “Ngắn, rõ” trong phần chọn phong cách; thử 3 câu hỏi (KHTN, thành ngữ, Toán) đều trả lời đúng 3 câu ngắn |
| 4 | Ghi số liệu dùng thử trên máy (ẩn danh): thời gian, số câu đúng, hỗ trợ đang bật; xuất CSV | mới `src/lib/trialLog.ts` | Xuất được 1 file CSV sau buổi thử | Xong: `src/lib/support/trialLog.ts`; thầy cô nhập mã (HS01…) trong Cài đặt › Hỗ trợ học tập › “Dành cho thầy cô”; ghi mỗi bài luyện đề (số câu, số đúng, giây) và mỗi lần đọc bài (giây, có mở bản Dễ hiểu không) kèm hỗ trợ đang bật; xuất CSV mở được bằng Excel và chép vào bộ nhớ tạm |
| 4 | Kế hoạch giáo dục cá nhân (tính năng 11) | `StudyPlanCard` trong `ParentDashboard`, lưu ở `parentAccounts/{uid}.plans` (chỉ phụ huynh đó xem) | Phụ huynh đặt mục tiêu, in được giấy đề nghị | Xong (code), đổi tên 21/11 thành **“Đề xuất kế hoạch học tập của gia đình”**: kế hoạch giáo dục cá nhân chính thức do nhà trường lập, bản in ghi rõ là đề xuất gửi thầy cô tham khảo. 3–5 mục tiêu + tiến độ do phụ huynh đánh dấu, giấy đề nghị nhà trường tự sinh theo hỗ trợ con đang bật, in/lưu PDF hoặc chép văn bản. Chưa tự đo tiến độ từng mục tiêu; chưa thử với tài khoản phụ huynh thật |
| 5 (21–27/12) | Build 1.5.0 (web, APK, EXE), chạy lại toàn bộ kiểm tra | `scripts/build-*` | Qua danh sách “Tung sản phẩm” bên dưới | Chưa làm |
| 5 | Buổi thử với học sinh (xem phần Chuẩn bị vòng trường) | – | Có số liệu tắt/bật hỗ trợ của ít nhất 5 bạn | Chưa làm |
| 5 | Sửa lỗi từ buổi thử, đóng băng tính năng | – | Không thêm tính năng mới sau ngày này | Chưa làm |

Quy tắc giữ tiến độ: mỗi cuối tuần build thử một lần và cập nhật cột Trạng thái. Việc nào trễ quá 1 tuần thì chuyển sang “Bỏ” cho vòng trường và đưa về lộ trình sau, không dồn việc.

## Tung sản phẩm (bản 1.5.0)

Bản 1.5.0 chỉ được phát hành khi qua hết danh sách dưới đây; bản 1.4.6 được giữ lại để quay về nếu có lỗi nặng ngay trước ngày thi.

**Trước khi build**

- [ ] Tất cả việc có trạng thái “Xong” ở bảng trên đều được chụp trước/sau ở 3 khổ (điện thoại 390px, tablet 736px, máy tính 1280px).
- [ ] `tsc` sạch; axe-core 0 lỗi nặng trên 6 trang chính.
- [ ] Tắt hết hỗ trợ thì app giống hệt bản 1.4.6 (so ảnh chụp).
- [ ] Thử tay: chỉ bàn phím; tắt tiếng; tắt mạng; phóng chữ 200%; NVDA đọc Luyện đề. (21/11 đã chạy tự động: bàn phím, phóng 200%, tắt mạng (bài mẫu + Dễ hiểu, luyện đề, 10 game, bật gói hỗ trợ đều chạy). Còn phải thử tay: NVDA, TalkBack, tắt tiếng, máy thật.)
- [ ] Thử trên một điện thoại Android cũ (3 GB RAM).

**Dữ liệu và quyền riêng tư**

- [ ] App không hỏi và không lưu chẩn đoán khuyết tật; chỉ lưu các hỗ trợ đang bật.
- [ ] Số liệu buổi thử ghi ẩn danh (mã HS01, HS02…), chỉ nằm trên máy cho tới khi xuất CSV.
- [ ] Thêm vào trang chính sách: app ghi gì, để làm gì, phụ huynh xoá bằng cách nào.
- [ ] Phụ đề và bảng trò chuyện không lưu âm thanh.

**Phát hành**

- [ ] Tăng phiên bản 1.5.0 (`package.json`, `android/app/build.gradle`), ghi “Có gì mới” bằng 5 gạch đầu dòng.
- [ ] Build EXE, APK, gói mã nguồn AI Studio, trang tải app; tải mã nguồn lên AI Studio và kiểm tra bản web.
- [ ] Cài thử bản APK và EXE từ trang tải trên một máy sạch (chưa từng cài).
- [ ] Chuẩn bị sẵn 1 máy tính + 1 điện thoại cài sẵn bản dự thi, chạy được khi không có mạng.

**Sau khi phát hành**

- [ ] Một kênh góp ý đơn giản (Google Form hoặc nút “Báo lỗi” trong app).
- [ ] Ghi lại mọi lỗi và góp ý từ buổi thử vào sổ nhật ký dự án (dùng lại cho hồ sơ).

## Chuẩn bị vòng thi cấp trường

Vòng trường được chấm bằng bằng chứng, không bằng số tính năng: một câu hỏi rõ, một buổi thử có số liệu, một bản demo chạy ổn định. Sáu tuần chia ba mảng chạy song song; nếu ngày thi của trường khác, dịch cả lịch theo.

![6 tuần chuẩn bị vòng trường](anh-ke-hoach-khuyet-tat/lich-6-tuan-vong-truong.png)

### Câu hỏi nghiên cứu và giả thuyết

- **Câu hỏi:** gói “Hỗ trợ học tập” có giúp học sinh gặp khó khăn (nghe, nhìn, đọc, tập trung) tự học trên SmartStudy nhanh hơn và đúng hơn không?
- **Giả thuyết:** khi bật hỗ trợ, tỉ lệ hoàn thành nhiệm vụ và số câu đúng tăng, thời gian và số lần phải nhờ giúp giảm.
- **Tính mới để nói trong 1 câu:** app học phổ thông duy nhất mà nhóm biết có bảng trò chuyện hai chiều, giải nghĩa bóng trong Ngữ văn và phụ huynh bật hỗ trợ từ xa, dành cho THCS – cấp học còn thiếu tài liệu hỗ trợ.

### Buổi thử (tuần 5)

1. **Người tham gia:** 5–10 học sinh có khó khăn thật, qua giáo viên hòa nhập của trường; phụ huynh ký phiếu đồng ý, em được dừng bất cứ lúc nào, không quay mặt, ghi ẩn danh HS01, HS02…
2. **Hai bộ bài tương đương A và B:** mỗi bộ gồm mở 1 bài học ngắn + 10 câu luyện đề cùng độ khó.
3. **Mỗi em làm cả hai:** một lần tắt hỗ trợ, một lần bật; nửa số em làm tắt trước, nửa còn lại bật trước, để việc “làm quen” không làm lệch kết quả.
4. **Đo:** tỉ lệ hoàn thành, thời gian, số câu đúng, số lần nhờ giúp, điểm hài lòng 1–5 bằng phiếu có hình. App tự ghi phần lớn qua `trialLog`.
5. **Phân tích:** so trung bình và vẽ biểu đồ từng em (tắt → bật); nói rõ mẫu nhỏ nên đây là kết quả bước đầu.
6. **Nếu trường chưa có học sinh tham gia được:** thử với giáo viên hòa nhập và phụ huynh để đánh giá mức dễ dùng, ghi rõ đây chưa phải bằng chứng hiệu quả. Không cho bạn không khuyết tật “giả làm” khuyết tật để lấy số liệu hiệu quả.

### Hồ sơ và trình bày

| Sản phẩm | Nội dung | Làm từ |
| --- | --- | --- |
| Sổ nhật ký dự án | Ngày, việc đã làm, vấn đề gặp, quyết định; ghi thật, ghi ngay từ tuần 1 | Các file trao đổi trong dự án, bảng tuần ở trên |
| Báo cáo 8–10 trang | Vấn đề → câu hỏi → cách làm → kết quả → hạn chế → hướng phát triển | Các phần Bối cảnh, Hiểu từng dạng, Tính năng của kế hoạch này |
| Poster | 1 câu vấn đề + 1 số liệu lớn; ảnh 3 tính năng; biểu đồ tắt/bật; QR tải app | Ảnh chụp app, số liệu buổi thử |
| Slide 5 phút | 6 slide: vấn đề, người dùng, giải pháp, demo, kết quả, bước tiếp | Poster |
| Khai báo dùng AI | Nói thật phần nào dùng công cụ AI (viết code, dịch, tóm tắt) và phần nào do em làm (ý tưởng, thiết kế, thử nghiệm, số liệu) | Sổ nhật ký |

### Kịch bản demo 3 phút

1. Mở app lần đầu, chạm biểu tượng “tai”: phụ đề và tín hiệu hình bật ngay (20 giây).
2. Tắt tiếng máy, làm 2 câu luyện đề: viền ✓ ✗ và rung thay tiếng (30 giây).
3. Mời giám khảo nói vào Bảng trò chuyện hai chiều, em trả lời bằng gõ (40 giây).
4. Chạm một cụm từ trong bài Ngữ văn để xem nghĩa bóng; bật bản Dễ hiểu khi tắt mạng (40 giây).
5. Mở máy phụ huynh, bật chữ to cho máy con từ xa (20 giây).
6. Kết bằng biểu đồ số liệu buổi thử (30 giây).

Luôn mang theo bản dự thi cài sẵn trên máy và một video quay màn hình dự phòng khi mạng hoặc máy gặp sự cố.

### Câu giám khảo hay hỏi

| Câu hỏi | Hướng trả lời |
| --- | --- |
| Khác gì các app học khác? | Không tách riêng “app cho người khuyết tật”: cùng một app với bạn bè, bật hỗ trợ khi cần; 3 tính năng chưa thấy ở app học Việt Nam |
| Em làm hay AI làm? | Trả lời thẳng theo bảng khai báo AI; chỉ ra quyết định thiết kế em đã đưa ra và vì sao (ví dụ: đặt tên mục theo việc nó làm để bạn không ngại) |
| Mẫu thử quá nhỏ? | Đồng ý, đây là bước đầu; nêu kế hoạch thử rộng hơn ở giai đoạn 4 |
| Dữ liệu của học sinh khuyết tật có an toàn không? | Không lưu chẩn đoán, không lưu âm thanh, số liệu thử ẩn danh |
| Có tốn tiền không, máy yếu dùng được không? | Miễn phí. Cài đặt hỗ trợ, 6 bài mẫu có bản Dễ hiểu, luyện đề và game chạy không cần mạng; tạo bài mới, bản Dễ hiểu cho bài mới và trợ lý AI thì cần mạng. Máy yếu: **chỉ trả lời sau khi đã thử thật** trên một điện thoại Android cũ (mục “Tung sản phẩm”); chưa thử thì nói thẳng là chưa thử |
| Vì sao không làm ngôn ngữ ký hiệu ngay? | Cần người điếc và giáo viên chuyên môn duyệt, không tự sáng tác ký hiệu; đã có kế hoạch 100 thuật ngữ lớp 6 |

## Kiểm thử và đo lường cho KHKT

Mỗi giai đoạn chỉ xong khi qua đủ ba lớp kiểm tra: máy tự chấm, thử tay và học sinh thật dùng thử.

1. **Máy tự chấm:** chạy axe-core (WCAG 2.2 A/AA) bằng Puppeteer trên các trang chính, ở 3 khổ màn hình, chế độ sáng và tối. Mục tiêu: 0 lỗi mức critical và serious.
2. **Thử tay:** dùng app chỉ bằng bàn phím; tắt tiếng hoàn toàn rồi học một bài và chơi English Pop; dùng NVDA (Windows) và TalkBack (Android); phóng chữ 200%.
3. **Học sinh thật:** 5–10 học sinh mỗi nhóm qua trường hoặc trung tâm hỗ trợ giáo dục hòa nhập, có phụ huynh đồng ý. Mỗi em làm cùng một bộ nhiệm vụ: mở bài học, làm 10 câu luyện đề, ôn 10 flashcard.

Chỉ số ghi lại cho hồ sơ KHKT (so sánh khi tắt và khi bật Hỗ trợ học tập):

- tỉ lệ hoàn thành nhiệm vụ (%);
- thời gian làm mỗi nhiệm vụ (phút);
- điểm luyện đề (/10);
- số lần phải nhờ người khác giúp;
- điểm hài lòng 1–5 qua phiếu hỏi có hình minh họa (dễ hiểu cho học sinh khiếm thính);
- số lỗi axe-core trước và sau.

## Rủi ro và câu hỏi cần chốt

| Rủi ro | Cách giảm |
| --- | --- |
| Làm to quá, đảo lộn app như lần Hubs | Mọi thứ sau một công tắc trong Cài đặt; mỗi giai đoạn gỡ riêng được; chụp so sánh giao diện trước/sau |
| Học sinh ngại bị bạn bè chú ý, bị kỳ thị | Tên mục theo chức năng; không hiện dấu hiệu khuyết tật ở Bảng vàng, hồ sơ, Đấu trường |
| Dữ liệu khuyết tật là dữ liệu nhạy cảm | Không hỏi chẩn đoán; chỉ lưu các hỗ trợ đang bật; kế hoạch giáo dục cá nhân chỉ phụ huynh đã liên kết xem; phụ đề không lưu âm thanh |
| AI viết bản Dễ hiểu, giải nghĩa bóng bị sai kiến thức | Tạo sẵn rồi cho giáo viên duyệt mẫu; luôn hiện bản gốc bên cạnh; có nút báo lỗi |
| Khoá AI hết hạn mức, mạng yếu | Ưu tiên tính năng chạy trên máy; nội dung AI được tạo trước và lưu lại |
| Video ngôn ngữ ký hiệu: bản quyền, khác vùng miền | Chỉ dùng video được phép; ghi rõ vùng; người điếc thành thạo duyệt; không tự sáng tác ký hiệu |
| Khó tìm học sinh thử nghiệm | Liên hệ sớm giáo viên hòa nhập của trường, trung tâm hỗ trợ giáo dục hòa nhập của tỉnh, Trung tâm Sao Mai |
| Rung không có trên máy tính và iPhone trình duyệt | Luôn kèm tín hiệu hình; rung chỉ là thêm trên Android |
| Đóng vai chỉ là suy luận, có thể sai | Giữ giai đoạn 4 thử thật; ghi lại chỗ đoán sai để sửa |

Câu hỏi cần bạn chốt trước khi làm:

- [ ] Đề tài KHKT tập trung vào khiếm thính (nhiều tính năng mới nhất), hay bao quát cả 9 dạng?
- [ ] Có trường hoặc trung tâm nào đồng ý cho học sinh dùng thử, và có giáo viên nào cho đặt điện thoại ghi phụ đề trong lớp không?
- [ ] Có liên hệ được giáo viên dạy trẻ điếc hoặc người điếc để quay 100 video ký hiệu thuật ngữ không?
- [ ] App giữ miễn phí (phi thương mại) để được dùng bộ biểu tượng ARASAAC không?

## Nguồn

- [UNICEF – Điều tra quốc gia người khuyết tật 2016](https://www.unicef.org/vietnam/press-releases/launch-key-findings-viet-nams-first-large-scale-national-survey-people-disabilities)
- [Tuổi Trẻ – 2,5 triệu người khuyết tật nghe, nói (21/04/2026)](https://tuoitre.vn/2-5-trieu-tre-khiem-thinh-khong-can-thiep-ngay-dau-doi-tre-se-ngheo-ngon-ngu-20260420084504232.htm)
- [Ngân hàng Thế giới – dự án QIPEDC cho trẻ khiếm thính (2022)](https://www.worldbank.org/vi/news/feature/2022/11/17/how-vietnam-opened-new-doors-for-deaf-children.print)
- [Thông tư 03/2018/TT-BGDĐT về giáo dục hòa nhập](https://luatvietnam.vn/giao-duc/thong-tu-03-2018-tt-bgddt-quy-dinh-ve-giao-duc-hoa-nhap-doi-voi-nguoi-khuyet-tat-160422-d1.html)
- [W3C – Các tiêu chí mới trong WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [Nuffield Foundation – nhiều trẻ điếc vẫn chưa đọc được](https://www.nuffieldfoundation.org/news/too-many-deaf-children-are-still-failing-to-learn-to-read-says-new-study)
- [Nghiên cứu đọc sớm ở tiếng Việt và chữ viết nông (PMC7963025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7963025)
- [Annals of Dyslexia 2016 – OpenDyslexic so với Arial, Times](https://link.springer.com/article/10.1007/s11881-016-0127-1)
- [Tổng quan 2025 về ngôn ngữ bóng bẩy ở tự kỷ](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12649625/)
- [ASHA 2024 – nhận giọng nói với người nói khó](https://pubs.asha.org/doi/abs/10.1044/2024_JSLHR-24-00122) · [Google – Project Euphonia](https://research.google/blog/project-euphonias-personalized-speech-recognition-for-non-standard-speech/)
- [AudioFunctions – đồ thị Toán bằng âm thanh và xúc giác](https://research.unipd.it/retrieve/0dae4c0f-a5fe-4723-9a00-e907c207a105/Accessible_Mathematics_Representation_of_Functions_Through_Sound_and_Touch.pdf)
- [Trung tâm Sao Mai – VNVoice](https://saomaicenter.org/en/smsoft/vnvoice) · [liblouis – bảng chữ nổi tiếng Việt vi-g1](https://third-party-mirror.googlesource.com/liblouis_for_aas/+/refs/heads/master/liblouis/tables/vi-g1.ctb)
- [ARASAAC – điều khoản sử dụng](https://aulaabierta.arasaac.org/en/terms-of-use)
- [MDN – Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) · [ScienceDaily – phụ đề giúp hiểu bài](https://www.sciencedaily.com/releases/2013/10/131011135355.htm)
- [ĐH Bách khoa Hà Nội – nhận dạng bảng chữ cái ngón tay VSL (2025)](https://jst.hust.edu.vn/journals/jst.179.ssad.2025.35.1.2) · [VOYA\_VSL](https://huggingface.co/datasets/Kateht/VOYA_VSL)
- Tấm gương: [Nguyễn Ngọc Ký (SGGP)](https://www.sggp.org.vn/vinh-biet-thay-giao-nguyen-ngoc-ky-nguoi-thay-dau-tien-viet-chu-bang-chan-post652904.html) · [Thu Hương (UNDP)](https://www.undp.org/vi/node/384816) · [Nguyễn Thị Hồng](https://tuyensinhso.vn/goc-sinh-vien/co-gai-khiem-thi-tro-thanh-thu-khoa-xuat-sac-tot-nghiep-truoc-thoi-han-cua-dh-khoa-hoc-xh-va-nv-c45731.html) · [Thầy giáo vẽ câm điếc (SGGP)](https://www.sggp.org.vn/uoc-mo-day-ve-cho-tre-em-khuyet-tat-cua-nguoi-thay-cam-diec-bam-sinh-post515906.html) · [Người nghe bằng mắt (Báo Pháp Luật)](https://baophapluat.vn/nguoi-nghe-bang-mat-post106323.html) · [Haben Girma](https://en.wikipedia.org/wiki/Haben_Girma) · [Stephen Hawking (UW DO-IT)](https://www.washington.edu/doit/dr-stephen-hawking-case-study-using-technology-communicate-world) · [Temple Grandin](https://en.wikipedia.org/wiki/Temple_Grandin)
