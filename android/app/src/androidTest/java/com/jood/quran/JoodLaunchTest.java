package com.jood.quran;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.fail;

import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class JoodLaunchTest {
    @Test
    public void rendersArabicAppInsideCapacitor() throws InterruptedException {
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            long deadline = SystemClock.elapsedRealtime() + 30000;
            while (SystemClock.elapsedRealtime() < deadline) {
                ArrayBlockingQueue<String> result = new ArrayBlockingQueue<>(1);
                scenario.onActivity(activity -> {
                    assertEquals("com.jood.quran", activity.getPackageName());
                    activity.getBridge().getWebView().evaluateJavascript(
                        "Boolean(window.Capacitor?.isNativePlatform() && document.dir === 'rtl' && " +
                        "document.querySelector('#root')?.innerText.includes('تسميع'))",
                        value -> result.offer(String.valueOf(value)));
                });
                if ("true".equals(result.poll(1, TimeUnit.SECONDS))) return;
                SystemClock.sleep(250);
            }
            fail("Jood did not render the recitation navigation in the Android WebView");
        }
    }
}
