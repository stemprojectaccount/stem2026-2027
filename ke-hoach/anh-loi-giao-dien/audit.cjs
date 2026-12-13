// UI audit: screenshots + console errors + horizontal overflow, light/dark × desktop/mobile.
const path = require("path");
const fs = require("fs");
let puppeteer;
const OUT = path.join(__dirname, "shots");
fs.mkdirSync(OUT, { recursive: true });

const TABS = ["Trang chủ", "Thư viện của tôi", "Trò chơi", "Luyện đề", "Flashcard", "Tra từ & Dịch", "Vẽ hình nháp", "Khoá học tập", "Đấu trường", "Podcast", "Cửa hàng quà", "Báo cáo Học tập", "Trợ lý AI", "Tài khoản"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = [];

(async () => {
  puppeteer = (await import(require("url").pathToFileURL(require("path").join(process.argv[2], "lib", "puppeteer", "puppeteer.js")).href)).default;
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
  for (const dark of [false, true]) {
    for (const vp of [{ name: "pc", width: 1920, height: 1080, mobile: false }, { name: "mobile", width: 390, height: 844, mobile: true }]) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1 });
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
      page.on("pageerror", (e) => errors.push("PAGEERROR " + String(e.message).slice(0, 300)));
      await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded" });
      await page.evaluate((d) => { localStorage.setItem("smart_study_fullscreen_dark_mode_v1", String(d)); }, dark);
      await page.goto("http://localhost:3000/", { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
      await sleep(2500);
      const tag = `${dark ? "dark" : "light"}-${vp.name}`;
      const overflow = async (label) => {
        const o = await page.evaluate(() => {
          const w = document.documentElement.clientWidth;
          const sw = document.documentElement.scrollWidth;
          const wide = [...document.querySelectorAll("body *")].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.right > w + 2 && getComputedStyle(el).position !== "fixed";
          }).slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)}`);
          return { w, sw, wide };
        });
        if (o.sw > o.w + 2) report.push(`[${tag}] ${label}: TRÀN NGANG scrollWidth=${o.sw} > ${o.w} :: ${o.wide.join(" | ")}`);
      };
      await page.screenshot({ path: path.join(OUT, `${tag}-00-home.png`) });
      await overflow("Trang chủ");
      // Settings modal (Alt+S)
      await page.keyboard.down("Alt"); await page.keyboard.press("KeyS"); await page.keyboard.up("Alt");
      await sleep(1200);
      await page.screenshot({ path: path.join(OUT, `${tag}-01-settings.png`) });
      await page.keyboard.press("Escape"); await sleep(600);
      let i = 2;
      for (const label of TABS) {
        const clicked = await page.evaluate((text) => {
          const cands = [...document.querySelectorAll("button, a, [role=button]")].filter((el) => el.textContent && el.textContent.trim().startsWith(text) && el.getBoundingClientRect().width > 0);
          if (!cands.length) return false;
          cands[0].click();
          return true;
        }, label);
        if (!clicked) { report.push(`[${tag}] không thấy nút "${label}" để bấm`); continue; }
        await sleep(1800);
        await page.screenshot({ path: path.join(OUT, `${tag}-${String(i).padStart(2, "0")}-${label.replace(/[^\p{L}\d]+/gu, "_")}.png`) });
        await overflow(label);
        i++;
      }
      for (const e of [...new Set(errors)]) report.push(`[${tag}] CONSOLE: ${e}`);
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, "report.txt"), report.join("\n"), "utf8");
  console.log(report.join("\n") || "no issues found by script");
})().catch((e) => { console.error(e); process.exit(1); });
