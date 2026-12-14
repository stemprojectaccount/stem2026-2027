// Lesson tester. Content checks for every lesson, plus a real-browser check for the ones you name.
//   node scripts/sgk-kiem-tra.cjs                       content checks, all lessons → ke-hoach/sgk/kiem-tra-bai.txt
//   node scripts/sgk-kiem-tra.cjs toan-8,khtn-9         only these prefixes
//   node scripts/sgk-kiem-tra.cjs toan-8 --web=5        also open 5 of them (spread out) on the live site
//   --url=http://localhost:4600                         another site. Not `npm run dev`: it reloads whenever a lesson file changes.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SGK = path.join(ROOT, "public", "sgk"), OUT = path.join(ROOT, "ke-hoach", "sgk", "kiem-tra-bai.txt");
const opt = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=").slice(1).join("=");
const want = (process.argv.slice(2).find((a) => !a.startsWith("--")) || "").split(",").filter(Boolean);
const URL_ = (opt("url") || "https://smartstudy-thcs.ai.studio").replace(/\/$/, ""), WEB = +(opt("web") || 0);

const titles = {};
for (const c of JSON.parse(fs.readFileSync(path.join(SGK, "index.json"), "utf8")).courses) for (const t of Object.values(c.terms)) for (const l of t) titles[l.id] = l.title;
const all = {};
for (const f of fs.readdirSync(SGK)) if (/^[a-z]+-\d-\d\.json$/.test(f)) Object.assign(all, JSON.parse(fs.readFileSync(path.join(SGK, f), "utf8")).lessons);
const ids = Object.keys(all).filter((id) => !want.length || want.some((w) => id === w || id.startsWith(w + "-"))).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));

