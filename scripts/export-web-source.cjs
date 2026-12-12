// Packs the web app source for Google AI Studio:
//   folder  ai-studio-source/                 (upload this folder, or…)
//   zip     release/SmartStudy-web-source.zip (…this zip)
//   npm run export:web
// Allowlist only: no secrets (api-keys.env, signing keys), no Android/desktop projects,
// no build output and no installers. Desktop/Android-only packages are removed from
// package.json so AI Studio does not try to download Electron.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const STAGE = path.join(ROOT, "ai-studio-source");
const ZIP = path.join(ROOT, "release", "SmartStudy-web-source.zip");

const FILES = [
  "index.html", "tsconfig.json", "vite.config.ts", "server.ts", "metadata.json",
  "firebase-applet-config.json", "firebase-blueprint.json", "firestore.rules",
  "security_spec.md", ".env.example", ".gitignore", "README.md", "vercel.json",
];
const DIRS = ["src", "public"];
// puppeteer: not used by the app (old test script), and it downloads a whole Chrome on install
// node-llama-cpp: desktop on-device AI only, ~650 MB of native binaries (AI Studio Publish limit is 250 MB)
const NATIVE_ONLY_DEPS = ["electron", "electron-builder", "@capacitor/cli", "@capacitor/android", "puppeteer", "node-llama-cpp", "@wllama/wllama"];
// What dist/server.cjs requires at runtime (esbuild --packages=external). Everything else is bundled into
// dist by Vite, so it moves to devDependencies and Publish does not install it into the production image.
const SERVER_RUNTIME_DEPS = ["@google/genai", "dotenv", "express", "msedge-tts", "multer"];
const NATIVE_ONLY_SCRIPTS = ["build:desktop", "build:download-page", "build:android", "build:android:release", "export:web"];

fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });

for (const f of FILES) {
  const src = path.join(ROOT, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(STAGE, f));
}
for (const d of DIRS) {
  const src = path.join(ROOT, d);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(STAGE, d), { recursive: true });
}
// AI Studio Publish has a size limit. Left out of the web copy:
//  - public/assets/aistudio: old AI Studio attachments (notes, screenshots), nothing in the app uses them
//  - the 32 MB voice model: the web app loads it from the repo's "assets" branch instead (src/lib/voice/vosk.ts)
//  - heavy asset folders: server.ts redirects them to jsDelivr (CDN_ASSET_DIRS), so Publish uploads only code
for (const p of [
  "public/assets/aistudio", "public/models/vosk-vn.tar.gz",
  "public/models", "public/sgk", "public/mediapipe", "public/dict", "public/assets", "public/games",
  "public/game-art", "public/game-covers", "public/mascots",
]) {
  fs.rmSync(path.join(STAGE, p), { recursive: true, force: true });
}
// No on-device chat model on the web (11 MB wasm + a GB-size download): swap in the stand-in
const llm = path.join(STAGE, "src", "lib", "onDeviceLLM");
fs.renameSync(`${llm}.web.ts`, `${llm}.ts`);

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
for (const dep of NATIVE_ONLY_DEPS) {
  if (pkg.dependencies) delete pkg.dependencies[dep];
  if (pkg.devDependencies) delete pkg.devDependencies[dep];
}
for (const s of NATIVE_ONLY_SCRIPTS) delete pkg.scripts[s];
for (const [dep, ver] of Object.entries(pkg.dependencies)) {
  if (SERVER_RUNTIME_DEPS.includes(dep)) continue;
  pkg.devDependencies[dep] ??= ver;
  delete pkg.dependencies[dep];
}
// AI Studio "Publish" (Cloud Run) runs `npm run build` then `npm start` without devDependencies, so tsx is
// missing there: start the server bundle that `build` writes, with Node itself.
pkg.scripts.start = "NODE_ENV=production node dist/server.cjs";
fs.writeFileSync(path.join(STAGE, "package.json"), JSON.stringify(pkg, null, 2) + "\n");

// Refuse to produce a zip that contains a secret
const secrets = [];
const envFile = path.join(ROOT, "api-keys.env");
if (fs.existsSync(envFile)) {
  const parsed = require("dotenv").parse(fs.readFileSync(envFile));
  if (parsed.GEMINI_API_KEY) secrets.push(parsed.GEMINI_API_KEY);
}
const keysFile = path.join(ROOT, "api-keys", "keys.env");
if (fs.existsSync(keysFile)) {
  const parsed = require("dotenv").parse(fs.readFileSync(keysFile));
  for (const [k, v] of Object.entries(parsed)) if (/_API_KEY$/.test(k) && v.trim().length >= 8) secrets.push(v.trim());
}
const ksProps = path.join(ROOT, "android", "keystore.properties");
if (fs.existsSync(ksProps)) {
  const m = fs.readFileSync(ksProps, "utf8").match(/storePassword=(.+)/);
  if (m) secrets.push(m[1].trim());
}
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const files = walk(STAGE);
for (const file of files) {
  if (/\.(jks|keystore)$/i.test(file) || /api-keys\.env$|keys\.env$|keystore\.properties$|firebase-admin-key\.json$/i.test(file)) {
    throw new Error(`Secret file staged: ${file}`);
  }
  if (fs.statSync(file).size > 5 * 1024 * 1024) continue;
  const text = fs.readFileSync(file, "latin1");
  for (const s of secrets) if (s && text.includes(s)) throw new Error(`Secret found in ${path.relative(STAGE, file)}`);
  if (text.includes("BEGIN PRIVATE KEY")) throw new Error(`Private key found in ${path.relative(STAGE, file)}`);
}

// Windows tar cannot open paths with Vietnamese characters: zip into the temp folder, then copy.
// Top-level entries are listed explicitly so dotfiles (.gitignore, .env.example) are included.
const entries = fs.readdirSync(STAGE).map((n) => `"${n}"`).join(" ");
const tmpZip = path.join(require("os").tmpdir(), "smartstudy-web-source.zip");
fs.rmSync(tmpZip, { force: true });
execSync(`tar -a -cf "${tmpZip}" ${entries}`, { cwd: STAGE, stdio: "inherit" });
fs.mkdirSync(path.dirname(ZIP), { recursive: true });
fs.copyFileSync(tmpZip, ZIP);
fs.rmSync(tmpZip, { force: true });

const mb = (fs.statSync(ZIP).size / (1024 * 1024)).toFixed(1);
console.log(`Web source ready: ${ZIP} (${mb} MB, ${files.length} files, secrets checked)`);
