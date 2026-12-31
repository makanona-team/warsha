package com.makanona.warsha;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * التذكير اليومي. الصفحة تحسب خطة الأيام القادمة (remind.js)، وهنا نعرض كل بند في وقته بلا إنترنت.
 * plan = {on, items:[{at, k, t, b, p}], rk:{id, name}|null}
 */
public class Reminder extends BroadcastReceiver {
    static final String FIRE = "com.makanona.warsha.REMIND", TEST = "com.makanona.warsha.REMIND_TEST";
    private static final int NID = 60, NID_WEEK = 61;
    private static final long LATE = 3 * 3600_000L; // إن كان الهاتف مغلقاً وقت الموعد: نعرضه خلال 3 ساعات فقط
    static volatile boolean front; // التطبيق مفتوح أمام المستخدم

    @Override public void onReceive(Context c, Intent i) {
        Store.init(c);
        if (TEST.equals(i.getAction())) { post(c, NID, "🔔 وصل الإشعار", "التذكير يعمل على هاتفك.", "remind", "test"); return; }
        try { run(c); } catch (Exception ignored) { }
    }

    static JSONObject plan() {
        try { return new JSONObject(Store.get("plan", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    private static boolean allowed(JSONObject p) {
        JSONObject s = Remote.cfg().optJSONObject("switches");
        return p.optInt("on") == 1 && (s == null || s.optBoolean("remind", true));
    }

    /** خطة جديدة من الصفحة. ما فات موعده في الخطة القديمة ولم يُعرض يُسجَّل فائتاً. */
    static synchronized void set(Context c, String json) {
        miss();
        Store.set("plan", json);
        if (plan().optInt("on") != 1) c.getSystemService(NotificationManager.class).cancel(NID);
        schedule(c);
    }

    private static void miss() {
        JSONArray a = plan().optJSONArray("items");
        long now = System.currentTimeMillis(), done = Store.num("remDone"), boot = now - android.os.SystemClock.elapsedRealtime();
        if (a == null || !allowed(plan())) return;
        for (int i = 0; i < a.length(); i++) {
            long at = a.optJSONObject(i).optLong("at");
            if (at > done && at < now - LATE && at > boot) Store.num("remMiss", at); // الهاتف كان يعمل ولم يُعرض
        }
    }

    /** يعرض ما حان وقته، ثم يضبط المنبه على البند التالي. */
    static synchronized void run(Context c) {
        JSONObject p = plan();
        JSONArray a = p.optJSONArray("items");
        if (a != null && allowed(p)) {
            long now = System.currentTimeMillis(), done = Store.num("remDone");
            JSONObject due = null;
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.optJSONObject(i);
                long at = o.optLong("at");
                if (at > done && at <= now + 30_000L && at > now - LATE) due = o;
            }
            if (due != null) {
                Store.num("remDone", due.optLong("at"));
                if (!front && due.optLong("at") - done > 8 * 3600_000L) post(c, NID, due.optString("t"), due.optString("b"), due.optString("p"), due.optString("k"));
            }
        }
        schedule(c);
    }

    static void schedule(Context c) {
        try {
            AlarmManager m = c.getSystemService(AlarmManager.class);
            PendingIntent pi = PendingIntent.getBroadcast(c, 60, new Intent(c, Reminder.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            m.cancel(pi);
            JSONObject p = plan();
            JSONArray a = p.optJSONArray("items");
            if (a == null || p.optInt("on") != 1) return;
            long now = System.currentTimeMillis(), done = Store.num("remDone"), next = 0;
            for (int i = 0; i < a.length(); i++) {
                long at = a.optJSONObject(i).optLong("at");
                if (at > now && at > done && (next == 0 || at < next)) next = at;
            }
            if (next > 0) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
        } catch (Exception ignored) { }
    }

    static void test(Context c) {
        PendingIntent pi = PendingIntent.getBroadcast(c, 61, new Intent(c, Reminder.class).setAction(TEST), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 10_000L, pi);
    }

    /** نتيجة الأسبوع للمشترك في الترتيب: مرة واحدة بعد تثبيت النتائج، وبين 10 صباحاً و9 مساءً. من CheckJob بوجود إنترنت. */
    static void week(Context c) {
        try {
            JSONObject p = plan(), rk = p.optJSONObject("rk"), sw = Remote.cfg().optJSONObject("switches");
            int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            if (rk == null || !allowed(p) || front || h < 10 || h >= 21 || (sw != null && !sw.optBoolean("rank", true))) return;
            long wk = Math.floorDiv(Math.floorDiv(System.currentTimeMillis() + 108_00_000L, 86_400_000L) - 2, 7L);
            if (Store.num("remWeek") >= wk) return;
            String t = Remote.rank(new JSONObject().put("id", rk.getString("id")).put("name", rk.getString("name")).putOpt("e", rk.opt("e")).toString());
            if (t == null) return;
            JSONObject o = new JSONObject(t);
            if (!o.optBoolean("fin")) return; // ما زالت مهلة النتائج المتأخرة مفتوحة
            Store.num("remWeek", wk);
            JSONObject l = o.optJSONObject("last");
            if (l == null || l.optInt("r") < 1) return;
            int r = l.optInt("r"), n = l.optInt("n");
            String m = r == 1 ? "🥇" : r == 2 ? "🥈" : r == 3 ? "🥉" : "📊";
            post(c, NID_WEEK, m + " أنهيت الأسبوع في المركز " + r, l.optInt("p") + " نقطة بين " + n + " مشاركاً. الأسبوع الجديد بدأ.", "qz-rank", "week");
        } catch (Exception ignored) { }
    }

    private static void post(Context c, int id, String title, String text, String page, String kind) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (title.isEmpty() || !m.areNotificationsEnabled()) return;
        PendingIntent pi = PendingIntent.getActivity(c, 200 + id,
                new Intent(c, MainActivity.class).putExtra("page", page).putExtra("kind", kind).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        m.notify(id, new Notification.Builder(c, "remind").setSmallIcon(R.drawable.ic_notif).setContentTitle(title).setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text)).setAutoCancel(true).setContentIntent(pi).build());
        if ("test".equals(kind)) return;
        try {
            JSONObject s = new JSONObject(Store.get("remShown", "{}"));
            Store.set("remShown", s.put(kind, s.optInt(kind) + 1).toString());
        } catch (Exception ignored) { }
    }

    /** للصفحة عند الفتح: ما عُرض منذ آخر مرة، وهل فات موعد. */
    static synchronized String state() {
        try {
            miss();
            JSONObject o = new JSONObject().put("shown", new JSONObject(Store.get("remShown", "{}"))).put("missed", Store.num("remMiss") > 0).put("model", App.model());
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    static synchronized void seen() { Store.set("remShown", "{}"); Store.num("remMiss", 0); }

    /** صفحة التشغيل التلقائي حسب الشركة. false إذا لم توجد في هذا الهاتف. */
    static boolean autostart(android.app.Activity a) {
        String[][] L = {
                {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"},
                {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
                {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
                {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
                {"com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"},
                {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
                {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
                {"com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"},
                {"com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"},
                {"com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"}};
        for (String[] x : L)
            try { a.startActivity(new Intent().setClassName(x[0], x[1])); return true; } catch (Exception ignored) { }
        return false;
    }
}
