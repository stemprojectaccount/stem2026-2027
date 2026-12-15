// English listening: reads the Conversation, Reading and "Listening N" parts of the lessons aloud with natural voices.
//   npx tsx scripts/sgk-audio.mts          makes the missing MP3 files, pushes them to the repo's "audio" branch and
//                                          writes ke-hoach/sgk/audio.json, which sgk-build.cjs puts into the lessons.
// File names carry a hash of the text, so a changed text gets a new file. jsDelivr serves the branch by commit.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { edgeSpeakVoice } from "../src/server/edgeTts";

const ROOT = process.cwd(), SRC = path.join(ROOT, "ke-hoach", "sgk", "bai"), REPO = path.resolve(ROOT, "..", "smartstudy-audio"), STATE = path.join(ROOT, "ke-hoach", "sgk", "audio.json");
const VOICE: Record<string, string> = { A: "en-GB-SoniaNeural", B: "en-GB-RyanNeural", C: "en-US-AvaMultilingualNeural" };
const git = (...a: string[]) => execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8" }).trim();
if (!fs.existsSync(REPO)) {
  const url = execFileSync("git", ["-C", path.resolve(ROOT, "..", "smartstudy-stem2026"), "remote", "get-url", "origin"], { encoding: "utf8" }).trim();
  fs.mkdirSync(REPO); git("init", "-q", "-b", "audio"); git("remote", "add", "origin", url);
}

/** The free voice service refuses many requests; keep asking, slower each time. */
async function speak(text: string, voice: string, rate: string): Promise<Buffer> {
  for (let i = 1; ; i++) {
    try { return await edgeSpeakVoice(text, voice, rate, 1); } catch (e) { if (i === 15) throw e; await new Promise((r) => setTimeout(r, Math.min(1000 * i, 8000))); }
  }
}

const clean = (s: string) => s.replace(/\*\*|__|[*_`]/g, "").replace(/\([^)]*[À-ỹ][^)]*\)/g, "").replace(/\s+/g, " ").trim();
type Part = { title: string; turns: [string, string][] };
function parts(md: string): Part[] {
  const out: Part[] = [], lines = md.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const head = /^\*\*(Conversation|Reading|Listening \d+: ?.*?)\*\*/.exec(lines[i]);
    if (!head) continue;
    const turns: [string, string][] = [];
    for (let j = i + 1; j < lines.length && lines[j].trim() && !/^(\*\*|##|Tự nói|Từ khó)/.test(lines[j]); j++) {
      const t = /^(?:- )?([A-C]): (.+)$/.exec(lines[j]);
      if (t) turns.push([t[1], clean(t[2])]);
      else if (head[1] === "Reading") turns.push(["A", clean(lines[j])]);
    }
    const title = head[1] === "Conversation" ? "Hội thoại (Conversation)" : head[1] === "Reading" ? "Bài đọc (Reading)" : clean(head[1]);
    if (turns.length) out.push({ title, turns });
  }
  // The lesson's first vocabulary list, read word by word. It comes last so the older parts keep their file names.
  // Lessons write it as a table, as "- word: nghĩa" or "1. Word /ipa/ (n): nghĩa" lines, or inline as "word (nghĩa), word (nghĩa)".
  const v = lines.findIndex((l) => /^(-\s*)?(\*\*)?(\d+\. )?(Bảng )?từ vựng/i.test(l.trim()));
  if (v >= 0) {
    const words: string[] = [], add = (s: string) => {
      const w = clean(s.replace(/\/[^/]*\//g, "").replace(/\((n|v|adj|adv|n, v|prep|phr)\)/g, "")).toLowerCase();
      if (/^[a-z][a-z '-]*$/.test(w) && w !== "từ") words.push(w);
    };
    const inline = lines[v].split(/:\*{0,2}/).slice(1).join(":");
    if (/\([^)]*[À-ỹ][^)]*\)/.test(inline)) for (const m of inline.matchAll(/([A-Za-z][A-Za-z '-]*?)\s*\(/g)) add(m[1]);
    else for (let j = v + 1; j < lines.length; j++) {
      const t = lines[j].trim();
      if (!t) { if (words.length) break; continue; }
      const m = /^\|([^|]+)\|/.exec(t) ?? /^(?:-|\d+\.)\s*([A-Za-z][A-Za-z '-]*?)\s*(?:\/|\(|:)/.exec(t);
      if (!m) break;
      if (!/^-+$/.test(m[1].trim())) add(m[1]);
    }
    if (words.length >= 3) out.push({ title: "Từ vựng (Vocabulary)", turns: [["C", words.join(". ") + "."]] });
  }
  return out;
}

const state: Record<string, { title: string; file: string }[]> = {};
let made = 0, bad = 0;
for (const dir of fs.readdirSync(SRC).filter((d) => d.startsWith("anh-"))) for (const f of fs.readdirSync(path.join(SRC, dir))) {
  const id = f.slice(0, -3);
  for (const [k, p] of parts(fs.readFileSync(path.join(SRC, dir, f), "utf8")).entries()) {
    const file = `${id}-${k + 1}-${crypto.createHash("sha1").update(JSON.stringify(p.turns)).digest("hex").slice(0, 8)}.mp3`, to = path.join(REPO, file);
    if (!fs.existsSync(to)) {
      try {
        const slow = /^anh-[67]/.test(id) ? "-15%" : "-8%", sound: Buffer[] = [];
        for (const [who, text] of p.turns) sound.push(await speak(text, VOICE[who], slow));
        fs.writeFileSync(to, Buffer.concat(sound)); made++;
      } catch (e: any) { bad++; console.log("LỖI", file, String(e?.message || e).slice(0, 100)); continue; }
    }
    (state[id] ||= []).push({ title: p.title, file });
  }
}
const used = new Set(Object.values(state).flat().map((x) => x.file));
for (const f of fs.readdirSync(REPO)) if (f.endsWith(".mp3") && !used.has(f)) fs.unlinkSync(path.join(REPO, f));
git("add", "-A");
if (git("status", "--porcelain")) {
  // one commit only: the branch never grows past the files in use
  const tree = git("write-tree"), c = git("-c", "user.name=stemprojectaccount", "-c", "user.email=pn9055162@gmail.com", "commit-tree", tree, "-m", "Âm thanh luyện nghe Tiếng Anh\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>");
  git("reset", "--hard", "-q", c);
}
git("push", "-q", "--force", "origin", "audio");
const base = `https://cdn.jsdelivr.net/gh/stemprojectaccount/stem2026-2027@${git("rev-parse", "HEAD")}/`;
fs.writeFileSync(STATE, JSON.stringify(Object.fromEntries(Object.entries(state).map(([id, a]) => [id, a.map((x) => ({ title: x.title, src: base + x.file }))])), null, 1));
console.log(`${used.size} bài nghe, mới ${made}, lỗi ${bad}, ${Math.round([...used].reduce((n, f) => n + fs.statSync(path.join(REPO, f)).size, 0) / 1e6)} MB`);
process.exit(bad ? 1 : 0);
