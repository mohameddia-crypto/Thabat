package com.thabat.app;
import java.time.*;
import static java.lang.Math.*;
final class PrayerTimes {
  static double mod(double n,double base){return n-base*floor(n/base);}
  static double sinD(double d){return sin(toRadians(d));}
  static double cosD(double d){return cos(toRadians(d));}
  static double[] sun(double jd){
    double d=jd-2451545, g=mod(357.529+.98560028*d,360), q=mod(280.459+.98564736*d,360);
    double l=mod(q+1.915*sinD(g)+.020*sinD(2*g),360), e=23.439-.00000036*d;
    double ra=toDegrees(atan2(cosD(e)*sinD(l),cosD(l)))/15;
    return new double[]{toDegrees(asin(sinD(e)*sinD(l))),q/15-mod(ra,24)};
  }
  static double hour(double jd,double lat,double guess,double angle,boolean morning){
    double[] pos=sun(jd+guess/24);
    double arc=toDegrees(acos((-sinD(angle)-sinD(pos[0])*sinD(lat))/(cosD(pos[0])*cosD(lat))))/15;
    return mod(12-pos[1],24)+(morning?-arc:arc);
  }
  static long[] times(LocalDate day,ZoneId zone,double lat,double lon,String method,boolean hanafi){
    double fajr=19.5,isha=17.5;
    switch(method){case "makkah":fajr=18.5;break;case "mwl":fajr=18;isha=17;break;case "karachi":fajr=isha=18;break;case "isna":fajr=isha=15;}
    double jd=2440587.5+day.toEpochDay()-lon/360;
    double f=5,r=6,z=12,a=13,m=18,i=18;
    for(int pass=0;pass<2;pass++){
      f=hour(jd,lat,f,fajr,true);r=hour(jd,lat,r,.833,true);
      z=mod(12-sun(jd+z/24)[1],24);
      double angle=-toDegrees(atan(1/((hanafi?2:1)+tan(toRadians(abs(lat-sun(jd+a/24)[0]))))));
      a=hour(jd,lat,a,angle,false);m=hour(jd,lat,m,.833,false);
      i=method.equals("makkah")?m+1.5:hour(jd,lat,i,isha,false);
    }
    double night=24-(m-r);
    if(Double.isNaN(f))f=r-night*fajr/60;
    if(Double.isNaN(i))i=m+night*isha/60;
    double[] hours={f,z+1.0/60,a,m,i};long[] result=new long[5];
    double offset=day.atStartOfDay(zone).getOffset().getTotalSeconds()/3600.0-lon/15;
    for(int k=0;k<5;k++){
      if(Double.isFinite(hours[k]))result[k]=day.atStartOfDay().plusMinutes(round(mod(hours[k]+offset,24)*60)).atZone(zone).toInstant().toEpochMilli();
    }
    return result;
  }
}
