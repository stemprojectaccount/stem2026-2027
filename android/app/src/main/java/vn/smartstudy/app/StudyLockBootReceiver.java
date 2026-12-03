package vn.smartstudy.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Restarts the study lock after the phone reboots or the app is updated. */
public class StudyLockBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) return;
        if (!StudyLockPrefs.enabled(context)) return;
        try {
            StudyLockService.start(context);
        } catch (Exception ignored) {
            // the next app start restarts it
        }
    }
}
