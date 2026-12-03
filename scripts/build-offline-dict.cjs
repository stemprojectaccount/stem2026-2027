// Builds the offline English⇄Vietnamese dictionary used by "Tra từ & Dịch" when the AI is unavailable.
//
//   node scripts/build-offline-dict.cjs <vi-wiktionary.jsonl.gz> <en-wiktionary-vietnamese.jsonl>
//
// Inputs (download from kaikki.org, Wiktionary data, CC BY-SA):
//   https://kaikki.org/viwiktionary/raw-wiktextract-data.jsonl.gz      (Vietnamese Wiktionary: English words, Vietnamese meanings)
//   https://kaikki.org/dictionary/Vietnamese/kaikki.org-dictionary-Vietnamese.jsonl (English Wiktionary: Vietnamese words, English meanings)
// Output: public/dict/en/<a-z|_>.json, public/dict/vi/<a-z|_>.json, public/dict/LICENSE.txt
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const readline = require("readline");

const [VI_WIKT, EN_WIKT_VI] = process.argv.slice(2);
if (!VI_WIKT || !EN_WIKT_VI) {
  console.error("usage: node scripts/build-offline-dict.cjs <vi-wiktionary.jsonl.gz> <en-wiktionary-vietnamese.jsonl>");
  process.exit(1);
}
const OUT = path.join(__dirname, "..", "public", "dict");

const POS_CODE = { noun: "n", verb: "v", adj: "adj", adv: "adv", pron: "pron", prep: "prep", conj: "conj", intj: "intj", det: "det", num: "num", article: "det", particle: "part", phrase: "phr", prep_phrase: "phr", contraction: "abbr", abbrev: "abbr" };
const POS_VI = { n: "Danh từ", v: "Động từ", adj: "Tính từ", adv: "Phó từ", pron: "Đại từ", prep: "Giới từ", conj: "Liên từ", intj: "Thán từ", det: "Mạo từ / Hạn định từ", num: "Số từ", part: "Tiểu từ", phr: "Cụm từ", abbr: "Viết tắt", x: "Khác" };

// Old/new Vietnamese tone placement ("khóa"/"khoá", "thủy"/"thuỷ") → one canonical form (keep in sync with offlineDict.ts)
const TONE_FIX = [["òa", "oà"], ["óa", "oá"], ["ỏa", "oả"], ["õa", "oã"], ["ọa", "oạ"], ["òe", "oè"], ["óe", "oé"], ["ỏe", "oẻ"], ["õe", "oẽ"], ["ọe", "oẹ"], ["ùy", "uỳ"], ["úy", "uý"], ["ủy", "uỷ"], ["ũy", "uỹ"], ["ụy", "uỵ"]];
const viKey = (s) => {
  let t = s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
  for (const [a, b] of TONE_FIX) t = t.split(a).join(b);
  return t;
};
const bucketEn = (w) => (/^[a-z]/.test(w) ? w[0] : "_");
const stripVi = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const bucketVi = (w) => {
  const c = stripVi(w).toLowerCase()[0] || "_";
  return /[a-z]/.test(c) ? c : "_";
};
// school app: no vulgar words in suggestions
const VULGAR = /\b(bitch|fuck\w*|shit\w*|cunt|whore|slut|dick|pussy|bastard|cock|tits?|piss|arse|asshole|motherfucker|bollocks|wank\w*|horny|porn\w*|sex(ual)? intercourse|penis|vagina|genitals?)\b/i;
const cleanGloss = (g) =>
  String(g || "")
    .replace(/\s*\[[^\]]*\]/g, "") // editorial notes like "[từ thế kỷ IX]"
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.;:]+$/, "")
    .slice(0, 160);

async function readJsonl(file, onObj) {
  const input = file.endsWith(".gz") ? fs.createReadStream(file).pipe(zlib.createGunzip()) : fs.createReadStream(file);
  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line) continue;
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    onObj(o);
  }
}

