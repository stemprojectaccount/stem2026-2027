# Kế hoạch SmartStudy: Tự học không dùng tay và mở rộng thư viện THCS

## Mục tiêu

SmartStudy hướng đến học sinh lớp 6–9. Ưu tiên giúp học sinh gặp khó khăn khi dùng chuột, bàn phím hoặc màn hình cảm ứng có thể tự mở bài, nghe bài, trả lời, đổi lựa chọn và xem lời giải. Học sinh được chọn cách thao tác phù hợp với mình: giọng nói tiếng Việt hoặc một cử chỉ khuôn mặt có chủ đích. Bảng Morse là lựa chọn bổ sung khi cần nhập chữ.

Song song, mở rộng Thư viện cho đủ 7 môn ở từng lớp 6, 7, 8 và 9, bao phủ cả hai học kỳ. Kết quả cần thấy trong ứng dụng là bài đọc thực sự mở được, có bài tập và tra được bằng bộ lọc hiện có.

## Thứ tự triển khai

| Đợt | Chế độ hỗ trợ | Thư viện bài học | Kết quả cần kiểm tra |
| --- | --- | --- | --- |
| 1 | Rà chế độ hỗ trợ, lệnh giọng nói và đăng nhập hiện có. Làm một luồng giọng nói từ Thư viện đến bài kiểm tra. | Kiểm kê dữ liệu và lập danh mục chủ đề còn thiếu cho 28 tổ hợp môn–lớp. | Làm được bài thử 3 câu bằng giọng nói, kể cả đổi đáp án. |
| 2 | Thêm hiệu chỉnh một cử chỉ và quét tuần tự các lựa chọn từ lúc mở bài đến lúc hoàn thành. | Bổ sung theo chương, ưu tiên môn–lớp đang trống hoặc thiếu nhiều. | Làm được cùng bài thử bằng một cử chỉ, với mic tắt. |
| 3 | Thêm bảng nhập Morse dùng lại vòng quét. Kiểm tra trên máy có webcam thông thường. | Tiếp tục điền các mục còn thiếu ở cả hai học kỳ và kiểm tra qua UI. | Nhập ghi chú bằng Morse. Mở một bài mới trong thư viện và làm được bằng chế độ hỗ trợ. |

Hai phần có thể tiến hành song song khi không cùng sửa một file. Ưu tiên hoàn thành luồng 3 câu trước khi mở rộng nhận dạng cử chỉ hoặc xây thêm màn hình.

## A. Luồng học không dùng tay

### A1. Lệnh tiếng Việt

- Rà trước `src/components/support/VoiceControl.tsx` và `src/hooks/useVoiceToText.ts`. Dùng lại điều hướng, trình đọc bài và xử lý đáp án đang có. Tách lệnh học tập khỏi ô ghi chú hoặc nhập liệu.
- Các lệnh cần thử gồm “Mở Học tập”, “Mở Luyện tập”, “Mở bài Chu trình nước trong tự nhiên” hoặc “Mở bài số một”, “Nghe bài”, “Nghe câu hỏi”, “Chọn A/B/C/D”, “Đổi sang C”, “Xác nhận”, “Câu tiếp theo” và “Dừng nghe”. Hiện danh sách lệnh hợp lệ cho màn hình hiện tại. Khi hai bài có tên gần nhau, đọc hoặc hiển thị danh sách để học sinh chọn.
- Kiểm tra lệnh theo ngữ cảnh. “Chọn B” chỉ có tác dụng khi đang có câu hỏi và lựa chọn B. Khi học sinh chọn, nhắc lại đáp án và chờ xác nhận. Sau khi xác nhận mới chấm câu hoặc hiện lời giải. Giữ hoạt động hiện có của người dùng chuột, bàn phím hoặc cảm ứng.
- Hiện rõ trạng thái đang nghe, đã nhận lệnh, tạm dừng, thiếu quyền hoặc trình duyệt chưa hỗ trợ. Tạm dừng nhận lệnh trong lúc SmartStudy đọc để tránh nghe lại lời của chính ứng dụng. Kiểm tra lại khi chuyển màn hình hoặc tắt chế độ.
- Phạm vi lệnh học tập bắt đầu khi web đã mở. Việc mở trình duyệt hay mở SmartStudy từ màn hình máy tính có thể dùng chức năng điều khiển bằng giọng nói của hệ điều hành. Với nhận dạng giọng nói trên web, thử tiếng Việt và ghi rõ trình duyệt, kết nối mạng và điều kiện đã kiểm tra.

