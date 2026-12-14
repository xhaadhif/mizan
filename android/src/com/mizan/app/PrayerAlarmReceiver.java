package com.mizan.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

public class PrayerAlarmReceiver extends BroadcastReceiver {

    public static final String PREFS = "mizan_alarms_v2";
    public static final String KEY_SCHEDULE = "schedule_json";
    public static final String KEY_PREV_FILTER = "prev_dnd_filter";
    public static final String KEY_DND_ACTIVE = "mizan_dnd_active";
    public static final String KEY_ALARM_COUNT = "mizan_alarm_count";
    public static final String CHANNEL_ID = "mizan_salah_channel";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String kind = intent.getStringExtra("kind");
        if (kind == null) return;

        if ("notify".equals(kind)) {
            String title = intent.getStringExtra("title");
            String body = intent.getStringExtra("body");
            int notifId = intent.getIntExtra("alarm_id", 2001);
            postPrayerNotification(context, notifId, title != null ? title : "Mīzān Ṣalāh Reminder", body != null ? body : "It is time for prayer.");
        } else if ("dnd_on".equals(kind)) {
            enableQuietMode(context);
        } else if ("dnd_off".equals(kind)) {
            restoreQuietMode(context);
        }
    }

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    "Mīzān Ṣalāh & Ḥadīth Reminders",
                    NotificationManager.IMPORTANCE_HIGH
            );
            ch.setDescription("Optional per-prayer reminders paired with authentic Prophetic ḥadīth.");
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
    }

    public static void postPrayerNotification(Context ctx, int notifId, String title, String body) {
        try {
            ensureChannel(ctx);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            Intent openIntent = new Intent(ctx, MainActivity.class);
            openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent contentPi = PendingIntent.getActivity(ctx, notifId, openIntent, piFlags);

            Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                    ? new Notification.Builder(ctx, CHANNEL_ID)
                    : new Notification.Builder(ctx);

            b.setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setStyle(new Notification.BigTextStyle().bigText(body))
                    .setAutoCancel(true)
                    .setContentIntent(contentPi);

            nm.notify(notifId, b.build());
        } catch (Exception ignored) {
        }
    }

    private static void enableQuietMode(Context ctx) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && nm.isNotificationPolicyAccessGranted()) {
                SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                if (!sp.getBoolean(KEY_DND_ACTIVE, false)) {
                    int prev = nm.getCurrentInterruptionFilter();
                    sp.edit().putInt(KEY_PREV_FILTER, prev).putBoolean(KEY_DND_ACTIVE, true).apply();
                }
                nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY);
            }
        } catch (Exception ignored) {
        }
    }

    private static void restoreQuietMode(Context ctx) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && nm.isNotificationPolicyAccessGranted()) {
                SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                int prev = sp.getInt(KEY_PREV_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL);
                if (prev == NotificationManager.INTERRUPTION_FILTER_UNKNOWN) {
                    prev = NotificationManager.INTERRUPTION_FILTER_ALL;
                }
                nm.setInterruptionFilter(prev);
                sp.edit().putBoolean(KEY_DND_ACTIVE, false).apply();
            }
        } catch (Exception ignored) {
        }
    }

    public static void cancelAll(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            int prevCount = sp.getInt(KEY_ALARM_COUNT, 0);
            if (prevCount <= 0) return;
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            int flags = PendingIntent.FLAG_NO_CREATE;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            int maxId = 1000 + Math.min(90, prevCount);
            for (int id = 1000; id < maxId; id++) {
                Intent i = new Intent(ctx, PrayerAlarmReceiver.class);
                PendingIntent pi = PendingIntent.getBroadcast(ctx, id, i, flags);
                if (pi != null) {
                    am.cancel(pi);
                    pi.cancel();
                }
            }
            sp.edit().putInt(KEY_ALARM_COUNT, 0).apply();
        } catch (Exception ignored) {
        }
    }

    public static int scheduleAllFromJson(Context ctx, String json) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit().putString(KEY_SCHEDULE, json != null ? json : "[]").apply();
        cancelAll(ctx);
        if (json == null || json.trim().isEmpty()) return 0;

        int scheduled = 0;
        try {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return 0;
            JSONArray arr = new JSONArray(json);
            long now = System.currentTimeMillis();

            for (int idx = 0; idx < arr.length() && idx < 85; idx++) {
                JSONObject o = arr.getJSONObject(idx);
                long atMs = o.optLong("atMs", 0L);
                if (atMs <= now + 3000L) continue;
                int alarmId = 1000 + idx;
                String kind = o.optString("kind", "notify");

                Intent i = new Intent(ctx, PrayerAlarmReceiver.class);
                i.putExtra("kind", kind);
                i.putExtra("alarm_id", alarmId);
                i.putExtra("title", o.optString("title", "Mīzān"));
                i.putExtra("body", o.optString("body", ""));

                int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;
                PendingIntent pi = PendingIntent.getBroadcast(ctx, alarmId, i, piFlags);

                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        if (am.canScheduleExactAlarms()) {
                            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
                        } else {
                            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
                        }
                    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
                    } else {
                        am.setExact(AlarmManager.RTC_WAKEUP, atMs, pi);
                    }
                    scheduled++;
                } catch (SecurityException se) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMs, pi);
                    } else {
                        am.set(AlarmManager.RTC_WAKEUP, atMs, pi);
                    }
                    scheduled++;
                }
            }
        } catch (Exception ignored) {
        }
        sp.edit().putInt(KEY_ALARM_COUNT, scheduled).apply();
        return scheduled;
    }

    public static void rescheduleSaved(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String saved = sp.getString(KEY_SCHEDULE, "[]");
            scheduleAllFromJson(ctx, saved);
        } catch (Exception ignored) {
        }
    }
}
