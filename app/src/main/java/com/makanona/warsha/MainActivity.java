package com.makanona.warsha;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.lang.ref.WeakReference;

public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/www/index.html";
    private static WeakReference<MainActivity> live = new WeakReference<>(null);
    private WebView web;
    private boolean ready, busy, waitInstall;
    private String page, kind;
    private static String again; // الصفحة التي كان عليها حين أغلق النظام محرك العرض

    /** رسالة إلى الواجهة، من أي خيط. */
    static void send(String type, String data) {
        MainActivity a = live.get();
        if (a == null) return;
        a.runOnUiThread(() -> {
            if (a.web != null && a.ready) a.web.evaluateJavascript("App.onNative(" + JSONObject.quote(type) + "," + JSONObject.quote(data == null ? "" : data) + ")", null);
        });
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Store.init(this);
        Store.id();
        live = new WeakReference<>(this);
        Store.num("openAt", System.currentTimeMillis());
        Remote.BG.execute(() -> Remote.refresh(getApplicationContext(), false));
        if (b == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) target(getIntent());
        if (again != null) { if (page == null) page = again; again = null; }
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.win));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().startsWith("file:///android_asset/www/")) return false;
                view(r.getUrl().toString());
                return true;
            }
            /** صور النماذج: ملفات خاصة بالتطبيق تُعرض بعنوان داخلي لا يخرج إلى الشبكة. */
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!"photo.warsha".equals(r.getUrl().getHost())) return null;
                try {
                    String n = r.getUrl().getLastPathSegment();
                    if (n != null && n.matches("p[a-z0-9]+\\.jpg")) return new WebResourceResponse("image/jpeg", null, new FileInputStream(new File(Photos.dir(MainActivity.this), n)));
                } catch (Exception ignored) { }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageFinished(WebView v, String u) { ready = true; openPage(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                String u = null; try { u = v.getUrl(); } catch (Exception ignored) { }
                int i = u == null ? -1 : u.indexOf('#');
                // في الخلفية يوقفه أندرويد ليوفّر الذاكرة، وهذا ليس عطلاً في التطبيق
                if (d.didCrash() || Reminder.front) Remote.saveCrash("WebView renderer gone, crashed=" + d.didCrash() + "\n· الصفحة: " + (i < 0 ? "home" : u.substring(i + 1)) + "\n· " + Remote.memory(MainActivity.this));
                again = i < 0 ? null : u.substring(i + 1);
                web = null;
                recreate();
                return true;
            }
        });
        setContentView(web);
        if (b == null || web.restoreState(b) == null) web.loadUrl(HOME);
    }

    /** key = نموذج|بند|صورة. يُحفظ قبل فتح الكاميرا لأن النظام قد يغلق التطبيق أثناءها. */
    private void takePhoto(String key, boolean cam) {
        if (!key.matches("\\d+\\|[\\d.]+\\|p[a-z0-9]+")) return;
        Store.set("shotKey", key);
        try {
            Intent i;
            if (cam) {
                Photos.shot(this).delete();
                Uri u = Photos.uri(this);
                i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
            } else i = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
            startActivityForResult(i, cam ? 7 : 8);
        } catch (Exception e) { send("toast", cam ? "لا يوجد تطبيق كاميرا." : "لا يوجد معرض صور."); }
    }

    @Override protected void onActivityResult(int rq, int rs, Intent d) {
        super.onActivityResult(rq, rs, d);
        if ((rq != 7 && rq != 8) || rs != RESULT_OK) return;
        String key = Store.get("shotKey", "");
        Uri u = rq == 7 ? Uri.fromFile(Photos.shot(this)) : d == null ? null : d.getData();
        if (key.isEmpty() || u == null) return;
        Store.set("shotKey", "");
        android.content.Context c = getApplicationContext();
        Remote.BG.execute(() -> {
            boolean ok = Photos.save(c, u, key.substring(key.lastIndexOf('|') + 1));
            if (ok) Photos.done(key);
            send("photo", ok ? "" : "تعذّر حفظ الصورة.");
        });
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); if (web != null) web.saveState(b); }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); target(i); openPage(); }

    /** الصفحة المطلوبة: من إشعار، أو من رابط سؤال مثل /q/b12.5 */
    private void target(Intent i) {
        page = i.getStringExtra("page");
        kind = i.getStringExtra("kind");
        Uri u = Intent.ACTION_VIEW.equals(i.getAction()) ? i.getData() : null;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("/q/([\\w-]{1,30})\\.(\\d{1,10})/?").matcher(u == null || u.getPath() == null ? "" : u.getPath());
        if (m.matches()) { page = "qz-l-" + m.group(1) + "-" + m.group(2); kind = null; }
    }

    private void openPage() {
        if (page == null || !ready || web == null || !page.matches("[A-Za-z0-9_-]{1,60}")) return;
        if (kind != null && !kind.equals("test")) send("ntap", kind);
        kind = null;
        web.evaluateJavascript("location.hash='" + page + "'", null);
        page = null;
    }

    @Override protected void onResume() {
        super.onResume();
        live = new WeakReference<>(this);
        Reminder.front = true;
        if (web != null) { web.onResume(); web.resumeTimers(); }
        send("resume", "");
        if (waitInstall) { waitInstall = false; if (getPackageManager().canRequestPackageInstalls()) startUpdate(); }
    }

    @Override protected void onPause() { Reminder.front = false; if (web != null) web.onPause(); super.onPause(); }

    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

    @Override public void onRequestPermissionsResult(int r, String[] p, int[] g) { super.onRequestPermissionsResult(r, p, g); send("resume", ""); }

    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); send("night", night() ? "1" : "0"); }

    private boolean night() { return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web == null || !ready) { super.onBackPressed(); return; }
        web.evaluateJavascript("App.back()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    private void view(String u) {
        if (!u.startsWith("https://")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { send("toast", "لا يوجد متصفح لفتح الرابط."); }
    }

    private void startUpdate() {
        if (busy) return;
        if (!getPackageManager().canRequestPackageInstalls()) {
            waitInstall = true;
            send("toast", "اسمح للتطبيق بتثبيت التحديث مرة واحدة ثم ارجع.");
            try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); }
            catch (Exception e) { waitInstall = false; view(Updater.url()); }
            return;
        }
        busy = true;
        send("dl", "0");
        Remote.BG.execute(() -> {
            try {
                File f = Updater.download(getApplicationContext(), p -> send("dl", String.valueOf(p)));
                Updater.install(getApplicationContext(), f);
                send("dlend", "");
            } catch (Exception e) {
                String m = e.getMessage();
                send("dlfail", m != null && m.matches("(?s).*[\\u0600-\\u06ff].*") ? m : "انقطع التنزيل. تأكد من الإنترنت وأعد المحاولة.");
            } finally { busy = false; }
        });
    }

    /** ما تستدعيه الصفحة. يعمل على خيط خلفي، لذلك نرجع إلى خيط الواجهة عند اللزوم. */
    private static final String KEEP = "saved|forms|quiz|prof|road|rev|rk|(cv|el|og|cr):(quiz|road|rev|rk)";

    private class Bridge {
        private long ram() { try { android.app.ActivityManager.MemoryInfo m = new android.app.ActivityManager.MemoryInfo(); ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(m); return m.totalMem / 1048576; } catch (Exception e) { return 0; } } // ذاكرة الهاتف بالميغابايت، لاختيار الوضع الخفيف
        @JavascriptInterface public String info() {
            try { return new JSONObject().put("vc", BuildConfig.VERSION_CODE).put("vn", BuildConfig.VERSION_NAME).put("night", night()).put("cfgAt", Store.num("cfgAt")).put("lg", Remote.lang()).put("ram", ram()).toString(); } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public String config() { return Remote.config(); }
        @JavascriptInterface public void refresh(boolean force) {
            Remote.BG.execute(() -> {
                String t = Remote.refresh(getApplicationContext(), force);
                send("cfgAt", String.valueOf(Store.num("cfgAt")));
                if (t != null) send("config", t);
                if (force) send("checked", t != null ? "ok" : "");
            });
        }
        @JavascriptInterface public void update() { runOnUiThread(MainActivity.this::startUpdate); }
        @JavascriptInterface public void openApk() { runOnUiThread(() -> view(Updater.url())); }
        @JavascriptInterface public void openUrl(String u) { runOnUiThread(() -> view(u)); }
        /** طلبات لوحة التحكم داخل التطبيق. المفتاح يبقى هنا ولا تراه الصفحة. */
        @JavascriptInterface public void api(String id, String path, String body) {
            Remote.BG.execute(() -> {
                int[] st = new int[1];
                String t = null, a = Remote.base();
                try {
                    if (!a.isEmpty() && path.matches("[a-z-]+(\\?key=[\\w%:.-]+)?"))
                        t = Remote.http(a + "/admin/api/" + path, body == null || body.isEmpty() ? null : new JSONObject(body), Store.get("adminKey", ""), st);
                    send("api", new JSONObject().put("id", id).put("status", st[0]).put("body", t == null ? "" : t).toString());
                } catch (Exception e) { send("api", "{\"id\":" + JSONObject.quote(id) + ",\"status\":0,\"body\":\"\"}"); }
            });
        }
        @JavascriptInterface public void print(String title) {
            runOnUiThread(() -> {
                try {
                    getSystemService(PrintManager.class).print(title, web.createPrintDocumentAdapter(title),
                            new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                } catch (Exception e) { send("toast", "خدمة الطباعة غير متاحة على هذا الجهاز."); }
            });
        }
        @JavascriptInterface public void vibrate(int ms) {
            try { getSystemService(Vibrator.class).vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 200)), VibrationEffect.DEFAULT_AMPLITUDE)); } catch (Exception ignored) { }
        }
        @SuppressWarnings("deprecation")
        @JavascriptInterface public void bars(boolean dark) {
            runOnUiThread(() -> {
                getWindow().setStatusBarColor(Color.parseColor(dark ? "#121316" : "#F6F8FC"));
                getWindow().setNavigationBarColor(Color.parseColor(dark ? "#1D1F24" : "#FFFFFF"));
                getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            });
        }
        @JavascriptInterface public void usage(String json) { Store.set("use", json); }
        @JavascriptInterface public void stat(String k) { Remote.stat(k); }
        @JavascriptInterface public void statn(String k, int n) { Remote.stat(k, n); }
        /** الاختصاص، للإعلانات الموجّهة فقط. */
        @JavascriptInterface public void engs(String s) { Store.set("es", s != null && s.matches("[a-z.]{0,20}") ? s : ""); }
        @JavascriptInterface public void spec(String s) { Store.set("sp", s != null && s.matches("[a-z]{2,8}") ? s : ""); }
        @JavascriptInterface public void msg(String json) { Remote.BG.execute(() -> send("msg", Remote.msg(json))); }
        /** حساب المستخدم. a في الرد يعيد اسم الطلب، لتعرف الصفحة جواب ماذا وصلها. */
        @JavascriptInterface public void acc(String json) { Remote.BG.execute(() -> { String t = Remote.acc(json); try { t = (t.isEmpty() ? new JSONObject().put("net", 1) : new JSONObject(t)).put("a", new JSONObject(json).optString("a")).toString(); } catch (Exception e) { t = ""; } send("acc", t); }); }
        @JavascriptInterface public void forget() { Remote.BG.execute(() -> send("forget", Remote.forget() ? "ok" : "")); }
        /** الموافقة على الشروط والخصوصية. قبلها لا يرسل Remote شيئاً. */
        @JavascriptInterface public void agree(boolean yes) {
            boolean was = Store.flag("agree", false);
            Store.setFlag("agree", yes);
            if (yes && !was) Remote.BG.execute(() -> { String t = Remote.refresh(getApplicationContext(), true); if (t != null) send("config", t); });
        }
        /** لم يوافق: يُغلق التطبيق. */
        @JavascriptInterface public void exit() { runOnUiThread(MainActivity.this::finishAndRemoveTask); }
        @JavascriptInterface public void telemetry(boolean on) {
            if (!on && Store.flag("tele", true)) Remote.BG.execute(Remote::forgetName);
            Store.setFlag("tele", on);
        }
        /** الاسم الذي كتبه المستخدم. الفارغ يحذفه من السيرفر. */
        @JavascriptInterface public void who(String name) {
            String n = name == null ? "" : name.trim();
            if (n.equals(Store.get("who", ""))) return;
            Store.set("who", n);
            Store.num("pingAt", 0);
            if (Store.flag("tele", true)) Remote.BG.execute(() -> Remote.refresh(getApplicationContext(), true));
        }
        /** رقم واتساب اختياري كتبه المستخدم. الفارغ يحذفه من السيرفر. */
        @JavascriptInterface public void tel(String t) {
            String n = t == null || !t.matches("\\+[1-9]\\d{7,14}") ? "" : t;
            if (n.equals(Store.get("tel", ""))) return;
            Store.set("tel", n);
            Store.num("pingAt", 0);
            if (Store.flag("tele", true)) Remote.BG.execute(() -> Remote.refresh(getApplicationContext(), true));
        }
        @JavascriptInterface public void newsRead(String json) { Store.set("readNews", json); }
        @JavascriptInterface public void jsError(String s) { Remote.saveCrash("JS " + s); }
        @JavascriptInterface public void dirty() { }
        /** نسخة ثانية من بيانات المستخدم على الهاتف، بكتابة آمنة: ملف مؤقت ثم استبدال. */
        @JavascriptInterface public void keep(String k, String v) {
            if (!k.matches(KEEP) || v == null) return;
            Remote.BG.execute(() -> {
                File d = new File(getFilesDir(), "keep"), t = new File(d, k + ".tmp");
                d.mkdirs();
                try (java.io.FileOutputStream f = new java.io.FileOutputStream(t)) { f.write(v.getBytes(java.nio.charset.StandardCharsets.UTF_8)); f.getFD().sync(); }
                catch (Exception e) { return; }
                t.renameTo(new File(d, k + ".json"));
            });
        }
        @JavascriptInterface public String kept(String k) {
            if (!k.matches(KEEP)) return "";
            try { return new String(java.nio.file.Files.readAllBytes(new File(getFilesDir(), "keep/" + k + ".json").toPath()), java.nio.charset.StandardCharsets.UTF_8); }
            catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void backup(String data) { Remote.BG.execute(() -> send("backup", Remote.backup(data))); }
        /** can: للهاتف بصمة ثابتة. ok: عُرف جواب «هل له نسخة سابقة؟» منذ التثبيت. */
        @JavascriptInterface public String autoState() { return "{\"can\":" + !Store.print("copy").isEmpty() + ",\"ok\":" + Store.flag("autoOk", false) + "}"; }
        @JavascriptInterface public void autoDone() { Store.setFlag("autoOk", true); }
        @JavascriptInterface public void autoGet() {
            Remote.BG.execute(() -> {
                String t = Remote.auto(null, false);
                send("auto", t == null ? "net" : t.contains("\"none\":1") && t.length() < 40 ? "none" : t);
            });
        }
        @JavascriptInterface public void autoPut(String data) { Remote.BG.execute(() -> send("autoput", data != null && Remote.auto(data, false) != null ? "ok" : "")); }
        @JavascriptInterface public void autoDel() { Remote.BG.execute(() -> send("autodel", Remote.auto(null, true) != null ? "ok" : "")); }
        @JavascriptInterface public String phone() { return App.phone(); }
        /** ترتيب المتسابقين: يرسل نقاط من في الترتيب، أو يقرأ القائمة فقط لمن ليس فيه. */
        @JavascriptInterface public void rank(String json) { Remote.BG.execute(() -> send("rank", Remote.rank(json))); }
        /** بلاغ عن سؤال. الرد: "ok" أو فارغ إن لم يوجد إنترنت، فتبقى الصفحة محتفظة به. */
        @JavascriptInterface public void report(String json) { Remote.BG.execute(() -> send("report", Remote.report(json) ? "ok" : "")); }
        @JavascriptInterface public void restore(String code) { Remote.BG.execute(() -> send("restore", Remote.restore(code))); }
        @JavascriptInterface public void photo(String key, boolean cam) { runOnUiThread(() -> takePhoto(key, cam)); }
        /** الصور الجاهزة منذ آخر سؤال، ثم تُفرغ القائمة. */
        @JavascriptInterface public String shots() { return Photos.take(); }
        @JavascriptInterface public void photoDel(String ids) {
            try { JSONArray a = new JSONArray(ids); for (int i = 0; i < a.length(); i++) if (a.getString(i).matches("p[a-z0-9]+")) new File(Photos.dir(MainActivity.this), a.getString(i) + ".jpg").delete(); } catch (Exception ignored) { }
        }
        @JavascriptInterface public void share(String s) {
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, s), "مشاركة النتيجة")); }
                catch (Exception e) { send("toast", "لا يوجد تطبيق للمشاركة."); }
            });
        }
        @JavascriptInterface public void shareImg(String b64, String s) {
            Remote.BG.execute(() -> {
                try (java.io.FileOutputStream f = new java.io.FileOutputStream(Photos.card(MainActivity.this))) { f.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); }
                catch (Exception e) { send("toast", "تعذّر تجهيز الصورة."); return; }
                runOnUiThread(() -> {
                    try {
                        Uri u = Photos.cardUri(MainActivity.this);
                        Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, s).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        i.setClipData(ClipData.newRawUri("", u));
                        startActivity(Intent.createChooser(i, "مشاركة السؤال").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                    } catch (Exception e) { send("toast", "لا يوجد تطبيق للمشاركة."); }
                });
            });
        }
        @JavascriptInterface public void copy(String s) { runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("warsha", s))); }
        @JavascriptInterface public boolean batteryOk() { return getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()); }
        @JavascriptInterface public boolean notifOk() { return getSystemService(NotificationManager.class).areNotificationsEnabled(); }
        @SuppressLint("BatteryLife")
        @JavascriptInterface public void askBattery() {
            runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { appSettings(); } });
        }
        @JavascriptInterface public void askNotif() {
            runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); } catch (Exception e) { appSettings(); } });
        }
        @JavascriptInterface public void appSettings() {
            runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) { } });
        }
        /** إذن الإشعارات: نافذة النظام أول مرة، ثم صفحة الإعدادات إن رُفض. */
        @JavascriptInterface public void askPerm() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                        && (!Store.flag("askedNotif", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
                    Store.setFlag("askedNotif", true);
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
                } else askNotif();
            });
        }
        /** خطة التذكير من الصفحة. الحفظ هنا مباشرة لأن التطبيق قد يُغلق بعدها فوراً. */
        @JavascriptInterface public void plan(String json) { if (json != null && json.length() < 20000) Reminder.set(getApplicationContext(), json); }
        @JavascriptInterface public String remind() { return Reminder.state(); }
        @JavascriptInterface public void remindSeen() { Reminder.seen(); }
        @JavascriptInterface public void remindTest() { Reminder.test(getApplicationContext()); }
        @JavascriptInterface public void autostart() { runOnUiThread(() -> { if (!Reminder.autostart(MainActivity.this)) appSettings(); }); }
        @JavascriptInterface public boolean isAdmin() { return !Store.get("adminKey", "").isEmpty(); }
        @JavascriptInterface public void admin(String key) {
            if (key.isEmpty()) { Store.set("adminKey", ""); refresh(true); return; }
            Remote.BG.execute(() -> {
                String a = Remote.base();
                int[] st = new int[1];
                if (!a.isEmpty()) Remote.http(a + "/admin/api/check", null, key, st);
                boolean ok = st[0] == 200;
                if (ok) { Store.set("adminKey", key); Store.num("pingAt", 0); String t = Remote.refresh(getApplicationContext(), true); if (t != null) send("config", t); }
                send("admin", ok ? "ok" : st[0] == 401 ? "bad" : "net");
            });
        }
    }
}
