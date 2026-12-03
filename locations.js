'use strict';
let locationSerial=0;
function saveLocation(lat,lon,name){
  locationSerial++;
  Object.assign(S.settings,{lat,lng:lon,city:name});
  save();render();scheduleReminders();refreshPush();toast('تم حفظ الموقع');
}
function receiveFix(request,status,lat,lon){
  if(request!==locationSerial)return;
  if(status==='ok'&&Number.isFinite(lat)&&Number.isFinite(lon))return saveLocation(+lat.toFixed(4),+lon.toFixed(4),'');
  const messages={permission:'يحتاج ثبات إلى إذن الموقع.',timeout:'لم تصل إشارة الموقع في الوقت المحدد.',unavailable:'الموقع غير متاح الآن. تأكد من تشغيل الموقع على الهاتف.'};
  openCitySearch(messages[status]||messages.unavailable);
}
function useGeo(){
  const request=++locationSerial;toast('جارٍ تحديد الموقع…');
  if(nativeApp)return window.ThabatAndroid.locate(request);
  if(!navigator.geolocation)return receiveFix(request,'unavailable');
  navigator.geolocation.getCurrentPosition(p=>receiveFix(request,'ok',p.coords.latitude,p.coords.longitude),
    e=>receiveFix(request,({1:'permission',2:'unavailable',3:'timeout'})[e.code]),{timeout:25000,maximumAge:300000});
}
function parseCoordinate(s){
  const cleaned=s.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٫,]/,'.').replace('−','-');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(cleaned)?Number(cleaned):NaN;
}
function saveCoordinates(){
  const lat=parseCoordinate($('#loclat').value),lon=parseCoordinate($('#loclon').value);
  if(!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180)return toast('تحقق من خط العرض (±٩٠) وخط الطول (±١٨٠)');
  closeSheet();saveLocation(lat,lon,'إحداثيات مخصصة');
}
function openCitySearch(message=''){
  openSheet('<h3>اختيار الموقع</h3>'+ (message?'<p>'+esc(message)+'</p>':'')+
    '<label class="field">ابحث عن المدينة بالعربية أو الإنجليزية<input id="locquery" type="search"></label><div id="locmatches"></div><details><summary>إدخال الإحداثيات يدويًا</summary><label class="field">خط العرض<input id="loclat" dir="ltr" placeholder="30.0444"></label><label class="field">خط الطول<input id="loclon" dir="ltr" placeholder="31.2357"></label>'+actionButton('save-coordinates','حفظ الموقع')+'</details><small>بيانات المدن: GeoNames · CC BY 4.0</small>');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase().trim();
  $('#locquery').oninput=e=>{
    const q=norm(e.target.value), out=$('#locmatches');out.innerHTML='';
    if(q.length<2)return;
    const matches=[];
    for(const [i,row] of worldCities.entries()){
      const names=row.slice(0,3).map(norm);
      if(names.some(n=>n.includes(q)))matches.push([names.includes(q)?0:names.some(n=>n.startsWith(q))?1:2,i]);
    }
    matches.sort((a,b)=>a[0]-b[0]);
    out.innerHTML=matches.slice(0,20).map(([,i])=>{const [n,,ar,cc]=worldCities[i];return '<button class="btn block" data-act="world-city" data-v="'+i+'">'+esc(ar||n)+' · '+esc(cc)+'</button>';}).join('')||'<p>لم نعثر على المدينة. يمكنك إدخال إحداثياتها أدناه.</p>';
  };
}
