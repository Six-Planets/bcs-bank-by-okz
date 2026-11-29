package com.bbbokz.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private class OZNativeBridge {
        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> {
                finishAffinity();
            });
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new OZNativeBridge(), "OZNative");
        }

        // Intercept Android hardware / gesture Back so it navigates within the app
        // and prompts "Do you want to quit?" on Home instead of immediately closing.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().post(() ->
                        getBridge().getWebView().evaluateJavascript(
                            "if (typeof window.__ozHandleHardwareBack === 'function') { window.__ozHandleHardwareBack(); } else { window.history.back(); }",
                            null
                        )
                    );
                } else {
                    finish();
                }
            }
        });

        forwardOAuthDeepLink(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        forwardOAuthDeepLink(intent);
    }

    private void forwardOAuthDeepLink(Intent intent) {
        if (intent == null) return;
        Uri data = intent.getData();
        if (data == null || !"ozbcsbank".equals(data.getScheme())) return;
        String fragment = data.getEncodedFragment();
        if (fragment == null || fragment.isEmpty()) return;
        final String safeHash = "#" + fragment.replace("\\", "\\\\").replace("'", "\\'");
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().post(() ->
                getBridge().getWebView().evaluateJavascript(
                    "window.location.hash='" + safeHash + "';window.dispatchEvent(new HashChangeEvent('hashchange'));",
                    null
                )
            );
        }
    }
}
