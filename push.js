'use strict';
const deviceKey='thabat.push.device', api='api/reminders';
let pushBusy=false;
function pushActive(){return !!localStorage.getItem(deviceKey);}
function prayerSchedule(){
  const events=[], now=new Date();
  for(let i=0;i<35;i++){
    const date=addDays(now,i), k=keyOf(date), t=timesFor(k);
    if(!t) break;
    const fast=fastingReminder(date,t);
    if(fast&&fast.at>Date.now())events.push({at:fast.at,prayer:"fast",title:fast.title});
    for(const p of alertPrayers()){
      const at=new Date(date); at.setHours(0,Math.round(t[p.id]*60),0,0);
      const early=+at-leadMinutes()*60000;
      if(leadMinutes()&&early>Date.now())events.push({at:early,prayer:p.id,early:true});
      if(+at>Date.now()) events.push({at:+at,prayer:p.id});
    }
  }
  for(const event of events)event.language=S.settings.language==="en"?"en":"ar";
  return events.sort((a,b)=>a.at-b.at);
}
async function syncPush(sub,token){
  const events=prayerSchedule();
  if(!events.length) throw Error();
  const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,subscription:sub.toJSON(),events})});
  if(!r.ok) throw Error();
}
async function disableDevicePush(){
  const token=localStorage.getItem(deviceKey);
  localStorage.removeItem(deviceKey);
  try{
    const reg=await navigator.serviceWorker.getRegistration();
    const sub=await reg?.pushManager.getSubscription();
    if(sub) await sub.unsubscribe();
    await fetch(api,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});
  }catch{toast('للتحقق من إيقاف التنبيهات، راجع أذونات الإشعارات في المتصفح');}
}
async function togglePush(){
  if(pushBusy) return;
  pushBusy=true;
  try{
    if(!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return toast('التنبيهات غير متاحة هنا. على آيفون افتح ثبات من الشاشة الرئيسية.');
    if(!pushActive() && S.settings.lat==null) return toast('اختر المدينة أولًا');
    if(!pushActive() && await Notification.requestPermission()!=='granted') return toast('يلزم السماح بالإشعارات من إعدادات الجهاز');
    const reg=await navigator.serviceWorker.getRegistration();
    if(!reg?.active) throw Error();
    let sub=await reg.pushManager.getSubscription();
    if(pushActive()){
      if(sub && !await sub.unsubscribe()) throw Error();
      const token=localStorage.getItem(deviceKey);
      localStorage.removeItem(deviceKey);
      fetch(api,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})}).catch(()=>{});
    }else{
      const response=await fetch(api,{cache:'no-store'});
      if(!response.ok) throw Error();
      const {publicKey}=await response.json();
      const bytes=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
      sub=sub || await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
      const token=crypto.randomUUID();
      try{await syncPush(sub,token);}catch(err){await sub.unsubscribe();throw err;}
      localStorage.setItem(deviceKey,token);
    }
    scheduleReminders(); render(); toast(pushActive()?'تم تفعيل التنبيهات لمدة ٣٥ يومًا وتتجدد عند فتح التطبيق':'تم إيقاف تنبيهات الإغلاق');
  }catch{toast('تعذّر الاتصال بخدمة التنبيهات. تحقق من الاتصال وتفعيل الخدمة على الخادم.');}
  finally{pushBusy=false;}
}
async function refreshPush(){
  if(!pushActive() || pushBusy) return;
  try{
    const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription();
    if(!sub){localStorage.removeItem(deviceKey);render();return;}
    await syncPush(sub,localStorage.getItem(deviceKey));
  }catch{toast('تعذّر تحديث جدول التنبيهات؛ سيُعاد عند فتح التطبيق');}
}
