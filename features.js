'use strict';
const palettes = { blue:'أزرق', rose:'وردي', green:'أخضر' };
const sections = { sunnah:'السنن الرواتب والنوافل', adhkar:'أذكار اليوم', fasting:'الصيام', friday:'سنن يوم الجمعة', quran:'وِرد القرآن' };
const opened = new Set();
function palette() { return S.settings.accent || ({male:'blue',female:'rose'}[S.settings.gender]) || 'green'; }
function swatches() {
  return '<fieldset class="swatches"><legend>لون ثبات</legend>' + Object.entries(palettes).map(([id,name]) =>
    `<button data-act="accent" data-v="${id}" aria-pressed="${palette()===id}"><i class="dot ${id}"></i>${name}</button>`).join('') + '</fieldset>';
}
function actionButton(action, label) {
  return `<button class="btn ghost" data-act="${action}">${label}</button>`;
}
function enhanceToday() {
  const main = document.querySelector('main'), k = UI.date, d = day(k);
  const first = main.querySelector('.card');
  for (const card of Array.from(main.querySelectorAll('section'))) {
    const title = card.querySelector('h2')?.textContent;
    const id = Object.keys(sections).find(key => sections[key] === title);
    if (!id) continue;
    if (id === 'quran') card.insertAdjacentHTML('beforeend', actionButton('bookmark', S.settings.bookmark ? 'آخر موضع قراءة · ' + esc(S.settings.bookmark) : 'حفظ آخر موضع قراءة'));
    const panel = document.createElement('details');
    panel.dataset.section=id;panel.className = 'card fold'; panel.open = opened.has(id);
    const summary = document.createElement('summary');
    const count = card.querySelector('.pill')?.textContent;
    summary.textContent = title + (id==='sunnah' && count ? ' · '+count : id==='quran' ? ' · '+num(d?.q||0)+' / '+num(S.settings.quranTarget) : '');
    panel.append(summary); card.before(panel);
    while(card.firstChild) panel.append(card.firstChild);
    card.remove(); panel.querySelector('h2')?.remove();
    panel.addEventListener('toggle',()=>{if(panel.isConnected) panel.open ? opened.add(id) : opened.delete(id);});
    if(id===S.settings.pin && first?.isConnected) first.before(panel);
  }
  const ex = main.querySelector('.excused');
  if(ex) ex.insertAdjacentHTML('beforeend', actionButton('range','تحديد فترة'));
  if(k===todayKey() && !(d?.ex && !male())) {
    const t=timesFor(k), now=new Date(), hour=now.getHours()+now.getMinutes()/60;
    const p=t && PRAYERS.filter(x=>t[x.id]<=hour).pop();
    if(p) main.insertAdjacentHTML('afterbegin', `<section class="card quick"><strong>${prayerName(p,k)}</strong>${actionButton('quick',d?.p[p.id]?'تعديل التسجيل':'تسجيل الصلاة')}</section>`);
  }
  const r=S.resume, c=r && ADHKAR.find(x=>x.id===r.cat);
  if(S.settings.sections.adhkar && r?.date===k && c && !(c.perPrayer && d?.ex && !male()))
    main.insertAdjacentHTML('afterbegin',actionButton('resume','متابعة '+esc(c.name)));
  if(k===todayKey() && S.settings.backupReminder && Date.now()-(S.lastBackup || parseKey(S.start).getTime())>=30*86400000)
    main.insertAdjacentHTML('beforeend',actionButton('export','حان موعد النسخة الاحتياطية · حفظ نسخة'));
}
function showRange() {
  const field=(id,label,value)=>`<label class="field">${label}<input type="date" id="${id}" min="${esc(S.start)}" max="${todayKey()}" value="${value}"></label>`;
  openSheet('<h3>تحديد أيام العذر</h3>'+field('rangeStart','من',UI.date)+field('rangeEnd','إلى (اختياري، حتى اليوم)','')+actionButton('preview-range','معاينة'));
}
function previewRange() {
  const start=$('#rangeStart').value, end=$('#rangeEnd').value || todayKey();
  if(!start || start<S.start || start>end || end>todayKey()) return toast('تحققي من تاريخ البداية والنهاية');
  UI.range=rangeKeys(parseKey(start),parseKey(end)).filter(k=>!day(k)?.ex);
  const fast=UI.range.filter(k=>hijri(parseKey(k)).m===9 && !day(k)?.exR).length;
  const missed=UI.range.reduce((n,k)=>n+Object.values(day(k)?.p||{}).filter(v=>v==='missed').length,0);
  openSheet(`<h3>مراجعة الفترة</h3><p>${esc(start)} — ${esc(end)}</p><p>أيام جديدة: ${num(UI.range.length)} · تضاف إلى قضاء الصيام: ${num(fast)} · تسجيلات الصلاة الفائتة المستبعدة من القضاء: ${num(missed)}.</p><p>سيُلغى تسجيل الصيام لهذه الأيام. يمكنك تعديل كل يوم لاحقًا.</p>`+actionButton('apply-range','تأكيد الفترة'));
}
function featureAction(act,v) {
  switch(act) {
    case 'garden': case 'names': UI.view='adhkar'; UI.cat=null; UI.worship=act; render(); window.scrollTo(0,0); return true;
    case 'worship-back': UI.worship=null; render(); return true;
    case 'garden-tap': gardenCounts()[gardenKey()]=gardenCount()+1; break;
    case 'garden-reset': openSheet('<h3>تصفير عدّ «'+gardenPhrases[gardenKey()]+'»؟</h3>'+actionButton('garden-confirm','تصفير هذا الذكر'));return true;
    case 'garden-confirm': gardenCounts()[gardenKey()]=0; closeSheet();break;
    case 'adhan-preview': if(nativeApp)window.ThabatAndroid.previewAdhan(S.settings.shortAzan?2:1);return true;
    case 'accent': S.settings.accent=v; break;
    case 'quick': {
      const t=timesFor(UI.date), now=new Date(), p=PRAYERS.filter(x=>t[x.id]<=now.getHours()+now.getMinutes()/60).pop();
      if(p) openSheet('<h3>'+prayerName(p,UI.date)+'</h3><div class="chips">'+statuses().map(s=>`<button class="chip ${day(UI.date)?.p[p.id]===s.id?'on':''}" data-act="quick-status" data-p="${p.id}" data-v="${s.id}">${s.short}</button>`).join('')+'</div>'); return true;
    }
    case 'quick-status': setStatus(UI.date,document.querySelector('#sheet [data-p]').dataset.p,v); closeSheet(); break;
    case 'bookmark': openSheet('<h3>آخر موضع قراءة</h3><label class="field">السورة والآية أو رقم الصفحة<input id="mark" maxlength="80" placeholder="مثال: البقرة، الآية ٢٥" value="'+esc(S.settings.bookmark||'')+'"></label>'+actionButton('save-mark','حفظ')); return true;
    case 'save-mark': S.settings.bookmark=$('#mark').value.trim(); closeSheet(); break;
    case 'range': showRange(); return true;
    case 'preview-range': previewRange(); return true;
    case 'apply-range': for(const k of UI.range||[]) if(!day(k)?.ex) setExcused(k); UI.range=null; closeSheet(); break;
    case 'resume': { const r=S.resume; UI.view='adhkar'; UI.cat=r.cat; UI.apPrayer=r.prayer; render(); document.getElementById('dk-'+r.item)?.scrollIntoView({block:'center'}); return true; }
    case 'backup-reminder': S.settings.backupReminder=!S.settings.backupReminder; break;
    case 'push-toggle': togglePush(); return true;
    default: return false;
  }
  save(); render(); return true;
}

