package vn.smartstudy.app;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.AppOpsManager;
import android.app.admin.DevicePolicyManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.os.Process;
import android.provider.Settings;
import android.util.Base64;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** JS bridge for the study lock (see src/lib/studyLock.ts). */
@CapacitorPlugin(name = "StudyLock")
public class StudyLockPlugin extends Plugin {
    static final String EXTRA_GATE = "vn.smartstudy.studyGate";
    static final String EXTRA_PACKAGE = "vn.smartstudy.studyGatePackage";
    static final String EXTRA_LABEL = "vn.smartstudy.studyGateLabel";
    static final String EXTRA_REASON = "vn.smartstudy.studyGateReason";

    private static StudyLockPlugin instance;
    private static JSObject pendingGate;

    @Override
    public void load() {
        instance = this;
    }

    /** Called by MainActivity when it is opened from the lock overlay. */
    static void deliverIntent(Intent intent) {
        if (intent == null || intent.getStringExtra(EXTRA_GATE) == null) return;
        JSObject req = new JSObject();
        req.put("mode", "unlock");
        req.put("packageName", intent.getStringExtra(EXTRA_PACKAGE));
        req.put("appLabel", intent.getStringExtra(EXTRA_LABEL));
        if (intent.getStringExtra(EXTRA_REASON) != null) req.put("reason", intent.getStringExtra(EXTRA_REASON));
        intent.removeExtra(EXTRA_GATE);
        if (instance != null && instance.hasListeners("gateRequested")) {
            instance.notifyListeners("gateRequested", req);
        } else {
            pendingGate = req;
        }
    }

    private Context ctx() {
        return getContext();
    }

