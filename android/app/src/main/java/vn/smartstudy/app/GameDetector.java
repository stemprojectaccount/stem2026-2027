package vn.smartstudy.app;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;

import java.util.HashMap;
import java.util.Map;

/**
 * Decides whether an installed app is a game: the category the developer declared
 * (Play Store "Game"), the legacy isGame flag, or a well-known game publisher prefix
 * (for games installed outside the Play Store, which often declare nothing).
 */
final class GameDetector {
    private static final String[] KNOWN_PREFIXES = {
            "com.garena.", "com.vng.", "vn.vng.", "com.vnggames.", "com.tencent.ig", "com.tencent.tmgp", "com.pubg.",
            "com.roblox.", "com.mojang.", "com.supercell.", "com.miHoYo.", "com.mihoyo.", "com.HoYoverse.", "com.hoyoverse.",
            "com.activision.", "com.ea.", "com.gameloft.", "com.king.", "com.rovio.", "com.kiloo.", "com.outfit7.",
            "com.mobile.legends", "com.moonton.", "com.dts.freefire", "com.riotgames.", "com.netease.", "com.netmarble.",
            "com.nexon.", "com.ngame.", "com.zing.", "com.playrix.", "com.miniclip.", "com.innersloth.", "com.epicgames.",
            "com.lilithgames.", "com.funplus.", "com.igg.", "com.imangi.", "com.halfbrick.", "com.zynga.", "com.voodoo.",
            "com.ketchapp.", "com.sybogames.", "com.tap4fun.", "com.YoStar", "com.yostar.", "com.levelinfinite.",
    };

    private static final Map<String, Boolean> cache = new HashMap<>();

    private GameDetector() {}

    static synchronized boolean isGame(Context c, String pkg) {
        Boolean hit = cache.get(pkg);
        if (hit != null) return hit;
        boolean game = false;
        for (String p : KNOWN_PREFIXES) {
            if (pkg.startsWith(p) || pkg.equalsIgnoreCase(p.replaceAll("\\.$", ""))) {
                game = true;
                break;
            }
        }
        if (!game) {
            try {
                ApplicationInfo ai = c.getPackageManager().getApplicationInfo(pkg, 0);
                if (Build.VERSION.SDK_INT >= 26 && ai.category == ApplicationInfo.CATEGORY_GAME) game = true;
                //noinspection deprecation
                if ((ai.flags & ApplicationInfo.FLAG_IS_GAME) != 0) game = true;
            } catch (PackageManager.NameNotFoundException ignored) {
                // uninstalled
            }
        }
        cache.put(pkg, game);
        return game;
    }
}
