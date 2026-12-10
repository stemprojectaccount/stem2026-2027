// Builds the Windows desktop app: release/SmartStudy-Setup-<version>.exe (installer with
// Desktop/Start Menu shortcuts) and release/SmartStudy-<version>-portable.exe
// Usage: npm run build:desktop   (reads GEMINI_API_KEY from api-keys.env)
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const STAGE = path.join(ROOT, "build", "desktop-app");
const GEN_DIR = path.join(ROOT, "build", "desktop-gen");
const OUT = path.join(ROOT, "release");
// electron-builder's icon tool fails on non-ASCII paths (this folder name has Vietnamese marks),
// so packaging happens in the temp folder and the finished .exe is copied to release/
const PACK_OUT = path.join(require("os").tmpdir(), "smartstudy-desktop-out");

// Key comes from api-keys.env (the file the owner keeps it in), then .env as a fallback
function readApiKey() {
  for (const name of ["api-keys.env", ".env"]) {
    const envPath = path.join(ROOT, name);
    if (!fs.existsSync(envPath)) continue;
    const key = (require("dotenv").parse(fs.readFileSync(envPath)).GEMINI_API_KEY || "").trim();
    if (key) return key;
  }
  return "";
}

// All keys from api-keys/keys.env (+ the older single key), as JSON for the packaged app.
// Same format as src/server/aiPool.ts: KEY_n_TYPE / _API_KEY / _BASE_URL / _MODEL / _NAME.
function readAllKeys() {
  const keys = [];
  const file = path.join(ROOT, "api-keys", "keys.env");
  if (fs.existsSync(file)) {
    const v = require("dotenv").parse(fs.readFileSync(file));
    for (let i = 1; i <= 20; i++) {
      const apiKey = (v[`KEY_${i}_API_KEY`] || "").trim();
      if (!apiKey) continue;
      const type = (v[`KEY_${i}_TYPE`] || "").trim().toLowerCase();
      keys.push({
        name: (v[`KEY_${i}_NAME`] || `Khoá ${i}`).trim(),
        type: type === "openai" || type === "openai-compatible" ? "openai" : "gemini",
        apiKey,
        baseUrl: (v[`KEY_${i}_BASE_URL`] || "").trim().replace(/\/+$/, "") || undefined,
        model: (v[`KEY_${i}_MODEL`] || "").trim() || undefined,
      });
    }
  }
  const legacy = readApiKey();
  if (legacy && !keys.some((k) => k.apiKey === legacy)) keys.push({ name: "GEMINI_API_KEY", type: "gemini", apiKey: legacy });
  return keys;
}