    private boolean hasUsageAccess() {
        AppOpsManager ops = (AppOpsManager) ctx().getSystemService(Context.APP_OPS_SERVICE);
        int mode;
        if (Build.VERSION.SDK_INT >= 29) {
            mode = ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx().getPackageName());
        } else {
            mode = ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx().getPackageName());
        }
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        Context c = ctx();
        JSObject r = new JSObject();
        r.put("enabled", StudyLockPrefs.enabled(c));
        JSArray locked = new JSArray();
        for (String p : StudyLockPrefs.lockedPackages(c)) locked.put(p);
        r.put("lockedPackages", locked);
        r.put("unlockMinutes", StudyLockPrefs.unlockMinutes(c));
        r.put("dailyLimitMinutes", StudyLockPrefs.dailyLimitMinutes(c));
        r.put("hasPin", StudyLockPrefs.hasPin(c));
        r.put("autoGames", StudyLockPrefs.autoGames(c));
        r.put("autoPin", StudyLockPrefs.autoPin(c));
        r.put("blockWebGames", StudyLockPrefs.blockWebGames(c));
        r.put("studyMinutes", StudyLockPrefs.studyMinutes(c));
        r.put("accessibility", hasAccessibility(c));
        r.put("gameSessionMinutes", StudyLockPrefs.gameSessionMinutes(c));
        r.put("gameDailyMinutes", StudyLockPrefs.gameDailyMinutes(c));
        r.put("gamesTodayMinutes", gamesTodayMinutes(c));
        r.put("socialWarnMinutes", StudyLockPrefs.socialWarnMinutes(c));
        r.put("parentEmail", StudyLockPrefs.parentEmail(c));
        r.put("usageAccess", hasUsageAccess());
        r.put("overlay", Settings.canDrawOverlays(c));
        r.put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled());
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        r.put("batteryUnrestricted", pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName()));
        r.put("unlockedUntil", StudyLockPrefs.unlockedUntil(c));
        r.put("serviceRunning", StudyLockService.running);
        call.resolve(r);
    }

    @PluginMethod
    public void listApps(PluginCall call) {
        new Thread(() -> {
            try {
                Context c = ctx();
                PackageManager pm = c.getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN);
                main.addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> infos = pm.queryIntentActivities(main, 0);
                Map<String, UsageStats> usage = Collections.emptyMap();
                if (hasUsageAccess()) {
                    UsageStatsManager usm = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
                    Map<String, UsageStats> u = usm.queryAndAggregateUsageStats(StudyLockService.startOfToday(), System.currentTimeMillis());
                    if (u != null) usage = u;
                }
                Set<String> seen = new HashSet<>();
                List<JSObject> apps = new ArrayList<>();
                int size = (int) (48 * c.getResources().getDisplayMetrics().density);
                for (ResolveInfo ri : infos) {
                    String pkg = ri.activityInfo.packageName;
                    if (pkg.equals(c.getPackageName()) || !seen.add(pkg)) continue;
                    JSObject a = new JSObject();
                    a.put("packageName", pkg);
                    a.put("label", ri.loadLabel(pm).toString());
                    UsageStats s = usage.get(pkg);
                    a.put("usedMinutesToday", s != null ? s.getTotalTimeInForeground() / 60_000 : 0);
                    a.put("isGame", GameDetector.isGame(c, pkg));
                    try {
                        a.put("icon", iconDataUrl(ri.loadIcon(pm), size));
                    } catch (Exception ignored) {
                        // no icon
                    }
                    apps.add(a);
                }
                JSArray arr = new JSArray();
                for (JSObject a : apps) arr.put(a);
                JSObject r = new JSObject();
                r.put("apps", arr);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Không đọc được danh sách ứng dụng", e);
            }
        }).start();
    }

    private static String iconDataUrl(Drawable d, int size) {
        Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        d.setBounds(0, 0, size, size);
        d.draw(canvas);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.PNG, 100, out);
        return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    }

    @PluginMethod
    public void saveSettings(PluginCall call) {
        Context c = ctx();
        JSObject r = new JSObject();
        if (!StudyLockPrefs.checkPin(c, call.getString("currentPin", ""))) {
            r.put("ok", false);
            r.put("error", "Mã PIN phụ huynh không đúng.");
            call.resolve(r);
            return;
        }
        // The lock can only be switched on once a parent PIN exists, so the child cannot change it
        boolean pinAfterSave = call.getData().has("newPin") ? !call.getString("newPin", "").isEmpty() : StudyLockPrefs.hasPin(c);
        boolean enabledAfterSave = call.getData().has("enabled") ? Boolean.TRUE.equals(call.getBoolean("enabled", false)) : StudyLockPrefs.enabled(c);
        if (enabledAfterSave && !pinAfterSave) {
            r.put("ok", false);
            r.put("error", StudyLockPrefs.enabled(c) ? "Không thể xoá PIN khi khoá đang bật. Hãy tắt khoá trước." : "Hãy đặt mã PIN phụ huynh trước khi bật khoá học tập.");
            call.resolve(r);
            return;
        }
        android.content.SharedPreferences.Editor ed = StudyLockPrefs.prefs(c).edit();
        if (call.getData().has("studyMinutes")) {
            int m = call.getInt("studyMinutes", StudyLockPrefs.MIN_STUDY_MINUTES);
            ed.putInt("studyMinutes", Math.max(StudyLockPrefs.MIN_STUDY_MINUTES, Math.min(StudyLockPrefs.MAX_STUDY_MINUTES, m)));
        }
        if (call.getData().has("lockedPackages")) {
            Set<String> set = new HashSet<>();
            try {
                JSArray arr = call.getArray("lockedPackages");
                for (int i = 0; i < arr.length(); i++) set.add(arr.getString(i));
            } catch (Exception ignored) {
                // keep what parsed
            }
            ed.putStringSet("locked", set);
        }
        if (call.getData().has("unlockMinutes")) {
            ed.putInt("unlockMinutes", Math.max(5, Math.min(240, call.getInt("unlockMinutes", StudyLockPrefs.DEFAULT_UNLOCK_MINUTES))));
        }
        if (call.getData().has("dailyLimitMinutes")) {
            ed.putInt("dailyLimitMinutes", Math.max(15, Math.min(1440, call.getInt("dailyLimitMinutes", StudyLockPrefs.DEFAULT_DAILY_LIMIT_MINUTES))));
        }
        if (call.getData().has("blockWebGames")) {
            ed.putBoolean("blockWebGames", Boolean.TRUE.equals(call.getBoolean("blockWebGames", true)));
        }
        if (call.getData().has("autoGames")) {
            ed.putBoolean("autoGames", Boolean.TRUE.equals(call.getBoolean("autoGames", true)));
        }
        if (call.getData().has("autoPin")) {
            ed.putBoolean("autoPin", Boolean.TRUE.equals(call.getBoolean("autoPin", true)));
        }
        if (call.getData().has("gameSessionMinutes")) {
            ed.putInt("gameSessionMinutes", Math.max(5, Math.min(600, call.getInt("gameSessionMinutes", StudyLockPrefs.DEFAULT_GAME_SESSION_MINUTES))));
        }
        if (call.getData().has("gameDailyMinutes")) {
            ed.putInt("gameDailyMinutes", Math.max(10, Math.min(1440, call.getInt("gameDailyMinutes", StudyLockPrefs.DEFAULT_GAME_DAILY_MINUTES))));
        }
        if (call.getData().has("socialWarnMinutes")) {
            ed.putInt("socialWarnMinutes", Math.max(30, Math.min(1440, call.getInt("socialWarnMinutes", StudyLockPrefs.DEFAULT_SOCIAL_WARN_MINUTES))));
        }
        if (call.getData().has("parentEmail")) {
            ed.putString("parentEmail", call.getString("parentEmail", "").trim());
        }
        if (call.getData().has("enabled")) {
            ed.putBoolean("enabled", Boolean.TRUE.equals(call.getBoolean("enabled", false)));
        }
        ed.apply();
        if (call.getData().has("newPin")) StudyLockPrefs.setPin(c, call.getString("newPin", ""));

        if (StudyLockPrefs.enabled(c)) StudyLockService.start(c);
        else StudyLockService.stop(c);
        r.put("ok", true);
        call.resolve(r);
    }

    /** Time limits chosen by the parent in their own account (synced through the cloud). No PIN, never switches the lock off. */
    @PluginMethod
    public void applyRemote(PluginCall call) {
        Context c = ctx();
        android.content.SharedPreferences.Editor ed = StudyLockPrefs.prefs(c).edit();
        if (call.getData().has("gameSessionMinutes")) {
            ed.putInt("gameSessionMinutes", Math.max(5, Math.min(600, call.getInt("gameSessionMinutes", StudyLockPrefs.DEFAULT_GAME_SESSION_MINUTES))));
        }
        if (call.getData().has("gameDailyMinutes")) {
            ed.putInt("gameDailyMinutes", Math.max(10, Math.min(1440, call.getInt("gameDailyMinutes", StudyLockPrefs.DEFAULT_GAME_DAILY_MINUTES))));
        }
        if (call.getData().has("socialWarnMinutes")) {
            ed.putInt("socialWarnMinutes", Math.max(30, Math.min(1440, call.getInt("socialWarnMinutes", StudyLockPrefs.DEFAULT_SOCIAL_WARN_MINUTES))));
        }
        if (call.getData().has("studyMinutes")) {
            int m = call.getInt("studyMinutes", StudyLockPrefs.MIN_STUDY_MINUTES);
            ed.putInt("studyMinutes", Math.max(StudyLockPrefs.MIN_STUDY_MINUTES, Math.min(StudyLockPrefs.MAX_STUDY_MINUTES, m)));
        }
        if (call.getData().has("autoGames")) {
            ed.putBoolean("autoGames", Boolean.TRUE.equals(call.getBoolean("autoGames", true)));
        }
        ed.apply();
        if (StudyLockPrefs.enabled(c)) StudyLockService.start(c);
        JSObject r = new JSObject();
        r.put("ok", true);
        call.resolve(r);
    }

    private long gamesTodayMinutes(Context c) {
        if (!hasUsageAccess()) return 0;
        UsageStatsManager usm = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
        Map<String, UsageStats> u = usm.queryAndAggregateUsageStats(StudyLockService.startOfToday(), System.currentTimeMillis());
        long ms = 0;
        if (u != null) for (Map.Entry<String, UsageStats> e : u.entrySet()) if (GameDetector.isGame(c, e.getKey())) ms += e.getValue().getTotalTimeInForeground();
        return ms / 60_000;
    }

    /** Usage report for the parent: minutes by category (study app / games / social) today and this week. */
    @PluginMethod
    public void getReport(PluginCall call) {
        Context c = ctx();
        if (!hasUsageAccess()) {
            call.reject("Cần quyền xem ứng dụng đang mở để làm báo cáo.");
            return;
        }
        new Thread(() -> {
            try {
                UsageStatsManager usm = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
                long now = System.currentTimeMillis();
                JSObject report = new JSObject();
                report.put("today", categorySummary(c, usm, StudyLockService.startOfToday(), now, true));
                report.put("week", categorySummary(c, usm, now - 7L * 86400_000L, now, false));
                report.put("gameDailyMinutes", StudyLockPrefs.gameDailyMinutes(c));
                report.put("socialWarnMinutes", StudyLockPrefs.socialWarnMinutes(c));
                report.put("parentEmail", StudyLockPrefs.parentEmail(c));
                long warnAt = StudyLockPrefs.prefs(c).getLong("socialWarnAt", 0);
                if (warnAt > 0) {
                    JSObject w = new JSObject();
                    w.put("at", warnAt);
                    w.put("label", StudyLockPrefs.prefs(c).getString("socialWarnLabel", ""));
                    w.put("minutes", StudyLockPrefs.prefs(c).getLong("socialWarnMin", 0));
                    report.put("lastSocialWarning", w);
                }
                call.resolve(report);
            } catch (Exception e) {
                call.reject("Không tạo được báo cáo", e);
            }
        }).start();
    }

    private JSObject categorySummary(Context c, UsageStatsManager usm, long from, long to, boolean withTopApps) {
        Map<String, UsageStats> u = usm.queryAndAggregateUsageStats(from, to);
        long gameMs = 0, socialMs = 0, studyMs = 0;
        List<JSObject> top = new ArrayList<>();
        PackageManager pm = c.getPackageManager();
        if (u != null) {
            for (Map.Entry<String, UsageStats> e : u.entrySet()) {
                String pkg = e.getKey();
                long ms = e.getValue().getTotalTimeInForeground();
                if (ms <= 0) continue;
                if (pkg.equals(c.getPackageName())) {
                    studyMs += ms;
                } else if (GameDetector.isGame(c, pkg)) {
                    gameMs += ms;
                } else if (SocialDetector.isSocial(pkg)) {
                    socialMs += ms;
                }
                if (withTopApps && !pkg.equals(c.getPackageName()) && (GameDetector.isGame(c, pkg) || SocialDetector.isSocial(pkg))) {
                    JSObject a = new JSObject();
                    a.put("label", appLabel(pm, pkg));
                    a.put("minutes", ms / 60_000);
                    a.put("kind", GameDetector.isGame(c, pkg) ? "game" : "social");
                    top.add(a);
                }
            }
        }
        JSObject r = new JSObject();
        r.put("studyMinutes", studyMs / 60_000);
        r.put("gameMinutes", gameMs / 60_000);
        r.put("socialMinutes", socialMs / 60_000);
        if (withTopApps) {
            top.sort((a, b) -> Long.compare(b.optLong("minutes", 0), a.optLong("minutes", 0)));
            JSArray arr = new JSArray();
            for (int i = 0; i < Math.min(8, top.size()); i++) arr.put(top.get(i));
            r.put("topApps", arr);
        }
        return r;
    }

    private String appLabel(PackageManager pm, String pkg) {
        try {
            return pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString();
        } catch (Exception e) {
            return pkg;
        }
    }

    @PluginMethod
    public void verifyPin(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", StudyLockPrefs.hasPin(ctx()) && StudyLockPrefs.checkPin(ctx(), call.getString("pin", "")));
        call.resolve(r);
    }

    private void startSettings(Intent i, PluginCall call) {
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            try {
                Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + ctx().getPackageName()));
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx().startActivity(fallback);
                call.resolve();
            } catch (Exception e2) {
                call.reject("Không mở được cài đặt", e2);
            }
        }
    }

    @PluginMethod
    public void openUsageAccessSettings(PluginCall call) {
        startSettings(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS), call);
    }

    private static boolean hasAccessibility(Context c) {
        String enabled = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (enabled == null) return false;
        String full = c.getPackageName() + "/" + WebGameWatcher.class.getName();
        String shortName = c.getPackageName() + "/.WebGameWatcher";
        for (String s : enabled.split(":")) if (s.equalsIgnoreCase(full) || s.equalsIgnoreCase(shortName)) return true;
        return false;
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        startSettings(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS), call);
    }

    @PluginMethod
    public void openAppDetails(PluginCall call) {
        startSettings(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + ctx().getPackageName())), call);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        startSettings(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + ctx().getPackageName())), call);
    }

    @PluginMethod
    public void requestNotifications(PluginCall call) {
        Activity a = getActivity();
        if (Build.VERSION.SDK_INT >= 33 && a != null
                && ActivityCompat.checkSelfPermission(a, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                && ActivityCompat.shouldShowRequestPermissionRationale(a, Manifest.permission.POST_NOTIFICATIONS) == false
                && !StudyLockPrefs.prefs(a).getBoolean("askedNotifications", false)) {
            StudyLockPrefs.prefs(a).edit().putBoolean("askedNotifications", true).apply();
            ActivityCompat.requestPermissions(a, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4202);
            call.resolve();
            return;
        }
        Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
        i.putExtra(Settings.EXTRA_APP_PACKAGE, ctx().getPackageName());
        startSettings(i, call);
    }

    @PluginMethod
    public void requestBatteryUnrestricted(PluginCall call) {
        startSettings(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + ctx().getPackageName())), call);
    }

    @PluginMethod
    public void grantUnlock(PluginCall call) {
        int minutes = call.getInt("minutes", StudyLockPrefs.unlockMinutes(ctx()));
        long until = System.currentTimeMillis() + Math.max(1, Math.min(240, minutes)) * 60_000L;
        StudyLockPrefs.prefs(ctx()).edit().putLong("unlockedUntil", until).apply();
        JSObject r = new JSObject();
        r.put("unlockedUntil", until);
        call.resolve(r);
    }

    @PluginMethod
    public void openApp(PluginCall call) {
        String pkg = call.getString("packageName", "");
        Intent i = ctx().getPackageManager().getLaunchIntentForPackage(pkg);
        if (i == null) {
            call.reject("Không tìm thấy ứng dụng");
            return;
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void takePendingGate(PluginCall call) {
        JSObject r = new JSObject();
        r.put("request", pendingGate);
        pendingGate = null;
        call.resolve(r);
    }

    // ---------- Kiosk: screen pinning + (optional) Device Owner ----------

    private DevicePolicyManager dpm() {
        return (DevicePolicyManager) ctx().getSystemService(Context.DEVICE_POLICY_SERVICE);
    }

    private boolean isDeviceOwner() {
        DevicePolicyManager dpm = dpm();
        return dpm != null && dpm.isDeviceOwnerApp(ctx().getPackageName());
    }

    private boolean isPinning() {
        ActivityManager am = (ActivityManager) ctx().getSystemService(Context.ACTIVITY_SERVICE);
        if (am == null) return false;
        int state = Build.VERSION.SDK_INT >= 23 ? am.getLockTaskModeState() : (am.isInLockTaskMode() ? ActivityManager.LOCK_TASK_MODE_LOCKED : ActivityManager.LOCK_TASK_MODE_NONE);
        return state != ActivityManager.LOCK_TASK_MODE_NONE;
    }

    /** Status of the stronger "pin the study screen" lock (shown in Khoá học tập). */
    @PluginMethod
    public void kioskStatus(PluginCall call) {
        boolean owner = isDeviceOwner();
        JSObject r = new JSObject();
        r.put("deviceOwner", owner);
        r.put("pinning", isPinning());
        r.put("screenPinningSupported", Build.VERSION.SDK_INT >= 21);
        boolean blocked = false;
        if (owner) {
            try {
                blocked = dpm().isUninstallBlocked(StudyDeviceAdminReceiver.component(ctx()), ctx().getPackageName());
            } catch (Exception ignored) {
                // some OEMs throw before the admin is fully active
            }
        }
        r.put("uninstallBlocked", blocked);
        r.put("adbCommand", "adb shell dpm set-device-owner " + ctx().getPackageName() + "/.StudyDeviceAdminReceiver");
        call.resolve(r);
    }

    /** Pin SmartStudy's study screen so the child cannot leave it to go back to a game. */
    @PluginMethod
    public void startStudyPin(PluginCall call) {
        final Activity a = getActivity();
        if (a == null) {
            call.reject("Chưa mở được màn hình học.");
            return;
        }
        // Only meaningful while the lock is on
        if (!StudyLockPrefs.enabled(ctx())) {
            call.resolve(resultPinning(false, "Khoá học tập đang tắt."));
            return;
        }
        if (isDeviceOwner()) {
            try {
                ComponentName admin = StudyDeviceAdminReceiver.component(ctx());
                dpm().setLockTaskPackages(admin, new String[]{ctx().getPackageName()});
            } catch (Exception ignored) {
                // fall back to normal pinning below
            }
        }
        a.runOnUiThread(() -> {
            String error = null;
            try {
                a.startLockTask();
            } catch (Exception e) {
                error = String.valueOf(e.getMessage());
            }
            call.resolve(resultPinning(isPinning(), error));
        });
    }

    /** Stop pinning once the child has finished studying. */
    @PluginMethod
    public void stopStudyPin(PluginCall call) {
        final Activity a = getActivity();
        if (a == null) {
            call.resolve(resultPinning(false, null));
            return;
        }
        a.runOnUiThread(() -> {
            try {
                a.stopLockTask();
            } catch (Exception ignored) {
                // not pinned
            }
            call.resolve(resultPinning(isPinning(), null));
        });
    }

    private JSObject resultPinning(boolean pinning, String error) {
        JSObject r = new JSObject();
        r.put("pinning", pinning);
        if (error != null) r.put("error", error);
        return r;
    }

    /** Device Owner only: stop the child uninstalling SmartStudy while the lock is on. */
    @PluginMethod
    public void setUninstallBlocked(PluginCall call) {
        if (!isDeviceOwner()) {
            JSObject r = new JSObject();
            r.put("ok", false);
            r.put("error", "Cần đặt SmartStudy làm Device Owner trước (xem hướng dẫn).");
            call.resolve(r);
            return;
        }
        // Changing this is a parent action: require the parent PIN
        if (!StudyLockPrefs.checkPin(ctx(), call.getString("currentPin", ""))) {
            JSObject r = new JSObject();
            r.put("ok", false);
            r.put("error", "Mã PIN phụ huynh không đúng.");
            call.resolve(r);
            return;
        }
        boolean block = Boolean.TRUE.equals(call.getBoolean("block", true));
        try {
            dpm().setUninstallBlocked(StudyDeviceAdminReceiver.component(ctx()), ctx().getPackageName(), block);
            JSObject r = new JSObject();
            r.put("ok", true);
            r.put("uninstallBlocked", block);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Không đặt được chặn gỡ cài đặt", e);
        }
    }
}
