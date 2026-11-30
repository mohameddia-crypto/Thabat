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
    panel.className = 'card fold'; panel.open = opened.has(id);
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