### A2. Chọn bằng một cử chỉ khuôn mặt

- Đặt một màn thử ngắn trong Cài đặt hỗ trợ. Cho học sinh chọn cử chỉ làm được thoải mái, ví dụ nhướn mày hoặc chớp mắt có chủ đích. Hiện phản hồi khi hệ thống nhận được cử chỉ. Bản đầu ưu tiên làm ổn định một cử chỉ cho mỗi người.
- Dùng vòng quét tuần tự. Mỗi lượt làm nổi một mục đang chọn và có thể đọc tên mục. Trong Thư viện, quét bài học và nút mở bài. Trong trình đọc và bài kiểm tra, quét các mục phù hợp như Nghe bài, Làm bài, A–D, Nghe lại, Xác nhận, Đổi lựa chọn và Câu tiếp theo. Chọn mục bằng chính cử chỉ đã thiết lập.
- Cho chỉnh tốc độ quét và tạm dừng để học sinh có thời gian suy nghĩ. Một lần giữ cử chỉ chỉ tính một lần. Đợi trở về trạng thái nghỉ mới nhận lần tiếp theo. Nếu tạm mất khuôn mặt, dừng quét và hiện hướng dẫn tiếp tục.
- Cho thử vòng quét bằng phím hoặc nút bấm để kiểm tra điều hướng trên máy không có camera. Kiểm tra riêng với webcam, có và không đeo kính nếu có điều kiện, dưới các mức sáng thông thường. Ghi lại lần nhận nhầm và lần bỏ sót, nhất là với chớp mắt tự nhiên.
- Phân biệt điều khiển bằng khuôn mặt với xác thực đăng nhập. Rà `src/lib/faceUnlock.ts` và luồng đăng nhập hiện có để biết khả năng thực tế. Demo cả luồng đăng nhập khi đã xác minh nó hoạt động trên bản thử. Với phần chọn bằng cử chỉ, xử lý ảnh camera trên thiết bị, không lưu hoặc tải ảnh/video lên. Hiện rõ khi dùng camera hoặc mic, xin quyền theo thao tác của học sinh và dừng khi rời luồng hoặc tắt chế độ.

### A3. Bảng tra và nhập Morse

- Làm bảng riêng trong chế độ hỗ trợ, dùng lại vòng quét và cử chỉ đã hiệu chỉnh. Các mục gồm **Chấm**, **Gạch**, **Chốt chữ**, **Xóa**, **Dấu cách**, **Chèn vào ghi chú** và **Thoát**. Cho chỉnh từng ký hiệu trước khi chốt.
- Bản đầu hỗ trợ A–Z và 0–9 theo ITU-R M.1677. Hiện chuỗi chấm/gạch, chữ dự kiến và văn bản đã chốt. Nếu mã chưa hợp lệ, giữ chuỗi để học sinh sửa. Chỉ nối sang ô ghi chú sau thao tác chèn rõ ràng. Thử nhập `NUOC`, xóa một ký hiệu nhập sai rồi tiếp tục.
- Xem xét thêm cách nhập tiếng Việt có dấu sau khi luồng cơ bản ổn định. Ghi rõ phạm vi nhập của phiên bản đang demo. Học sinh làm bài trắc nghiệm bằng lệnh trực tiếp hoặc vòng quét, nên có thể dùng chế độ hỗ trợ ngay cả khi chưa học Morse.

## B. Thư viện lớp 6–9

**Phạm vi:** Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Lịch sử và Địa lí, Tin học, Giáo dục công dân. Mỗi môn có nội dung ở cả bốn lớp và hai học kỳ. Số bài cần bổ sung được xác định từ các chủ đề và yêu cầu cần đạt, không dùng một chỉ tiêu số bài cứng cho mọi môn.

