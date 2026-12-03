package vn.smartstudy.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

import java.util.Calendar;
import java.util.Map;
import java.util.Set;

/**
 * Background watcher for the study lock. Every ~0.8 s it reads which app is in front
 * (Usage Access). When that app is locked, it covers it with a full-screen overlay that
 * sends the student to SmartStudy to answer questions. Apps used beyond the daily limit
 * stay covered until the next day.
 */
public class StudyLockService extends Service {
    private static final String CHANNEL_ID = "study_lock";
    private static final int NOTIFICATION_ID = 4201;
    private static final long TICK_MS = 800;
    private static final int RESUMED = 1; // UsageEvents ACTIVITY_RESUMED == MOVE_TO_FOREGROUND == 1

    static volatile boolean running = false;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private UsageStatsManager usm;
    private WindowManager wm;
    private String foreground;
    private long foregroundSince;
    private long lastQueryEnd;
    private Map<String, UsageStats> usageCache;
    private long usageCacheAt;
    private View overlay;
    private String overlayKey;

    // Game play: a session continues across games until there is a 5-minute pause
    private static final long GAME_BREAK_RESET_MS = 5 * 60_000;
    private long gameSessionStart;
    private long lastGameSeen;

    // Social media / video: a continuous session with the same 5-minute reset. Warned, not locked.
    private long socialSessionStart;
    private long lastSocialSeen;
    private boolean socialWarnedThisSession;

    static final String MODE_LOCK = "lock";
    static final String MODE_LIMIT = "limit";
    static final String MODE_GAME_SESSION = "gameSession";
    static final String MODE_GAME_DAILY = "gameDaily";
    static final String MODE_WEB_GAME = "webGame";
    static final String MODE_SOCIAL_WARN = "socialWarn";

