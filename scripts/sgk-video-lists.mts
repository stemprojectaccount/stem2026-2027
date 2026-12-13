// Playlists for grades 6–9 (Kết nối tri thức, Global Success) of the YouTube channels our lessons already use
// → ke-hoach/sgk/video-them.json. scripts/sgk-media.mts matches them with the lessons. Run once, 10–20 minutes.
//   npx tsx scripts/sgk-video-lists.mts [--phut 20] [--lai]
// Running again only visits channels not seen yet; --lai visits all of them again. One headless Chrome without pictures,
// closed at the end. When YouTube asks for a CAPTCHA or blocks us the script stops and keeps what it has.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SGK = path.join(process.cwd(), "ke-hoach", "sgk");
const FILE = path.join(SGK, "video-them.json");
const arg = (name: string) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const END = Date.now() + Number(arg("--phut") || 20) * 60_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: unknown[]) => console.log(new Date().toTimeString().slice(0, 8), ...a);

type List = { mon: string; lop: number; ten: string; kenh: string; video: string[] }; // video: "id | title"
type Out = { kenh: Record<string, string>; danhSach: Record<string, List> };
const out: Out = fs.existsSync(FILE) && !process.argv.includes("--lai") ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { kenh: {}, danhSach: {} };
const save = () => { fs.writeFileSync(FILE + ".tmp", JSON.stringify(out, null, 1)); fs.renameSync(FILE + ".tmp", FILE); };

const flat = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ");
const SUBJECTS: [string, RegExp][] = [
  ["", /cong nghe|trai nghiem|hdtn|huong nghiep|m[iy] thuat|am nhac|the chat|gdtc|tieng viet/], // subjects without lessons here
  ["gdcd", /gdcd|cong dan/],
  ["tin", /tin hoc|\btin [6-9]/],
  ["anh", /tieng anh|\banh [6-9]|global|english/],
  ["khtn", /khtn|tu nhien|vat l[iy]|hoa hoc|sinh hoc|\b(?:hoa|sinh|l[iy]) (?:lop )?[6-9]/],
  ["sudia", /lich su|dia l[iy]|\bls ?(?:&|va|-) ?dl|\b(?:su|dia) (?:lop )?[6-9]/],
  ["van", /ngu van|\bvan (?:lop )?[6-9]|soan van/],
  ["toan", /toan|dai so|hinh hoc|so hoc/],
];
/** Subject and grade of a playlist for our series, or null. `sure` = the title itself names the series. */
function sort(title: string): { mon: string; lop: number; sure: boolean } | null {
  const t = flat(title);
  if (/canh dieu|chan troi|\bctst\b|\bcd\b|giao an|powerpoint|\bppt\b|sach bai tap|\bsbt\b|vo bai tap|\bvbt\b|\bde (?:thi|kiem tra|cuong)|i-?learn|friends (?:plus|global\b)|right on|english discovery|explore english|chuong trinh cu|sach cu/.test(t)) return null;
  const grades = new Set([...t.matchAll(/(?:lop|khoi|toan|van|anh|tin|su|dia|khtn|nhien|gdcd|dan|hoc|hoa|sinh|l[iy]|success|english|grade) ?-? ?([6-9])(?![\d/])/g)].map((m) => Number(m[1])));
  const mon = SUBJECTS.find(([, re]) => re.test(t))?.[0];
  if (!mon || grades.size !== 1) return null;
  return { mon, lop: [...grades][0], sure: mon === "anh" ? /global/.test(t) : /ket noi|kntt/.test(t) };
}

// 1. channels of the videos already chosen, most used first
const cache = JSON.parse(fs.readFileSync(path.join(SGK, "link-cache.json"), "utf8")).videos as Record<string, { channel: string } | null>;
const uses: Record<string, string[]> = {};
for (const [id, v] of Object.entries(cache)) if (v) (uses[v.channel] ??= []).push(id);
const channels = Object.entries(uses).sort((a, b) => b[1].length - a[1].length).filter(([name]) => !out.kenh[name]);
log(`${channels.length} kênh chưa xem, đang có ${Object.keys(out.danhSach).length} danh sách phát`);

const { default: puppeteer } = await import(pathToFileURL(path.resolve("node_modules/puppeteer/lib/puppeteer/puppeteer.js")).href);
const browser = await puppeteer.launch({ headless: true, args: ["--disable-gpu", "--disable-extensions", "--mute-audio", "--lang=vi", "--blink-settings=imagesEnabled=false"] });
const page = (await browser.pages())[0] || (await browser.newPage());
await page.setExtraHTTPHeaders({ "Accept-Language": "vi" }); // else YouTube may show translated titles
await page.setViewport({ width: 1300, height: 1000 });
const cdp = await page.createCDPSession();
await cdp.send("Network.enable");
await cdp.send("Network.setBlockedURLs", { urls: ["*i.ytimg.com*", "*yt3.ggpht.com*", "*yt3.googleusercontent.com*", "*.woff2*", "*googlevideo.com*", "*doubleclick.net*"] });

