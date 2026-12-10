# Làm gọn giao diện SmartStudy

## Đánh giá trước khi sửa — 11/12/2026

Điểm trên 10 dựa vào ba tiêu chí: tìm đúng thao tác chính, đọc được nội dung và tiếp tục tác vụ với ít bước. Cột phạm vi cho biết mình đánh giá từ phiên Khách trên localhost hay từ mã nguồn và lối vào.

| Màn | Điểm | Điểm mạnh giữ lại | Nhược điểm cần sửa | Phạm vi |
|---|---:|---|---|---|
| Trang chủ | 6/10 | Có bài tiếp theo, lối vào từng môn và nhiệm vụ ngày. | Lặp “Học tiếp”, lặp nhiệm vụ và chuỗi ngày. Chuyển thống kê dài vào một phần có thể mở. | Khách |
| Thư viện bài học | 7/10 | Có tìm bài, bài đã ghim, lọc môn/lớp và tủ sách. | Nhiều tầng lọc cùng xuất hiện, nhãn lặp và khó dùng trên điện thoại. | Khách |
| Đọc bài | 7/10 | Có lý thuyết, ví dụ và lối vào lượt luyện. | Cần nhóm tiện ích quanh bài, tăng độ thoáng của phần đọc. | Mã nguồn |
| Trò chơi | 7/10 | Bìa mới phân biệt tốt từng trò, có lọc môn và chơi tiếp. | Tên và nút chơi lặp, nhiều badge, khẩu hiệu lấn chỗ tên màn. | Khách |
| Cửa hàng | 6/10 | Phân nhóm linh thú, trang phục và quà. Có số dư và giá. | Tiêu đề dài, hai thẻ số dư lớn, nhiều chữ phụ lặp sát lưới món. | Khách |
| Hồ sơ | 6/10 | Ảnh đại diện, thành tích và linh vật có nội dung riêng. | Tooltip làm tối màn, nhiều nhãn kỹ thuật, một khối 3D lớn thiếu cách chuyển mẫu. | Khách |
| Học bài và ôn tập | 6/10 | Có mục tiêu, lớp và môn trước khi tạo bài. | Ưu tiên trường nhập và hành động bắt đầu, giảm phần giới thiệu. | Menu và mã nguồn |
| Khám phá / bản đồ tri thức | 7/10 | Nhìn thấy quan hệ giữa các bài và chọn bài liên quan. | Đưa chỉ dẫn điều khiển và trạng thái lên gần bản đồ. | Menu và mã nguồn |
| Podcast | 7/10 | Có nghe lại và điều chỉnh phát. | Làm lớn tên bài, trạng thái phát và các nút điều khiển. | Menu và mã nguồn |
| Trợ lý AI | 7/10 | Hỏi đáp ngay trong app. | Giữ vùng nhập rõ, rút gọn gợi ý và chữ mô tả phụ. | Menu và mã nguồn |
| Luyện đề | 7/10 | Có quy trình làm đề, kết quả và gợi ý ôn. | Giảm khối mô tả ở đầu, giữ lựa chọn lớp/môn và hành động bắt đầu trước. | Menu và mã nguồn |
| Flashcard | 7/10 | Ôn từng thẻ theo nhịp riêng. | Làm dễ đọc số thẻ đến hạn và tránh quá nhiều màu trạng thái. | Menu và mã nguồn |
| Đấu trường | 7/10 | Chọn chủ đề và có phản hồi theo câu. | Tách phần chơi khỏi trang chuẩn bị, giữ chữ lựa chọn lớn. | Menu và mã nguồn |
| Bảng vàng | 6/10 | Có thể xem kết quả đã ghi nhận. | Giảm khối khen thưởng và cho bảng dữ liệu lên sớm. | Menu và mã nguồn |
| Hộp công cụ | 7/10 | Tìm và chọn tiện ích theo nhu cầu. | Nhiều thẻ nổi và badge tranh nhau sự chú ý. | Menu và mã nguồn |
| Tra từ và dịch | 7/10 | Đường vào ô tìm trực tiếp. | Nâng độ đọc của nghĩa, ví dụ, nhãn nguồn và nút đổi chế độ. | Menu và mã nguồn |
| Vẽ hình nháp | 7/10 | Vùng vẽ và thao tác hình học riêng. | Giữ tối đa diện tích bảng, tăng độ đọc nhãn thanh công cụ. | Menu và mã nguồn |
| Báo cáo phụ huynh | 7/10 | Có tiến độ học và lối vào kết nối tài khoản. | Tách hành động kết nối khỏi mô tả, trình bày dữ liệu trống gọn. | Menu và mã nguồn |
| Khóa học tập | 7/10 | Cài thời gian học và cho thấy trạng thái khóa. | Làm lớn nhãn trạng thái, giảm mô tả trùng cạnh công tắc. | Menu và mã nguồn |
| Tải ứng dụng, ghi chú | 7/10 | Hành động tải hoặc mở ghi chú riêng. | Dùng nhãn ngắn theo nền tảng, tránh badge lặp thông tin. | Mã nguồn |
| Đọc hiểu, Tập làm văn | 7/10 | Văn bản và câu hỏi được trình bày theo nhiệm vụ. | Cho câu hỏi và đáp án lên trước trang trí, làm thoáng văn bản. | Mã nguồn |
| Đăng nhập và hỗ trợ học tập | 7/10 | Có chế độ Khách và lựa chọn hỗ trợ. | Thông điệp trạng thái cần đủ lớn, mỗi nền tảng cần một hướng xử lý Google rõ. | Khách và mã nguồn |

