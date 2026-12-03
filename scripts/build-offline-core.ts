// Offline "core" dictionary for the Global Success textbook words: English definitions, examples,
// IPA and recording links from the Free Dictionary API (Wiktionary data, CC BY-SA), so the word card
// is complete without internet. Vietnamese meanings come from public/dict/en/*.dat.
//
//   npx tsx scripts/build-offline-core.ts      → public/dict/core.dat (gzip JSON)
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { TEXTBOOK_WORDS } from "../src/data/textbookWords";
import { fetchFreeDictionary } from "../src/server/dictionary";

const OUT = path.join(process.cwd(), "public", "dict", "core.dat");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const words = [...new Set(TEXTBOOK_WORDS.map((w) => w.word))];
  const out: Record<string, unknown> = {};
  let ok = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    let fd = await fetchFreeDictionary(w).catch(() => null);
    if (!fd) {
      await sleep(1200);
      fd = await fetchFreeDictionary(w).catch(() => null); // one retry (rate limit / timeout)
    }
    if (fd) {
      ok++;
      out[w] = {
        ipaUs: fd.ipaUs || fd.ipa,
        ipaUk: fd.ipaUk,
        audioUs: fd.audioUs,
        audioUk: fd.audioUk,
        d: fd.meanings.slice(0, 3).map((m) => ({ pos: m.pos, defs: m.definitions.slice(0, 3).map((d) => ({ en: d.def, example: d.example })) })),
        syn: fd.synonyms.slice(0, 6),
      };
    }
    if (i % 50 === 0) console.log(`${i}/${words.length} (${ok} found)`);
    await sleep(250);
  }
  fs.writeFileSync(OUT, zlib.gzipSync(Buffer.from(JSON.stringify(out)), { level: 9 }));
  console.log(`done: ${ok}/${words.length} words → ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
})();
