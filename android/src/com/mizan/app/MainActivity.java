package com.mizan.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity implements SensorEventListener {

    // Official Google Android WebView reserved secure virtual origin (HTTPS Secure Context + IndexedDB)
    private static final String ASSETS_HOST = "appassets.androidplatform.net";
    private static final String LEGACY_HOST = "app.mizan.local";
    private static final String START_URL = "https://" + ASSETS_HOST + "/assets/www/index.html";
    private static final String FILE_FALLBACK_URL = "file:///android_asset/www/index.html";
    private static final int FILE_CHOOSER_REQ = 4001;
    private static final int NOTIF_PERM_REQ = 4002;
    private static final int CLOUD_SAVE_REQ = 4003;

    private WebView webView;
    private boolean fellBackToFile = false;
    private final ExecutorService alarmExecutor = Executors.newSingleThreadExecutor();
    private ValueCallback<Uri[]> filePathCallback;
    private String pendingCloudBackupContent = null;
    private long lastBackPress = 0L;

    // Native Qiblah Compass Sensor state
    private SensorManager sensorManager;
    private Sensor rotSensor;
    private Sensor accelSensor;
    private Sensor magSensor;
    private boolean compassActive = false;
    private float[] lastAccel = new float[3];
    private float[] lastMag = new float[3];
    private boolean hasAccel = false;
    private boolean hasMag = false;
    private double smoothSin = 0.0;
    private double smoothCos = 1.0;
    private boolean smoothInit = false;
    private long lastCompassPushMs = 0L;
    private int compassAccuracy = 2;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            rotSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            accelSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            magSensor = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        }

        webView = new WebView(this);
        webView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));
        webView.setFitsSystemWindows(true);
        webView.setBackgroundColor(Color.parseColor("#09080B"));
        setContentView(webView);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowContentAccess(true);
        try {
            ws.setAllowFileAccessFromFileURLs(true);
            ws.setAllowUniversalAccessFromFileURLs(true);
        } catch (Exception ignored) {
        }
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.addJavascriptInterface(new AndroidBridge(), "MizanAndroid");

        webView.setWebViewClient(new MizanWebViewClient());
        webView.setWebChromeClient(new MizanWebChromeClient());

        // Clear HTTP/JS bytecode cache once whenever the APK version updates so new builds load 100% fresh!
        try {
            android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            long curVer = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? pi.getLongVersionCode() : pi.versionCode;
            android.content.SharedPreferences vsp = getSharedPreferences("mizan_app_meta", Context.MODE_PRIVATE);
            if (vsp.getLong("last_apk_ver", -1L) != curVer) {
                webView.clearCache(true);
                vsp.edit().putLong("last_apk_ver", curVer).apply();
            }
        } catch (Exception ignored) {
        }

        // Always load clean START_URL on launch (avoids restoring stale http://app.mizan.local error pages!)
        webView.loadUrl(START_URL);
    }

    @Override
    protected void onPause() {
        super.onPause();
        unregisterCompassSensors();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (compassActive) {
            registerCompassSensors();
        }
    }

    @Override
    protected void onDestroy() {
        unregisterCompassSensors();
        try {
            alarmExecutor.shutdown();
        } catch (Exception ignored) {
        }
        super.onDestroy();
    }

    private void registerCompassSensors() {
        if (sensorManager == null) return;
        unregisterCompassSensors();
        if (rotSensor != null) {
            sensorManager.registerListener(this, rotSensor, SensorManager.SENSOR_DELAY_UI);
        } else if (accelSensor != null && magSensor != null) {
            sensorManager.registerListener(this, accelSensor, SensorManager.SENSOR_DELAY_UI);
            sensorManager.registerListener(this, magSensor, SensorManager.SENSOR_DELAY_UI);
        }
    }

    private void unregisterCompassSensors() {
        if (sensorManager != null) {
            try {
                sensorManager.unregisterListener(this);
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        compassAccuracy = accuracy;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (!compassActive || event == null) return;
        float azimuthDeg = -1f;

        if (event.sensor.getType() == Sensor.TYPE_ROTATION_VECTOR) {
            float[] rMat = new float[9];
            float[] orient = new float[3];
            SensorManager.getRotationMatrixFromVector(rMat, event.values);
            SensorManager.getOrientation(rMat, orient);
            azimuthDeg = (float) ((Math.toDegrees(orient[0]) + 360.0) % 360.0);
        } else if (event.sensor.getType() == Sensor.TYPE_ACCELEROMETER) {
            System.arraycopy(event.values, 0, lastAccel, 0, 3);
            hasAccel = true;
        } else if (event.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) {
            System.arraycopy(event.values, 0, lastMag, 0, 3);
            hasMag = true;
        }

        if (azimuthDeg < 0f && hasAccel && hasMag) {
            float[] rMat = new float[9];
            float[] iMat = new float[9];
            if (SensorManager.getRotationMatrix(rMat, iMat, lastAccel, lastMag)) {
                float[] orient = new float[3];
                SensorManager.getOrientation(rMat, orient);
                azimuthDeg = (float) ((Math.toDegrees(orient[0]) + 360.0) % 360.0);
            }
        }

        if (azimuthDeg < 0f) return;

        // Circular EMA smoothing so 359 <-> 0 never jumps!
        double rad = Math.toRadians(azimuthDeg);
        if (!smoothInit) {
            smoothSin = Math.sin(rad);
            smoothCos = Math.cos(rad);
            smoothInit = true;
        } else {
            double alpha = 0.22;
            smoothSin = smoothSin * (1.0 - alpha) + Math.sin(rad) * alpha;
            smoothCos = smoothCos * (1.0 - alpha) + Math.cos(rad) * alpha;
        }
        double smoothDeg = (Math.toDegrees(Math.atan2(smoothSin, smoothCos)) + 360.0) % 360.0;

        long now = System.currentTimeMillis();
        if (now - lastCompassPushMs < 48L) return;
        lastCompassPushMs = now;

        final double outDeg = Math.round(smoothDeg * 10.0) / 10.0;
        final int acc = compassAccuracy;
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "if(window.onMizanCompass){window.onMizanCompass(" + outDeg + "," + acc + ");}",
                        null
                );
            }
        });
    }

    private boolean isLocalVirtualHost(String host) {
        return host != null && (ASSETS_HOST.equalsIgnoreCase(host) || LEGACY_HOST.equalsIgnoreCase(host));
    }

    private void triggerFileFallback(WebView view, String reason) {
        if (view == null) return;
        if (!fellBackToFile) {
            fellBackToFile = true;
            runOnUiThread(() -> {
                try {
                    view.stopLoading();
                    view.loadUrl(FILE_FALLBACK_URL);
                } catch (Exception ignored) {
                }
            });
            return;
        }
        final String safeReason = (reason != null ? reason : "Unable to load sanctuary assets")
                .replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
        final String recoveryHtml = "<!doctype html><html><head><meta charset='utf-8'/>"
                + "<meta name='viewport' content='width=device-width,initial-scale=1'/>"
                + "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;"
                + "background:#09080B;color:#F5F0F2;font-family:sans-serif;padding:24px;box-sizing:border-box;}"
                + ".box{max-width:360px;background:#151219;border:1px solid rgba(255,255,255,0.14);border-radius:16px;padding:22px;text-align:center;}"
                + "h2{margin:0 0 8px;font-size:18px;color:#F2D27A;}p{margin:0 0 16px;font-size:13px;color:#B8AEB3;line-height:1.5;}"
                + "button{background:#B01E3C;color:#fff;border:none;border-radius:10px;padding:10px 18px;font-size:14px;font-weight:600;}</style></head>"
                + "<body><div class='box'><h2>Mīzān مِيزَان</h2><p>" + safeReason + "</p>"
                + "<button onclick=\"location.href='" + FILE_FALLBACK_URL + "'\">Retry</button></div></body></html>";
        runOnUiThread(() -> {
            try {
                view.loadDataWithBaseURL(FILE_FALLBACK_URL, recoveryHtml, "text/html", "UTF-8", null);
            } catch (Exception ignored) {
            }
        });
    }

    private class MizanWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request != null ? request.getUrl() : null;
            if (uri != null && isLocalVirtualHost(uri.getHost())) {
                return serveLocalAsset(uri.getPath());
            }
            return super.shouldInterceptRequest(view, request);
        }

        @Override
        @SuppressWarnings("deprecation")
        public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
            if (url != null) {
                try {
                    Uri uri = Uri.parse(url);
                    if (uri != null && isLocalVirtualHost(uri.getHost())) {
                        return serveLocalAsset(uri.getPath());
                    }
                } catch (Exception ignored) {
                }
            }
            return super.shouldInterceptRequest(view, url);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request != null ? request.getUrl() : null;
            if (uri == null) return false;
            String scheme = uri.getScheme();
            if ("file".equalsIgnoreCase(scheme) || isLocalVirtualHost(uri.getHost())) {
                return false;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
                return true;
            } catch (Exception ignored) {
                return false;
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request != null && request.isForMainFrame()) {
                String desc = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && error != null && error.getDescription() != null)
                        ? error.getDescription().toString()
                        : "WebView load error";
                triggerFileFallback(view, desc);
            }
        }

        @Override
        @SuppressWarnings("deprecation")
        public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
            if (failingUrl != null && (failingUrl.contains(ASSETS_HOST) || failingUrl.contains(LEGACY_HOST) || failingUrl.startsWith("file://"))) {
                triggerFileFallback(view, description != null ? description : ("Error " + errorCode));
            }
        }

        @Override
        public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
            if (handler != null) handler.cancel();
            String url = error != null ? error.getUrl() : null;
            if (url != null && (url.contains(ASSETS_HOST) || url.contains(LEGACY_HOST))) {
                triggerFileFallback(view, "SSL error on virtual origin");
            }
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            if (url != null && url.startsWith("chrome-error://")) {
                triggerFileFallback(view, "Virtual origin unavailable");
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            runOnUiThread(() -> {
                try {
                    if (webView != null) {
                        webView.loadUrl(fellBackToFile ? FILE_FALLBACK_URL : START_URL);
                    }
                } catch (Exception ignored) {
                }
            });
            return true;
        }
    }

    private class MizanWebChromeClient extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(
                WebView webView,
                ValueCallback<Uri[]> filePathCallback,
                FileChooserParams fileChooserParams
        ) {
            if (MainActivity.this.filePathCallback != null) {
                MainActivity.this.filePathCallback.onReceiveValue(null);
            }
            MainActivity.this.filePathCallback = filePathCallback;
            try {
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                String mime = "*/*";
                String title = "Select Mīzān File";
                if (fileChooserParams != null && fileChooserParams.getAcceptTypes() != null) {
                    for (String t : fileChooserParams.getAcceptTypes()) {
                        if (t != null && t.startsWith("image/")) {
                            mime = "image/*";
                            title = "Select Custom Icon Image";
                            break;
                        }
                    }
                }
                intent.setType(mime);
                startActivityForResult(Intent.createChooser(intent, title), FILE_CHOOSER_REQ);
                return true;
            } catch (Exception e) {
                MainActivity.this.filePathCallback = null;
                return false;
            }
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQ && filePathCallback != null) {
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK && data != null && data.getData() != null) {
                results = new Uri[]{data.getData()};
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        } else if (requestCode == CLOUD_SAVE_REQ && pendingCloudBackupContent != null) {
            if (resultCode == Activity.RESULT_OK && data != null && data.getData() != null) {
                try (OutputStream os = getContentResolver().openOutputStream(data.getData())) {
                    if (os != null) {
                        os.write(pendingCloudBackupContent.getBytes(StandardCharsets.UTF_8));
                        Toast.makeText(this, "Backup saved to cloud / storage!", Toast.LENGTH_SHORT).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(this, "Could not write cloud backup", Toast.LENGTH_SHORT).show();
                }
            }
            pendingCloudBackupContent = null;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript(
                "(function(){ return window.mizanHandleBack ? window.mizanHandleBack() : false; })()",
                value -> {
                    if ("true".equals(value)) {
                        return;
                    }
                    long now = System.currentTimeMillis();
                    if (now - lastBackPress < 1800) {
                        finish();
                    } else {
                        lastBackPress = now;
                        Toast.makeText(MainActivity.this, "Press back again to close Mīzān", Toast.LENGTH_SHORT).show();
                    }
                }
        );
    }

    private WebResourceResponse serveLocalAsset(String rawPath) {
        String clean = rawPath == null ? "" : rawPath;
        int qIdx = clean.indexOf('?');
        if (qIdx >= 0) clean = clean.substring(0, qIdx);
        int hIdx = clean.indexOf('#');
        if (hIdx >= 0) clean = clean.substring(0, hIdx);
        clean = clean.replaceFirst("^/+", "");
        if (clean.startsWith("assets/www/")) {
            clean = clean.substring("assets/www/".length());
        } else if (clean.startsWith("www/")) {
            clean = clean.substring("www/".length());
        }
        if (clean.isEmpty()) {
            clean = "index.html";
        }

        if (clean.contains("..")) {
            return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", null,
                    new ByteArrayInputStream("Forbidden".getBytes(StandardCharsets.UTF_8)));
        }

        try {
            InputStream is = getAssets().open("www/" + clean);
            String mime = guessMime(clean);
            boolean isText = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg");
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "public, max-age=3600");
            headers.put("Access-Control-Allow-Origin", "*");
            return new WebResourceResponse(mime, isText ? "utf-8" : null, 200, "OK", headers, is);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                    new ByteArrayInputStream("Not Found".getBytes(StandardCharsets.UTF_8)));
        }
    }

    private String guessMime(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    private class AndroidBridge {

        @JavascriptInterface
        public String getDeviceName() {
            String model = Build.MODEL != null ? Build.MODEL : "Android";
            String manuf = Build.MANUFACTURER != null ? Build.MANUFACTURER : "";
            if (!manuf.isEmpty() && !model.toLowerCase().startsWith(manuf.toLowerCase())) {
                return manuf.substring(0, 1).toUpperCase() + manuf.substring(1) + " " + model;
            }
            return model;
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void haptic(String kind) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                long dur = "done".equals(kind) ? 18L : 9L;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    int amp = "done".equals(kind) ? 90 : 50;
                    v.vibrate(VibrationEffect.createOneShot(dur, amp));
                } else {
                    v.vibrate(dur);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void setStatusBarColor(final String hex, final boolean isLight) {
            runOnUiThread(() -> {
                try {
                    int color = Color.parseColor(hex);
                    Window window = getWindow();
                    window.setStatusBarColor(color);
                    window.setNavigationBarColor(color);
                    webView.setBackgroundColor(color);

                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        WindowInsetsController ctrl = window.getInsetsController();
                        if (ctrl != null) {
                            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                            ctrl.setSystemBarsAppearance(isLight ? mask : 0, mask);
                        }
                    } else {
                        View decor = window.getDecorView();
                        int flags = decor.getSystemUiVisibility();
                        if (isLight) {
                            flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                            }
                        } else {
                            flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                flags &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                            }
                        }
                        decor.setSystemUiVisibility(flags);
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public boolean hasCompass() {
            return rotSensor != null || (accelSensor != null && magSensor != null);
        }

        @JavascriptInterface
        public void startCompass() {
            runOnUiThread(() -> {
                compassActive = true;
                smoothInit = false;
                registerCompassSensors();
            });
        }

        @JavascriptInterface
        public void stopCompass() {
            runOnUiThread(() -> {
                compassActive = false;
                unregisterCompassSensors();
            });
        }

        @JavascriptInterface
        public boolean hasNotificationPermission() {
            if (Build.VERSION.SDK_INT >= 33) {
                return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            }
            return true;
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF_PERM_REQ);
                }
            });
        }

        @JavascriptInterface
        public boolean hasDndPermission() {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    return nm.isNotificationPolicyAccessGranted();
                }
            } catch (Exception ignored) {
            }
            return false;
        }

        @JavascriptInterface
        public void openDndSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
                    startActivity(i);
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public int schedulePrayerAlarms(final String scheduleJson) {
            int expectedCount = 0;
            try {
                if (scheduleJson != null && !scheduleJson.trim().isEmpty()) {
                    JSONArray arr = new JSONArray(scheduleJson);
                    long now = System.currentTimeMillis();
                    for (int i = 0; i < arr.length() && i < 85; i++) {
                        if (arr.getJSONObject(i).optLong("atMs", 0L) > now + 3000L) expectedCount++;
                    }
                }
            } catch (Exception ignored) {
            }
            final Context appCtx = getApplicationContext();
            try {
                alarmExecutor.execute(() -> PrayerAlarmReceiver.scheduleAllFromJson(appCtx, scheduleJson));
            } catch (Exception ignored) {
            }
            return expectedCount;
        }

        @JavascriptInterface
        public void sendTestNotification(String title, String body) {
            PrayerAlarmReceiver.postPrayerNotification(getApplicationContext(), 2999, title, body);
        }

        private File getBackupSnapDir() {
            File base = getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
            if (base == null) base = getFilesDir();
            File dir = new File(base, "MizanBackups");
            if (!dir.exists()) dir.mkdirs();
            return dir;
        }

        @JavascriptInterface
        public String saveBackupFile(String filename, String content) {
            try {
                File dir = getBackupSnapDir();
                String safe = new File(filename).getName();
                File out = new File(dir, safe);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(content.getBytes(StandardCharsets.UTF_8));
                }
                return out.getAbsolutePath();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void saveBackupToCloudPicker(String filename, String content) {
            pendingCloudBackupContent = content;
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_TITLE, new File(filename).getName());
                    startActivityForResult(i, CLOUD_SAVE_REQ);
                } catch (Exception e) {
                    pendingCloudBackupContent = null;
                    Toast.makeText(MainActivity.this, "Cloud file picker unavailable", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public String listBackupSnapshots() {
            try {
                File dir = getBackupSnapDir();
                File[] files = dir.listFiles((d, name) -> name.startsWith("mizan-backup-") && name.endsWith(".json"));
                JSONArray arr = new JSONArray();
                if (files != null) {
                    Arrays.sort(files, (a, b) -> Long.compare(b.lastModified(), a.lastModified()));
                    long now = System.currentTimeMillis();
                    for (File f : files) {
                        JSONObject o = new JSONObject();
                        o.put("filename", f.getName());
                        o.put("mtimeMs", f.lastModified());
                        o.put("ageDays", Math.round(Math.max(0.0, (now - f.lastModified()) / 86400000.0) * 10.0) / 10.0);
                        o.put("sizeKB", Math.round((f.length() / 1024.0) * 10.0) / 10.0);
                        o.put("inLocal", true);
                        o.put("inCloud", false);
                        arr.put(o);
                    }
                }
                return arr.toString();
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public String readBackupSnapshot(String filename) {
            try {
                String safe = new File(filename).getName();
                File f = new File(getBackupSnapDir(), safe);
                if (!f.exists()) return "";
                byte[] bytes = new byte[(int) f.length()];
                try (FileInputStream fis = new FileInputStream(f)) {
                    int off = 0;
                    while (off < bytes.length) {
                        int n = fis.read(bytes, off, bytes.length - off);
                        if (n < 0) break;
                        off += n;
                    }
                }
                return new String(bytes, StandardCharsets.UTF_8);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public int pruneOldBackups(int keepDays) {
            int deleted = 0;
            try {
                File dir = getBackupSnapDir();
                File[] files = dir.listFiles((d, name) -> name.startsWith("mizan-backup-") && name.endsWith(".json"));
                long cutoff = System.currentTimeMillis() - Math.max(1, keepDays) * 86400000L;
                if (files != null) {
                    for (File f : files) {
                        if (f.lastModified() < cutoff && f.delete()) deleted++;
                    }
                }
            } catch (Exception ignored) {
            }
            return deleted;
        }

        @JavascriptInterface
        public boolean deleteBackupSnapshot(String filename) {
            try {
                String safe = new File(filename).getName();
                File f = new File(getBackupSnapDir(), safe);
                return f.exists() && f.delete();
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void httpFetchAsync(final String reqId, final String method, final String urlStr, final String headersJson, final String body, final int timeoutMs) {
            Thread t = new Thread(() -> {
                JSONObject resObj = new JSONObject();
                HttpURLConnection conn = null;
                try {
                    URL url = new URL(urlStr);
                    conn = (HttpURLConnection) url.openConnection();
                    String m = (method != null && !method.isEmpty()) ? method.toUpperCase() : "GET";
                    conn.setRequestMethod(m);
                    int to = timeoutMs > 500 ? timeoutMs : 6500;
                    conn.setConnectTimeout(to);
                    conn.setReadTimeout(to);
                    conn.setDoInput(true);
                    if (headersJson != null && !headersJson.isEmpty()) {
                        JSONObject hdrs = new JSONObject(headersJson);
                        Iterator<String> keys = hdrs.keys();
                        while (keys.hasNext()) {
                            String k = keys.next();
                            String v = hdrs.optString(k, "");
                            if (!v.isEmpty()) conn.setRequestProperty(k, v);
                        }
                    }
                    if (body != null && !body.isEmpty() && ("POST".equals(m) || "PUT".equals(m))) {
                        conn.setDoOutput(true);
                        byte[] outBytes = body.getBytes(StandardCharsets.UTF_8);
                        try (OutputStream os = conn.getOutputStream()) {
                            os.write(outBytes);
                        }
                    }
                    int code = conn.getResponseCode();
                    InputStream stream = (code >= 200 && code < 400) ? conn.getInputStream() : conn.getErrorStream();
                    StringBuilder sb = new StringBuilder();
                    if (stream != null) {
                        try (BufferedReader br = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                            String line;
                            while ((line = br.readLine()) != null) {
                                sb.append(line).append('\n');
                            }
                        }
                    }
                    resObj.put("ok", code >= 200 && code < 300);
                    resObj.put("status", code);
                    resObj.put("text", sb.toString());
                } catch (Exception e) {
                    try {
                        resObj.put("ok", false);
                        resObj.put("status", 0);
                        resObj.put("error", e.getMessage() != null ? e.getMessage() : "Network error");
                    } catch (Exception ignored) {
                    }
                } finally {
                    if (conn != null) {
                        try { conn.disconnect(); } catch (Exception ignored) {}
                    }
                }
                final String jsCall = "if(window.__mizanNativeHttpCb){window.__mizanNativeHttpCb("
                        + JSONObject.quote(reqId) + "," + resObj.toString() + ");}";
                runOnUiThread(() -> {
                    if (webView != null) {
                        webView.evaluateJavascript(jsCall, null);
                    }
                });
            }, "mizan-http-sync");
            t.setDaemon(true);
            t.start();
        }

        @JavascriptInterface
        public String fetchAcjuHilal() {
            try {
                URL url = new URL("https://www.acju.lk/");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(8000);
                conn.setRequestProperty("User-Agent", "MizanApp/2.0");
                int code = conn.getResponseCode();
                if (code != 200) return "{\"ok\":false}";
                StringBuilder sb = new StringBuilder();
                try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        sb.append(line).append('\n');
                    }
                }
                Pattern p = Pattern.compile("id=[\"']js-islamic-date-display[\"'][^>]*data-offset=[\"']([^\"']*)[\"']");
                Matcher m = p.matcher(sb.toString());
                if (m.find()) {
                    int off = Integer.parseInt(m.group(1).trim());
                    return "{\"ok\":true,\"offset\":" + off + ",\"source\":\"https://www.acju.lk/\"}";
                }
                return "{\"ok\":false}";
            } catch (Exception e) {
                return "{\"ok\":false}";
            }
        }
    }
}