Rà ngày 10/12/2026 trên `localhost:3001` bằng chế độ Khách, ở khung desktop của trình duyệt. Đã mở Trang chủ, Thư viện, Trò chơi, Cửa hàng quà và Hồ sơ. Các kích thước điện thoại bên dưới là tiêu chí nghiệm thu cho bản sửa.

## Quy tắc chung

- **Chữ.** Nội dung, trường nhập và đoạn mô tả dùng tối thiểu 16 px, line-height 1,5. Nhãn chức năng, trạng thái và chú thích dùng tối thiểu 14 px, line-height 1,4. Tên bài, trò hoặc vật phẩm 18 px, tiêu đề cụm 20–22 px, tiêu đề trang 28–32 px. Dùng 400–500 cho nội dung, 600 cho nút và nhãn, 700 cho tiêu đề.
- **Khoảng trắng.** Lề 16 px trên điện thoại, 24–32 px trên desktop. Khoảng cách giữa các phần 24–32 px, giữa các thẻ 12–16 px. Giảm số lớp nền và viền trong cùng một thẻ. Cho nhãn nhiều từ xuống dòng, giữ mục tiêu chạm tối thiểu 44 px.
- **Màu.** Giữ trắng/mint cho mặt thẻ, teal đậm `#0f766e` cho nút chính và chữ chủ đề, vàng cho phần thưởng/trạng thái cần chú ý. Ảnh bìa và linh vật đảm nhận màu sắc trang trí. Trong `src/index.css`, chỉnh `.ss-page-head`, `.ss-page-title`, `.ss-page-sub` theo lưới chung và bỏ `.ss-page-kicker` ở nơi trùng tên menu. Nâng cỡ chữ tại thành phần thay vì tăng đồng loạt qua selector `#main_content_scroll`.
- **Điều hướng.** Giữ tooltip/phím tắt và vòng focus. Ở `#spotlight_page_dimmer` trong `src/index.css` và nơi render ở `src/App.tsx`, loại hover của nút thanh đầu trang khỏi điều kiện làm tối toàn trang. Trên Hồ sơ, khi nút “Hồ sơ học sinh” còn dưới con trỏ sau khi bấm, lớp phủ làm tối cả nội dung mới mở. Dành lớp phủ cho hộp thoại thật. Giữ hỗ trợ `prefers-reduced-motion` và các tùy chọn tắt hiệu ứng của ứng dụng.

## Từng màn

