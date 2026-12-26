package com.makanona.warsha;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/** فحص كل 6 ساعات عند توفر إنترنت: الإعلانات والتحديث. يبقى بعد إعادة التشغيل. */
public class CheckJob extends JobService {
    static void schedule(Context c) {
        try {
            JobScheduler js = c.getSystemService(JobScheduler.class);
            if (js.getPendingJob(7) != null) return;
            js.schedule(new JobInfo.Builder(7, new ComponentName(c, CheckJob.class))
                    .setPeriodic(6 * 3600_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
        } catch (Exception ignored) { }
    }

    @Override public boolean onStartJob(JobParameters p) {
        Remote.BG.execute(() -> {
            try { Reminder.run(this); } catch (Throwable ignored) { } // شبكة أمان إن ضاع المنبه
            try { if (Remote.refresh(this, true) != null) { Remote.notifyNews(this); Reminder.week(this); } }
            catch (Throwable ignored) { }
            finally { jobFinished(p, false); }
        });
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return true; }
}
