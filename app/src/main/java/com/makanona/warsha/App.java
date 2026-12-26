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

    static String model() { return Build.MANUFACTURER + " " + Build.MODEL; }
}
