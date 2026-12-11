package in.earnreferindia.owner;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
import android.widget.*;
import android.Manifest;
import android.content.pm.PackageManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import org.json.JSONObject;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private FrameLayout root;
    private WebView web;
    private ProgressBar progress;
    private View errorView;
    private SpeechRecognizer speechRecognizer;
    private static final int AUDIO_PERMISSION_REQUEST = 4107;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(11,18,32));
        getWindow().setNavigationBarColor(Color.rgb(11,18,32));
        root = new FrameLayout(this);
        setContentView(root);
        openPanel(BuildConfig.PANEL_URL);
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
        if ("owner".equals(BuildConfig.FLAVOR)) {
            web.addJavascriptInterface(new VoiceBridge(), "EarnReferVoice");
        }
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

    private final class VoiceBridge {
        @JavascriptInterface
        public void startListening() {
            runOnUiThread(() -> startVoiceRecognition());
        }
    }

    private void startVoiceRecognition() {
        Uri currentPage = web == null || web.getUrl() == null ? null : Uri.parse(web.getUrl());
        if (currentPage == null || !"earnreferindia-owner-control-panel.vercel.app".equals(currentPage.getHost())) {
            return;
        }
        if (android.os.Build.VERSION.SDK_INT >= 23
                && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, AUDIO_PERMISSION_REQUEST);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            Toast.makeText(this, "इस डिवाइस पर Voice Recognition उपलब्ध नहीं है।", Toast.LENGTH_LONG).show();
            return;
        }
        if (speechRecognizer != null) {
            speechRecognizer.destroy();
            speechRecognizer = null;
        }
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
        speechRecognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) {
                Toast.makeText(MainActivity.this, "सुन रहा हूँ… अब बोलिए।", Toast.LENGTH_SHORT).show();
            }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onError(int error) {
                Toast.makeText(MainActivity.this, "आवाज़ नहीं मिल पाई। दोबारा कोशिश करें।", Toast.LENGTH_SHORT).show();
            }
            @Override public void onResults(Bundle results) {
                ArrayList<String> matches = results == null ? null
                        : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (matches == null || matches.isEmpty() || web == null) return;
                String quoted = JSONObject.quote(matches.get(0));
                web.evaluateJavascript("window.dispatchEvent(new CustomEvent('eri:voice-result',{detail:{text:"
                        + quoted + "}}));", null);
            }
            @Override public void onPartialResults(Bundle partialResults) { }
            @Override public void onEvent(int eventType, Bundle params) { }
        });
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN");
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "hi-IN");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
        speechRecognizer.startListening(intent);
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == AUDIO_PERMISSION_REQUEST) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                startVoiceRecognition();
            } else {
                Toast.makeText(this, "Voice सुविधा के लिए Microphone अनुमति आवश्यक है।", Toast.LENGTH_LONG).show();
            }
        }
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
        if (speechRecognizer != null) {
            speechRecognizer.cancel();
            speechRecognizer.destroy();
            speechRecognizer = null;
        }
        if (web != null) {
            web.stopLoading();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
