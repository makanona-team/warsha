package com.makanona.warsha;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.UUID;

/** تخزين بسيط لما يخص أندرويد. حسابات المستخدم نفسها في WebView. */
final class Store {
    private static SharedPreferences p;

    static synchronized void init(Context c) {
        if (p == null) p = c.getApplicationContext().getSharedPreferences("warsha", Context.MODE_PRIVATE);
    }

    static String get(String k, String d) { return p.getString(k, d); }
    static void set(String k, String v) { p.edit().putString(k, v).commit(); }
    static long num(String k) { return p.getLong(k, 0); }
    static void num(String k, long v) { p.edit().putLong(k, v).apply(); }
    static boolean flag(String k, boolean d) { return p.getBoolean(k, d); }
    static void setFlag(String k, boolean v) { p.edit().putBoolean(k, v).apply(); }

    static synchronized String id() {
        String s = get("id", "");
        if (s.isEmpty()) { s = UUID.randomUUID().toString(); set("id", s); num("first", System.currentTimeMillis()); }
        return s;
    }
}