(async () => {
  // ---------- English → Vietnamese (from the Vietnamese Wiktionary) ----------
  const en = new Map(); // key -> {w, i, p: Map(posTitle -> {c, t, m: []}), audio}
  await readJsonl(VI_WIKT, (o) => {
    if (o.lang_code !== "en" || !o.word) return;
    const word = String(o.word).trim();
    if (!/^[A-Za-z][A-Za-z'’\-. ]{0,40}$/.test(word) || word.split(" ").length > 3) return;
    const key = word.toLowerCase().replace(/’/g, "'");
    const senses = (o.senses || [])
      .map((s) => cleanGloss((s.glosses || [])[0]))
      .filter((g) => g && !/^\(?(xem|see)\b/i.test(g));
    if (!senses.length) return;
    let rec = en.get(key);
    if (!rec) en.set(key, (rec = { w: word, i: "", p: new Map(), audio: false }));
    if (!rec.i) {
      const ipa = (o.sounds || []).map((s) => s.ipa).find((x) => x && /^\/.+\/$/.test(x)) || (o.sounds || []).map((s) => s.ipa).find((x) => x && /[ˈæəɪʊθðʃʒŋɑɔ]/.test(x));
      if (ipa) rec.i = ipa.startsWith("/") ? ipa : `/${ipa.replace(/^\[|\]$/g, "")}/`;
    }
    if ((o.sounds || []).some((s) => s.mp3_url || s.audio)) rec.audio = true;
    const code = POS_CODE[o.pos] || "x";
    const title = cleanGloss(o.pos_title) || POS_VI[code];
    const g = rec.p.get(title) || { c: code, t: title, m: [] };
    for (const s of senses) if (g.m.length < 5 && !g.m.includes(s)) g.m.push(s);
    rec.p.set(title, g);
  });

  // ---------- Vietnamese → English ----------
  const vi = new Map(); // key -> {w, p: Map(code -> {c, m: []}), x: [{e, score}]}
  const addVi = (word) => {
    const key = viKey(word);
    let r = vi.get(key);
    if (!r) vi.set(key, (r = { w: word.normalize("NFC"), p: new Map(), x: [] }));
    return r;
  };
  // (1) English Wiktionary: Vietnamese headwords with English glosses
  const SKIP_POS = new Set(["romanization", "character", "symbol", "name", "prefix", "suffix", "affix", "infix", "classifier"]);
  await readJsonl(EN_WIKT_VI, (o) => {
    if (!o.word || SKIP_POS.has(o.pos) || o.word.length > 40) return;
    const glosses = (o.senses || [])
      .filter((s) => !(s.tags || []).some((t) => ["obsolete", "archaic", "rare", "form-of", "alt-of"].includes(t)))
      .map((s) => cleanGloss((s.glosses || [])[s.glosses?.length > 1 ? 1 : 0]))
      .filter((g) => g && g.length <= 90 && !VULGAR.test(g) && !/^(alternative|obsolete|abbreviation|synonym) (form|spelling)? ?of/i.test(g) && !/Sino-Vietnamese reading/i.test(g));
    if (!glosses.length) return;
    const r = addVi(o.word);
    const code = POS_CODE[o.pos] || "x";
    const g = r.p.get(code) || { c: code, m: [] };
    for (const s of glosses) if (g.m.length < 5 && !g.m.includes(s)) g.m.push(s);
    r.p.set(code, g);
  });
  // (2) Inverted English→Vietnamese: short Vietnamese meanings point back to the English word
  for (const [key, rec] of en) {
    // only common words (Wiktionary has a recording for them) become suggestions for Vietnamese searches
    let senseIdx = 0;
    for (const g of rec.p.values()) {
      g.m.slice(0, 2).forEach((m, i) => {
        for (const piece of m.split(/[,;]/)) {
          const p = piece.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
          if (!p || p.split(" ").length > 3 || /[A-Za-z]{4,}/.test(stripVi(p)) === false) continue;
          if (/[0-9"“”]/.test(p) || p.length < 2) continue;
          const r = addVi(p.toLowerCase());
          const score = (rec.audio ? 3 : 0) + (i === 0 ? 2 : 0) + (senseIdx === 0 ? 1 : 0) - key.length / 10;
          if (!r.x.some((x) => x.e === rec.w)) r.x.push({ e: rec.w, score });
        }
      });
      senseIdx++;
    }
  }

  // ---------- write buckets ----------
  fs.rmSync(path.join(OUT, "en"), { recursive: true, force: true });
  fs.rmSync(path.join(OUT, "vi"), { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, "en"), { recursive: true });
  fs.mkdirSync(path.join(OUT, "vi"), { recursive: true });
  const enB = {};
  for (const [key, rec] of en) {
    const b = bucketEn(key);
    (enB[b] ||= {})[key] = { w: rec.w, ...(rec.i ? { i: rec.i } : {}), p: [...rec.p.values()].slice(0, 3).map((g) => [g.c, g.t, g.m]) };
  }
  const viB = {};
  for (const [key, r] of vi) {
    const extra = r.x.sort((a, b) => b.score - a.score).slice(0, 8).map((x) => x.e);
    const main = [...r.p.values()].map((g) => [g.c, g.m]);
    if (!main.length && !extra.length) continue;
    (viB[bucketVi(key)] ||= {})[key] = { w: r.w, ...(main.length ? { p: main } : {}), ...(extra.length ? { x: extra } : {}) };
  }
  let total = 0;
  // gzip-compressed JSON (".dat" so no server adds a Content-Encoding header); the app inflates it with DecompressionStream
  const writeGz = (file, obj) => { const buf = zlib.gzipSync(Buffer.from(JSON.stringify(obj)), { level: 9 }); fs.writeFileSync(file, buf); return buf.length; };
  for (const [b, obj] of Object.entries(enB)) total += writeGz(path.join(OUT, "en", `${b}.dat`), obj);
  let totalVi = 0;
  for (const [b, obj] of Object.entries(viB)) totalVi += writeGz(path.join(OUT, "vi", `${b}.dat`), obj);
  fs.writeFileSync(
    path.join(OUT, "LICENSE.txt"),
    [
      "SmartStudy offline English–Vietnamese dictionary data",
      "",
      "Derived from Wiktionary (https://vi.wiktionary.org and https://en.wiktionary.org),",
      "extracted by wiktextract / kaikki.org (https://kaikki.org).",
      "Wiktionary content is available under the Creative Commons Attribution-ShareAlike License",
      "(CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/). These files are shared under the same license.",
      "Built by scripts/build-offline-dict.cjs.",
      "",
    ].join("\n")
  );
  console.log(`EN→VI: ${en.size} words, ${(total / 1048576).toFixed(1)} MB in ${Object.keys(enB).length} files`);
  console.log(`VI→EN: ${Object.values(viB).reduce((n, o) => n + Object.keys(o).length, 0)} words, ${(totalVi / 1048576).toFixed(1)} MB in ${Object.keys(viB).length} files`);
  for (const w of ["key", "cat", "happy", "environment", "look after"]) console.log(w, JSON.stringify(enB[bucketEn(w)]?.[w])?.slice(0, 260));
  for (const w of ["mèo", "chìa khóa", "chìa khoá", "vui", "sách", "học sinh", "môi trường", "con chó", "đẹp"]) console.log(w, JSON.stringify(viB[bucketVi(viKey(w))]?.[viKey(w)])?.slice(0, 260));
})();