class Blocked extends Error {}
/** Opens a page and scrolls until no more links of this kind appear. */
async function open(url: string, links: string) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector(links, { timeout: 12_000 }).catch(() => {});
  if (/\/sorry|consent\./.test(page.url()) || (await page.$("#captcha-form, iframe[src*='recaptcha']"))) throw new Blocked(page.url().slice(0, 80));
  for (let i = 0, last = -1, same = 0; i < 40 && same < 3; i++) {
    const n: number = await page.evaluate((q: string) => { window.scrollTo(0, document.documentElement.scrollHeight); return document.querySelectorAll(q).length; }, links);
    same = n === last ? same + 1 : 0;
    last = n;
    await sleep(1100);
  }
}

let videos = 0;
try {
  for (const [name, ids] of channels) {
    if (Date.now() > END) { log("hết giờ, chạy lại lệnh để xem tiếp các kênh còn lại"); break; }
    try {
      const o = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ids[0]}`)}`, { signal: AbortSignal.timeout(20_000) });
      if (!o.ok) { log(`${name}: oEmbed ${o.status}`); continue; }
      const url = ((await o.json()) as { author_url: string }).author_url;
      await open(`${url}/playlists`, 'a[href*="list="]');
      const lists: [string, string][] = await page.evaluate(() => {
        const t = new Map<string, string>();
        for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href*="list="]')) {
          const id = new URL(a.href).searchParams.get("list")!, s = (a.getAttribute("title") || a.innerText || "").trim().replace(/\s+/g, " ");
          if (/^PL/.test(id) && !/^[\d.,]+ video|^xem toàn bộ|^view full/i.test(s) && s.length > (t.get(id) || "").length) t.set(id, s);
        }
        return [...t];
      });
      // a title that names no series is opened too when the channel is small: teachers often write it only on the videos
      const want = lists.map(([id, ten]) => ({ id, ten, s: sort(ten) })).filter((l) => l.s && !out.danhSach[l.id] && (l.s.sure || lists.length <= 40));
      let kept = 0;
      for (const l of want) {
        await sleep(1200 + Math.random() * 800);
        await open(`https://www.youtube.com/playlist?list=${l.id}`, 'a[href*="watch?v="]');
        const video: string[] = await page.evaluate(() => {
          const seen = new Set<string>();
          return [...document.querySelectorAll<HTMLAnchorElement>('a[href*="watch?v="]')]
            .map((a) => [new URL(a.href).searchParams.get("v")!, (a.getAttribute("title") || a.innerText || "").trim().replace(/\s+/g, " ")] as const)
            .filter(([i, t]) => t.length > 8 && /[0-9]|bài/i.test(t) && !/^[\d:]+$/.test(t) && !seen.has(i) && seen.add(i))
            .map(([i, t]) => `${i} | ${t.replace(/\s*\|\s*/g, " | ")}`);
        });
        const named = video.filter((v) => (l.s!.mon === "anh" ? /global/ : /ket noi|kntt/).test(flat(v))).length;
        if (!video.length || (!l.s!.sure && named < video.length * 0.6)) { log(`   bỏ "${l.ten}" (${named}/${video.length} video ghi đúng bộ sách)`); continue; }
        out.danhSach[l.id] = { mon: l.s!.mon, lop: l.s!.lop, ten: l.ten, kenh: name, video };
        kept++; videos += video.length;
        save();
        log(`   ${l.s!.mon}-${l.s!.lop} ${video.length} video | ${l.ten}`);
      }
      out.kenh[name] = url;
      save();
      log(`${name}: ${lists.length} danh sách phát, giữ ${kept}`);
    } catch (e: any) {
      if (e instanceof Blocked) throw e;
      log(`${name}: lỗi ${String(e?.message || e).slice(0, 90)}`); // not marked as seen: tried again next run
    }
    await sleep(1500 + Math.random() * 1000);
  }
} catch (e: any) {
  log("YouTube chặn hoặc hỏi CAPTCHA, dừng lại:", String(e?.message || e).slice(0, 90));
} finally {
  await browser.close().catch(() => {});
}
const per: Record<string, number> = {};
for (const l of Object.values(out.danhSach)) per[`${l.mon}-${l.lop}`] = (per[`${l.mon}-${l.lop}`] || 0) + l.video.length;
log(`xong: thêm ${videos} video, tổng ${Object.values(per).reduce((a, b) => a + b, 0)} video trong ${Object.keys(out.danhSach).length} danh sách phát → ke-hoach/sgk/video-them.json`);
console.log(Object.entries(per).sort().map(([k, n]) => `${k}: ${n}`).join(", "));
process.exit(0);