    private String labelOverride; // e.g. "trang game poki.com" while a web game is open
    private long lastTickAt;
    private long pendingWebMs;

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            try {
                check();
            } catch (Exception ignored) {
                // never let one bad tick stop the watcher
            }
            if (running) handler.postDelayed(this, TICK_MS);
        }
    };

    static void start(Context c) {
        Intent i = new Intent(c, StudyLockService.class);
        ContextCompat.startForegroundService(c, i);
    }

    static void stop(Context c) {
        c.stopService(new Intent(c, StudyLockService.class));
    }

    @Override
    public void onCreate() {
        super.onCreate();
        usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        createChannel();
        int type = Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0;
        ServiceCompat.startForeground(this, NOTIFICATION_ID, buildNotification(), type);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!StudyLockPrefs.enabled(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!running) {
            running = true;
            handler.post(tick);
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        handler.removeCallbacks(tick);
        hideOverlay();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // ---------- watching ----------
    private void check() {
        if (!StudyLockPrefs.enabled(this)) {
            hideOverlay();
            stopSelf();
            return;
        }
        String fg = currentForeground();
        if (fg == null || fg.equals(getPackageName())) {
            hideOverlay();
            return;
        }
        long now = System.currentTimeMillis();
        boolean unlocked = now < StudyLockPrefs.unlockedUntil(this);

        // Game website open in a browser (read from the address bar by WebGameWatcher)
        String site = WebGameWatcher.connected && fg.equals(WebGameWatcher.currentBrowser) ? WebGameWatcher.currentGameSite : null;
        boolean webGame = site != null;
        labelOverride = webGame ? "trang game " + site : null;
        if (webGame && lastTickAt > 0) {
            pendingWebMs += Math.min(2_000, now - lastTickAt);
            if (pendingWebMs >= 10_000) {
                StudyLockPrefs.addWebGameMs(this, pendingWebMs);
                pendingWebMs = 0;
            }
        }
        lastTickAt = now;

        if (webGame && StudyLockPrefs.blockWebGames(this) && !unlocked) {
            showOverlay(fg, MODE_WEB_GAME, 0);
            return;
        }

        // Games are recognised automatically, even when not ticked in the list
        if (StudyLockPrefs.autoGames(this) && (webGame || GameDetector.isGame(this, fg))) {
            if (gameSessionStart == 0 || now - lastGameSeen > GAME_BREAK_RESET_MS) gameSessionStart = now;
            lastGameSeen = now;
            long gamesToday = gamesTodayMinutes();
            long sessionMin = (now - gameSessionStart) / 60_000;
            if (gamesToday >= StudyLockPrefs.gameDailyMinutes(this)) {
                showOverlay(fg, MODE_GAME_DAILY, gamesToday);
                return;
            }
            if (sessionMin >= StudyLockPrefs.gameSessionMinutes(this) && !unlocked) {
                showOverlay(fg, MODE_GAME_SESSION, sessionMin);
                return;
            }
        }

        // Social media / video: warn (not lock) after a long continuous stretch, and tell the parent's report
        if (SocialDetector.isSocial(fg)) {
            if (socialSessionStart == 0 || now - lastSocialSeen > GAME_BREAK_RESET_MS) {
                socialSessionStart = now;
                socialWarnedThisSession = false;
            }
            lastSocialSeen = now;
            long socialMin = (now - socialSessionStart) / 60_000;
            if (!socialWarnedThisSession && socialMin >= StudyLockPrefs.socialWarnMinutes(this)) {
                socialWarnedThisSession = true;
                StudyLockPrefs.recordSocialWarning(this, SocialDetector.label(fg), socialMin);
                showOverlay(fg, MODE_SOCIAL_WARN, socialMin);
                return;
            }
            hideOverlay();
            return;
        }

        Set<String> locked = StudyLockPrefs.lockedPackages(this);
        if (!locked.contains(fg)) {
            hideOverlay();
            return;
        }
        long usedMinutes = usedTodayMinutes(fg);
        int limit = StudyLockPrefs.dailyLimitMinutes(this);
        if (usedMinutes >= limit) {
            showOverlay(fg, MODE_LIMIT, usedMinutes);
        } else if (unlocked) {
            hideOverlay();
        } else {
            showOverlay(fg, MODE_LOCK, usedMinutes);
        }
    }

    /** Minutes spent today in all apps recognised as games. */
    private long gamesTodayMinutes() {
        long now = System.currentTimeMillis();
        refreshUsage(now);
        long ms = 0;
        if (usageCache != null) {
            for (Map.Entry<String, UsageStats> e : usageCache.entrySet()) {
                if (GameDetector.isGame(this, e.getKey())) ms += e.getValue().getTotalTimeInForeground();
            }
        }
        ms += StudyLockPrefs.webGameMsToday(this) + pendingWebMs;
        UsageStats s = usageCache != null && foreground != null ? usageCache.get(foreground) : null;
        if (foreground != null && GameDetector.isGame(this, foreground)
                && foregroundSince > Math.max(startOfToday(), s != null ? s.getLastTimeUsed() : 0)) {
            ms += now - foregroundSince;
        }
        return ms / 60_000;
    }

    private void refreshUsage(long now) {
        if (usageCache == null || now - usageCacheAt > 20_000) {
            usageCache = usm.queryAndAggregateUsageStats(startOfToday(), now);
            usageCacheAt = now;
        }
    }

    private String currentForeground() {
        if (usm == null) return foreground;
        long now = System.currentTimeMillis();
        long from = lastQueryEnd == 0 ? now - 60_000 : lastQueryEnd - 2_000;
        UsageEvents events = usm.queryEvents(from, now);
        UsageEvents.Event e = new UsageEvents.Event();
        while (events != null && events.hasNextEvent()) {
            events.getNextEvent(e);
            if (e.getEventType() == RESUMED && e.getTimeStamp() >= foregroundSince) {
                String pkg = e.getPackageName();
                if (!pkg.equals(foreground)) {
                    foreground = pkg;
                    foregroundSince = e.getTimeStamp();
                }
            }
        }
        lastQueryEnd = now;
        return foreground;
    }

    static long startOfToday() {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        return cal.getTimeInMillis();
    }

    private long usedTodayMinutes(String pkg) {
        long now = System.currentTimeMillis();
        refreshUsage(now);
        UsageStats s = usageCache != null ? usageCache.get(pkg) : null;
        long ms = s != null ? s.getTotalTimeInForeground() : 0;
        // The session in progress is only counted by Android when it ends: add it live
        if (pkg.equals(foreground) && foregroundSince > Math.max(startOfToday(), s != null ? s.getLastTimeUsed() : 0)) {
            ms += now - foregroundSince;
        }
        return ms / 60_000;
    }

    // ---------- overlay ----------
    private int dp(float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private String appLabel(String pkg) {
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo ai = pm.getApplicationInfo(pkg, 0);
            return pm.getApplicationLabel(ai).toString();
        } catch (Exception e) {
            return pkg;
        }
    }

    private Button makeButton(String text, boolean primary) {
        Button b = new Button(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(primary ? 0xFFFFFFFF : 0xFF312E81);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(14));
        bg.setColor(primary ? 0xFF4F46E5 : 0xFFFFFFFF);
        if (!primary) bg.setStroke(dp(2), 0xFFC7D2FE);
        b.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(56));
        lp.topMargin = dp(12);
        b.setLayoutParams(lp);
        return b;
    }

    private TextView makeText(String text, float sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(6), 0, dp(6));
        return t;
    }

    private void showOverlay(String pkg, String mode, long minutes) {
        // Daily limits cannot be lifted by studying (only tomorrow or the parent's PIN)
        boolean limitReached = MODE_LIMIT.equals(mode) || MODE_GAME_DAILY.equals(mode);
        long usedMinutes = minutes;
        String key = pkg + ":" + mode;
        if (overlay != null && key.equals(overlayKey)) return;
        hideOverlay();
        if (!Settings.canDrawOverlays(this)) return;

        String browserLabel = appLabel(pkg);
        String label = labelOverride != null ? labelOverride : browserLabel;
        FrameLayout root = new FrameLayout(this) {
            @Override
            public boolean dispatchKeyEvent(KeyEvent event) {
                if (event.getKeyCode() == KeyEvent.KEYCODE_BACK) {
                    if (event.getAction() == KeyEvent.ACTION_UP) goHome();
                    return true;
                }
                return super.dispatchKeyEvent(event);
            }
        };
        root.setBackgroundColor(0xFFEEF2FF);
        root.setFocusable(true);
        root.setFocusableInTouchMode(true);

        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        col.setPadding(dp(28), dp(28), dp(28), dp(28));
        FrameLayout.LayoutParams colLp = new FrameLayout.LayoutParams(
                Math.min(dp(440), getResources().getDisplayMetrics().widthPixels), FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        col.setLayoutParams(colLp);

        boolean socialWarn = MODE_SOCIAL_WARN.equals(mode);
        col.addView(makeText(limitReached ? "⏰" : socialWarn ? "👀" : MODE_GAME_SESSION.equals(mode) || MODE_WEB_GAME.equals(mode) ? "🎮" : "🔒", 56, 0xFF1E1B4B, false));
        if (socialWarn) {
            col.addView(makeText("Bạn đã dùng " + label + " " + formatMinutes(usedMinutes) + " liên tục", 24, 0xFF1E1B4B, true));
            col.addView(makeText("Nghỉ mắt một chút cho khoẻ nhé! SmartStudy đã ghi lại để báo cho phụ huynh.", 16, 0xFF334155, false));
        } else if (MODE_WEB_GAME.equals(mode)) {
            col.addView(makeText("Trang game bị khoá", 24, 0xFF1E1B4B, true));
            col.addView(makeText("Bạn đang mở " + label + " trong " + browserLabel + ". Trả lời đúng 5 câu hỏi trong SmartStudy để chơi trong " + StudyLockPrefs.unlockMinutes(this) + " phút.", 16, 0xFF334155, false));
        } else if (MODE_GAME_DAILY.equals(mode)) {
            col.addView(makeText("Hết giờ chơi game hôm nay", 24, 0xFF1E1B4B, true));
            col.addView(makeText("Hôm nay bạn đã chơi game " + formatMinutes(usedMinutes) + " (giới hạn " + formatMinutes(StudyLockPrefs.gameDailyMinutes(this)) + "/ngày). Ngày mai chơi tiếp nhé!", 16, 0xFF334155, false));
        } else if (MODE_GAME_SESSION.equals(mode)) {
            col.addView(makeText("Bạn đã chơi " + label + " " + formatMinutes(usedMinutes) + " liên tục", 24, 0xFF1E1B4B, true));
            col.addView(makeText("Nghỉ một chút nhé! Trả lời đúng 5 câu hỏi trong SmartStudy để chơi thêm " + StudyLockPrefs.unlockMinutes(this) + " phút, hoặc nghỉ 5 phút rồi quay lại.", 16, 0xFF334155, false));
        } else if (limitReached) {
            col.addView(makeText("Hết giờ dùng " + label + " hôm nay", 24, 0xFF1E1B4B, true));
            int limit = StudyLockPrefs.dailyLimitMinutes(this);
            col.addView(makeText("Bạn đã dùng " + label + " " + formatMinutes(usedMinutes) + " (giới hạn " + formatMinutes(limit) + "/ngày). Hãy nghỉ ngơi, ngày mai dùng tiếp nhé.", 16, 0xFF334155, false));
        } else {
            col.addView(makeText(label + " đang bị khoá", 24, 0xFF1E1B4B, true));
            col.addView(makeText("Trả lời đúng 5 câu hỏi trong SmartStudy để mở khoá trong " + StudyLockPrefs.unlockMinutes(this) + " phút.", 16, 0xFF334155, false));
        }

        if (socialWarn) {
            // A gentle nudge, not a lock: the student may keep going, but a parent sees it in the report.
            Button rest = makeButton("Nghỉ một chút", true);
            rest.setOnClickListener(v -> goHome());
            col.addView(rest);
            Button keep = makeButton("Tiếp tục dùng", false);
            keep.setOnClickListener(v -> hideOverlay());
            col.addView(keep);
            root.addView(col);
            WindowManager.LayoutParams swlp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
                    PixelFormat.OPAQUE);
            swlp.gravity = Gravity.CENTER;
            try {
                wm.addView(root, swlp);
                overlay = root;
                overlayKey = key;
                root.requestFocus();
            } catch (Exception e) {
                overlay = null;
                overlayKey = null;
            }
            return;
        }

        Button learn = makeButton(limitReached ? "Mở SmartStudy để học" : "Học để mở khoá", true);
        String gateReason = MODE_GAME_SESSION.equals(mode)
                ? "Bạn đã chơi " + label + " " + formatMinutes(usedMinutes) + " liên tục. Trả lời đúng 5 câu để chơi thêm " + StudyLockPrefs.unlockMinutes(this) + " phút."
                : MODE_WEB_GAME.equals(mode)
                ? "Bạn vừa mở " + label + ". Trả lời đúng 5 câu để chơi trong " + StudyLockPrefs.unlockMinutes(this) + " phút."
                : null;
        // The gate's final button reopens the browser itself, so name the browser there
        learn.setOnClickListener(v -> openGate(pkg, browserLabel, limitReached, gateReason));
        col.addView(learn);
        Button home = makeButton("Về màn hình chính", false);
        home.setOnClickListener(v -> goHome());
        col.addView(home);
        root.addView(col);

        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
                PixelFormat.OPAQUE);
        lp.gravity = Gravity.CENTER;
        try {
            wm.addView(root, lp);
            overlay = root;
            overlayKey = key;
            root.requestFocus();
        } catch (Exception e) {
            overlay = null;
            overlayKey = null;
        }
    }

    private void hideOverlay() {
        if (overlay != null) {
            try {
                wm.removeView(overlay);
            } catch (Exception ignored) {
                // already gone
            }
        }
        overlay = null;
        overlayKey = null;
    }

    private void goHome() {
        Intent home = new Intent(Intent.ACTION_MAIN);
        home.addCategory(Intent.CATEGORY_HOME);
        home.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(home);
        } catch (Exception ignored) {
            // no launcher?
        }
        hideOverlay();
    }

    private void openGate(String pkg, String label, boolean limitReached, String reason) {
        Intent i = new Intent(this, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (!limitReached) {
            i.putExtra(StudyLockPlugin.EXTRA_GATE, "unlock");
            i.putExtra(StudyLockPlugin.EXTRA_PACKAGE, pkg);
            i.putExtra(StudyLockPlugin.EXTRA_LABEL, label);
            if (reason != null) i.putExtra(StudyLockPlugin.EXTRA_REASON, reason);
        }
        try {
            startActivity(i);
        } catch (Exception ignored) {
            // background start refused: the overlay stays
            return;
        }
        hideOverlay();
    }

    static String formatMinutes(long m) {
        if (m < 60) return m + " phút";
        long h = m / 60;
        long r = m % 60;
        return r == 0 ? h + " giờ" : h + " giờ " + r + " phút";
    }

    // ---------- notification ----------
    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Khoá học tập", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Giữ khoá học tập hoạt động");
            ch.setShowBadge(false);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    private Notification buildNotification() {
        Intent open = new Intent(this, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("Khoá học tập đang bật")
                .setContentText("Học trước, chơi sau. Chạm để mở SmartStudy.")
                .setOngoing(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setContentIntent(pi)
                .build();
    }
}