const gardenPhrases={
  subhan:'سبحان الله',hamd:'الحمد لله',azim:'سبحان الله العظيم',bihamd:'سبحان الله وبحمده',
  tahlil:'لا إله إلا الله',takbir:'الله أكبر',istighfar:'أستغفر الله وأتوب إليه',
  hawqala:'لا حول ولا قوة إلا بالله',salawat:'اللهم صلّ وسلّم على نبينا محمد',
  fullTahlil:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير'
};
function gardenKey(){return Object.hasOwn(gardenPhrases,S.gardenPhrase)?S.gardenPhrase:'subhan';}
function gardenCounts(){return S.gardenCounts ||= {subhan:Number(S.tasbih)||0};}
function gardenCount(){return Number(gardenCounts()[gardenKey()])||0;}
function gardenLayers(count) {
  const opacity=(value)=>Math.max(0,Math.min(1,value));
  return '<div aria-hidden="true" class="land'+(count>100?' rainfall':'')+'"><i style="opacity:'+opacity(count/33)+'"></i><i style="opacity:'+opacity((count-33)/67)+'"></i></div>';
}
function worshipView(kind) {
  const back=actionButton('worship-back','→ الأذكار');
  if(kind==='names') return back+'<h2>أسماء الله الحسنى</h2><div class="name-grid">'+divineNames.map(([name,meaning],i)=>
    '<article class="name-card" style="--pos:'+((i*37)%100)+'%;--hue:'+((i%7)*12-20)+'deg"><h3 lang="ar" dir="rtl">'+name+'</h3><p>'+(S.settings.language==='en'?esc(englishNames[i][0])+'<br>'+esc(englishNames[i][1]):meaning)+'</p></article>').join('')+'</div>';
  const n=gardenCount(), key=gardenKey();
  const options=Object.entries(gardenPhrases).map(([id,label])=>`<option value="${id}" ${id===key?'selected':''}>${label}</option>`).join('');
  return back+`<h2>حديقة التسبيح</h2><label class="field">اختر الذكر<select id="garden-phrase">${options}</select></label>
    <section class="garden">${gardenLayers(n)}<div class="garden-ui"><h3 class="sky-phrase" lang="ar" dir="rtl">${gardenPhrases[key]}${gardenReading(key)}</h3>
    <button class="garden-count" data-act="garden-tap" aria-label="${gardenPhrases[key]}، ${num(n)}"><b>${num(n)}</b></button>
    ${actionButton('garden-reset','تصفير هذا الذكر')}</div></section>`;

}
function leadMinutes(){return Math.max(0,Math.min(60,Math.floor(Number(S.settings.prayerLead)||0)));}
function alertPrayers(){return PRAYERS.filter(p=>!Array.isArray(S.settings.alertIds)||S.settings.alertIds.includes(p.id));}
function prayerControls(){
  const ids=alertPrayers().map(p=>p.id);
  return '<fieldset><legend>الصلوات التي تريد تنبيهها</legend><label><input id="all-prayers" type="checkbox" '+(ids.length===5?'checked disabled':'')+'> جميع الصلوات</label><div class="prayer-picks">'+PRAYERS.map(p=>'<label><input type="checkbox" data-prayer-choice="'+p.id+'" '+(ids.includes(p.id)?'checked':'')+'> '+p.name+'</label>').join('')+'</div></fieldset>'+
    (nativeApp?'<select aria-label="Adhan" id=azan-kind><option value=1>الأذان الكامل</option><option value=2 '+(S.settings.shortAzan?'selected':'')+'>التكبير فقط</option></select>'+actionButton('adhan-preview','استماع / إيقاف'):'');
}
function leadControl(){return '<section class="card"><h2>الاستعداد للصلاة</h2>'+prayerControls()+'<label class="field">قبل الصلاة بكم دقيقة؟<input type="number" inputmode="numeric" min="0" max="60" step="1" id="prayer-lead" value="'+leadMinutes()+'"></label><p>اختر من ١ إلى ٦٠ دقيقة، أو صفر لإيقاف التنبيه المبكر.</p><p>'+(nativeApp?'تنبيه صوتي للاستعداد، والأذان عند دخول وقت الصلاة.':'أعد تصدير المواقيت بعد التعديل لتحديث تنبيهات التقويم.')+'</p></section>';}
