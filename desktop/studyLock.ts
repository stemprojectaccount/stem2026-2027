// Study lock for Windows ("Khoá học tập"), running in the Electron main process.
//  - Counts active computer use (keyboard/mouse, via powerMonitor idle time).
//  - Tracks the program in front (small hidden PowerShell helper) for a per-program daily limit.
//  - When it is time, warns one minute ahead, then turns the SmartStudy window into a full-screen
//    kiosk that cannot be closed until the student finishes the study gate in the web UI.
//  - A parent PIN can unlock in an emergency, change settings or quit.
import { app, BrowserWindow, ipcMain, Notification, powerMonitor } from "electron";
import { spawn, type ChildProcess } from "child_process";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { detectGame, detectSocial, parseForegroundLine, type Foreground } from "./gameDetect";

export interface LockSettings {
  enabled: boolean;
  breakEveryMinutes: number;
  dailyAppLimitMinutes: number;
  graceMinutes: number;
  autoStart: boolean;
  pinHash: string;
  autoGames: boolean; // recognise games (installed + browser tabs) automatically
  gameSessionMinutes: number; // continuous play before a study break
  gameDailyMinutes: number; // all games together per day
  studyMinutes: number; // required study time per break: 30 min – 2 h, never less
  socialWarnMinutes: number; // continuous social media / video before a warning (reported to the parent)
}

export type LockKind = "break" | "game-block";

interface DayTotals {
  study: number; // seconds
  game: number;
  social: number;
}

export interface UsageAlert {
  at: number;
  kind: "game-limit" | "social-long";
  text: string;
}

interface LockData {
  settings: LockSettings;
  day: string;
  appSeconds: Record<string, number>;
  activeSecondsSinceBreak: number;
  graceUntil: Record<string, number>;
  locked: boolean;
  lockReason: string;
  pendingGraceApp: string;
  gameSecondsToday: number;
  gameSessionSeconds: number;
  lastGameAt: number;
  gameGraceUntil: number;
  pendingGame: "" | "session" | "daily";
  gameLabels: Record<string, number>;
  lockKind: LockKind;
  // usage report
  studySecondsToday: number;
  socialSecondsToday: number;
  socialSessionSeconds: number;
  lastSocialAt: number;
  socialLabels: Record<string, number>;
  socialWarnedSessionAt: number; // continuous-minutes mark already warned in this session
  lastSocialWarning: { at: number; label: string; minutes: number } | null;
  gameLimitAlertDay: string;
  history: Record<string, DayTotals>; // past days (≤14)
  alerts: UsageAlert[]; // newest last, ≤50
}

const TICK_SECONDS = 5;
const IDLE_LIMIT_SECONDS = 60;
const OWN_PROCESS = /^(smartstudy|electron)$/i;

const DEFAULTS: LockSettings = {
  enabled: false,
  breakEveryMinutes: 60,
  dailyAppLimitMinutes: 300,
  graceMinutes: 30,
  autoStart: true,
  pinHash: "",
  autoGames: true,
  gameSessionMinutes: 45,
  gameDailyMinutes: 180, // over 3 h of games a day → games locked until tomorrow
  studyMinutes: 30,
  socialWarnMinutes: 240, // 4 h in a row
};

const MIN_STUDY = 30;
const MAX_STUDY = 120;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
const hashPin = (pin: string) => crypto.createHash("sha256").update(`smartstudy-lock:${pin}`).digest("hex");
const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ""}` : `${m} phút`);

// Prints "ProcessName|Window title|Exe path" for the foreground window every 5 seconds.
const FOREGROUND_SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class SsFg {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, System.Text.StringBuilder s, int n);
}
"@
while ($true) {
  $h = [SsFg]::GetForegroundWindow()
  $procId = 0
  [void][SsFg]::GetWindowThreadProcessId($h, [ref]$procId)
  $p = Get-Process -Id $procId
  $sb = New-Object System.Text.StringBuilder 512
  [void][SsFg]::GetWindowText($h, $sb, 512)
  $title = $sb.ToString().Replace('|', '/')
  if ($p) { [Console]::Out.WriteLine($p.ProcessName + '|' + $title + '|' + $p.Path) } else { [Console]::Out.WriteLine('||') }
  [Console]::Out.Flush()
  Start-Sleep -Seconds 5
}
`;

