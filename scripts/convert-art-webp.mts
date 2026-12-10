// Converts ChatGPT's PNG art in ke-hoach/anh-moi/ to WebP under public/ (keeps transparency), using headless
// Chrome's canvas so no extra image library is needed.
//   npx tsx scripts/convert-art-webp.mts <src-dir> <dest-dir> [maxSide=1024] [quality=0.9] [alphaCut=32]
// alphaCut: pixels with alpha below it become fully transparent. ChatGPT's cut-outs leave about half the
// background at alpha 1-31 with random colours, which shows as a faint red/yellow haze on light pages.
// Example: npx tsx scripts/convert-art-webp.mts ke-hoach/anh-moi/app/mascots public/mascots 512
// Files keep their relative path and name, extension becomes .webp. Existing files are overwritten.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [srcDir, destDir, maxArg, qArg, cutArg] = process.argv.slice(2);
if (!srcDir || !destDir) {
  console.log("usage: convert-art-webp.mts <src-dir> <dest-dir> [maxSide] [quality]");
  process.exit(1);
}
const maxSide = Number(maxArg || 1024);
const quality = Number(qArg || 0.9);
const alphaCut = Number(cutArg ?? 32);
const { default: puppeteer } = await import(pathToFileURL(path.resolve("node_modules/puppeteer/lib/puppeteer/puppeteer.js")).href);

const walk = (d: string): string[] =>
  // skips dot-files (ChatGPT keeps its review sheets as .chatgpt-*.png next to the art)
  fs.readdirSync(d, { withFileTypes: true }).filter((e) => !e.name.startsWith(".")).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(png|jpe?g|webp)$/i.test(e.name) ? [path.join(d, e.name)] : []));

const files = walk(srcDir);
const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.goto("about:blank");
let done = 0;
for (const f of files) {
  const rel = path.relative(srcDir, f).replace(/\.(png|jpe?g|webp)$/i, ".webp");
  const out = path.join(destDir, rel);
  const b64 = fs.readFileSync(f).toString("base64");
  const mime = /\.png$/i.test(f) ? "image/png" : /\.webp$/i.test(f) ? "image/webp" : "image/jpeg";
  const data: string = await page.evaluate(
    async (src: string, max: number, q: number, cut: number) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const full = document.createElement("canvas");
      full.width = img.width;
      full.height = img.height;
      const fg = full.getContext("2d")!;
      fg.drawImage(img, 0, 0);
      if (cut > 0) {
        const px = fg.getImageData(0, 0, full.width, full.height);
        const d = px.data;
        for (let i = 3; i < d.length; i += 4) if (d[i] < cut) d[i - 3] = d[i - 2] = d[i - 1] = d[i] = 0;
        fg.putImageData(px, 0, 0);
      }
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const g = c.getContext("2d")!;
      g.imageSmoothingQuality = "high";
      g.drawImage(full, 0, 0, c.width, c.height);
      return c.toDataURL("image/webp", q);
    },
    `data:${mime};base64,${b64}`,
    maxSide,
    quality,
    alphaCut,
  );
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  done++;
  console.log(`${rel}  ${Math.round(fs.statSync(out).size / 1024)} KB`);
}
await browser.close();
console.log(`Đã chuyển ${done} ảnh.`);
