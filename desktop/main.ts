// SmartStudy desktop shell: starts the bundled API server inside this process,
// then opens the app window on it. The Gemini key only ever lives in this process.
// It also runs the study lock (desktop/studyLock.ts) and keeps a tray icon while it is on.
import { app, BrowserWindow, ipcMain, Menu, Notification, Tray, nativeImage, shell } from "electron";
import path from "path";
import { revealApiKey } from "./secret";
import { StudyLockManager } from "./studyLock";
import { setupLocalData } from "./localData"; // [Claude 2] local data
import { setupLocalLLM } from "./llm";

const LAN_PORT = 3000;
// Windows sign-in starts SmartStudy with --remind (older installs registered --hidden): it only shows a
// reminder; the app itself opens when the student clicks it or opens SmartStudy themselves.
const remindOnly = process.argv.includes("--remind") || process.argv.includes("--hidden");
const REMIND_WAIT_MS = 60_000;
let started = false;

// On-device AI (wllama) runs multi-threaded only with SharedArrayBuffer; COOP/COEP headers would also
// give it but break the Google sign-in popup and embedded iframes, so enable it with a Chromium switch.
app.commandLine.appendSwitch("enable-features", "SharedArrayBuffer");
// School PCs often have GPUs on Chromium's blocklist, which drops games and animations to slow software
// drawing; use the GPU anyway (Chrome falls back to software by itself if the driver fails).
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-gpu-rasterization");

// Clicking the Desktop shortcut while SmartStudy already runs (maybe hidden in the tray):
// this second copy exits at once and the running one brings its window forward ("second-instance").
// app.exit, not app.quit: quit would still let whenReady start a second server and window.
if (!app.requestSingleInstanceLock()) {
  app.exit(0);
}

let mainWindow: BrowserWindow | null = null;
let appOrigin = "";
let tray: Tray | null = null;
let lockManager: StudyLockManager | null = null;

async function startEmbeddedServer(): Promise<number> {
  process.env.NODE_ENV = "production";
  process.env.SMARTSTUDY_EMBEDDED = "1";
  process.env.SMARTSTUDY_APP_ROOT = __dirname;
  process.env.SMARTSTUDY_DATA_DIR = app.getPath("userData");
  const key = revealApiKey();
  // New builds pack the whole key list (JSON) for automatic failover; old builds a single key
  if (key.startsWith("[")) process.env.SMARTSTUDY_AI_KEYS_JSON = key;
  else if (key) process.env.GEMINI_API_KEY = key;

  // Required lazily so the server reads the environment prepared above
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { startServer } = require("../server.ts") as typeof import("../server");

  // Port 3000 on the network lets phones on the same Wi-Fi use AI features;
  // if it is taken, fall back to a private random port on this computer only.
  try {
    process.env.PORT = String(LAN_PORT);
    process.env.HOST = "0.0.0.0";
    return (await startServer()).port;
  } catch {
    process.env.PORT = "0";
    process.env.HOST = "127.0.0.1";
    return (await startServer()).port;
  }
}

function isAuthUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host.endsWith(".firebaseapp.com") || host === "accounts.google.com" || host.endsWith(".googleapis.com");
  } catch {
    return false;
  }
}

