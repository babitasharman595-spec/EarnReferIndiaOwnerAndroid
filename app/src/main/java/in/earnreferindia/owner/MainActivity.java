package in.earnreferindia.owner;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
import android.provider.Settings;
import android.widget.*;
import androidx.fragment.app.FragmentActivity;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import java.util.concurrent.Executor;

public class MainActivity extends FragmentActivity {
    private FrameLayout root;
    private WebView web;
    private ProgressBar progress;
    private View errorView;
    private boolean panelUnlocked = false;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(11,18,32));
        getWindow().setNavigationBarColor(Color.rgb(11,18,32));
        root = new FrameLayout(this);
        setContentView(root);
        authenticateDeviceBiometric();
    }

    // Fingerprint or face only. Device PIN/password fallback is deliberately disabled.
    private void authenticateDeviceBiometric() {
        BiometricManager manager = BiometricManager.from(this);
        int capability = manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
        if (capability != BiometricManager.BIOMETRIC_SUCCESS) {
            showBiometricSetup(capability);
            return;
        }

        Executor executor = ContextCompat.getMainExecutor(this);
        BiometricPrompt prompt = new BiometricPrompt(this, executor,
            new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                    panelUnlocked = true;
                    openPanel(BuildConfig.PANEL_URL);
                }

                @Override public void onAuthenticationError(int errorCode, CharSequence errString) {
                    showBiometricRetry("अनलॉक नहीं हुआ। " + errString);
                }

                @Override public void onAuthenticationFailed() {
                    // Keep the native biometric prompt open for another finger/face attempt.
                }
            });

        BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
            .setTitle("EarnReferIndia सुरक्षित लॉगिन")
            .setSubtitle("Fingerprint या Face Unlock से आगे बढ़ें")
            .setDescription("फोन का PIN या पासवर्ड विकल्प उपलब्ध नहीं है।")
            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
            .setNegativeButtonText("रद्द करें")
            .build();
        prompt.authenticate(info);
    }

    private void showBiometricSetup(int capability) {
        String message;
        if (capability == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED) {
            message = "पहले फोन की Settings में Fingerprint या Face Unlock जोड़ें।";
        } else if (capability == BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE) {
            message = "इस फोन में समर्थित Fingerprint/Face Unlock हार्डवेयर उपलब्ध नहीं है।";
        } else if (capability == BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE) {
            message = "Biometric सेंसर अभी उपलब्ध नहीं है। थोड़ी देर बाद कोशिश करें।";
        } else {
            message = "Fingerprint या Face Unlock अभी उपलब्ध नहीं है।";
        }
        showBiometricScreen(message, true);
    }

    private void showBiometricRetry(String message) {
        showBiometricScreen(message, false);
    }

    private void showBiometricScreen(String message, boolean offerSettings) {
        root.removeAllViews();
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(28, 28, 28, 28);
        panel.setBackgroundColor(Color.rgb(11,18,32));

        TextView title = new TextView(this);
        title.setText("EarnReferIndia");
        title.setTextColor(Color.WHITE);
        title.setTextSize(24);
        title.setGravity(Gravity.CENTER);
        panel.addView(title, new LinearLayout.LayoutParams(-1, -2));

        TextView detail = new TextView(this);
        detail.setText(message);
        detail.setTextColor(Color.LTGRAY);
        detail.setTextSize(16);
        detail.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams detailParams = new LinearLayout.LayoutParams(-1, -2);
        detailParams.setMargins(0, 16, 0, 20);
        panel.addView(detail, detailParams);

        Button action = new Button(this);
        action.setText(offerSettings ? "फोन की Biometric Settings खोलें" : "Fingerprint / Face से फिर कोशिश करें");
        action.setOnClickListener(v -> {
            if (offerSettings) {
                try {
                    if (android.os.Build.VERSION.SDK_INT >= 30) {
                        Intent intent = new Intent(Settings.ACTION_BIOMETRIC_ENROLL);
                        intent.putExtra(Settings.EXTRA_BIOMETRIC_AUTHENTICATORS_ALLOWED,
                            BiometricManager.Authenticators.BIOMETRIC_WEAK);
                        startActivity(intent);
                    } else {
                        startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS));
                    }
                } catch (Exception ignored) {
                    startActivity(new Intent(Settings.ACTION_SETTINGS));
                }
            } else {
                authenticateDeviceBiometric();
            }
        });
        panel.addView(action, new LinearLayout.LayoutParams(-1, -2));
        root.addView(panel, new FrameLayout.LayoutParams(-1, -1));
    }

    private void openPanel(String url) {
        if (web != null) {
            web.stopLoading();
            web.destroy();
            web = null;
        }
        root.removeAllViews();
        errorView = null;

        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(Color.WHITE);

        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        page.addView(progress, new LinearLayout.LayoutParams(-1, 5));

        web = new WebView(this);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (android.os.Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(web, false);

        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) {
                if (progress != null) {
                    progress.setProgress(value);
                    progress.setVisibility(value >= 100 ? View.GONE : View.VISIBLE);
                }
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return routeUrl(request.getUrl());
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return routeUrl(Uri.parse(url));
            }

            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                clearError();
                if (progress != null) progress.setVisibility(View.VISIBLE);
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (progress != null) progress.setVisibility(View.GONE);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showLoadError();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 500) showLoadError();
            }

            @Override public void onReceivedSslError(WebView view, SslErrorHandler handler, android.net.http.SslError error) {
                handler.cancel();
                showLoadError();
            }
        });

        page.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(page, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(url);
    }

    private boolean routeUrl(Uri uri) {
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
        if ("https".equals(scheme) && isTrustedWebHost(host)) return false;
        if ("https".equals(scheme) || "tel".equals(scheme) || "mailto".equals(scheme)) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
        }
        return true;
    }

    private boolean isTrustedWebHost(String host) {
        return host.equals("earnreferindia-owner-control-panel.vercel.app")
            || host.equals("earnreferindia-customer-portal.vercel.app")
            || host.equals("earnreferindia-worker-portal.vercel.app")
            || host.equals("supabase.co") || host.endsWith(".supabase.co")
            || host.equals("google.com") || host.endsWith(".google.com");
    }

    private void showLoadError() {
        if (root == null || errorView != null) return;
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(36, 36, 36, 36);
        panel.setBackgroundColor(Color.rgb(11,18,32));

        TextView title = new TextView(this);
        title.setText("पैनल अभी नहीं खुल पाया");
        title.setTextColor(Color.WHITE);
        title.setTextSize(20);
        title.setGravity(Gravity.CENTER);
        panel.addView(title, new LinearLayout.LayoutParams(-1, -2));

        TextView detail = new TextView(this);
        detail.setText("इंटरनेट कनेक्शन जाँचें और दोबारा कोशिश करें।");
        detail.setTextColor(Color.LTGRAY);
        detail.setTextSize(15);
        detail.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams detailParams = new LinearLayout.LayoutParams(-1, -2);
        detailParams.setMargins(0, 12, 0, 20);
        panel.addView(detail, detailParams);

        Button retry = new Button(this);
        retry.setText("फिर से कोशिश करें");
        retry.setOnClickListener(v -> {
            clearError();
            if (web != null) web.reload();
        });
        panel.addView(retry, new LinearLayout.LayoutParams(-1, -2));

        errorView = panel;
        root.addView(errorView, new FrameLayout.LayoutParams(-1, -1));
    }

    private void clearError() {
        if (root != null && errorView != null) {
            root.removeView(errorView);
            errorView = null;
        }
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