const SECTIONS = ["Mục tiêu", "Kiến thức cần nhớ", "Ví dụ", "Dễ nhầm", "Tóm tắt"];
function content(l) {
  const e = [], c = l.content || "", q = l.quiz || [];
  for (const s of SECTIONS) if (!c.includes(`## ${s}`)) e.push(`LOI thiếu mục ${s}`);
  if ((c.match(/\$/g) || []).length % 2) e.push("LOI lẻ dấu $");
  if (/undefined|\[object|TODO|lorem/i.test(c)) e.push("LOI chữ thừa của máy");
  const odd = /[\u0400-\u06FF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\uFFFD]/.exec(c + JSON.stringify(q)); // an AI writer slips letters of other alphabets into words
  if (odd) e.push(`LOI chữ lạ "${odd[0]}"`);
  if (c.length < 1800) e.push(`MONG ${c.length} kí tự`);
  if ((c.match(/Ví dụ \d|Bài mẫu/g) || []).length < 2) e.push("MONG dưới 2 ví dụ đánh số");
  if (q.length < 6) e.push(`MONG ${q.length} câu hỏi`);
  q.forEach((x, i) => {
    const o = (x.options || []).map((s) => String(s).trim());
    if (o.length !== 4 || o.some((s) => !s)) e.push(`LOI câu ${i + 1} không đủ 4 phương án`);
    if (new Set(o).size !== o.length) e.push(`LOI câu ${i + 1} trùng phương án`);
    if (!(x.correctIndex in o)) e.push(`LOI câu ${i + 1} đáp án ngoài phạm vi`);
    if (!x.explanation || x.explanation.length < 15) e.push(`MONG câu ${i + 1} thiếu giải thích`);
  });
  if (new Set(q.map((x) => x.question.trim() + x.options.slice().sort())).size !== q.length) e.push("LOI câu hỏi lặp lại");
  if (q.length > 3 && new Set(q.map((x) => x.correctIndex)).size === 1) e.push("MONG mọi đáp án cùng một chữ");
  if (!l.images?.length) e.push("MONG không có ảnh");
  return e;
}

const plain = (s) => s.replace(/\$[^$]*\$/g, " ").replace(/[*_`]/g, "").split(/\s{2,}|\n/).map((x) => x.trim()).sort((a, b) => b.length - a.length)[0].slice(0, 40);
async function web(list) {
  const { default: puppeteer } = await import("puppeteer");
  const b = await puppeteer.launch({ headless: true, protocolTimeout: 120000 }), bad = [];
  for (const [n, id] of list.entries()) {
    const l = all[id], e = [], failed = [], pg = await b.newPage(), phone = n % 2 === 1;
    await pg.setViewport(phone ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1400, height: 900 });
    pg.on("pageerror", (x) => e.push("lỗi trang: " + String(x.message || x).slice(0, 90)));
    pg.on("response", (x) => x.request().resourceType() === "image" && x.status() >= 400 && failed.push(x.status()));
    try {
      await pg.goto(`${URL_}/?lesson=${id}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await pg.waitForFunction((t) => document.querySelector("main h1")?.textContent.trim() === t, { timeout: 45000 }, titles[id]);
      // Pictures load only when scrolled to, and more appear while the page settles: keep walking until all are in.
      for (let i = 0; i < 12; i++) {
        await pg.evaluate(() => document.querySelectorAll("main img").forEach((x) => !x.naturalWidth && x.scrollIntoView({ block: "center" })));
        await new Promise((r) => setTimeout(r, 1500));
        if (i && await pg.evaluate(() => [...document.querySelectorAll("main img")].every((x) => x.naturalWidth || !x.getClientRects().length))) break;
      }
      const r = await pg.evaluate(() => {
        const m = document.querySelector("main"), vis = (x) => x.getClientRects().length > 0;
        return { text: m.innerText, katex: m.querySelectorAll(".katex-error").length, broken: [...m.querySelectorAll("img")].filter((i) => vis(i) && !i.naturalWidth).length, imgs: [...m.querySelectorAll("img")].filter(vis).length, wide: document.documentElement.scrollWidth - innerWidth, videos: [...m.querySelectorAll("button")].filter((x) => /^Xem video/.test(x.getAttribute("aria-label") || "")).length };
      });
      for (const s of SECTIONS) if (!r.text.includes(s)) e.push(`không hiện mục ${s}`);
      if (r.katex) e.push(`${r.katex} công thức lỗi`);
      if (/\$[^$\n]{1,60}\$/.test(r.text)) e.push("còn dấu $ chưa thành công thức");
      if (r.broken) e.push(`${r.broken} ảnh chưa hiện${failed.length ? ` (máy chủ ảnh trả ${[...new Set(failed)]})` : ""}`);
      if (l.images?.length && !r.imgs) e.push("ảnh không hiện");
      if (l.videos?.length && !r.videos) e.push("video không hiện");
      if (r.wide > 2) e.push(`trang tràn ngang ${r.wide}px`);
      const quiz = await pg.evaluate(() => { const x = [...document.querySelectorAll("main button")].find((y) => y.textContent.trim() === "Làm kiểm tra"); x?.click(); return !!x; });
      const want = l.quiz.map((q) => plain(q.question)).filter((s) => s.length > 7);
      if (!quiz) e.push("không có nút Làm kiểm tra");
      else if (want.length) await pg.waitForFunction((w) => w.some((s) => document.body.innerText.replace(/\s+/g, " ").includes(s)), { timeout: 15000 }, want).catch(() => e.push("bấm Làm kiểm tra không ra câu hỏi của bài"));
    } catch (x) { e.push("không mở được: " + String(x.message).slice(0, 80)); }
    console.log(e.length ? "LOI" : "OK ", phone ? "điện thoại" : "máy tính  ", id, e.join("; "));
    if (e.length) bad.push(id);
    await pg.close();
  }
  await b.close();
  console.log(`web: ${list.length - bad.length}/${list.length} bài đạt (${URL_})`);
  return bad.length;
}

(async () => {
  const rows = ids.map((id) => [id, content(all[id])]), err = rows.filter(([, e]) => e.some((x) => x.startsWith("LOI"))), thin = rows.filter(([, e]) => e.some((x) => x.startsWith("MONG")));
  fs.writeFileSync(OUT, rows.filter(([, e]) => e.length).map(([id, e]) => `${id} | ${titles[id]} | ${e.join("; ")}`).join("\n") + "\n");
  console.log(`nội dung: ${ids.length} bài, ${err.length} bài có LỖI, ${thin.length} bài còn MỎNG → ke-hoach/sgk/kiem-tra-bai.txt`);
  err.slice(0, 20).forEach(([id, e]) => console.log("  " + id, e.filter((x) => x.startsWith("LOI")).join("; ")));
  const pick = WEB >= ids.length ? ids : Array.from({ length: WEB }, (_, i) => ids[Math.floor((i + 0.5) * ids.length / WEB)]);
  const bad = pick.length ? await web(pick) : 0;
  process.exitCode = err.length || bad ? 1 : 0;
})();
