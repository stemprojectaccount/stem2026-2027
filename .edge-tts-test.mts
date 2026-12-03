// Checks that msedge-tts returns Vietnamese neural audio for both voices
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import fs from "fs";

for (const voice of ["vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"]) {
  const t0 = Date.now();
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream("Chào em! Hôm nay chúng ta cùng ôn lại bài chu trình nước trong tự nhiên nhé.");
  const parts: Buffer[] = [];
  await new Promise<void>((res, rej) => { audioStream.on("data", (d: Buffer) => parts.push(d)); audioStream.on("close", () => res()); audioStream.on("error", rej); });
  const buf = Buffer.concat(parts);
  fs.writeFileSync(`${voice}.mp3`, buf);
  console.log(voice, buf.length, "bytes", Date.now() - t0, "ms");
  tts.close();
}