| Màn và vị trí sửa | Bớt hoặc gộp | Chữ, bố cục và thao tác |
|---|---|---|
| **Trang chủ** — `Dashboard.tsx`, `section[aria-labelledby="ss-hero-title"]`, khối “Góc học tập” có nút `Học tiếp`, “Kế hoạch hôm nay”, “Chủ đề cần củng cố” | Gộp lời chào và bài đang học thành một cụm. Giữ một “Học tiếp” và liên kết phụ “Thư viện”. Gộp “Kế hoạch hôm nay” với danh sách nhiệm vụ. Chuyển bảng xếp hạng, biểu đồ chi tiết, podcast và thống kê dài xuống phần “Tiến độ” có thể mở. Chỉ hiển thị khuyến nghị cần củng cố từ lượt làm bài thật. | Tên bài 20 px, lớp/môn/thời lượng 14 px, mô tả 16 px. Thứ tự đầu trang là bài tiếp theo → môn học → nhiệm vụ. Người dùng mới thấy nút “Chọn bài đầu tiên” và trạng thái chưa có tiến độ. |
| **Học tập / Thư viện** — `App.tsx`, nhánh `review`, `[aria-label="Chế độ xem thư viện bài học"]`, `[aria-label="Tìm bài học"]`, `LessonLibraryFilterBar.tsx`, `LessonReader.tsx` | Đưa “Tìm nhanh theo mục đích ôn tập” và cách xem phụ vào “Bộ lọc khác”, giữ tìm bài, lớp, môn và học kỳ ở tầng đầu. Đặt số kết quả một lần trên danh sách. Trên trình đọc, gộp thao tác ít dùng vào menu cạnh tiêu đề và giữ chức năng hỗ trợ trong tầm tay. | Trường tìm 16 px. Bộ lọc, trạng thái và thông tin môn/học kỳ 14 px. Tên bài 18 px. Trong bài dùng 17–18 px với dòng thoáng. Mobile sắp lớp/môn/học kỳ theo thứ tự đọc, tránh cuộn ngang giữa nhãn. |
| **Giải trí / Trò chơi** — `GameHub.tsx`, `.ss-page-head`, `renderGameCard`, `AccessChips`, `GameCoverArtwork.tsx` | Đổi h1 khẩu hiệu thành “Trò chơi học tập”. Mỗi thẻ dùng một tên Việt và một nút mở rõ ràng. Đưa tên gốc vào trang chi tiết nếu khác tên Việt. Giữ giải thích hỗ trợ ở chi tiết, hiện ngay trên thẻ những yêu cầu ảnh hưởng lựa chọn như “Cần nghe” hoặc “Cần bấm nhanh”. Gộp tiêu đề “Thêm trò chơi” dưới một danh sách khi đang lọc. | Tên 18 px, chủ đề và yêu cầu hỗ trợ 14 px. Một hàng tìm/lọc trên desktop, ô tìm đủ rộng trên mobile. Ảnh 16:10 và nút chơi có tên truy cập rõ. Giữ thứ tự “Chơi tiếp” → trò theo bộ lọc. |
| **Cửa hàng quà** — `Shop.tsx`, `.ss-page-head`, tabs “Linh thú”/“Trang phục”, “Điểm danh ngày mới nhận Xu”, “Kệ thức ăn linh thú”, “Quyền lợi trang phục mascot” | Đổi h1 thành “Cửa hàng”. Gom số dư Xu vào cạnh tab hoặc đầu hàng sản phẩm. Rút mô tả quyền lợi dài xuống ghi chú ở chi tiết. Đưa điểm danh ra khỏi lưới món đổi quà. Gộp chi tiết đang lặp tên sản phẩm vào màn xác nhận đang dùng. | Tên món 18 px, giá và nhãn “Đang mặc”, “Đã sở hữu” 14–16 px, mô tả 16 px. Mỗi thẻ có một hành động theo trạng thái, ví dụ “Đổi · 80 Xu”, “Mặc thử” hoặc “Đang mặc”. Tách số dư, giá và số lượng bằng căn hàng, giảm badge trang trí. |
| **Hồ sơ** — `Profile.tsx`, `[aria-label="Nhân vật làm ảnh đại diện"]`, `#profile-whale-title`, `#profile-badges-title`, “Tuyến Đường Tiến Hóa”, khối Firebase | Giữ tên, ảnh và nút “Đổi ảnh” gần nhau. Để dải nhân vật trong trình chọn ảnh. Đổi nền radial của thẻ cá voi thành mint nhạt đồng nhất và thu gọn nội dung thành “Kéo để xoay cá voi”. Bỏ badge kỹ thuật “Firebase” ở mặt trước, để tùy chọn đồng bộ trong “Tài khoản và dữ liệu”. | Tên học sinh 22 px, trạng thái và XP 14 px, hướng dẫn 16 px. Bố cục mobile theo thứ tự ảnh/tên → tiến độ → linh thú/thành tích → tài khoản. Ảnh đại diện đã chọn có viền, dấu chọn và tên đọc được. |

## Tham khảo giao diện

- OLM dùng lớp và môn làm lối vào dễ nhận biết cho khối 6–9. Dùng cách phân lớp đó để sắp Thư viện. [OLM](https://olm.vn/)
- VioEdu đưa học sinh qua môn → chủ đề → lý thuyết hoặc thực hành. Dùng cặp hành động tương tự trên thẻ bài đang học và trang chi tiết. [Hướng dẫn VioEdu, trang 18](https://s3.vio.edu.vn/tintuc/wp-content/uploads/Tai-lieu-huong-dan-su-dung-VioEdu.pdf#page=18)
- Khan Academy trình bày khóa Toán lớp 8 theo các chương với bài luyện và bài kiểm tra chương. Giữ tên chương, thứ tự bài và trạng thái tiến độ dễ quét trên một trục. [Khan Academy Grade 8 Math](https://www.khanacademy.org/math/cc-eighth-grade-math?t=practice)

## Nghiệm thu

1. Thử học tiếp, tìm một bài lớp 8, mở một trò, xem giá một món và đổi ảnh đại diện. Mỗi màn có một thao tác chính rõ ràng, phù hợp tên nút.
2. Dùng dữ liệu Khách mới và hồ sơ đã có tiến độ. So các trạng thái tải, trống, có dữ liệu, đã sở hữu và đang mặc.
3. Chụp headless ở 360, 390, 1100 và 1400 px. Kiểm tra tràn ngang, chữ bị cắt khi nhãn dài và zoom 200%. Kiểm tra AA sáng/tối, Tab/Enter, vòng focus và reduced motion. Dùng `npx tsc --noEmit -p .` sau khi sửa.
