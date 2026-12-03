// "Thư mục lưu trữ trên máy": Documents\SmartStudy\ with one sub-folder per kind of study content.
// The web UI reaches it only through these IPC handlers (window.smartstudyDesktop.localData),
// and can only touch plain files inside the known sub-folders: no paths, no "..", no executables.
// Contract shared with the UI: PHOI-HOP-CLAUDE.md.
import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import fs from "fs";
import path from "path";

export type LocalFolder = "lessons" | "notes" | "flashcards" | "results" | "backups" | "documents";

const FOLDER_NAMES: Record<LocalFolder, string> = {
  lessons: "Bai hoc",
  notes: "Ghi chu",
  flashcards: "Flashcard",
  results: "Ket qua luyen tap",
  backups: "Sao luu",
  documents: "Tai lieu",
};
const ALLOWED_EXT = new Set([".json", ".md", ".txt", ".html", ".csv"]);
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_BACKUPS = 30;

// The chosen root is remembered in userData (not in the folder itself, which the user may move)
const configFile = () => path.join(app.getPath("userData"), "local-data.json");
const defaultRoot = () => path.join(app.getPath("documents"), "SmartStudy");

function readRoot(): string {
  try {
    const saved = JSON.parse(fs.readFileSync(configFile(), "utf8")).root;
    if (typeof saved === "string" && path.isAbsolute(saved)) return saved;
  } catch {
    /* first run */
  }
  return defaultRoot();
}

let root = "";

function ensureFolders(): void {
  for (const name of Object.values(FOLDER_NAMES)) fs.mkdirSync(path.join(root, name), { recursive: true });
  const readme = path.join(root, "DOC-TOI.txt");
  if (!fs.existsSync(readme)) {
    fs.writeFileSync(
      readme,
      [
        "Thư mục này do SmartStudy tạo để lưu nội dung học của bạn ngay trên máy:",
        "  Bai hoc            – bài học đã tạo/đã lưu (.md, mở bằng Notepad hoặc Word)",
        "  Ghi chu            – ghi chú",
        "  Flashcard          – bộ thẻ ghi nhớ (.json)",
        "  Ket qua luyen tap  – kết quả làm bài",
        "  Sao luu            – bản sao lưu tiến độ học (SmartStudy tự tạo, giữ 30 bản gần nhất)",
        "  Tai lieu           – tài liệu bạn tự để vào",
        "",
        "Gỡ SmartStudy không xoá thư mục này.",
      ].join("\r\n"),
      "utf8"
    );
  }
}

function folderPath(folder: unknown): string {
  if (typeof folder !== "string" || !(folder in FOLDER_NAMES)) throw new Error("Thư mục không hợp lệ");
  return path.join(root, FOLDER_NAMES[folder as LocalFolder]);
}

function filePath(folder: unknown, name: unknown): string {
  if (typeof name !== "string") throw new Error("Tên file không hợp lệ");
  const clean = name.trim();
  if (!clean || clean.length > 150 || /[\\/:*?"<>|\x00-\x1f]/.test(clean) || clean.startsWith(".") || clean.includes("..")) {
    throw new Error("Tên file không hợp lệ");
  }
  if (!ALLOWED_EXT.has(path.extname(clean).toLowerCase())) throw new Error("Chỉ lưu được file .json .md .txt .html .csv");
  const dir = folderPath(folder);
  const full = path.join(dir, clean);
  if (path.dirname(full) !== dir) throw new Error("Tên file không hợp lệ");
  return full;
}

function dirSize(dir: string): number {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    try {
      total += e.isDirectory() ? dirSize(p) : fs.statSync(p).size;
    } catch {
      /* file removed meanwhile */
    }
  }
  return total;
}

function info() {
  ensureFolders();
  const folders = {} as Record<LocalFolder, string>;
  for (const k of Object.keys(FOLDER_NAMES) as LocalFolder[]) folders[k] = folderPath(k);
  return { root, folders, usedBytes: dirSize(root) };
}

function listFiles(folder: unknown) {
  const dir = folderPath(folder);
  fs.mkdirSync(dir, { recursive: true });
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => {
      const st = fs.statSync(path.join(dir, e.name));
      return { name: e.name, size: st.size, modifiedAt: st.mtimeMs };
    })
    .sort((a, b) => b.modifiedAt - a.modifiedAt);
}

function pruneBackups(): void {
  const files = listFiles("backups");
  for (const f of files.slice(MAX_BACKUPS)) {
    try {
      fs.unlinkSync(path.join(folderPath("backups"), f.name));
    } catch {
      /* in use: try next time */
    }
  }
}

export function setupLocalData(): void {
  root = readRoot();
  try {
    ensureFolders();
  } catch {
    // The saved folder is gone (USB drive removed…): fall back to Documents\SmartStudy
    root = defaultRoot();
    ensureFolders();
  }

  ipcMain.handle("local-data:get-info", () => info());

  ipcMain.handle("local-data:write-file", (_e, folder: unknown, name: unknown, content: unknown) => {
    if (typeof content !== "string") throw new Error("Nội dung không hợp lệ");
    if (Buffer.byteLength(content, "utf8") > MAX_BYTES) throw new Error("File quá lớn (tối đa 20 MB)");
    const full = filePath(folder, name);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    // Write to a temp file first so a crash never leaves a half-written backup
    const tmp = `${full}.tmp`;
    fs.writeFileSync(tmp, content, "utf8");
    fs.renameSync(tmp, full);
    if (folder === "backups") pruneBackups();
    return full;
  });

  ipcMain.handle("local-data:read-file", (_e, folder: unknown, name: unknown) => {
    const full = filePath(folder, name);
    if (!fs.existsSync(full)) return null;
    if (fs.statSync(full).size > MAX_BYTES) throw new Error("File quá lớn (tối đa 20 MB)");
    return fs.readFileSync(full, "utf8");
  });

  ipcMain.handle("local-data:list-files", (_e, folder: unknown) => listFiles(folder));

  ipcMain.handle("local-data:delete-file", (_e, folder: unknown, name: unknown) => {
    const full = filePath(folder, name);
    if (!fs.existsSync(full)) return false;
    // Recycle Bin, so a mistaken delete can be undone
    return shell.trashItem(full).then(() => true, () => false);
  });

  ipcMain.handle("local-data:open-folder", async (_e, folder?: unknown) => {
    ensureFolders();
    const target = folder === undefined || folder === null ? root : folderPath(folder);
    await shell.openPath(target);
  });

  ipcMain.handle("local-data:choose-root", async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender) ?? undefined;
    const opts: Electron.OpenDialogOptions = {
      title: "Chọn nơi lưu nội dung học SmartStudy",
      defaultPath: root,
      properties: ["openDirectory", "createDirectory"],
    };
    const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts);
    if (res.canceled || !res.filePaths[0]) return null;
    const picked = res.filePaths[0];
    // Picking "D:\" puts everything in "D:\SmartStudy" instead of spreading folders over the drive
    const next = path.basename(picked).toLowerCase() === "smartstudy" ? picked : path.join(picked, "SmartStudy");
    const prev = root;
    root = next;
    try {
      ensureFolders();
    } catch (err) {
      root = prev;
      throw new Error("Không ghi được vào thư mục này. Hãy chọn thư mục khác.");
    }
    fs.writeFileSync(configFile(), JSON.stringify({ root }), "utf8");
    return info();
  });
}
