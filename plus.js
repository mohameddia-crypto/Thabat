const reviewCard="<details class=\"card\" style=\"padding:14px;text-align:center\"><summary>المراجعة الشرعية</summary><a style=\"color:inherit;display:block;padding:10px\" lang=\"ar\" href=\"https://www.facebook.com/share/1CS2RzHHjc/\">الشيخ عبدالرحمن الأزهري ↗</a><a style=\"color:inherit\" lang=\"ar\" href=\"https://t.me/mostafa_alkhyat1446\">الشيخ مصطفى الخياط ↗</a></details>";
const L=(a,b)=>S.settings.language==='en'?b:a;
const topics=[
['جوامع الدعاء','Comprehensive',[1,4,6,54,58,74,80,116,124,127,128,144]],
['الهداية والثبات','Guidance',[7,11,24,39,49,51,59,61,69,70,112,131,132]],
['التوبة والمغفرة','Forgiveness',[8,14,19,30,31,37,44,47,48,78,84,85,88,109,145,146,147]],
['الرزق وسداد الدين','Provision and debt',[40,64,89,90,94,102,114,118,123,140]],
['الهم والحزن والكرب','Distress',[27,57,65,66,67,68,140]],
['الشفاء والعافية','Well-being',[62,71,76,124,125,128,138]],
['الحفظ والحماية','Protection',[15,21,29,38,46,55,56,63,75,81,83,91,92,93,95,97,100,110,111,122,136,141]],
['الوالدين','Parents',[23,36,43,48]],['الزوج والذرية','Family',[3,9,22,28,33,42,43,64]],
['العلم النافع','Knowledge',[25,26,50,99,101,102,113,139]],
['صلاح القلب والنفس','Heart and character',[52,53,60,69,77,79,82,96,115,117,120,130,134,135]],
['حسن الخاتمة','A good ending',[20,72,126,142,148]],
['الجنة والنجاة من النار','Paradise and protection from Hell',[4,12,32,34,55,80,98,119,121,133,137,141]],
['أدعية الأنبياء','Prophets',[2,3,9,14,19,20,21,22,23,25,26,27,28,34,35,36,37,38,39,40,42,48]]];
function dailyIndex(){return Math.floor(Date.parse(todayKey())/86400000)%149}
function btn(id,label){return '<button class="btn ghost" data-plus="'+id+'">'+label+'</button>'}
function duaCard(i){
 const [a,r,p,key,latin,en]=duas[i];
 return '<article class="card prayertext"><small>'+L('الدعاء','Dua')+' '+num(i+1)+'</small><p lang="ar" dir="rtl">'+esc(a)+'</p>'+
 (locale()==='en-GB'?'<div class="reading-en" lang="en" dir="ltr"><i>'+esc(latin)+'</i>'+esc(en)+'<small>'+esc(duas[i][6])+'</small></div>':'')+
 btn('fav'+i,(S.fav||[]).includes(i)?'♥':'♡')+btn('wrd'+i,((S.wrd||[]).includes(i)?'✓ ':'+ ')+L('وردي','My wird'))+btn('txt'+i,L('مشاركة','Share'))+btn('img'+i,L('صورة','Image'))+'</article>'
}
function libraryView(){
 openSheet('<h2>'+L('الدعاء من الكتاب والسنة','Dua from the Quran and Sunnah')+'</h2><small>'+L('د. سعيد بن علي بن وهف القحطاني · الطبعة ٢١','Saʿīd al-Qaḥṭānī · 21st edition · Arabic collection')+'</small><details><summary>'+L('آداب الدعاء وأوقات الإجابة','Etiquette and times for dua')+'</summary><p>'+L('ابدأ بحمد الله والصلاة على النبي ﷺ (أبو داود ١٤٨١). وأكثر من الدعاء في السجود (مسلم ٤٨٢) وبين الأذان والإقامة (أبو داود ٥٢١).','Praise Allah and send blessings upon the Prophet ﷺ first (Abu Dawud 1481). Make dua in prostration (Muslim 482) and between the Adhan and Iqamah (Abu Dawud 521).')+'</p></details><label>'+(window.Mobile?L('تذكير يومي اختياري','Optional daily reminder'):L('تذكير أثناء فتح التطبيق','Reminder while the app is open'))+' <input type=time id=duatime value="'+esc(S.duatime||'')+'"></label>'+btn('off',L('إيقاف','Off'))+'<select id=topic>'+[L('ترتيب الكتاب','Book order'),L('المفضلة','Favourites'),L('ورد الدعاء الشخصي','Personal wird'),...topics.map(t=>L(t[0],t[1]))].map(x=>'<option>'+x+'</option>').join('')+'</select><input id=finddua type=search placeholder="'+L('بحث','Search')+'"><div id=results></div>');
 const norm=x=>x.normalize('NFD').replace(/[\u064B-\u065F]/g,'').toLowerCase();
 function list(){let n=$('#topic').selectedIndex,q=norm($('#finddua').value);$('#results').innerHTML=duas.map((d,i)=>(!n||n===1&&S.fav?.includes(i)||n===2&&S.wrd?.includes(i)||topics[n-3]?.[2].includes(i+1))&&norm(d.join(' ')).includes(q)?duaCard(i):'').join('')||L('لا توجد نتائج','No results')}
 $('#finddua').oninput=$('#topic').onchange=list;$('#duatime').onchange=e=>{S.duatime=e.target.value;if(S.duatime&&window.Mobile)Mobile.permission();save();widgetSync()};list()
}
function qibla(){
 const {lat,lng}=S.settings;if(lat==null)return toast(L('حدّد موقعك من الإعدادات','Set your location in Settings'));
 const rad=Math.PI/180,d=(39.826206-lng)*rad,a=lat*rad,b=21.422487*rad;
 const deg=(Math.atan2(Math.sin(d)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d))/rad+360)%360;
 const labels=L(['شمال','شرق','جنوب','غرب'],['N','E','S','W']);
 const ticks=Array.from({length:72},(_,j)=>'<path transform="rotate('+j*5+' 150 150)" d="M150 16v'+(j%6?5:12)+'" stroke="'+(j%6?'#759799':'#eed495')+'" stroke-width="'+(j%6?1:2)+'"/>').join('');
 const cardinal=Array.from({length:12},(_,j)=>{let x=j*Math.PI/6;return '<text x="'+(150+103*Math.sin(x))+'" y="'+(155-103*Math.cos(x))+'" fill="'+(j===0?'#ffad90':j%3?'#b3cdcf':'white')+'" text-anchor="middle" font-size="'+(j%3?10:15)+'">'+(j%3?j*30:labels[j/3])+'</text>'}).join('');
 openSheet('<div class="qpanel"><h2>'+L('اتجاه القبلة','Qibla compass')+'</h2><div>'+L('القبلة من الشمال الحقيقي','Qibla from true north')+' · <b dir=ltr>'+deg.toFixed(1)+'°</b></div><svg id="needle" viewBox="0 0 300 300" dir="ltr" aria-label="Qibla"><circle cx="150" cy="150" r="145" fill="#112f37" stroke="#c5a667" stroke-width="2"/><circle cx="150" cy="150" r="83" stroke="#416367" fill="#143b42"/><g id="roseQ">'+ticks+cardinal+'<path d="M150 30l-5 9h10Z" fill="#ff9f82"/><g transform="rotate('+deg+' 150 150)"><path id="pointerQ" d="M150 87L133 159L150 151L167 159Z" fill="#e7c275"/><path d="M150 214L141 150H159Z" fill="#779599"/><rect x="138" y="56" width="24" height="24" rx="3" fill="#07151a" stroke="#ead293"/><path d="M139 63h22" stroke="#eac66b" stroke-width="3"/></g></g><circle cx="150" cy="150" r="10" fill="#122e33" stroke="#e5c884" stroke-width="3"/><path d="M141 2h18l-9 12Z" fill="#fff"/></svg><strong id="accuracy" role="status"></strong><p>'+L('ضع الهاتف أفقيًا بعيدًا عن المعادن والمغناطيس. استدر حتى تصبح الكعبة عند المثلث العلوي ويتحوّل السهم إلى الأخضر.','Hold your phone flat, away from metal and magnets. Turn until the Kaaba reaches the top marker and the arrow turns green.')+'</p><button class="btn ghost" id="retryQ">'+L('إعادة المحاولة','Restart compass')+'</button></div>');
 let aligned=false,watch,listener;
 const alive=()=>!$('#sheet').hidden&&!!$('#roseQ');
 function stop(){clearTimeout(watch);window.Mobile?.stop();if(listener)for(const name of ['deviceorientationabsolute','deviceorientation'])removeEventListener(name,listener);listener=null}
 window.endCompass=stop;
 window.pointQ=(h,ok,reason)=>{
  if(!alive())return stop();
  clearTimeout(watch);
  const live=Number.isFinite(h),valid=live&&ok,heading=live?(h%360+360)%360:0;
  $('#roseQ').setAttribute('transform','rotate('+(-heading)+' 150 150)');
  const delta=(deg-heading+540)%360-180,match=valid&&Math.abs(delta)<=3;
  $('#pointerQ').setAttribute('fill',match?'#53e69b':'#e7c275');
  if(match&&!aligned)buzz(75);aligned=match;
  const msg=!live?(reason==='wait'?L('جارٍ قراءة المستشعرات…','Reading sensors…'):L('لا توجد قراءة من المستشعر. الشمال ثابت في الأعلى.','No sensor signal. Fixed north-up view.')):
   !valid?(reason==='tilt'?L('ضع الهاتف أفقيًا والشاشة لأعلى','Hold the phone flat, screen up'):reason==='metal'?L('تداخل مغناطيسي محتمل. ابتعد عن المعادن.','Possible magnetic interference. Move away from metal.'):L('الدقة منخفضة. لا تعتمد على السهم الآن.','Low accuracy. Do not rely on the arrow yet.')):
   match?L('أنت باتجاه القبلة تقريبًا','Approximately aligned'):((delta>0?L('استدر يمينًا','Turn right'):L('استدر يسارًا','Turn left'))+' '+Math.round(Math.abs(delta))+'°');
  const status=$('#accuracy');
  if(status.textContent!==msg)status.textContent=msg;
  $('.qpanel p').hidden=!live;
  if(live||reason==='wait')watch=setTimeout(()=>pointQ(null,false),4500)
 };
 async function start(){
  stop();pointQ(null,false,'wait');
  if(window.Mobile)return Mobile.compass(lat,lng);
  if(!window.DeviceOrientationEvent)return;
  try{
   if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return;
   if(!alive())return;
   listener=e=>{
    if(!alive())return stop();
    let h=Number.isFinite(e.webkitCompassHeading)&&e.webkitCompassAccuracy>=0&&e.webkitCompassAccuracy<=15?e.webkitCompassHeading:e.absolute&&Number.isFinite(e.alpha)?360-e.alpha:null;
    if(h!==null)pointQ(h+(screen.orientation?.angle||0),Math.abs(e.beta)<25&&Math.abs(e.gamma)<25,"tilt")
   };
   for(const name of ['deviceorientationabsolute','deviceorientation'])addEventListener(name,listener);
  }catch{}
 }
 $('#retryQ').onclick=start;start()
}
function dailyDhikr(n){
 let a=ADHKAR.find(c=>c.id==='morning').items.slice(-3)[n%3];
 return a.text+' · '+L(a.virtue,englishText(a.virtue))+' · '+L(a.src,englishText(a.src))
}
const site='https://thabat.thabatapp.workers.dev/apps';
function plusRender(){
 let main=$('#app main');if(!main)return;
 let q=btn('q',L('اتجاه القبلة','Qibla')),lib=btn('book',L('الدعاء من الكتاب والسنة','Dua library'));
 if(UI.view==='today')main.insertAdjacentHTML('beforeend','<section class=card>'+lib+'<h3>'+L('دعاء اليوم','Dua of the day')+'</h3>'+duaCard(dailyIndex())+'</section>');
 if(UI.view==='adhkar'&&!UI.cat&&!UI.worship)main.insertAdjacentHTML('afterbegin',lib);
 if(UI.view==='settings')main.insertAdjacentHTML('afterbegin',q.replace('btn ghost','btn ghost q-entry'));
 if(UI.view==='settings')main.insertAdjacentHTML('beforeend','<section class=card><h2>'+L('حول التطبيق','About')+' · 2.4</h2>'+btn('share',L('مشاركة رابط التطبيق','Share app link'))+(window.Mobile?btn('apk',L('مشاركة ملف التطبيق','Share APK'))+btn('check',L('التحقق من التحديثات','Check for updates'))+'<label><input type=checkbox id=autoCheck '+(S.autoCheck===false?'':'checked')+'>'+L('تحقق شهري','Monthly checks')+'</label>':'')+'</section>'+reviewCard);
 if($('#autoCheck'))$('#autoCheck').onchange=e=>{S.autoCheck=e.target.checked;if(S.autoCheck)Mobile.permission();save();widgetSync()};
 widgetSync()
}
function widgetSync(){
 if(!window.Mobile||!S.onboarded)return;
 let actions=JSON.parse(Mobile.drain()),k=todayKey();
 for(let [op,key,date] of actions){if(Object.hasOwn(gardenPhrases,key)){
 if(op==='choose')S.gardenPhrase=key;
 if(op==='tap'||op==='minus')gardenCounts()[key]=Math.max(0,(Number(gardenCounts()[key])||0)+(op==='tap'?1:-1));
 }
 if(op==='log'&&PRAYERS.some(p=>p.id===key)&&!day(date)?.p[key]&&!day(date)?.ex)setStatus(date,key,'ontime')}
 if(actions.length){save();setTimeout(render,0)}
 let now=new Date(),f=widgetSync.k===k+locale()+S.settings.hijriOffset?widgetSync.f:(widgetSync.f=upcomingFasts()),dayN=Math.floor(Date.parse(k)/86400000),id=dayN%99,d=day(k),times=timesFor(k),cat=now.getHours()<15?'morning':'evening';
 const future=(widgetSync.k===k+locale()+S.settings.hijriOffset?widgetSync.days:null)||Array.from({length:32},(_,j)=>{let date=addDays(now,j),n=dayN+j,o=divineNames[n%99];return {dua:duas[n%149][0],names:o[0]+' · '+L(o[1],englishNames[n%99][1]),date:gregText(date)+' · '+hijri(date).text,dhikr:dailyDhikr(n)}})
 widgetSync.k=k+locale()+S.settings.hijriOffset;widgetSync.days=future;
 Mobile.sync(JSON.stringify({en:locale()==='en-GB',auto:S.autoCheck!==false,remind:S.duatime||'',accent:palette(),dateKey:k,future,lat:S.settings.lat,lon:S.settings.lng,method:S.settings.method,hanafi:S.settings.asr==='hanafi',phrases:gardenPhrases,order:Object.keys(gardenPhrases),counts:gardenCounts(),key:gardenKey(),garden:gardenPhrases[gardenKey()],count:gardenCount(),logs:d?.p||{},ex:!!d?.ex,fast:Object.values(f).sort((a,b)=>a-b).map(x=>x.toLocaleDateString(locale(),{weekday:'short',month:'short',day:'numeric'})).join(' · '),quran:(d?.q||0)+' / '+S.settings.quranTarget,adhkar:ADHKAR.filter(c=>['morning','evening'].includes(c.id)).map(c=>englishOr(c.name)+' '+countLabel(categoryCount(d,c))).join('\n')}));
 function englishOr(x){return locale()==='en-GB'?englishText(x):x}
}
function widgetOpen(id){if(!S.onboarded)return;UI.date=todayKey();UI.cat=null;UI.worship=null;UI.view=id==='qibla'?'settings':id==='adhkar'?'adhkar':'today';if(['garden','names'].includes(id))return featureAction(id);render();if(id==='qibla')qibla();if(id==='dua'){openSheet(duaCard(dailyIndex())+btn('book',L('كل الأدعية','All duas')))}if(id==='dhikr'){UI.view='adhkar';UI.cat='morning';render();document.querySelector('#dk-extra'+(Math.floor(Date.parse(todayKey())/86400000)%3))?.scrollIntoView()}if(id==='fast'||id==='quran'){let el=document.querySelector('[data-section='+ (id==='fast'?'fasting':'quran') +']');if(el){el.open=true;el.scrollIntoView()}}}
function shareText(x){if(window.Mobile)return Mobile.text(x);if(navigator.share)return navigator.share({text:x}).catch(()=>{});navigator.clipboard.writeText(x).then(()=>toast(L('تم النسخ','Copied')))}
async function sharePic(i){
 let c=document.createElement('canvas'),g=c.getContext('2d'),lines=[],line='';c.width=1080;g.font='44px serif';
 for(let word of duas[i][0].split(' ')){if(g.measureText(line+' '+word).width>930){lines.push(line);line=''}line+=' '+word}
 lines.push(line);c.height=300+lines.length*80;g.fillStyle='#12344b';g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.direction='rtl';g.fillStyle='#e5c37b';g.font='bold 40px serif';g.fillText('ثبات  ·  الدعاء من الكتاب والسنة',540,90);g.fillStyle='white';g.font='44px serif';lines.forEach((x,n)=>g.fillText(x,540,210+n*80));g.fillStyle='#e5c37b';g.fillText(L('الدعاء رقم ','Dua ')+(i+1),540,c.height-60);
 if(window.Mobile)return Mobile.image(c.toDataURL().split(',')[1]);let file=new File([await new Promise(r=>c.toBlob(r))],'dua.png',{type:'image/png'});if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]});let a=document.createElement('a');a.href=c.toDataURL();a.download=file.name;a.click()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-plus]');if(!b)return;let v=b.dataset.plus,t=v.slice(0,3),i=+v.slice(3);
 if(['wrd','fav'].includes(t)){let arr=S[t]||=[];arr.includes(i)?arr.splice(arr.indexOf(i),1):arr.push(i);save();let el=b.closest('article');if($('#topic')?.selectedIndex===(t==='fav'?1:2)&&el.closest('#results'))$('#topic').onchange();else el.outerHTML=duaCard(i);return}
 if(t==='txt')return shareText(duas[i][0]+L('', '\n'+duas[i][4]+'\n'+duas[i][5]+'\n'+duas[i][6]));
 if(t==='img')return sharePic(i);
 if(v==='off'){S.duatime='';$('#duatime').value='';save();widgetSync();return}
 if(v==='share')return shareText(L('تطبيق ثبات لمتابعة الصلاة والذكر والدعاء','Thabat · Prayer times, adhkar and dua')+'\n'+site);
 if(v==='apk')Mobile.apk();if(v==='check')Mobile.check();if(v==='book')libraryView();if(v==='q')qibla();
});
setInterval(()=>{if(!window.Mobile&&S.duatime&&new Date().toTimeString().slice(0,5)===S.duatime&&S.lastDua!==todayKey()){S.lastDua=todayKey();save();toast(L('حان وقت الدعاء','Time for dua'))}},20000)
