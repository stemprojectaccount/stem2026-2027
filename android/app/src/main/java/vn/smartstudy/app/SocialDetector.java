package vn.smartstudy.app;

/**
 * Recognises social-media / video / messaging apps (TikTok, YouTube, Messenger, Facebook, Instagram,
 * Zalo…). These are not hard-locked like games; the study lock only warns and reports to the parent
 * when they are used for too long at a stretch.
 */
final class SocialDetector {
    private static final String[] PACKAGES = {
            "com.zhiliaoapp.musically",      // TikTok
            "com.ss.android.ugc.trill",      // TikTok (some regions)
            "com.google.android.youtube",    // YouTube
            "com.google.android.apps.youtube.music",
            "app.revanced.android.youtube",
            "com.facebook.katana",           // Facebook
            "com.facebook.lite",
            "com.facebook.orca",             // Messenger
            "com.facebook.mlite",
            "com.instagram.android",         // Instagram
            "com.instagram.lite",
            "com.zing.zalo",                 // Zalo
            "com.snapchat.android",          // Snapchat
            "com.twitter.android",           // X / Twitter
            "com.instagram.barcelona",       // Threads
            "org.telegram.messenger",        // Telegram
            "com.whatsapp",                  // WhatsApp
            "com.pinterest",                 // Pinterest
            "com.reddit.frontpage",          // Reddit
            "tv.twitch.android.app",         // Twitch
            "com.discord",                   // Discord
    };

    private SocialDetector() {}

    static boolean isSocial(String pkg) {
        if (pkg == null) return false;
        for (String p : PACKAGES) if (pkg.equals(p)) return true;
        // Facebook / TikTok / YouTube variants published under the same vendor prefix
        return pkg.startsWith("com.facebook.") || pkg.startsWith("com.zhiliaoapp.") || pkg.startsWith("com.ss.android.ugc.");
    }

    /** Short Vietnamese label for the report. */
    static String label(String pkg) {
        if (pkg == null) return "Mạng xã hội";
        if (pkg.contains("musically") || pkg.contains("ugc.trill") || pkg.startsWith("com.ss.android.ugc")) return "TikTok";
        if (pkg.contains("youtube")) return "YouTube";
        if (pkg.contains("orca") || pkg.contains("mlite")) return "Messenger";
        if (pkg.startsWith("com.facebook.")) return "Facebook";
        if (pkg.contains("instagram")) return "Instagram";
        if (pkg.contains("zalo")) return "Zalo";
        if (pkg.contains("snapchat")) return "Snapchat";
        if (pkg.contains("twitter")) return "X (Twitter)";
        if (pkg.contains("telegram")) return "Telegram";
        if (pkg.contains("whatsapp")) return "WhatsApp";
        if (pkg.contains("tiktok")) return "TikTok";
        return "Mạng xã hội";
    }
}
