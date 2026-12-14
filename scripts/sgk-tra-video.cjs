// Finds candidate teaching videos for lessons without one: YouTube's public search page, one request every 4 s.
// Writes ke-hoach/sgk/tro-ly/video-N.txt (40 lessons each): "id :: title :: channel :: length".   node scripts/sgk-tra-video.cjs
const fs = require("fs"), path = require("path"), S = path.join(__dirname, "..", "ke-hoach", "sgk"), T = path.join(S, "tro-ly"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function search(q) {
  for (let t = 0; t < 3; t++) {
    await wait(4000 * (t + 1)); let h = ""; try { h = await (await fetch("https://www.youtube.com/results?hl=vi&gl=VN&search_query=" + encodeURIComponent(q), { headers: { "Accept-Language": "vi" }, signal: AbortSignal.timeout(20000) })).text(); } catch { continue; }
    const m = /ytInitialData = (\{.*?\});<\/script>/s.exec(h); if (!m) continue; const out = [];
    (function walk(o) { if (!o || typeof o !== "object") return; const v = o.videoRenderer; if (v?.videoId) out.push({ id: v.videoId, title: (v.title?.runs || []).map((r) => r.text).join(""), ch: v.ownerText?.runs?.[0]?.text || "", len: v.lengthText?.simpleText || "" }); Object.values(o).forEach(walk); })(JSON.parse(m[1]));
    return out.filter((v) => /^\d+:\d\d(:\d\d)?$/.test(v.len) && !/^0:|^1:\d\d$/.test(v.len)).slice(0, 9);
  }
  return [];
}
(async () => {
  let part = [], k = 0; const flush = () => { if (part.length) fs.writeFileSync(path.join(T, `video-${++k}.txt`), part.join("\n\n") + "\n"), console.log(`video-${k}.txt: ${part.length} bài`); part = []; };
  const all = JSON.parse(fs.readFileSync(path.join(S, "danh-sach-bai.json"), "utf8")).sort((a, b) => /^van/.test(a.id) - /^van/.test(b.id));
  for (const x of all) {
    const t = fs.readFileSync(path.join(S, "bai", x.thuMuc, `${x.id}.md`), "utf8").replace(/\r/g, ""); if (/^videos:[^\n]*\n[ \t]+- /m.test(t)) continue;
    const van = /Thực hành tiếng Việt/.test(x.ten), unit = /^van-.*-unit-(\d+)$/.exec(x.id);
    const goal = (/## Mục tiêu\s*\n- ([^\n]+)/.exec(t) || [])[1] || "", know = (/## Kiến thức cần nhớ\s*\n+([^\n]+)/.exec(t) || [])[1] || "";
    const topic = goal.replace(/^(Nhận biết|Nhận ra|Hiểu|Nắm vững|Nắm được|Biết cách|Biết|Phân biệt|Vận dụng|Xác định|Củng cố)( được| và hiểu| và)?/i, "").replace(/[.“”"]/g, "").trim().slice(0, 70);
    const r = await search(van ? `${topic} ngữ văn lớp ${x.lop} tiếng Việt bài giảng` : unit ? `Tri thức ngữ văn bài ${unit[1]} ${x.ten} ngữ văn ${x.lop} kết nối tri thức` : `${x.ten} ${x.mon} ${x.lop} kết nối tri thức bài giảng`);
    part.push(`## ${x.id} | ${x.mon} ${x.lop} | ${x.ten}${van ? ` | nội dung: ${goal} ${know.slice(0, 160)}` : ""}\n${r.map((v) => `${v.id} :: ${v.title} :: ${v.ch} :: ${v.len}`).join("\n") || "(không có)"}`);
    if (part.length >= 40) flush();
  }
  flush(); console.log("xong");
})();
