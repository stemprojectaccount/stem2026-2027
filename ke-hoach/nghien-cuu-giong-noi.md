# Tìm hiểu giọng nói cho SmartStudy (nhận dạng + đọc tiếng Việt) — 11/12/2026

Claude viết trong ca đêm. ChatGPT bổ sung khi quay lại. Chưa sửa code: đây là bản đề xuất để bạn chọn.

## 1. App đang có gì
| Phần | Đang dùng | Ưu | Nhược |
|---|---|---|---|
| Nhận dạng (STT) | Vosk `vosk-model-small-vn-0.4` (`src/lib/voice/vosk.ts`), chạy WebAssembly, offline cả web/desktop/Android. Model 32 MB. | Không cần mạng, chạy trên mọi nền tảng, đủ cho lệnh ngắn ("mở thư viện"). | Model nhỏ nên câu dài, từ chuyên môn, giọng địa phương dễ sai. |
| Đọc (TTS) | `speakVi.ts`: Edge TTS ở máy chủ (`src/server/edgeTts.ts`, giọng tự nhiên) → giọng của thiết bị (Capacitor TextToSpeech / Web Speech). Tiếng Anh: Google translate TTS (`/api/dict/tts`). | Giọng Edge rất tự nhiên. Có dự phòng khi mất mạng. | Offline chỉ còn giọng của thiết bị (nhiều máy Android/Windows không có giọng Việt hay). |

## 2. Lựa chọn nâng cấp

### Nhận dạng
| Phương án | Kích thước / điều kiện | Độ chính xác | Ghi chú |
|---|---|---|---|
| Giữ Vosk small | 32 MB, offline | thấp–vừa | Dùng tiếp cho lệnh ngắn và từ đánh thức. |
| **PhoWhisper-base** (VinAI) qua Transformers.js | bản lượng tử khoảng 23 MB mã hóa + 53 MB giải mã, offline sau lần tải đầu | tốt hơn hẳn Whisper gốc trên dữ liệu tiếng Việt (VIVOS, Common Voice, VLSP) theo bài báo PhoWhisper | Có sẵn bản ONNX và demo chạy trong trình duyệt. Hợp cho đọc chính tả, trả lời bằng lời. Chậm hơn Vosk, nên chạy theo từng câu. |
| PhoWhisper-small | lớn hơn base (chưa kiểm số), offline | tốt hơn base | Chỉ nên có trên máy tính. |
| Web Speech API (Chrome/Edge) | cần mạng, không có trong Electron/WebView Android | tốt | Chỉ là dự phòng cho bản web. |

### Đọc
| Phương án | Điều kiện | Chất lượng | Ghi chú |
|---|---|---|---|
| Giữ Edge TTS | cần mạng (máy chủ) | rất tự nhiên | Giữ làm mặc định khi có mạng. |
| Gemini TTS | cần mạng + hạn mức AI | tự nhiên, điều được cảm xúc | Google Cloud liệt kê vi-VN cho Gemini-TTS. Hợp cho Podcast bài học; tốn hạn mức nên không dùng cho mọi câu. |
| **Piper tiếng Việt qua sherpa-onnx (WASM)** | offline sau lần tải mô hình (vài chục MB) | khá (giọng VAIS-1000 tốt hơn `vivos-x_low`) | sherpa-onnx hỗ trợ mọi mô hình Piper và chạy được trong trình duyệt; giọng tiếng Việt cần tự đóng gói và nghe thử. |
| Giọng thiết bị | offline | tùy máy | Dự phòng cuối. |

## 3. Đề xuất (theo thứ tự làm)
1. **Đọc offline tự nhiên:** đóng gói Piper vi_VN (VAIS-1000) bằng sherpa-onnx WASM, tải khi bật "Đọc to" lần đầu, lưu cache. Thứ tự dùng: Edge TTS (có mạng) → Piper (offline) → giọng thiết bị.
2. **Nhận dạng câu dài:** thêm PhoWhisper-base (Transformers.js, lượng tử) cho đọc chính tả, trả lời miệng ở Luyện đề và Trợ lý; Vosk giữ cho lệnh ngắn và từ đánh thức. Bật theo lựa chọn ("Tải gói nhận giọng nói chính xác ~80 MB").
3. **Podcast:** thử Gemini TTS cho giọng kể chuyện, có nút chọn giọng; nếu hết hạn mức thì quay về Edge TTS.
4. Kiểm thử với 20 câu THCS thật (Toán, Văn, Sử, tiếng Anh xen tiếng Việt), đo tỉ lệ đúng từ và thời gian chờ trên máy yếu (4 lõi, 4 GB RAM).

## 4. Tiêu chí nghiệm thu
- Offline: đọc to một đoạn 200 chữ không cần mạng, giọng không méo, chờ dưới 2 giây cho câu đầu.
- Nhận dạng: 20 câu thử đúng ≥ 85% từ với PhoWhisper-base; lệnh ngắn vẫn phản hồi dưới 1 giây với Vosk.
- Gói tải thêm không bắt buộc, có thanh tiến độ và nút xóa để lấy lại dung lượng.

## Nguồn
- [sherpa-onnx: mô hình Piper tiếng Việt vits-piper-vi_VN-vivos-x_low](https://k2-fsa.github.io/sherpa/onnx/tts/all/Vietnamese/vits-piper-vi_VN-vivos-x_low.html)
- [Piper issue: mô hình Piper chạy được qua sherpa-onnx WebAssembly](https://github.com/rhasspy/piper/issues/352)
- [sherpa-onnx](https://k2-fsa.github.io/sherpa/onnx/)
- [PhoWhisper (VinAI)](https://WWW.GITHUB.COM/VinAIResearch/PhoWhisper), [bài báo PhoWhisper](https://arxiv.org/abs/2406.02555v1)
- [PhoWhisper chạy trong trình duyệt (Transformers.js)](https://www.github.com/huuquyet/PhoWhisper-next), [PhoWhisper-base ONNX](https://huggingface.co/huuquyet/PhoWhisper-base/tree/main/onnx)
- [Gemini-TTS, danh sách ngôn ngữ (Google Cloud)](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts)
- [Gemini API: tạo giọng nói](https://ai.google.dev/gemini-api/docs/generate-content/speech-generation?authuser=0)
