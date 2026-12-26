package com.makanona.warsha;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** طبقة التحكم عن بعد: الإعدادات، الإعلانات، الإحصائيات، الأعطال، النسخ الاحتياطي. */
final class Remote {
    static final String REPO = "makanona-team/warsha";
    private static final String BOOT = "https://raw.githubusercontent.com/" + REPO + "/main/bootstrap.json";
    static final ExecutorService BG = Executors.newSingleThreadExecutor();

    static String http(String url, JSONObject body, String key) {
        int[] st = new int[1];
        String t = http(url, body, key, st);
        return st[0] >= 200 && st[0] <= 299 ? t : null;
    }

    /** يعيد نص الرد مهما كان رمزه، والرمز في st[0]، أو 0 إذا فشل الاتصال. */
    static String http(String url, JSONObject body, String key, int[] st) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(10000);
            c.setReadTimeout(15000);
            c.setRequestProperty("User-Agent", "warsha/" + BuildConfig.VERSION_NAME);
            if (key != null && !key.isEmpty()) c.setRequestProperty("x-key", key);
            if (body != null) {
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                try (OutputStream o = c.getOutputStream()) { o.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
            }
            int code = c.getResponseCode();
            InputStream src = code < 400 ? c.getInputStream() : c.getErrorStream();
            if (src == null) { st[0] = code; return ""; }
            try (InputStream in = src) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                st[0] = code;
                return new String(b.toByteArray(), StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    /** عنوان السيرفر من bootstrap.json في المستودع، مع حفظ آخر عنوان معروف. */
    static String base() {
        if (System.currentTimeMillis() - Store.num("bootAt") > 24 * 3600_000L || Store.get("api", "").isEmpty()) {
            String t = http(BOOT, null, null);
            if (t != null) try {
                String a = new JSONObject(t).optString("api", "");
                Store.num("bootAt", System.currentTimeMillis());
                if (a.startsWith("https://")) Store.set("api", a);
            } catch (Exception ignored) { }
        }
        return Store.get("api", "");
    }

    static String config() { return Store.get("cfg", "{}"); }

    static JSONObject cfg() {
        try { return new JSONObject(config()); } catch (Exception e) { return new JSONObject(); }
    }

    /** من خيط خلفي. null إذا فشل الاتصال. */
    static synchronized String refresh(Context c, boolean force) {
        long now = System.currentTimeMillis();
        if (!force && now - Store.num("cfgAt") < 10 * 60_000L) return config();
        String a = base();
        if (a.isEmpty()) return null;
        String t = http(a + "/config?vc=" + BuildConfig.VERSION_CODE, null, Store.get("adminKey", ""));
        if (t == null) return null;
        try { new JSONObject(t); } catch (Exception e) { return null; }
        Store.set("cfg", t);
        Store.num("cfgAt", now);
        boolean sw = cfg().optJSONObject("switches") == null || cfg().optJSONObject("switches").optBoolean("telemetry", true);
        if (sw && Store.flag("tele", true)) {
            // كل 3 أيام، وبعد كل تحديث أو تغيير اسم، وبعد كل فتح جديد مرة كل 6 ساعات على الأكثر: الحد المجاني للسيرفر 1000 كتابة يومياً
            long last = Store.num("pingAt");
            if ((now - last > 72 * 3600_000L || (Store.num("openAt") > last && now - last > 6 * 3600_000L) || Store.num("pingVc") != BuildConfig.VERSION_CODE) && http(a + "/ping", device(), null) != null) { Store.set("prevId", ""); Store.num("pingAt", now); Store.num("pingVc", BuildConfig.VERSION_CODE); }
            String cr = Store.get("crash", "");
            if (!cr.isEmpty()) try {
                String r = http(a + "/crash", device().put("trace", cr), null);
                if (r != null) {
                    Store.set("crash", "");
                    String m = new JSONObject(r).optString("msg", "");
                    if (!m.isEmpty()) MainActivity.send("fixmsg", m);
                }
            } catch (Exception ignored) { }
        }
        return t;
    }

    /** عند إيقاف الإحصائيات: يحذف الاسم من السيرفر. */
    static void forgetName() {
        String a = base();
        if (!a.isEmpty()) try { http(a + "/ping", device().put("name", "").put("tel", ""), null); } catch (Exception ignored) { }
    }

    private static JSONObject device() {
        JSONObject o = new JSONObject();
        try {
            o.put("id", Store.id()).put("prev", Store.get("prevId", "")).put("vc", BuildConfig.VERSION_CODE).put("vn", BuildConfig.VERSION_NAME)
                    .put("model", App.model()).put("android", Build.VERSION.RELEASE).put("first", Store.num("first"))
                    .put("admin", !Store.get("adminKey", "").isEmpty()).put("root", rooted())
                    .put("open", Store.num("openAt")).put("name", Store.get("who", "")).put("tel", Store.get("tel", ""))
                    .put("use", new JSONObject(Store.get("use", "{}")));
        } catch (Exception ignored) { }
        return o;
    }

    private static boolean rooted() {
        for (String p : new String[]{"/system/bin/su", "/system/xbin/su", "/sbin/su", "/su/bin/su", "/data/adb/magisk"})
            try { if (new java.io.File(p).exists()) return true; } catch (Exception ignored) { }
        return false;
    }

    static void saveCrash(String s) {
        String h = "v" + BuildConfig.VERSION_NAME + " " + App.model() + " android " + Build.VERSION.RELEASE + "\n";
        Store.set("crash", h + (s.length() > 6000 ? s.substring(0, 6000) : s));
    }

    /** رمز النسخة الاحتياطية، أو null. */
    static String backup(String data) {
        String a = base();
        if (a.isEmpty()) return null;
        try {
            String t = http(a + "/backup", new JSONObject().put("code", Store.get("bkCode", "")).put("data", new JSONObject(data)), null);
            if (t == null) return null;
            String code = new JSONObject(t).optString("code", "");
            if (code.isEmpty()) return null;
            Store.set("bkCode", code);
            Store.num("bkAt", System.currentTimeMillis());
            return code;
        } catch (Exception e) { return null; }
    }

    /** الحفظ التلقائي. data فارغ يعني قراءة النسخة. يعيد الرد، أو null إذا فشل الاتصال. */
    static String auto(String data, boolean del) {
        String a = base(), k = Store.print("copy");
        if (a.isEmpty() || k.isEmpty()) return null;
        try {
            JSONObject o = new JSONObject().put("k", k);
            if (del) o.put("del", 1); else if (data != null) o.put("data", new JSONObject(data));
            return http(a + "/auto", o, null);
        } catch (Exception e) { return null; }
    }

    /** يرسل نقاط المشترك في الترتيب ويعيد القائمة، أو null. */
    static String rank(String json) {
        String a = base();
        if (a.isEmpty()) return null;
        try { return http(a + "/rank", new JSONObject(json), Store.get("adminKey", "")); }
        catch (Exception e) { return null; }
    }

    /** بلاغ عن سؤال في المسابقة. يعيد true إذا وصل. */
    static boolean report(String json) {
        String a = base();
        if (a.isEmpty()) return false;
        try { return http(a + "/qr", new JSONObject(json).put("vn", BuildConfig.VERSION_NAME), null) != null; }
        catch (Exception e) { return false; }
    }

    static String restore(String code) {
        String a = base();
        if (a.isEmpty()) return null;
        try {
            String t = http(a + "/restore", new JSONObject().put("code", code), null);
            if (t == null) return null;
            Store.set("bkCode", code);
            return new JSONObject(t).getJSONObject("data").toString();
        } catch (Exception e) { return null; }
    }

    /** إشعار واحد لكل إعلان جديد ولكل إصدار جديد، للتطبيق وهو مغلق. */
    static void notifyNews(Context c) {
        try {
            JSONObject g = cfg();
            String done = Store.get("notified", "|");
            String read = Store.get("readNews", "[]");
            JSONArray a = g.optJSONArray("announcements");
            if (a != null) for (int i = 0; i < Math.min(a.length(), 5); i++) {
                JSONObject n = a.getJSONObject(i);
                String id = n.optString("id");
                if (id.isEmpty() || done.contains("|" + id + "|") || read.contains("\"" + id + "\"")) continue;
                post(c, 100 + i, n.optString("title"), n.optString("body"), "news");
                done += id + "|";
            }
            int lv = g.optInt("latestVersion");
            if (lv > BuildConfig.VERSION_CODE && !done.contains("|v" + lv + "|")) {
                post(c, 99, "تحديث جديد " + g.optString("latestName"), "افتح التطبيق واضغط تحديث، ويُثبّت من داخله.", "home");
                done += "v" + lv + "|";
            }
            Store.set("notified", done.length() > 4000 ? "|" + done.substring(done.length() - 3000) : done);
        } catch (Exception ignored) { }
    }

    private static void post(Context c, int id, String title, String text, String page) {
        PendingIntent pi = PendingIntent.getActivity(c, id,
                new Intent(c, MainActivity.class).putExtra("page", page).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, "news").setSmallIcon(R.drawable.ic_notif).setContentTitle(title)
                .setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text)).setAutoCancel(true).setContentIntent(pi).build();
        c.getSystemService(NotificationManager.class).notify(id, n);
    }
}
