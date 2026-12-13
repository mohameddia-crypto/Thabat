'use strict';
const calendarStateKey='thabat.calendar.v1';
const nativeApp=typeof window.ThabatAndroid!=='undefined';
const applePhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function calendarState(){
  try {const saved=JSON.parse(localStorage.getItem(calendarStateKey));if(saved?.first)return saved;}catch{}
  const now=new Date(), first=keyOf(new Date(now.getFullYear(),now.getMonth(),27));
  const state={first,covered:''};persistCalendar(state);return state;
}
function persistCalendar(state){localStorage.setItem(calendarStateKey,JSON.stringify(state));}
function targetMonth(now){return keyOf(new Date(now.getFullYear(),now.getMonth()+(now.getDate()>=27?1:0),1)).slice(0,7);}
function renewalDue(now,state){return keyOf(now)>=state.first && (state.covered||'')<targetMonth(now);}
function stamp(d){return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
function icsFile(lines){
  // Fold on code point boundaries, counting UTF-8 bytes including the continuation space.
  const enc=new TextEncoder(), out=[];
  for(const line of lines){let part='',size=0;for(const ch of line){const n=enc.encode(ch).length;if(size+n>75){out.push(part);part=' ';size=1;}part+=ch;size+=n;}out.push(part);}
  return out.join('\r\n')+'\r\n';
}
function prayerCalendar(now){
  const last=new Date(now.getFullYear(),now.getMonth()+(now.getDate()>=27?2:1),0);
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thabat//Prayer calendar//AR','CALSCALE:GREGORIAN','X-WR-CALNAME:ثبات'];
  let count=0;
  for(let day=parseKey(keyOf(now));day<=last;day=addDays(day,1)){
    const times=timesFor(keyOf(day));if(!times)break;
    const fast=fastingReminder(day,times);
    if(fast&&fast.at>+now){
      lines.push('BEGIN:VEVENT','UID:'+keyOf(day)+'-fast@thabat.local','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(new Date(fast.at)),'DTEND:'+stamp(new Date(fast.at+60000)),'SUMMARY:'+fast.title,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+fast.title,'END:VALARM','END:VEVENT');count++;
    }
    for(const p of alertPrayers()){
      if(!Number.isFinite(times[p.id]))continue;
      const date=new Date(day);date.setHours(0,Math.round(times[p.id]*60),0,0);if(date<=now)continue;
      const title=S.settings.language==='en'?englishText(prayerName(p,keyOf(day)))+' prayer':'صلاة '+prayerName(p,keyOf(day));
      lines.push('BEGIN:VEVENT','UID:'+keyOf(day)+'-'+p.id+'@thabat.local','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(date),'DTEND:'+stamp(new Date(+date+60000)),'SUMMARY:'+title,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+title,'END:VALARM',...(leadMinutes()?['BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT'+leadMinutes()+'M','DESCRIPTION:'+(S.settings.language==='en'?'Prepare for '+englishText(prayerName(p,keyOf(day))):'استعدّ لصلاة '+prayerName(p,keyOf(day))),'END:VALARM']:[]),'END:VEVENT');count++;
    }
  }
  lines.push('END:VCALENDAR');return count?icsFile(lines):null;
}
function exportButton(){return actionButton('calendar-export','تصدير مواقيت الصلاة إلى التقويم');}
function calendarPanel(){
  if(nativeApp)return '';
  calendarState();
  return '<section class="card"><h2>تقويم الصلاة</h2><p>من يوم ٢٧ يشمل التصدير الشهر الميلادي القادم. بعد التصدير أضف الأحداث إلى التقويم واسمح بتنبيهاته.</p>'+exportButton()+(applePhone?'<p>للتذكير اليومي الساعة ٩ صباحًا حتى التصدير، اشترك مرة واحدة وفعّل تنبيهات التقويم.</p>'+actionButton('calendar-subscribe','اشتراك تذكير التصدير'):'')+'</section>';
}
function showCalendarNudge(){
  if(applePhone && renewalDue(new Date(),calendarState()))document.querySelector('main')?.insertAdjacentHTML('afterbegin','<section class="card"><strong>حان موعد تصدير مواقيت الصلاة</strong><div>'+exportButton()+'</div></section>');
}
async function updateFeed(state){
  if(!state.secret)return;
  const response=await fetch('api/calendar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:state.secret,first:state.first,covered:state.covered,language:S.settings.language,zone:Intl.DateTimeFormat().resolvedOptions().timeZone})});
  if(!response.ok)throw Error();
  const data=await response.json();if(!/^[a-f0-9]{64}$/.test(data.id))throw Error();return data.id;
}
async function subscribeRenewal(){
  const state=calendarState();if(!state.secret){state.secret=crypto.randomUUID()+crypto.randomUUID();persistCalendar(state);}
  try{const id=await updateFeed(state);const url=new URL('api/calendar/'+id+'.ics',location.href);url.protocol='webcal:';location.href=url.href;}
  catch{toast('خدمة الاشتراك غير متاحة على هذا الموقع. يبقى تذكير التصدير داخل ثبات مفعّلًا.');}
}
async function exportCalendar(){
  if(S.settings.lat==null)return toast('اختر المدينة أولًا من الإعدادات');
  const now=new Date(), text=prayerCalendar(now);if(!text)return toast('لا توجد مواقيت متاحة للتصدير');
  const name='thabat-'+targetMonth(now)+'.ics', file=new File([text],name,{type:'text/calendar'});
  try{
    if(applePhone && navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},30000);}
  }catch(e){if(e.name!=='AbortError')toast('تعذّر تصدير التقويم');return;}
  const state=calendarState();state.covered=targetMonth(now);persistCalendar(state);render();
  try{await updateFeed(state);toast('تم التصدير. أكمل إضافة الأحداث في تطبيق التقويم.');}
  catch{toast('تم التصدير. افتح ثبات عند الاتصال لتحديث تذكيرات التقويم.');}
}
function nativeControls(){
  const a=window.ThabatAndroid;
  return actionButton('android-toggle',a.enabled()?'إيقاف تنبيهات الصلاة':'تفعيل تنبيهات الصلاة')+
    (a.enabled()&&!a.allowed()?actionButton('android-notifications','السماح بإشعارات ثبات'):'')+
    (a.enabled()&&!a.precise()?actionButton('android-exact','السماح بالتنبيه في الموعد الدقيق'):'');
}
function syncNative(){if(nativeApp && S.settings.lat!=null)window.ThabatAndroid.configure(S.settings.lat,S.settings.lng,S.settings.method,S.settings.asr==='hanafi',leadMinutes(),alertPrayers().reduce((mask,p)=>mask|(1<<PRAYERS.indexOf(p)),0),S.settings.shortAzan?2:1,S.settings.sections.fasting?(Number(fastPlan().monday)+2*Number(fastPlan().thursday)+4*Number(fastPlan().three)):0,Number(S.settings.hijriOffset)||0,S.settings.language==="en");}
