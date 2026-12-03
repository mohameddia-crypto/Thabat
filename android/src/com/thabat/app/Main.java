package com.thabat.app;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.net.URLConnection;
import java.nio.charset.StandardCharsets;
public class Main extends Activity {
  static final String HOME="https://appassets.androidplatform.net/";
  WebView web;
  ValueCallback<Uri[]> chooser;
  GeolocationPermissions.Callback geo; String geoOrigin,saveText;
  public void onCreate(Bundle b){
    super.onCreate(b);web=new WebView(this);setContentView(web);
    if(Build.VERSION.SDK_INT>=30)web.setOnApplyWindowInsetsListener((v,insets)->{
      android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.displayCutout());
      v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;
    });
    WebSettings cfg=web.getSettings();cfg.setJavaScriptEnabled(true);cfg.setDomStorageEnabled(true);
    cfg.setAllowFileAccess(false);cfg.setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !r.getUrl().toString().equals(HOME+"index.html");}
      public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
        String url=r.getUrl().toString();
        if(url.startsWith(HOME)){
          String file=r.getUrl().getPath().substring(1);
          if(file.matches("(icons/)?[a-zA-Z0-9_.-]+")&&!file.contains(".."))try{
            String type=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":file.endsWith(".webmanifest")?"application/manifest+json":URLConnection.guessContentTypeFromName(file);
            return new WebResourceResponse(type,"UTF-8",getAssets().open(file));
          }catch(IOException ignored){}
        }
        return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
      }
    });
    web.setWebChromeClient(new WebChromeClient(){
      public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
        if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;
        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),3);return true;
      }
      public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback cb){
        if(!origin.equals("https://appassets.androidplatform.net")){cb.invoke(origin,false,false);return;}
        if(checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED){cb.invoke(origin,true,false);return;}
        geo=cb;geoOrigin=origin;requestPermissions(new String[]{android.Manifest.permission.ACCESS_COARSE_LOCATION},2);
      }
    });
    web.addJavascriptInterface(new Bridge(),"ThabatAndroid");web.loadUrl(HOME+"index.html");
  }
  private void immersive() {
    Window window = getWindow();
    if (Build.VERSION.SDK_INT >= 30) {
      window.setDecorFitsSystemWindows(false);
      WindowInsetsController controller = window.getInsetsController();
      if (controller != null) {
        controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsets.Type.systemBars());
      }
    } else {
      window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
          View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
          View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
          View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }
  @Override public void onWindowFocusChanged(boolean focused) {
    super.onWindowFocusChanged(focused);
    if (!focused) return;
    immersive();
    if (PrayerAlarm.prefs(this).getBoolean("askedStartupPermissions", false)) return;
    java.util.ArrayList<String> missing = new java.util.ArrayList<>();
    if (checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED)
      {missing.add(android.Manifest.permission.ACCESS_COARSE_LOCATION);missing.add(android.Manifest.permission.ACCESS_FINE_LOCATION);}
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
      missing.add(android.Manifest.permission.POST_NOTIFICATIONS);
    PrayerAlarm.prefs(this).edit().putBoolean("askedStartupPermissions", true).apply();
    if (!missing.isEmpty()) requestPermissions(missing.toArray(new String[0]), 5);
  }
  void update(){web.evaluateJavascript("if(typeof render==='function')render()",null);}
  boolean notifications(){return getSystemService(NotificationManager.class).areNotificationsEnabled();}
  private final Handler locationHandler=new Handler(Looper.getMainLooper());
  private android.location.LocationListener fixListener;
  private Runnable fixTimeout;
  private int locationRequest;
  private void stopFix(){
    if(fixTimeout!=null)locationHandler.removeCallbacks(fixTimeout);
    if(fixListener!=null)getSystemService(android.location.LocationManager.class).removeUpdates(fixListener);
    fixListener=null;
  }
  private void finishFix(android.location.Location fix,String status){
    stopFix();
    String coords=fix==null?"null,null":Double.toString(fix.getLatitude())+","+Double.toString(fix.getLongitude());
    web.evaluateJavascript("receiveFix("+locationRequest+",'"+status+"',"+coords+")",null);
  }
  private void locate(int request,boolean ask){
    stopFix();locationRequest=request;
    boolean fine=checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED;
    if(!fine && checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED){
      if(ask)requestPermissions(new String[]{android.Manifest.permission.ACCESS_COARSE_LOCATION,android.Manifest.permission.ACCESS_FINE_LOCATION},7);
      else finishFix(null,"permission");return;
    }
    android.location.LocationManager manager=getSystemService(android.location.LocationManager.class);
    fixListener=new android.location.LocationListener(){
      public void onLocationChanged(android.location.Location fix){if(this==fixListener)finishFix(fix,"ok");}
      public void onProviderEnabled(String name){}
      public void onProviderDisabled(String name){}
      public void onStatusChanged(String name,int state,Bundle extras){}
    };
    boolean active=false;
    android.location.Location latest=null;
    for(String provider: new String[]{"network","fused","gps"}){
      if(provider.equals("gps")&&!fine)continue;
      try{
        if(!manager.isProviderEnabled(provider))continue;
        android.location.Location last=manager.getLastKnownLocation(provider);
        if(last!=null&&(latest==null||last.getElapsedRealtimeNanos()>latest.getElapsedRealtimeNanos()))latest=last;
        manager.requestLocationUpdates(provider,0,0,fixListener,Looper.getMainLooper());active=true;
      }catch(IllegalArgumentException|SecurityException ignored){}
    }
    if(latest!=null && SystemClock.elapsedRealtimeNanos()-latest.getElapsedRealtimeNanos()<300000000000L){finishFix(latest,"ok");return;}
    if(!active){finishFix(null,"unavailable");return;}
    fixTimeout=()->finishFix(null,"timeout");locationHandler.postDelayed(fixTimeout,25000);
  }
  private android.media.MediaPlayer preview;
  private void stopPreview(){if(preview!=null){preview.release();preview=null;}}
  @Override protected void onPause(){stopPreview();super.onPause();}
  @Override protected void onDestroy(){stopPreview();stopFix();super.onDestroy();}
  class Bridge {
    @JavascriptInterface public void previewAdhan(int sound){runOnUiThread(()->{
      if(preview!=null){stopPreview();return;}
      int resource=getResources().getIdentifier("adhan","raw",getPackageName());
      preview=android.media.MediaPlayer.create(Main.this,resource);
      if(preview!=null){preview.setOnCompletionListener(player->stopPreview());preview.start();}
    });}
    @JavascriptInterface public void locate(int request){runOnUiThread(()->Main.this.locate(request,true));}

    @JavascriptInterface public boolean enabled(){return PrayerAlarm.prefs(Main.this).getBoolean("enabled",false);}
    @JavascriptInterface public boolean precise(){return PrayerAlarm.exact(Main.this);}
    @JavascriptInterface public boolean allowed(){return notifications();}
    @JavascriptInterface public void configure(double lat,double lon,String method,boolean hanafi,int lead,int mask,int sound,int fasting,int offset,boolean english){
      if(!Double.isFinite(lat)||!Double.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return;
      PrayerAlarm.prefs(Main.this).edit().putString("lat",String.valueOf(lat)).putString("lon",String.valueOf(lon)).putString("method",method).putInt("fasting",fasting&7).putInt("offset",Math.max(-2,Math.min(2,offset))).putInt("mask",mask&31).putBoolean("english",english).putInt("lead",Math.max(0,Math.min(60,lead))).putBoolean("hanafi",hanafi).apply();
      PrayerAlarm.schedule(Main.this);
    }
    @JavascriptInterface public void toggle(){runOnUiThread(()->{
      boolean enable=!enabled();PrayerAlarm.prefs(Main.this).edit().putBoolean("enabled",enable).apply();
      PrayerAlarm.schedule(Main.this);
      if(enable&&Build.VERSION.SDK_INT>=33&&!notifications())requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},1);
      update();
    });}
    @JavascriptInterface public void alarmAccess(){runOnUiThread(()->{if(Build.VERSION.SDK_INT>=31&&!PrayerAlarm.exact(Main.this))startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName())));});}
    @JavascriptInterface public void notificationSettings(){runOnUiThread(()->startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName())));}
    @JavascriptInterface public void backup(String json){runOnUiThread(()->{saveText=json;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE,"thabat-backup.json"),4);});}
    @JavascriptInterface public void color(String hex){if(hex.matches("#[a-fA-F0-9]{6}"))runOnUiThread(()->{int value=Color.parseColor(hex);web.setBackgroundColor(value);getWindow().setStatusBarColor(value);getWindow().setNavigationBarColor(value);});}
  }
  public void onRequestPermissionsResult(int request,String[] perms,int[] results){super.onRequestPermissionsResult(request,perms,results);
    if(request==7)locate(locationRequest,false);
    if(request==2&&geo!=null){geo.invoke(geoOrigin,results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED,false);geo=null;}
    update();
  }
  protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);
    Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
    if(req==3&&chooser!=null){chooser.onReceiveValue(uri==null?null:new Uri[]{uri});chooser=null;}
    if(req==4&&uri!=null&&saveText!=null)try(OutputStream out=getContentResolver().openOutputStream(uri)){out.write(saveText.getBytes(StandardCharsets.UTF_8));web.evaluateJavascript("S.lastBackup=Date.now();save();render();",null);}catch(IOException e){android.widget.Toast.makeText(this,"تعذّر حفظ النسخة",0).show();}
    if(req==4)saveText=null;
  }
  protected void onResume(){super.onResume();PrayerAlarm.schedule(this);if(web!=null)update();}
}