export class StudyLockManager {
  private file: string;
  private data: LockData;
  private foreground = "";
  private fgInfo: Foreground = { name: "", title: "", path: "" };
  private warnedGame = false;
  private helper: ChildProcess | null = null;
  private timer: NodeJS.Timeout | null = null;
  private refocusTimer: NodeJS.Timeout | null = null;
  private warnedCycle = false;
  private warnedApp = "";
  private dirty = false;
  private lastSave = 0;
  allowQuit = false;

  constructor(private getWindow: () => BrowserWindow | null, private showWindow: () => Promise<BrowserWindow>) {
    this.file = path.join(app.getPath("userData"), "study-lock.json");
    this.data = this.load();
    // Registered right away: the web UI asks for the lock state as soon as it loads
    this.registerIpc();
  }

  // ---------- persistence ----------
  private load(): LockData {
    const base: LockData = {
      settings: { ...DEFAULTS }, day: today(), appSeconds: {}, activeSecondsSinceBreak: 0, graceUntil: {}, locked: false, lockReason: "", pendingGraceApp: "",
      gameSecondsToday: 0, gameSessionSeconds: 0, lastGameAt: 0, gameGraceUntil: 0, pendingGame: "", gameLabels: {}, lockKind: "break",
      studySecondsToday: 0, socialSecondsToday: 0, socialSessionSeconds: 0, lastSocialAt: 0, socialLabels: {}, socialWarnedSessionAt: 0,
      lastSocialWarning: null, gameLimitAlertDay: "", history: {}, alerts: [],
    };
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, "utf8"));
      const settings = { ...DEFAULTS, ...(raw.settings || {}) };
      settings.studyMinutes = Math.max(MIN_STUDY, Math.min(MAX_STUDY, Number(settings.studyMinutes) || MIN_STUDY));
      return { ...base, ...raw, settings };
    } catch {
      return base;
    }
  }

  private save(force = false) {
    this.dirty = true;
    const now = Date.now();
    if (!force && now - this.lastSave < 30_000) return;
    try {
      fs.writeFileSync(this.file, JSON.stringify(this.data));
      this.lastSave = now;
      this.dirty = false;
    } catch {
      // disk issue: try again next tick
    }
  }

  get settings() {
    return this.data.settings;
  }

  get isLocked() {
    return this.data.locked;
  }

  get quitNeedsPin() {
    return this.data.locked || (this.settings.enabled && !!this.settings.pinHash);
  }

  // ---------- lifecycle ----------
  start() {
    this.applyAutoStart();
    this.timer = setInterval(() => this.tick(), TICK_SECONDS * 1000);
    if (this.settings.enabled) this.startHelper();
    // Was locked when the app was closed (or killed): lock again right away
    if (this.data.locked) setTimeout(() => this.lock(this.data.lockReason || "Hãy hoàn thành phần học còn dở.", this.data.lockKind || "break"), 1500);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.stopHelper();
    if (this.dirty) this.save(true);
  }

  private applyAutoStart() {
    try {
      const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
      app.setLoginItemSettings({ openAtLogin: this.settings.enabled && this.settings.autoStart, path: exe, args: ["--remind"] }); // sign-in shows a reminder only (main.ts)
    } catch {
      // not supported in this environment
    }
  }

  private startHelper() {
    if (this.helper || process.platform !== "win32") return;
    // Run from a file: -EncodedCommand with an Add-Type here-string silently fails on some PCs
    const scriptFile = path.join(app.getPath("userData"), "foreground-watch.ps1");
    try {
      fs.writeFileSync(scriptFile, "﻿" + FOREGROUND_SCRIPT.replace(/\r?\n/g, "\r\n"), "utf8");
    } catch {
      return;
    }
    const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", scriptFile], { windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
    this.helper = child;
    let buf = "";
    child.stdout?.on("data", (chunk: Buffer) => {
      buf += chunk.toString("utf8");
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || "";
      const last = lines.filter(Boolean).pop();
      if (last !== undefined) {
        this.fgInfo = parseForegroundLine(last);
        this.foreground = this.fgInfo.name;
      }
    });
    child.on("exit", () => {
      this.helper = null;
      if (this.settings.enabled) setTimeout(() => this.startHelper(), 10_000);
    });
  }

  private stopHelper() {
    const h = this.helper;
    this.helper = null;
    try {
      h?.kill();
    } catch {
      // already gone
    }
  }

  // ---------- counting ----------
  private tick() {
    if (this.data.day !== today()) {
      // keep the finished day for the weekly report
      this.data.history[this.data.day] = { study: this.data.studySecondsToday, game: this.data.gameSecondsToday, social: this.data.socialSecondsToday };
      const days = Object.keys(this.data.history).sort((a, b) => this.dayValue(b) - this.dayValue(a));
      for (const d of days.slice(14)) delete this.data.history[d];
      this.data.day = today();
      this.data.appSeconds = {};
      this.data.graceUntil = {};
      this.warnedApp = "";
      this.data.gameSecondsToday = 0;
      this.data.gameGraceUntil = 0;
      this.data.gameLabels = {};
      this.data.studySecondsToday = 0;
      this.data.socialSecondsToday = 0;
      this.data.socialLabels = {};
      // a game block from yesterday ends at midnight
      if (this.data.locked && this.data.lockKind === "game-block") this.unlock();
    }
    const s = this.settings;
    if (!s.enabled || this.data.locked) {
      if (this.dirty) this.save();
      return;
    }
    const active = powerMonitor.getSystemIdleTime() < IDLE_LIMIT_SECONDS && powerMonitor.getSystemIdleState(IDLE_LIMIT_SECONDS) !== "locked";
    // Watching a video counts even without keyboard/mouse
    const social = this.fgInfo.name ? detectSocial(this.fgInfo) : { isGame: false, label: "" };
    if (!active && !social.isGame) return;

    this.data.activeSecondsSinceBreak += TICK_SECONDS;
    const fg = this.foreground;
    if (fg && !OWN_PROCESS.test(fg)) this.data.appSeconds[fg] = (this.data.appSeconds[fg] || 0) + TICK_SECONDS;
    if (fg && OWN_PROCESS.test(fg)) this.data.studySecondsToday += TICK_SECONDS;
    if (social.isGame) this.countSocial(social.label);
    this.save();

    const breakAt = s.breakEveryMinutes * 60;
    if (!this.warnedCycle && this.data.activeSecondsSinceBreak >= breakAt - 60) {
      this.warnedCycle = true;
      this.notify("1 phút nữa đến giờ học", "Hãy lưu bài đang làm. SmartStudy sẽ mở toàn màn hình để bạn học.");
    }
    if (this.data.activeSecondsSinceBreak >= breakAt) {
      this.lock(`Bạn đã dùng máy ${fmt(s.breakEveryMinutes)} liên tục. Đến giờ học rồi!`);
      return;
    }

    if (s.autoGames && fg && !OWN_PROCESS.test(fg) && this.checkGame()) return;

    if (fg && !OWN_PROCESS.test(fg)) {
      const usedMin = Math.floor((this.data.appSeconds[fg] || 0) / 60);
      const graceOver = Date.now() > (this.data.graceUntil[fg] || 0);
      if (graceOver && usedMin >= s.dailyAppLimitMinutes - 1 && this.warnedApp !== fg && usedMin < s.dailyAppLimitMinutes) {
        this.warnedApp = fg;
        this.notify(`Sắp hết giờ dùng ${fg}`, `Bạn đã dùng ${fg} gần ${fmt(s.dailyAppLimitMinutes)} hôm nay.`);
      }
      if (graceOver && usedMin >= s.dailyAppLimitMinutes) {
        this.data.pendingGraceApp = fg;
        this.lock(`Bạn đã dùng ${fg} ${fmt(usedMin)} hôm nay (giới hạn ${fmt(s.dailyAppLimitMinutes)}/ngày).`);
      }
    }
  }

  /** Game time: continuous session + daily total. Returns true when it locked the screen. */
  private checkGame(): boolean {
    const s = this.settings;
    const now = Date.now();
    const game = detectGame(this.fgInfo);
    if (!game.isGame) return false;
    if (now - this.data.lastGameAt > 5 * 60_000) {
      this.data.gameSessionSeconds = 0; // a 5-minute pause ends the play session
      this.warnedGame = false;
    }
    this.data.lastGameAt = now;
    this.data.gameSessionSeconds += TICK_SECONDS;
    this.data.gameSecondsToday += TICK_SECONDS;
    this.data.gameLabels[game.label] = (this.data.gameLabels[game.label] || 0) + TICK_SECONDS;

    const sessionMin = Math.floor(this.data.gameSessionSeconds / 60);
    const todayMin = Math.floor(this.data.gameSecondsToday / 60);
    if (!this.warnedGame && sessionMin === s.gameSessionMinutes - 1) {
      this.warnedGame = true;
      this.notify("Còn 1 phút chơi game", "Sắp đến giờ nghỉ học. Hãy lưu game lại nhé.");
    }
    if (todayMin === s.gameDailyMinutes - 5) this.notify("Còn 5 phút chơi game hôm nay", `Giới hạn game là ${fmt(s.gameDailyMinutes)}/ngày. Hãy lưu game lại nhé.`);
    if (todayMin >= s.gameDailyMinutes) {
      // Over the daily game limit: games stay locked until tomorrow (no extra time for studying)
      if (this.data.gameLimitAlertDay !== this.data.day) {
        this.data.gameLimitAlertDay = this.data.day;
        this.addAlert("game-limit", `Con đã chơi game ${fmt(todayMin)} hôm nay (giới hạn ${fmt(s.gameDailyMinutes)}). Game bị khoá đến hết ngày.`);
      }
      void this.lock(`Hôm nay bạn đã chơi game ${fmt(todayMin)} – hết giới hạn ${fmt(s.gameDailyMinutes)}/ngày. Game bị khoá đến ngày mai. Hãy tắt ${game.label} rồi quay lại học hoặc nghỉ ngơi nhé!`, "game-block");
      return true;
    }
    if (sessionMin >= s.gameSessionMinutes) {
      this.data.pendingGame = "session";
      void this.lock(`Bạn đã chơi ${game.label} ${fmt(sessionMin)} liên tục. Nghỉ chơi và học một chút nhé!`);
      return true;
    }
    return false;
  }

  /** Social media / video: never locked, but a long continuous stretch gives a warning and a parent alert. */
  private countSocial(label: string) {
    const s = this.settings;
    const now = Date.now();
    if (now - this.data.lastSocialAt > 10 * 60_000) {
      this.data.socialSessionSeconds = 0; // a 10-minute pause ends the stretch
      this.data.socialWarnedSessionAt = 0;
    }
    this.data.lastSocialAt = now;
    this.data.socialSessionSeconds += TICK_SECONDS;
    this.data.socialSecondsToday += TICK_SECONDS;
    this.data.socialLabels[label] = (this.data.socialLabels[label] || 0) + TICK_SECONDS;
    const min = Math.floor(this.data.socialSessionSeconds / 60);
    // first warning at the limit, then again every hour of continued use
    const due = this.data.socialWarnedSessionAt ? this.data.socialWarnedSessionAt + 60 : s.socialWarnMinutes;
    if (min >= due) {
      this.data.socialWarnedSessionAt = min;
      this.data.lastSocialWarning = { at: now, label, minutes: min };
      this.notify(`Bạn đã dùng ${label} ${fmt(min)} liên tục`, "Nghỉ mắt, vận động một chút nhé. Phụ huynh sẽ nhận được thông báo này.");
      this.addAlert("social-long", `Con dùng ${label} liên tục ${fmt(min)}.`);
    }
  }

  private addAlert(kind: UsageAlert["kind"], text: string) {
    this.data.alerts.push({ at: Date.now(), kind, text });
    if (this.data.alerts.length > 50) this.data.alerts.splice(0, this.data.alerts.length - 50);
    this.save(true);
  }

  private dayValue(d: string) {
    const [y, m, dd] = d.split("-").map(Number);
    return new Date(y, (m || 1) - 1, dd || 1).getTime();
  }

  private report() {
    const toMin = (sec: number) => Math.floor(sec / 60);
    const labels = (rec: Record<string, number>, kind: "game" | "social") =>
      Object.entries(rec).map(([label, sec]) => ({ label, minutes: toMin(sec), kind }));
    const topApps = [...labels(this.data.gameLabels, "game"), ...labels(this.data.socialLabels, "social")]
      .filter((a) => a.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 8);
    const weekAgo = Date.now() - 7 * 86_400_000;
    const week = { studyMinutes: toMin(this.data.studySecondsToday), gameMinutes: toMin(this.data.gameSecondsToday), socialMinutes: toMin(this.data.socialSecondsToday) };
    const daily: { day: string; studyMinutes: number; gameMinutes: number; socialMinutes: number }[] = [];
    for (const [day, t] of Object.entries(this.data.history)) {
      daily.push({ day, studyMinutes: toMin(t.study), gameMinutes: toMin(t.game), socialMinutes: toMin(t.social) });
      if (this.dayValue(day) < weekAgo) continue;
      week.studyMinutes += toMin(t.study);
      week.gameMinutes += toMin(t.game);
      week.socialMinutes += toMin(t.social);
    }
    return {
      today: { studyMinutes: toMin(this.data.studySecondsToday), gameMinutes: toMin(this.data.gameSecondsToday), socialMinutes: toMin(this.data.socialSecondsToday), topApps },
      week,
      daily: daily.sort((a, b) => this.dayValue(a.day) - this.dayValue(b.day)).slice(-7),
      gameDailyMinutes: this.settings.gameDailyMinutes,
      socialWarnMinutes: this.settings.socialWarnMinutes,
      parentEmail: "",
      lastSocialWarning: this.data.lastSocialWarning || undefined,
      alerts: this.data.alerts.slice(-20),
    };
  }

  private notify(title: string, body: string) {
    try {
      if (Notification.isSupported()) new Notification({ title, body }).show();
    } catch {
      // notifications off
    }
  }

  // ---------- locking ----------
  async lock(reason: string, kind: LockKind = "break") {
    this.data.locked = true;
    this.data.lockReason = reason;
    this.data.lockKind = kind;
    this.save(true);
    const win = await this.showWindow();
    this.applyLockWindow(win);
    win.webContents.send("study-lock:break", { reason, kind });
    if (this.refocusTimer) clearInterval(this.refocusTimer);
    this.refocusTimer = setInterval(() => {
      const w = this.getWindow();
      if (!w || !this.data.locked) return;
      if (w.isMinimized()) w.restore();
      if (!w.isVisible()) w.show();
      if (!w.isFocused()) {
        w.setAlwaysOnTop(true, "screen-saver");
        w.moveTop();
        w.focus();
      }
    }, 1000);
  }

  applyLockWindow(win: BrowserWindow) {
    win.show();
    win.setMinimizable(false);
    win.setAlwaysOnTop(true, "screen-saver");
    win.setKiosk(true);
    win.moveTop();
    win.focus();
  }

  private unlock() {
    const wasGameBlock = this.data.lockKind === "game-block";
    this.data.locked = false;
    this.data.lockReason = "";
    this.data.lockKind = "break";
    if (!wasGameBlock) {
      this.data.activeSecondsSinceBreak = 0;
      this.warnedCycle = false;
    }
    if (this.data.pendingGraceApp) {
      this.data.graceUntil[this.data.pendingGraceApp] = Date.now() + this.settings.graceMinutes * 60_000;
      this.warnedApp = "";
      this.data.pendingGraceApp = "";
    }
    if (this.data.pendingGame === "daily") this.data.gameGraceUntil = Date.now() + this.settings.graceMinutes * 60_000;
    if (this.data.pendingGame) {
      this.data.gameSessionSeconds = 0;
      this.warnedGame = false;
    }
    this.data.pendingGame = "";
    this.save(true);
    if (this.refocusTimer) clearInterval(this.refocusTimer);
    this.refocusTimer = null;
    const w = this.getWindow();
    if (w) {
      w.setKiosk(false);
      w.setAlwaysOnTop(false);
      w.setMinimizable(true);
    }
  }

  private checkPin(pin: unknown) {
    return !this.settings.pinHash || this.settings.pinHash === hashPin(String(pin ?? ""));
  }

  // ---------- IPC ----------
  private state() {
    const s = this.settings;
    const topApps = Object.entries(this.data.appSeconds)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, sec]) => ({ name, minutes: Math.floor(sec / 60) }));
    return {
      enabled: s.enabled,
      breakEveryMinutes: s.breakEveryMinutes,
      dailyAppLimitMinutes: s.dailyAppLimitMinutes,
      graceMinutes: s.graceMinutes,
      autoStart: s.autoStart,
      hasPin: !!s.pinHash,
      autoGames: s.autoGames,
      gameSessionMinutes: s.gameSessionMinutes,
      gameDailyMinutes: s.gameDailyMinutes,
      studyMinutes: s.studyMinutes,
      socialWarnMinutes: s.socialWarnMinutes,
      lockKind: this.data.lockKind,
      socialTodayMinutes: Math.floor(this.data.socialSecondsToday / 60),
      gamesTodayMinutes: Math.floor(this.data.gameSecondsToday / 60),
      topGames: Object.entries(this.data.gameLabels).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, sec]) => ({ name, minutes: Math.floor(sec / 60) })),
      locked: this.data.locked,
      lockReason: this.data.lockReason,
      activeMinutesSinceBreak: Math.floor(this.data.activeSecondsSinceBreak / 60),
      topApps,
    };
  }

  private registerIpc() {
    ipcMain.handle("study-lock:get-state", () => this.state());

    ipcMain.handle("study-lock:save-settings", (_e, patch: any) => {
      if (!patch || typeof patch !== "object") return { ok: false, error: "Dữ liệu không hợp lệ." };
      if (!this.checkPin(patch.currentPin)) return { ok: false, error: "Mã PIN phụ huynh không đúng." };
      const s = this.settings;
      // The lock can only be on while a parent PIN exists, so the child cannot change or switch it off
      const pinAfter = "newPin" in patch ? !!String(patch.newPin || "") : !!s.pinHash;
      const enabledAfter = "enabled" in patch ? Boolean(patch.enabled) : s.enabled;
      if (enabledAfter && !pinAfter) {
        return { ok: false, error: s.enabled ? "Không thể xoá PIN khi khoá đang bật. Hãy tắt khoá trước." : "Hãy đặt mã PIN phụ huynh trước khi bật khoá học tập." };
      }
      const clampInt = (v: unknown, min: number, max: number, def: number) => {
        const n = Math.round(Number(v));
        return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
      };
      if ("enabled" in patch) s.enabled = Boolean(patch.enabled);
      if ("breakEveryMinutes" in patch) s.breakEveryMinutes = clampInt(patch.breakEveryMinutes, 10, 600, s.breakEveryMinutes);
      if ("dailyAppLimitMinutes" in patch) s.dailyAppLimitMinutes = clampInt(patch.dailyAppLimitMinutes, 15, 1440, s.dailyAppLimitMinutes);
      if ("graceMinutes" in patch) s.graceMinutes = clampInt(patch.graceMinutes, 5, 240, s.graceMinutes);
      if ("autoStart" in patch) s.autoStart = Boolean(patch.autoStart);
      if ("autoGames" in patch) s.autoGames = Boolean(patch.autoGames);
      if ("studyMinutes" in patch) s.studyMinutes = clampInt(patch.studyMinutes, MIN_STUDY, MAX_STUDY, s.studyMinutes);
      if ("gameSessionMinutes" in patch) s.gameSessionMinutes = clampInt(patch.gameSessionMinutes, 5, 600, s.gameSessionMinutes);
      if ("gameDailyMinutes" in patch) s.gameDailyMinutes = clampInt(patch.gameDailyMinutes, 10, 1440, s.gameDailyMinutes);
      if ("socialWarnMinutes" in patch) s.socialWarnMinutes = clampInt(patch.socialWarnMinutes, 30, 1440, s.socialWarnMinutes);
      if ("newPin" in patch) {
        const pin = String(patch.newPin || "");
        if (pin && !/^\d{4,8}$/.test(pin)) return { ok: false, error: "PIN gồm 4–8 chữ số." };
        s.pinHash = pin ? hashPin(pin) : "";
      }
      if (s.enabled) this.startHelper();
      else this.stopHelper();
      if ("enabled" in patch && patch.enabled) {
        this.data.activeSecondsSinceBreak = 0;
        this.warnedCycle = false;
      }
      this.applyAutoStart();
      this.save(true);
      return { ok: true };
    });

    ipcMain.handle("study-lock:get-report", () => this.report());

    // Limits chosen by the parent in their own account (synced through the cloud). Only time limits:
    // the PIN and switching the lock off stay on this computer.
    ipcMain.handle("study-lock:apply-remote", (_e, patch: any) => {
      if (!patch || typeof patch !== "object") return { ok: false };
      const s = this.settings;
      const clampInt = (v: unknown, min: number, max: number, def: number) => {
        const n = Math.round(Number(v));
        return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
      };
      if ("gameDailyMinutes" in patch) s.gameDailyMinutes = clampInt(patch.gameDailyMinutes, 10, 1440, s.gameDailyMinutes);
      if ("gameSessionMinutes" in patch) s.gameSessionMinutes = clampInt(patch.gameSessionMinutes, 5, 600, s.gameSessionMinutes);
      if ("socialWarnMinutes" in patch) s.socialWarnMinutes = clampInt(patch.socialWarnMinutes, 30, 1440, s.socialWarnMinutes);
      if ("studyMinutes" in patch) s.studyMinutes = clampInt(patch.studyMinutes, MIN_STUDY, MAX_STUDY, s.studyMinutes);
      if ("breakEveryMinutes" in patch) s.breakEveryMinutes = clampInt(patch.breakEveryMinutes, 10, 600, s.breakEveryMinutes);
      if ("autoGames" in patch) s.autoGames = Boolean(patch.autoGames);
      // The parent may switch the lock on remotely (never off) once a PIN exists here
      if (patch.enabled === true && s.pinHash && !s.enabled) {
        s.enabled = true;
        this.data.activeSecondsSinceBreak = 0;
        this.startHelper();
        this.applyAutoStart();
      }
      this.save(true);
      return { ok: true };
    });

    // "Hết giờ game": the student closes the game and goes back; any game opened again today locks at once
    ipcMain.handle("study-lock:dismiss-game-block", () => {
      if (this.data.locked && this.data.lockKind === "game-block") this.unlock();
      return true;
    });

    ipcMain.handle("study-lock:verify-pin", (_e, pin: unknown) => !!this.settings.pinHash && this.checkPin(pin));
    ipcMain.handle("study-lock:start-break-now", () => this.lock("Khoá thử: hoàn thành các bước để mở lại máy."));
    ipcMain.handle("study-lock:finish-break", () => {
      if (this.data.locked) this.unlock();
    });
    ipcMain.handle("study-lock:emergency-unlock", (_e, pin: unknown) => {
      if (!this.settings.pinHash || !this.checkPin(pin)) return false;
      this.unlock();
      return true;
    });
    ipcMain.handle("study-lock:confirm-quit", (_e, pin: unknown) => {
      // While locked, only a parent PIN can quit (no PIN set = finish the study gate instead)
      if (this.data.locked && !this.settings.pinHash) return false;
      if (!this.checkPin(pin)) return false;
      this.allowQuit = true;
      if (this.data.locked) this.unlock();
      setTimeout(() => app.quit(), 50);
      return true;
    });
  }
}
