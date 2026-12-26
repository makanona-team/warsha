package com.makanona.warsha;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.UUID;

/** تخزين بسيط لما يخص أندرويد. حسابات المستخدم نفسها في WebView. */
final class Store {
    private static SharedPreferences p;
    private static String aid = "";

    static synchronized void init(Context c) {
        if (p != null) return;
        p = c.getApplicationContext().getSharedPreferences("warsha", Context.MODE_PRIVATE);
        // يعطيه أندرويد لكل تطبيق على حدة، ويبقى بعد الحذف وإعادة التثبيت حتى إعادة ضبط المصنع
        try { aid = android.provider.Settings.Secure.getString(c.getContentResolver(), android.provider.Settings.Secure.ANDROID_ID); } catch (Exception ignored) { }
        if (aid == null || aid.length() < 8 || aid.equals("9774d56d682e549c")) aid = "";
    }

    static String get(String k, String d) { return p.getString(k, d); }
    static void set(String k, String v) { p.edit().putString(k, v).commit(); }
    static long num(String k) { return p.getLong(k, 0); }
    static void num(String k, long v) { p.edit().putLong(k, v).apply(); }
    static boolean flag(String k, boolean d) { return p.getBoolean(k, d); }
    static void setFlag(String k, boolean v) { p.edit().putBoolean(k, v).apply(); }

    static synchronized String id() {
        String s = get("id", ""), f = print("dev");
        if (s.isEmpty()) { s = f.isEmpty() ? UUID.randomUUID().toString() : "h" + f.substring(0, 32); set("id", s); num("first", System.currentTimeMillis()); }
        else if (!f.isEmpty() && !s.startsWith("h")) { set("prevId", s); s = "h" + f.substring(0, 32); set("id", s); } // من رقم عشوائي قديم إلى الرقم الثابت
        return s;
    }

    /** بصمة ثابتة للهاتف لغرض واحد. لا يمكن معرفة رقم الجهاز منها، ولا معرفة بصمة من أخرى. فارغة إن لم يتوفر الرقم. */
    static String print(String use) {
        if (aid.isEmpty()) return "";
        try {
            StringBuilder b = new StringBuilder();
            for (byte x : java.security.MessageDigest.getInstance("SHA-256").digest(("warsha|" + use + "|" + aid).getBytes(java.nio.charset.StandardCharsets.UTF_8))) b.append(String.format(java.util.Locale.ROOT, "%02x", x));
            return b.toString();
        } catch (Exception e) { return ""; }
    }
}