// The key is AES-256-GCM encrypted; the AES key is split into masked chunks so neither
// the key nor the AES key appears as one string in the bundle. This raises the effort
// needed to extract it; it cannot make extraction impossible.
function generateSecretModule(apiKey) {
  const lines = ['"use strict";', 'const c = require("crypto");'];
  if (!apiKey) {
    lines.push("exports.revealApiKey = () => \"\";");
    return lines.join("\n");
  }
  const aesKey = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", aesKey, iv);
  const data = Buffer.concat([cipher.update(apiKey, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  const parts = [];
  for (let i = 0; i < 4; i++) {
    const chunk = aesKey.subarray(i * 8, i * 8 + 8);
    const mask = crypto.randomBytes(8);
    const masked = Buffer.from(chunk.map((b, j) => b ^ mask[j]));
    parts.push({ masked: [...masked], mask: [...mask] });
  }
  const order = [2, 0, 3, 1];
  order.forEach((idx, n) => {
    lines.push(`const m${n} = ${JSON.stringify(parts[idx].masked)};`);
    lines.push(`const k${n} = ${JSON.stringify(parts[idx].mask)};`);
  });
  lines.push(`const v = ${JSON.stringify([...iv])};`);
  lines.push(`const t = ${JSON.stringify([...tag])};`);
  lines.push(`const d = ${JSON.stringify([...data])};`);
  lines.push(`const slot = ${JSON.stringify(order)};`);
  lines.push(`function u(a, b) { return a.map((x, i) => x ^ b[i]); }`);
  lines.push(`exports.revealApiKey = function () {
  try {
    const pieces = [[m0, k0], [m1, k1], [m2, k2], [m3, k3]];
    const key = new Array(32);
    slot.forEach((target, n) => { u(pieces[n][0], pieces[n][1]).forEach((b, j) => { key[target * 8 + j] = b; }); });
    const h = c.createDecipheriv("aes-256-gcm", Buffer.from(key), Buffer.from(v));
    h.setAuthTag(Buffer.from(t));
    return Buffer.concat([h.update(Buffer.from(d)), h.final()]).toString("utf8");
  } catch (e) { return ""; }
};`);
  return lines.join("\n");
}

async function main() {
  const pkg = require(path.join(ROOT, "package.json"));
  const electronVersion = require(path.join(ROOT, "node_modules", "electron", "package.json")).version;
  const version = pkg.version && pkg.version !== "0.0.0" ? pkg.version : "1.0.0";

  console.log("1/4 Building the web interface...");
  // Windows sometimes keeps dist/ files locked for a moment (antivirus, a server just closed): retry
  for (let attempt = 1; ; attempt++) {
    try {
      execSync("npx vite build", { cwd: ROOT, stdio: "inherit", env: { ...process.env, VITE_API_BASE: "" } });
      break;
    } catch (err) {
      if (attempt >= 3) throw err;
      console.warn(`   ! Web build failed (attempt ${attempt}), retrying in 5s...`);
      execSync(process.platform === "win32" ? "ping -n 6 127.0.0.1 >NUL" : "sleep 5");
    }
  }

  console.log("2/4 Bundling server + desktop shell...");
  fs.rmSync(STAGE, { recursive: true, force: true });
  fs.mkdirSync(STAGE, { recursive: true });
  fs.mkdirSync(GEN_DIR, { recursive: true });
  const allKeys = readAllKeys();
  if (!allKeys.length) console.warn("   ! No AI key in api-keys/keys.env or api-keys.env: AI features will be off in this build.");
  else console.log(`   ${allKeys.length} AI key(s) packed (encrypted), with automatic failover`);
  const apiKey = allKeys.length ? JSON.stringify(allKeys) : "";
  const secretFile = path.join(GEN_DIR, "secret.cjs");
  fs.writeFileSync(secretFile, generateSecretModule(apiKey));

  await require("esbuild").build({
    entryPoints: [path.join(ROOT, "desktop", "main.ts")],
    outfile: path.join(STAGE, "main.js"),
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    minify: true,
    legalComments: "none",
    external: ["electron", "vite", "bufferutil", "utf-8-validate"],
    plugins: [
      {
        name: "generated-secret",
        setup(b) {
          b.onResolve({ filter: /^\.\/secret$/ }, () => ({ path: secretFile }));
        },
      },
    ],
    logLevel: "warning",
  });
  fs.rmSync(GEN_DIR, { recursive: true, force: true });

  // Preload: exposes only the study lock to the web UI
  await require("esbuild").build({
    entryPoints: [path.join(ROOT, "desktop", "preload.ts")],
    outfile: path.join(STAGE, "preload.js"),
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    minify: true,
    legalComments: "none",
    external: ["electron"],
    logLevel: "warning",
  });
  // Native AI worker (desktop/llmWorker.ts): node-llama-cpp stays outside the bundle, installed below
  await require("esbuild").build({
    entryPoints: [path.join(ROOT, "desktop", "llmWorker.ts")],
    outfile: path.join(STAGE, "llmWorker.js"),
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    minify: true,
    legalComments: "none",
    external: ["electron", "node-llama-cpp"],
    logLevel: "warning",
  });
  // Window and tray icon at runtime
  if (fs.existsSync(path.join(ROOT, "desktop", "icon.png"))) {
    fs.copyFileSync(path.join(ROOT, "desktop", "icon.png"), path.join(STAGE, "icon.png"));
  }

  fs.cpSync(path.join(ROOT, "dist"), path.join(STAGE, "dist"), { recursive: true });
  fs.writeFileSync(
    path.join(STAGE, "package.json"),
    JSON.stringify({ name: "smartstudy", productName: "SmartStudy", version, description: "SmartStudy - Trợ lý học tập", author: "SmartStudy", main: "main.js" }, null, 2)
  );
  // llama.cpp prebuilt for Windows: CPU + Vulkan (any GPU). CUDA builds are left out (~500 MB more, and
  // Vulkan already runs 51 tok/s on a GTX 1650). --ignore-scripts: its postinstall would try to compile.
  const llamaVer = require(path.join(ROOT, "node_modules", "node-llama-cpp", "package.json")).version;
  console.log(`   Installing node-llama-cpp ${llamaVer} (CPU + Vulkan) into the package...`);
  execSync(
    `npm install --no-audit --no-fund --ignore-scripts --omit=optional node-llama-cpp@${llamaVer} @node-llama-cpp/win-x64@${llamaVer} @node-llama-cpp/win-x64-vulkan@${llamaVer}`,
    { cwd: STAGE, stdio: "inherit" }
  );

  // The installer ships the default on-device AI model so it answers offline right after install.
  // NSIS cannot pack more than 2 GB, so only the 1.7B model (1.3 GB) goes in; 4B stays a download.
  const MODEL_URL = "https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF/resolve/main/Qwen3-1.7B-Q4_K_M.gguf";
  const MODEL_DIR = path.join(ROOT, "build", "ai-models");
  const modelFile = path.join(MODEL_DIR, path.basename(MODEL_URL));
  if (!fs.existsSync(modelFile)) {
    console.log("   Downloading the on-device AI model (1.3 GB, once; kept in build/ai-models)...");
    const { createModelDownloader } = await import("node-llama-cpp");
    const d = await createModelDownloader({ modelUri: MODEL_URL, dirPath: MODEL_DIR, fileName: path.basename(MODEL_URL), deleteTempFileOnCancel: false });
    await d.download();
  }

  console.log("3/4 Packaging the Windows app...");
  fs.rmSync(PACK_OUT, { recursive: true, force: true });
  const { build, Platform } = require("electron-builder");
  // nsis = full installer, with the AI model (Desktop + Start Menu shortcuts, opens right away);
  // portable = light single .exe for USB sticks / school computers, without the model (it would be
  // unpacked to a temp folder on every launch)
  for (const [target, out, extraResources] of [
    ["nsis", path.join(PACK_OUT, "full"), [{ from: modelFile, to: `models/${path.basename(modelFile)}` }]],
    ["portable", path.join(PACK_OUT, "lite"), []],
  ])
  await build({
    projectDir: STAGE,
    targets: Platform.WINDOWS.createTarget([target], require("electron-builder").Arch.x64),
    config: {
      extraResources,
      appId: "vn.smartstudy.app",
      productName: "SmartStudy",
      electronVersion,
      asar: true,
      // native .node / .dll files cannot be loaded from inside app.asar
      asarUnpack: ["node_modules/node-llama-cpp/**", "node_modules/@node-llama-cpp/**"],
      npmRebuild: false,
      directories: { output: out },
      files: ["**/*"],
      // signAndEditExecutable:false skips electron-builder's winCodeSign download/extract, which needs
      // symlink rights that a normal Windows account does not have (no code signing is used here anyway)
      win: {
        signAndEditExecutable: false,
        ...(fs.existsSync(path.join(ROOT, "desktop", "icon.png")) ? { icon: path.join(ROOT, "desktop", "icon.png") } : {}),
      },
      portable: { artifactName: "SmartStudy-${version}-portable.${ext}" },
      nsis: {
        artifactName: "SmartStudy-Setup-${version}.${ext}",
        // One click: no questions, installs for this Windows user only (no admin rights needed)
        oneClick: true,
        perMachine: false,
        createDesktopShortcut: "always",
        createStartMenuShortcut: true,
        shortcutName: "SmartStudy",
        runAfterFinish: true,
        // Uninstalling never touches the study data (Documents\SmartStudy) or settings/PIN (AppData)
        deleteAppDataOnUninstall: false,
      },
    },
  });

  fs.mkdirSync(OUT, { recursive: true });
  for (const [dir, name] of [["full", `SmartStudy-Setup-${version}.exe`], ["lite", `SmartStudy-${version}-portable.exe`]]) {
    fs.copyFileSync(path.join(PACK_OUT, dir, name), path.join(OUT, name));
    console.log(`4/4 Done: ${path.join(OUT, name)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