1. **Kiểm kê trước khi soạn.** Xác định nguồn dữ liệu thư viện và cách app lọc môn, lớp, học kỳ. Ghi lớp, môn, học kỳ, chủ đề, yêu cầu cần đạt, mã bài hiện có, bài còn thiếu, nguồn và trạng thái. Phân biệt bài chưa có với bài đã có dữ liệu nhưng chưa hiện qua bộ lọc.
2. **Đối chiếu chương trình.** Dùng Chương trình GDPT 2018 và đối chiếu văn bản sửa đổi còn hiệu lực. Nếu app đã theo một bộ sách hoặc kế hoạch dạy học cụ thể, dùng đúng thứ tự của nguồn đó. Nếu chưa có, lập lộ trình theo chủ đề chương trình và ghi rõ cách xếp học kỳ của SmartStudy.
3. **Soạn và tích hợp theo chương.** Ưu tiên các tổ hợp trống, sau đó bổ sung phần thiếu. Mỗi bài có mục tiêu, phần giải thích, ví dụ hoặc hoạt động phù hợp, tóm tắt và 3–5 câu luyện tập có lời giải. Môn Tin học có thao tác thực hành, GDCD có tình huống, Ngữ văn bao phủ đọc, viết, nói và nghe theo chủ đề. Khoa học tự nhiên và Lịch sử và Địa lí có đủ các mạch nội dung của môn. Tự biên soạn lời giải và ví dụ, dùng ngữ liệu/hình ảnh được phép sử dụng và ghi nguồn.
4. **Kiểm tra độ phủ và bảo toàn tiến độ.** Giữ mã bài cũ, mở rộng dữ liệu theo cấu trúc hiện có và tránh trùng mã. Kiểm tra danh mục ở cả 28 tổ hợp, mở bài từ Thư viện và thử làm câu hỏi. Chỉ đánh dấu bài hoàn thành khi có nội dung sử dụng được trong app. Cập nhật số bài đã có, số đã thêm và mục còn thiếu sau mỗi đợt. Viết tóm tắt và câu hỏi sao cho khi được đọc thành tiếng vẫn hiểu nội dung.

### Tiến độ phần B (cập nhật 2026-12-10, Claude)

Nguồn bài thật của Thư viện: `SAMPLE_LESSONS` (`src/data.ts`) cộng bài học sinh tự tạo. Bài mẫu mới tự được thêm cho người dùng cũ. Bộ lọc xếp môn bằng từ khoá trong tên sách/tiêu đề/chủ đề (`detectLessonSubject`), nên tiêu đề tránh từ của môn khác.

| Môn | Lớp 6 | Lớp 7 | Lớp 8 | Lớp 9 |
| --- | --- | --- | --- | --- |
| Toán | có sẵn | HK1 mới | có sẵn | HK1 mới |
| Tiếng Anh | HK1 mới | có sẵn | HK1 mới | có sẵn |
| Ngữ văn | HK1 mới | HK1 mới | HK1 mới | HK1 mới |
| Khoa học tự nhiên | có sẵn | HK1 mới | HK1 mới | HK1 mới |
| Lịch sử và Địa lí | HK1 mới | có sẵn | HK1 mới | HK1 mới |
| Tin học | HK1 mới | HK1 mới | HK1 mới | HK1 mới |
| GDCD | HK1 mới | HK1 mới | HK1 mới | HK1 mới |

- Đợt 1: 22 bài mới trong `src/data/libraryLessons.ts`, tổng 28 bài, phủ 28/28 tổ hợp. Mỗi bài có mục tiêu, kiến thức trọng tâm, ví dụ, 3 câu luyện tập có đáp án và tóm tắt.
- Còn thiếu: Học kì 2 cho 28 tổ hợp; thêm chương theo từng môn. Nội dung cần giáo viên kiểm tra trước khi dùng chính thức.

## Nghiệm thu và minh chứng KHKT

