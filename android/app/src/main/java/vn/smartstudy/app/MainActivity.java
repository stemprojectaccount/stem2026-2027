package vn.smartstudy.app;

import android.content.Intent;
import android.os.Bundle;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Native plugins bundled with the app must be registered before the bridge starts
        registerPlugin(GameModePlugin.class);
        registerPlugin(StudyLockPlugin.class);
        super.onCreate(savedInstanceState);
        // Android 15+ draws apps edge-to-edge; the System Bars plugin keeps content clear of the bars
        EdgeToEdge.enable(this);
        // Opened from the study lock overlay: show the study gate
        StudyLockPlugin.deliverIntent(getIntent());
        // Keep the lock watcher alive whenever the app starts
        if (StudyLockPrefs.enabled(this)) {
            try {
                StudyLockService.start(this);
            } catch (Exception ignored) {
                // started again from the settings screen
            }
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        StudyLockPlugin.deliverIntent(intent);
    }
}
