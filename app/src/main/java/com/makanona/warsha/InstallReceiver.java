package com.makanona.warsha;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

public class InstallReceiver extends BroadcastReceiver {
    @SuppressWarnings("deprecation")
    @Override public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -999);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent q = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (q != null) try { c.startActivity(q.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { MainActivity.send("dlfail", "تعذّر فتح نافذة التثبيت."); }
        } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) {
            MainActivity.send("dlend", "");
        } else if (st != PackageInstaller.STATUS_SUCCESS) {
            MainActivity.send("dlfail", st == PackageInstaller.STATUS_FAILURE_CONFLICT || st == PackageInstaller.STATUS_FAILURE_INCOMPATIBLE
                    ? "هذا الإصدار موقّع بمفتاح مختلف. احفظ نسخة احتياطية من «المزيد»، ثم احذف التطبيق وثبّت الجديد." : "فشل التثبيت: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        }
    }
}
