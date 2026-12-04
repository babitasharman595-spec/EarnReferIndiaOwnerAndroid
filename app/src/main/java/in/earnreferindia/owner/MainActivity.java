package in.earnreferindia.owner;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
import android.widget.*;

public class MainActivity extends Activity {
    private static final String OWNER = "https://earnreferindia-owner-control-panel.vercel.app/";
    private static final String CUSTOMER = "https://earnreferindia-customer-portal.vercel.app/";
    private static final String WORKER = "https://earnreferindia-worker-portal.vercel.app/";
    private FrameLayout root;
    private WebView web;
    private ProgressBar progress;
    private String activeUrl;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(11,18,32));
        getWindow().setNavigationBarColor(Color.rgb(11,18,32));
        showHome();
    }

    private void showHome() {
        if (web != null) { web.stopLoading(); web.destroy(); web = null; }
        LinearLayout home = new LinearLayout(this);
        home.setOrientation(LinearLayout.VERTICAL);
        home.setGravity(android.view.Gravity.CENTER);
        home.setPadding(32, 48, 32, 48);
        home.setBackgroundColor(Color.rgb(11,18,32));
        TextView title = new TextView(this);
        title.setText("EarnReferIndia");
        title.setTextColor(Color.WHITE);
        title.setTextSize(28);
        title.setGravity(android.view.Gravity.CENTER);
        home.addView(title, new LinearLayout.LayoutParams(-1, -2));
        TextView sub = new TextView(this);
        sub.setText("अपना पैनल चुनें");
        sub.setTextColor(Color.LTGRAY);
        sub.setTextSize(16);
        sub.setGravity(android.view.Gravity.CENTER);
        LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(-1, -2);
        sp.setMargins(0, 12, 0, 32);
        home.addView(sub, sp);
        addPanelButton(home, "OWNER PANEL", OWNER);
        addPanelButton(home, "CUSTOMER PANEL", CUSTOMER);
        addPanelButton(home, "WORKER PANEL", WORKER);
        root = new FrameLayout(this);
        root.addView(home, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
    }

    private void addPanelButton(LinearLayout parent, String label, String url) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextSize(16);
        b.setAllCaps(false);
        b.setOnClickListener(v -> openPanel(url));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.setMargins(0, 8, 0, 8);
        parent.addView(b, p);
    }

    private void openPanel(String url) {
        activeUrl = url;
        root.removeAllViews();
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        Button home = new Button(this);
        home.setText("← सभी पैनल");
        home.setOnClickListener(v -> showHome());
        page.addView(home, new LinearLayout.LayoutParams(-1, -2));
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        page.addView(progress, new LinearLayout.LayoutParams(-1, 5));
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (android.os.Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) {
                progress.setProgress(value);
                progress.setVisibility(value >= 100 ? View.GONE : View.VISIBLE);
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("https".equalsIgnoreCase(u.getScheme()) && isPanelHost(u.getHost())) return false;
                if ("https".equalsIgnoreCase(u.getScheme()) || "tel".equalsIgnoreCase(u.getScheme()) || "mailto".equalsIgnoreCase(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                }
                return true;
            }
            @Override public void onReceivedSslError(WebView v, SslErrorHandler h, android.net.http.SslError e) { h.cancel(); }
        });
        page.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(page, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(url);
    }

    private boolean isPanelHost(String host) {
        return host != null && (host.equals("earnreferindia-owner-control-panel.vercel.app")
            || host.equals("earnreferindia-customer-portal.vercel.app")
            || host.equals("earnreferindia-worker-portal.vercel.app"));
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else if (web != null) showHome();
        else super.onBackPressed();
    }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { if (web != null) { web.stopLoading(); web.destroy(); web = null; } super.onDestroy(); }
}