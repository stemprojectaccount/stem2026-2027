package vn.smartstudy.app;

import android.content.Context;
import android.content.SharedPreferences;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashSet;
import java.util.Set;

/** Study lock settings, stored natively so the background service can read them. */
final class StudyLockPrefs {
    private static final String FILE = "study_lock";
    static final int DEFAULT_UNLOCK_MINUTES = 30;
    static final int DEFAULT_DAILY_LIMIT_MINUTES = 300; // 5 hours per app

    private StudyLockPrefs() {}

    static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    static boolean enabled(Context c) {
        return prefs(c).getBoolean("enabled", false);
    }

    static Set<String> lockedPackages(Context c) {
        return new HashSet<>(prefs(c).getStringSet("locked", new HashSet<>()));
    }

    static int unlockMinutes(Context c) {
        return prefs(c).getInt("unlockMinutes", DEFAULT_UNLOCK_MINUTES);
    }

    static int dailyLimitMinutes(Context c) {
        return prefs(c).getInt("dailyLimitMinutes", DEFAULT_DAILY_LIMIT_MINUTES);
    }

    static final int DEFAULT_GAME_SESSION_MINUTES = 45;
    static final int DEFAULT_GAME_DAILY_MINUTES = 180; // games over this per day → locked until tomorrow

    // Social media / video (TikTok, YouTube, Messenger…): not locked, only warned when used too long at a stretch.
    static final int DEFAULT_SOCIAL_WARN_MINUTES = 240; // 4 hours in a row

    static int socialWarnMinutes(Context c) {
        return prefs(c).getInt("socialWarnMinutes", DEFAULT_SOCIAL_WARN_MINUTES);
    }

    /** Parent's email: where the usage report can be sent. */
    static String parentEmail(Context c) {
        return prefs(c).getString("parentEmail", "");
    }

    /** Remember the last social-media over-use warning so the report can show it. */
    static void recordSocialWarning(Context c, String label, long minutes) {
        prefs(c).edit()
                .putLong("socialWarnAt", System.currentTimeMillis())
                .putString("socialWarnLabel", label)
                .putLong("socialWarnMin", minutes)
                .apply();
    }

    /** Detect games automatically (Play Store "Game" category + well-known game publishers). */
    static boolean autoGames(Context c) {
        return prefs(c).getBoolean("autoGames", true);
    }

    static final int MIN_STUDY_MINUTES = 30;
    static final int MAX_STUDY_MINUTES = 120;

    /** Required study time each time apps are unlocked (30 min – 2 h, never less). */
    static int studyMinutes(Context c) {
        int v = prefs(c).getInt("studyMinutes", MIN_STUDY_MINUTES);
        return Math.max(MIN_STUDY_MINUTES, Math.min(MAX_STUDY_MINUTES, v));
    }

    /** Lock game websites in browsers until the student answers questions. */
    static boolean blockWebGames(Context c) {
        return prefs(c).getBoolean("blockWebGames", true);
    }

    /** Minutes of web games today (browsers are not split per site by Android, so we count ourselves). */
    static long webGameMsToday(Context c) {
        android.content.SharedPreferences p = prefs(c);
        return p.getLong("webGameDay", 0) == StudyLockService.startOfToday() ? p.getLong("webGameMs", 0) : 0;
    }

    static void addWebGameMs(Context c, long ms) {
        long day = StudyLockService.startOfToday();
        long current = webGameMsToday(c);
        prefs(c).edit().putLong("webGameDay", day).putLong("webGameMs", current + ms).apply();
    }

    /** Continuous play before a study break is required. */
    static int gameSessionMinutes(Context c) {
        return prefs(c).getInt("gameSessionMinutes", DEFAULT_GAME_SESSION_MINUTES);
    }

    /** All games together, per day. */
    static int gameDailyMinutes(Context c) {
        return prefs(c).getInt("gameDailyMinutes", DEFAULT_GAME_DAILY_MINUTES);
    }

    /** Pin the study screen while the child studies, so they cannot leave it to go back to a game. */
    static boolean autoPin(Context c) {
        return prefs(c).getBoolean("autoPin", true);
    }

    static long unlockedUntil(Context c) {
        return prefs(c).getLong("unlockedUntil", 0L);
    }

    static boolean hasPin(Context c) {
        return !prefs(c).getString("pinHash", "").isEmpty();
    }

    /** True when no PIN is set, or the PIN matches. */
    static boolean checkPin(Context c, String pin) {
        String stored = prefs(c).getString("pinHash", "");
        return stored.isEmpty() || stored.equals(hash(pin == null ? "" : pin));
    }

    static void setPin(Context c, String pin) {
        prefs(c).edit().putString("pinHash", pin == null || pin.isEmpty() ? "" : hash(pin)).apply();
    }

    static String hash(String pin) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] out = md.digest(("smartstudy-lock:" + pin).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : out) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            return pin;
        }
    }
}
