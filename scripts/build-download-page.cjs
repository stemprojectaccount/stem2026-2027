// Builds the free download page into release/download-site/
//   npm run build:download-page
// Output: index.html + icons (upload to GitHub Pages) and SmartStudy.apk / SmartStudy-Windows.exe
// + SmartStudy-Windows-nhe.exe (attach these to a GitHub Release; the page links to the latest Release automatically).
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "release", "download-site");
const WEB_URL = "https://smartstudyquest.ai.studio/";

const version = require(path.join(ROOT, "package.json")).version;
// The Android app is not rebuilt for desktop-only releases: use this version's APK, else the newest one
const newestApk = () => {
  const ver = (n) => n.match(/^SmartStudy-(\d+)\.(\d+)\.(\d+)\.apk$/).slice(1).map(Number);
  const list = fs.existsSync(path.join(ROOT, "release"))
    ? fs.readdirSync(path.join(ROOT, "release")).filter((n) => /^SmartStudy-\d+\.\d+\.\d+\.apk$/.test(n))
    : [];
  list.sort((a, b) => { const x = ver(a), y = ver(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });
  return path.join(ROOT, "release", list[0] || `SmartStudy-${version}.apk`);
};
const apk = fs.existsSync(path.join(ROOT, "release", `SmartStudy-${version}.apk`))
  ? path.join(ROOT, "release", `SmartStudy-${version}.apk`)
  : newestApk();
// The installer (Desktop + Start Menu shortcuts) is what people download; it keeps the
// public name SmartStudy-Windows.exe so existing links and the in-app page still work
const exe = path.join(ROOT, "release", `SmartStudy-Setup-${version}.exe`);
// Setup = full app with the on-device AI model inside; portable = light, no model (downloads it when asked)
const lite = path.join(ROOT, "release", `SmartStudy-${version}-portable.exe`);
for (const f of [apk, exe, lite]) {
  if (!fs.existsSync(f)) {
    console.error(`Missing ${path.basename(f)}: run npm run build:android:release and npm run build:desktop first.`);
    process.exit(1);
  }
}

const sizeMB = (file) => `${Math.round(fs.statSync(file).size / (1024 * 1024))} MB`;
const now = new Date();
const date = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const html = fs
  .readFileSync(path.join(ROOT, "download-page", "index.html"), "utf8")
  .replaceAll("{{VERSION}}", version)
  .replaceAll("{{DATE}}", date)
  .replaceAll("{{APK_SIZE}}", sizeMB(apk))
  .replaceAll("{{EXE_SIZE}}", sizeMB(exe))
  .replaceAll("{{LITE_SIZE}}", sizeMB(lite))
  .replaceAll("{{WEB_URL}}", WEB_URL);
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error("Unfilled placeholder in download page");
fs.writeFileSync(path.join(OUT, "index.html"), html);

for (const icon of ["icon-192.png", "icon-512.png"]) {
  fs.copyFileSync(path.join(ROOT, "public", icon), path.join(OUT, icon));
}
fs.copyFileSync(apk, path.join(OUT, "SmartStudy.apk"));
fs.copyFileSync(exe, path.join(OUT, "SmartStudy-Windows.exe"));
fs.copyFileSync(lite, path.join(OUT, "SmartStudy-Windows-nhe.exe"));

// Same installers for the in-app "Tải app về máy" page, served by the SmartStudy server at /downloads/
const SERVED = path.join(ROOT, "downloads");
fs.mkdirSync(SERVED, { recursive: true });
fs.copyFileSync(apk, path.join(SERVED, "SmartStudy.apk"));
fs.copyFileSync(exe, path.join(SERVED, "SmartStudy-Windows.exe"));
fs.copyFileSync(lite, path.join(SERVED, "SmartStudy-Windows-nhe.exe"));
fs.writeFileSync(path.join(SERVED, "info.json"), JSON.stringify({ version, updatedAt: date }, null, 2));
console.log(`In-app downloads updated: ${SERVED}`);

console.log(`Download page ready: ${OUT}`);
console.log(`  version ${version}, APK ${sizeMB(apk)}, EXE ${sizeMB(exe)} (có AI), nhẹ ${sizeMB(lite)}`);