async function createWindow(show: boolean): Promise<BrowserWindow> {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 560,
    title: "SmartStudy",
    icon: path.join(__dirname, "icon.png"),
    // Shown on ready-to-show so the window never flashes blank while the UI loads
    show: false,
    backgroundColor: "#f2f6fc",
    autoHideMenuBar: true,
    // Chrome-style window: no system title bar at all. The minimise / maximise / close buttons are
    // part of the web UI (src/components/DesktopWindowControls.tsx), so they always match the header.
    frame: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, "preload.js"),
      // No developer tools in the installed app (they could switch the study lock off)
      devTools: !app.isPackaged,
    },
  });
  mainWindow = win;

  // Google sign-in opens as a child window; every other link opens in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAuthUrl(url)) return { action: "allow" };
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(appOrigin) && !isAuthUrl(url)) {
      event.preventDefault();
      if (/^https?:/.test(url)) shell.openExternal(url);
    }
  });

  // While the study lock is on, closing the window keeps SmartStudy running in the tray;
  // during a study break the window cannot be closed at all.
  win.on("close", (event) => {
    if (lockManager?.allowQuit) return;
    if (lockManager?.isLocked) {
      event.preventDefault();
      return;
    }
    if (lockManager?.settings.enabled) {
      event.preventDefault();
      win.hide();
    }
  });
  // Windows is shutting down or signing out: never block it
  const allowSessionEnd = () => {
    if (lockManager) lockManager.allowQuit = true;
  };
  (win as unknown as NodeJS.EventEmitter).on("query-session-end", allowSessionEnd);
  win.on("session-end", allowSessionEnd);
  win.on("closed", () => {
    if (mainWindow === win) mainWindow = null;
  });
  const sendMax = () => win.webContents.send("window:maximized", win.isMaximized() || win.isFullScreen());
  win.on("maximize", sendMax);
  win.on("unmaximize", sendMax);
  win.on("enter-full-screen", sendMax);
  win.on("leave-full-screen", sendMax);

  const ready = new Promise<void>((resolve) => win.once("ready-to-show", () => resolve()));
  await win.loadURL(appOrigin);
  await ready;
  if (show) win.show();
  return win;
}

async function showWindow(): Promise<BrowserWindow> {
  const win = mainWindow ?? (await createWindow(false));
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  return win;
}

function requestQuit() {
  if (!lockManager || !lockManager.quitNeedsPin) {
    if (lockManager) lockManager.allowQuit = true;
    app.quit();
    return;
  }
  // A parent PIN is needed: ask for it inside the app
  showWindow().then((w) => w.webContents.send("study-lock:quit-request"));
}

function createTray() {
  if (tray) return;
  const icon = nativeImage.createFromPath(path.join(__dirname, "icon.png")).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip("SmartStudy – Khoá học tập");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Mở SmartStudy", click: () => void showWindow() },
      { label: "Học ngay", click: () => void lockManager?.lock("Bạn chọn học ngay. Cố lên!") },
      { type: "separator" },
      { label: "Thoát SmartStudy", click: requestQuit },
    ])
  );
  tray.on("click", () => void showWindow());
}

Menu.setApplicationMenu(null);

// Window buttons drawn by the web UI (frameless window)
ipcMain.on("window:control", (event, action: unknown) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  if (action === "minimize") {
    if (win.isMinimizable()) win.minimize();
  } else if (action === "toggle-maximize") {
    if (win.isKiosk()) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  } else if (action === "close") {
    win.close(); // the close handler decides: tray, blocked during a study break, or quit
  }
});
ipcMain.handle("window:is-maximized", (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  return !!win && (win.isMaximized() || win.isFullScreen());
});

app.on("second-instance", () => {
  if (started) void showWindow();
  else void startApp();
});

async function startApp() {
  if (started) return;
  started = true;
  try {
    setupLocalData(); // [Claude 2] local data
    setupLocalLLM();
    const port = await startEmbeddedServer();
    appOrigin = `http://localhost:${port}`;
    lockManager = new StudyLockManager(() => mainWindow, showWindow);
    await createWindow(true);
    createTray();
    lockManager.start();
  } catch (err) {
    console.error(err);
    app.quit();
  }
}

function remindThenWait() {
  const note = new Notification({
    title: "Đến giờ học rồi!",
    body: "Bấm vào đây để mở SmartStudy và học tiếp nhé.",
    icon: path.join(__dirname, "icon.png"),
  });
  note.on("click", () => void startApp());
  note.show();
  // nobody clicked: close quietly, nothing keeps running in the background
  setTimeout(() => { if (!started) app.quit(); }, REMIND_WAIT_MS);
}

app.whenReady().then(() => {
  app.setAppUserModelId("vn.smartstudy.app"); // same id as the installer, so Windows shows the toast under SmartStudy
  if (remindOnly) remindThenWait();
  else void startApp();
});

app.on("before-quit", (event) => {
  if (lockManager && !lockManager.allowQuit && lockManager.quitNeedsPin) {
    event.preventDefault();
    requestQuit();
    return;
  }
  if (lockManager) {
    lockManager.allowQuit = true; // let the window close instead of hiding to the tray
    lockManager.stop();
  }
});

app.on("window-all-closed", () => {
  if (!lockManager?.settings.enabled) app.quit();
});
