// Làm sạch tiêu đề bài học do AI tạo: bỏ cờ/emoji (Windows vẽ cờ 🇬🇧 thành chữ "GB") và đổi "&" thành "và".
export function cleanTitle(raw: string): string {
  return String(raw ?? "")
    .replace(/\p{Regional_Indicator}{2}/gu, "")
    .replace(/\p{Extended_Pictographic}️?/gu, "")
    .replace(/\s*&\s*/g, " và ")
    .replace(/\s{2,}/g, " ")
    .trim();
}
