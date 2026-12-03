package vn.smartstudy.app;

import android.app.admin.DeviceAdminReceiver;
import android.content.ComponentName;
import android.content.Context;

/**
 * Device admin component for the study lock. Making SmartStudy a Device Owner is OPTIONAL and must
 * be done by the phone's owner (parent) on purpose, once, over ADB on a freshly set-up phone:
 *
 *   adb shell dpm set-device-owner vn.smartstudy.app/.StudyDeviceAdminReceiver
 *
 * Nothing is hidden and nothing happens without the owner running that command. When it is a Device
 * Owner, the study lock can pin its own study screen as a real kiosk (no exit gesture) and block the
 * child from uninstalling SmartStudy while the lock is on. The parent removes it any time with:
 *
 *   adb shell dpm remove-active-admin vn.smartstudy.app/.StudyDeviceAdminReceiver
 */
public class StudyDeviceAdminReceiver extends DeviceAdminReceiver {
    static ComponentName component(Context c) {
        return new ComponentName(c.getApplicationContext(), StudyDeviceAdminReceiver.class);
    }
}