| Hạng mục | Bằng chứng |
| --- | --- |
| Chỉ dùng giọng nói | Một lượt mở bài, nghe câu hỏi, chọn nhầm, đổi đáp án, xác nhận và hoàn thành bài 3 câu. |
| Chỉ dùng một cử chỉ | Lặp lại luồng trên với mic tắt. Thử tạm mất dấu khuôn mặt rồi tiếp tục. |
| Morse | Nhập `NUOC`, sửa ký hiệu nhập nhầm và chèn chữ vào ô ghi chú. |
| Thư viện | Bảng độ phủ 7 môn × 4 lớp, có dữ liệu theo học kỳ. Mở và làm thử một bài mới qua chế độ hỗ trợ. |
| Giới hạn | Ghi nền tảng đã thử, điều kiện ánh sáng/tiếng ồn, lỗi nhận dạng và các bước cần trợ giúp. Thử thiếu quyền camera/mic. Nêu rõ phần nào yêu cầu thiết lập ban đầu. |

Khi có thử nghiệm với học sinh, phối hợp với giáo viên hướng dẫn. Đếm số lượt hoàn thành không cần bấm hộ, số lần nhận nhầm và bước cần trợ giúp. Ghi kết quả thật, trình bày giới hạn của nhóm thử và khai báo phần AI hỗ trợ theo hướng dẫn của cuộc thi. Khi demo, cho giám khảo thấy học sinh có thể **tự chọn, tự đổi đáp án và tự hoàn thành bài**. Sau đó, dùng Morse để nhập một ghi chú ngắn.

## Prompt giao việc cho Claude

> Bạn là Claude Code điều phối triển khai SmartStudy tại `C:\Users\pn905\Documents\smartstudy`. Đọc toàn bộ file kế hoạch này trước khi làm. Đây là bản tổng hợp các yêu cầu đã chốt trong cuộc trao đổi về điều khiển bằng giọng nói, cử chỉ khuôn mặt, bảng Morse và mở rộng bài học.
>
> Đọc `AGENTS.md`, hướng dẫn chuyển máy và `AGENTS-TRAO-DOI.md`. Kiểm tra khoá file trước khi sửa, cập nhật Nhật ký đúng quy ước. Trong những file lớn như `src/App.tsx` và `src/components/LessonReader.tsx`, tìm đúng đoạn cần đọc. Giữ giao diện, chế độ hỗ trợ, đăng nhập và tiến độ hiện có hoạt động bình thường.
>
> Bắt đầu bằng cách xác định luồng hỗ trợ và nguồn bài học thật đang được app dùng. Sau đó triển khai **luồng giọng nói 3 câu** và **bảng kiểm kê 28 tổ hợp môn–lớp**. Tiếp tục sang cử chỉ, Morse và bổ sung bài theo thứ tự trong kế hoạch. Với mỗi đợt, làm đến khi chạy được qua giao diện thật, ghi phần đã xác minh và phần còn thiếu. Nếu bị chặn bởi quyền camera/mic, thiết bị hoặc nguồn chương trình, ghi rõ và tiếp tục phần độc lập còn làm được.
>
> Kiểm tra theo quy tắc dự án. Ưu tiên `npx tsc --noEmit -p .`, `npm run check:questions`, `npm run check:voice`, `npm run check:motion` và `npm run check:effects` cho các phần liên quan. Dùng dev server sẵn có ở cổng 3001. Báo lại số lượng bài thật theo từng lớp/môn, kết quả kiểm tra trên thiết bị và giới hạn, nếu có. Chỉ commit, push hoặc publish khi người dùng yêu cầu riêng.

## Nguồn tham chiếu

- [Chương trình GDPT của Bộ GD&ĐT](https://moet.gov.vn/content/vanban/Lists/VBPQ/Attachments/1483/vbhn-ttu-322018-202021-132022-ttbgddt.pdf) và [Thông tư 17/2025/TT-BGDĐT](https://vanban.chinhphu.vn/?classid=1&docid=215347&pageid=27160).
- [MDN về SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) và [Microsoft hướng dẫn Voice Access](https://support.microsoft.com/en-us/accessibility/windows/voice-access/use-voice-access-to-set-up-and-log-in-to-your-pc).
- [Tài liệu MediaPipe Face Landmarker của Google](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker) để đối chiếu nếu cần chọn giải pháp nhận cử chỉ.
- [Bảng mã Morse quốc tế ITU-R M.1677](https://www.itu.int/rec/R-REC-M.1677/en).
- [Quy chế KHKT cấp quốc gia 84/2026/TT-BGDĐT](https://vanban.chinhphu.vn/?docid=219900&pageid=27160&typegroupid=6).
