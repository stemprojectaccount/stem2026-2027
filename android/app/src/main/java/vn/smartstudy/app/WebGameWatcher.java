package vn.smartstudy.app;

import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Accessibility service used only by the study lock: reads the address bar of web browsers
 * to know when a game website is open. It does not read page content, typing or passwords,
 * and stores nothing except the game site currently open.
 */
public class WebGameWatcher extends AccessibilityService {

    // Address-bar view ids of common Android browsers
    private static final String[] URL_BAR_IDS = {
            "com.android.chrome:id/url_bar",
            "com.chrome.beta:id/url_bar",
            "com.chrome.dev:id/url_bar",
            "com.microsoft.emmx:id/url_bar",
            "com.brave.browser:id/url_bar",
            "com.coccoc.trinhduyet:id/url_bar",
            "com.kiwibrowser.browser:id/url_bar",
            "com.vivaldi.browser:id/url_bar",
            "com.sec.android.app.sbrowser:id/location_bar_edit_text",
            "org.mozilla.firefox:id/mozac_browser_toolbar_url_view",
            "org.mozilla.firefox:id/url_bar_title",
            "com.opera.browser:id/url_field",
            "com.opera.mini.native:id/url_field",
            "com.opera.gx:id/url_field",
            "com.UCMobile.intl:id/titlebar_url",
            "com.mi.globalbrowser:id/url",
            "com.heytap.browser:id/url_bar",
            "com.vivo.browser:id/search_text",
            "com.duckduckgo.mobile.android:id/omnibarTextInput",
    };

    // Web game sites (domains or words that appear in game URLs)
    private static final Pattern GAME_URL = Pattern.compile(
            "(^|[./])(poki|y8|friv|crazygames|miniclip|kizi|agame|gamevui|game24h|coolmathgames|coolmath-games|krunker|"
                    + "slither|agar|now\\.gg|roblox|itch\\.io|armorgames|kongregate|newgrounds|lagged|gamepix|gamedistribution|"
                    + "addictinggames|1001games|silvergames|gamesgames|playhop|yandex\\.com/games|kbhgames|unblocked-games|"
                    + "html5games|gameflare|freegames|minigame|trochoi|choigame|game\\.zing|play\\.google\\.com/store/apps/details\\?id=com\\.(garena|supercell))"
                    + "|games?\\.[a-z]+\\.|/games?/",
            Pattern.CASE_INSENSITIVE);

    /** Game site open in a browser right now (null when none). Read by StudyLockService. */
    static volatile String currentGameSite = null;
    static volatile String currentBrowser = null;
    static volatile long updatedAt = 0;
    static volatile boolean connected = false;

    private long lastScan = 0;

    @Override
    protected void onServiceConnected() {
        connected = true;
    }

    @Override
    public boolean onUnbind(android.content.Intent intent) {
        connected = false;
        currentGameSite = null;
        return super.onUnbind(intent);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getPackageName() == null) return;
        long now = System.currentTimeMillis();
        if (now - lastScan < 400) return; // pages fire many events: scan at most ~2x per second
        lastScan = now;
        String pkg = event.getPackageName().toString();
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return;
        try {
            String url = findUrl(root, pkg);
            if (url == null) return; // address bar hidden (full-screen page): keep the last answer
            currentBrowser = pkg;
            currentGameSite = gameSite(url);
            updatedAt = now;
        } finally {
            root.recycle();
        }
    }

    @Override
    public void onInterrupt() {
        // nothing to stop
    }

    private static String findUrl(AccessibilityNodeInfo root, String pkg) {
        for (String id : URL_BAR_IDS) {
            if (!id.startsWith(pkg + ":")) continue;
            List<AccessibilityNodeInfo> nodes = root.findAccessibilityNodeInfosByViewId(id);
            if (nodes != null && !nodes.isEmpty()) {
                CharSequence t = nodes.get(0).getText();
                for (AccessibilityNodeInfo n : nodes) n.recycle();
                if (t != null && t.length() > 0) return t.toString();
            }
        }
        return null;
    }

    static String gameSite(String url) {
        String u = url.trim().toLowerCase(Locale.ROOT);
        if (u.isEmpty() || u.contains(" ")) return null; // search text being typed, not a page
        if (!GAME_URL.matcher(u).find()) return null;
        String host = u.replaceFirst("^[a-z]+://", "").replaceFirst("^www\\.", "");
        int slash = host.indexOf('/');
        return slash > 0 ? host.substring(0, slash) : host;
    }
}
