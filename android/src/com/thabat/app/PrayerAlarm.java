package com.thabat.app;
import android.app.*;
import android.content.*;
import android.os.Build;
import android.content.pm.PackageManager;
import java.time.*;
public class PrayerAlarm extends BroadcastReceiver {
  static final String[] names={"الفجر","الظهر","العصر","المغرب","العشاء"};
  static android.content.SharedPreferences prefs(Context c){return c.getSharedPreferences("reminders",0);}
  static AlarmManager manager(Context c){return c.getSystemService(AlarmManager.class);}
  static boolean exact(Context c){return Build.VERSION.SDK_INT<31||manager(c).canScheduleExactAlarms();}
  static PendingIntent intent(Context c,int index,boolean early){
    String action=early?"com.thabat.PREPARE":"com.thabat.PRAYER";
    return PendingIntent.getBroadcast(c,early?2:1,new Intent(c,PrayerAlarm.class).setAction(action).putExtra("index",index),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  }
  static void schedule(Context c){
    scheduleNext(c,false);
    scheduleNext(c,true);
    scheduleFast(c);
  }
  static void scheduleNext(Context c,boolean early){
    android.content.SharedPreferences p=prefs(c);
    int lead=early?p.getInt("lead",0):0;
    if(!p.getBoolean("enabled",false)||(early&&lead==0)){
      manager(c).cancel(intent(c,0,early));return;
    }
    double lat=Double.parseDouble(p.getString("lat","0")), lon=Double.parseDouble(p.getString("lon","0"));
    ZoneId zone=ZoneId.systemDefault();long now=System.currentTimeMillis();
    for(int n=0;n<3;n++){
      long[] times=PrayerTimes.times(LocalDate.now(zone).plusDays(n),zone,lat,lon,p.getString("method","egypt"),p.getBoolean("hanafi",false));
      for(int i=0;i<5;i++){
        if((p.getInt("mask",31)&(1<<i))==0)continue;
        long at=times[i]-lead*60000L;
        if(at<=now)continue;
        PendingIntent alarm=intent(c,i,early);
        try{if(exact(c)){manager(c).setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm);return;}}catch(SecurityException ignored){}
        manager(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm);return;
      }
    }
  }
  static final String FAST="com.thabat.FAST";
  static PendingIntent fastIntent(Context c,String title,long at){
    Intent i=new Intent(c,PrayerAlarm.class).setAction(FAST).putExtra("title",title).putExtra("at",at);
    return PendingIntent.getBroadcast(c,3,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  }
  static String fastTitle(LocalDate day,ZoneId zone,int mask,int offset,boolean en){
    android.icu.util.IslamicCalendar h=new android.icu.util.IslamicCalendar(android.icu.util.TimeZone.getTimeZone(zone.getId()));
    h.setCalculationType(android.icu.util.IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
    h.setTimeInMillis(day.plusDays(offset).atTime(12,0).atZone(zone).toInstant().toEpochMilli());
    int month=h.get(android.icu.util.Calendar.MONTH)+1, d=h.get(android.icu.util.Calendar.DATE);
    if(month==9||(month==10&&d==1)||(month==12&&d>=10&&d<=13))return "";
    String reason="";
    if((mask&1)!=0&&day.getDayOfWeek()==DayOfWeek.MONDAY)reason=en?"Monday":"الاثنين";
    if((mask&2)!=0&&day.getDayOfWeek()==DayOfWeek.THURSDAY)reason=en?"Thursday":"الخميس";
    if((mask&4)!=0&&d>=13&&d<=15)reason+=(reason.isEmpty()?"":en?", ":"، ")+(en?"one of the White Days":"من الأيام البيض");
    return reason.isEmpty()?"":en?"Tomorrow: "+reason+" · Fasting reminder":"غدًا "+reason+" · تذكير بنيّة الصيام";
  }
  static void scheduleFast(Context c){
    android.content.SharedPreferences p=prefs(c);
    int mask=p.getInt("fasting",0);
    if(mask!=0&&p.getBoolean("enabled",false)){
      ZoneId zone=ZoneId.systemDefault();LocalDate today=LocalDate.now(zone);
      for(int n=0;n<70;n++){
        LocalDate evening=today.plusDays(n);
        String title=fastTitle(evening.plusDays(1),zone,mask,p.getInt("offset",0),p.getBoolean("english",false));
        if(title.isEmpty())continue;
        long at=PrayerTimes.times(evening,zone,Double.parseDouble(p.getString("lat","0")),Double.parseDouble(p.getString("lon","0")),p.getString("method","egypt"),p.getBoolean("hanafi",false))[4]+60000L;
        if(at<=System.currentTimeMillis())continue;
        PendingIntent alarm=fastIntent(c,title,at);
        try{if(exact(c)){manager(c).setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm);return;}}catch(SecurityException ignored){}
        manager(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,alarm);return;
      }
    }
    manager(c).cancel(fastIntent(c,"",0));
  }
  public void onReceive(Context c,Intent message){
    if(!prefs(c).getBoolean("enabled",false))return;
    if(FAST.equals(message.getAction())){
      ZoneId zone=ZoneId.systemDefault();
      LocalDate evening=Instant.ofEpochMilli(message.getLongExtra("at",0)-60000L).atZone(zone).toLocalDate();
      String title=fastTitle(evening.plusDays(1),zone,prefs(c).getInt("fasting",0),prefs(c).getInt("offset",0),prefs(c).getBoolean("english",false));
      if(!title.isEmpty()&&evening.equals(LocalDate.now(zone))&&(Build.VERSION.SDK_INT<33||c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("fasting","تذكير الصيام",NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE);
        nm.notify(30,new Notification.Builder(c,"fasting").setContentTitle(title).setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentIntent(open).setAutoCancel(true).build());
      }
      scheduleFast(c);return;
    }
    int index=message.getIntExtra("index",-1);
    boolean early="com.thabat.PREPARE".equals(message.getAction());
    boolean prayer="com.thabat.PRAYER".equals(message.getAction());
    if((early||prayer) && index>=0 && index<5 && (prefs(c).getInt("mask",31)&(1<<index))!=0 &&
        (Build.VERSION.SDK_INT<33||c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)){
      NotificationManager nm=c.getSystemService(NotificationManager.class);
      
      boolean en=prefs(c).getBoolean("english",false);
      String channelId=en&&early?"prepare_en_v1":early?"prepare_male_v2":"adhan_v1";
      NotificationChannel channel=new NotificationChannel(channelId,early?"الاستعداد للصلاة":"الأذان",NotificationManager.IMPORTANCE_HIGH);
      android.net.Uri sound=android.net.Uri.parse("android.resource://"+c.getPackageName()+"/raw/"+(early?(en?"prepare_en":"prepare_male"):"adhan"));
      channel.setSound(sound,new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION).build());
      nm.createNotificationChannel(channel);
      PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE);
      nm.notify(index+(early?10:0),new Notification.Builder(c,channelId).setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle((en?(early?"Prepare for ":"Time for ")+new String[]{"Fajr","Dhuhr","Asr","Maghrib","Isha"}[index]:(early?"اقترب موعد صلاة ":"حان وقت صلاة ")+names[index])).setContentIntent(open).setAutoCancel(true).build());
    }
    if(early||prayer)scheduleNext(c,early);else schedule(c);
  }
}
