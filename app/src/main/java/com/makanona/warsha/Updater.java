package com.makanona.warsha;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.function.IntConsumer;

/** تنزيل التحديث والتحقق منه وتثبيته من داخل التطبيق. */
final class Updater {
    static String url() {
        String u = Remote.cfg().optString("latestUrl", "");
        return u.startsWith("https://") ? u : "https://github.com/" + Remote.REPO + "/releases/latest/download/warsha.apk";
    }

    static File download(Context c, IntConsumer progress) throws IOException {
        File f = new File(c.getCacheDir(), "update.apk");
        URL url = new URL(url());
        HttpURLConnection h = null;
        for (int hop = 0; ; hop++) {
            h = (HttpURLConnection) url.openConnection();
            h.setInstanceFollowRedirects(false);
            h.setConnectTimeout(15000);
            h.setReadTimeout(30000);
            h.setRequestProperty("User-Agent", "warsha/" + BuildConfig.VERSION_NAME);
            int code = h.getResponseCode();
            if (code >= 300 && code < 400 && hop < 8) {
                url = new URL(url, h.getHeaderField("Location"));
                h.disconnect();
                if (!"https".equals(url.getProtocol())) throw new IOException("رابط غير آمن");
                continue;
            }
            if (code != 200) throw new IOException("ملف التحديث غير متاح الآن (" + code + ").");
            break;
        }
        long total = h.getContentLengthLong(), done = 0;
        int last = -1;
        try (InputStream in = h.getInputStream(); OutputStream out = new FileOutputStream(f)) {
            byte[] b = new byte[32768];
            int n;
            while ((n = in.read(b)) > 0) {
                out.write(b, 0, n);
                done += n;
                int p = total > 0 ? (int) (done * 100 / total) : 0;
                if (p != last) { last = p; progress.accept(p); }
            }
        } finally { h.disconnect(); }
        PackageInfo i = c.getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        long vc = i == null ? -1 : Build.VERSION.SDK_INT >= 28 ? i.getLongVersionCode() : i.versionCode;
        if (i == null || !c.getPackageName().equals(i.packageName) || vc <= BuildConfig.VERSION_CODE) {
            f.delete();
            throw new IOException("الملف الذي نزل غير مكتمل أو ليس أحدث من نسختك.");
        }
        return f;
    }

    static void install(Context c, File f) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(c.getPackageName());
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (OutputStream o = s.openWrite("base.apk", 0, f.length()); InputStream in = new FileInputStream(f)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) o.write(b, 0, n);
                s.fsync(o);
            }
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, InstallReceiver.class), fl).getIntentSender());
        }
    }
}
