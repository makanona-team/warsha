package com.makanona.warsha;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;

import java.io.PrintWriter;
import java.io.StringWriter;

public class App extends Application {
    @Override public void onCreate() {
        super.onCreate();
        Store.init(this);
        getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel("news", "إعلانات التطبيق والتحديثات", NotificationManager.IMPORTANCE_DEFAULT));
        getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel("remind", "التذكير اليومي", NotificationManager.IMPORTANCE_DEFAULT));
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try {
                StringWriter sw = new StringWriter();
                e.printStackTrace(new PrintWriter(sw));
                Remote.saveCrash(sw.toString());
            } catch (Throwable ignored) { }
            if (prev != null) prev.uncaughtException(t, e);
        });
        CheckJob.schedule(this);
        Reminder.schedule(this);
    }

    private static String phone;
    /** بيانات الطراز لاسم المتسابق: الشركة، العلامة، الاسم التجاري إن وفّره النظام، رقم الطراز. لا تتضمن اسماً كتبه صاحب الهاتف. */
    static synchronized String phone() {
        if (phone != null) return phone;
        String mk = "";
        try {
            Process p = new ProcessBuilder("getprop").redirectErrorStream(true).start();
            try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(p.getInputStream()))) {
                String l;
                while ((l = r.readLine()) != null) {
                    java.util.regex.Matcher m = MARKET.matcher(l);
                    if (mk.isEmpty() && m.matches()) mk = m.group(1).trim();
                }
            }
            p.destroy();
        } catch (Exception ignored) { }
        return phone = Build.MANUFACTURER + "\n" + Build.BRAND + "\n" + mk + "\n" + Build.MODEL;
    }
    private static final java.util.regex.Pattern MARKET = java.util.regex.Pattern.compile("\\[ro\\.(?:product\\.marketname|product\\.vendor\\.marketname|vendor\\.oplus\\.market\\.name|oppo\\.market\\.name|vivo\\.market\\.name|config\\.marketing_name)]: \\[(.+)]");

    static String model() { return Build.MANUFACTURER + " " + Build.MODEL; }
}
