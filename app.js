/* ثبات — منطق التطبيق (يعمل بالكامل على الجهاز، دون خوادم) */
'use strict';
const STORE = 'thabat.v1';
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const locale = () => S.settings.language === 'en' ? 'en-GB' : 'ar-EG';
const num = n => Number(n).toLocaleString(locale());
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const todayKey = () => keyOf(new Date());
const PRAYER_IDS = PRAYERS.map(p => p.id);

const CITIES = [
  ['الخرطوم', 15.5007, 32.5599], ['أم درمان', 15.6445, 32.4777], ['بورتسودان', 19.6158, 37.2164], ['ود مدني', 14.4012, 33.5199],
  ['القاهرة', 30.0444, 31.2357], ['الإسكندرية', 31.2001, 29.9187], ['مكة المكرمة', 21.3891, 39.8579], ['المدينة المنورة', 24.5247, 39.5692],
  ['الرياض', 24.7136, 46.6753], ['جدة', 21.4858, 39.1925], ['الدوحة', 25.2854, 51.531], ['دبي', 25.2048, 55.2708],
  ['الكويت', 29.3759, 47.9774], ['عمّان', 31.9539, 35.9106], ['الدار البيضاء', 33.5731, -7.5898], ['إسطنبول', 41.0082, 28.9784]
];

/* ————— الحالة ————— */
function defaultState() {
  return {
    v: 1, onboarded: false, start: todayKey(), lastBackup: null,
    settings: {
      gender: null, method: 'egypt', asr: 'std', lat: null, lng: null, city: '', hijriOffset: 0,
      fontScale: 1, theme: 'auto', quranTarget: 4, remind: false,
      sections: { sunnah: true, adhkar: true, fasting: true, friday: true, quran: true, qada: true }
    },
    days: {}, qada: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, fast: 0 }, qadaDone: 0
  };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (!s) return null;
    const d = defaultState();
    s.settings = Object.assign(d.settings, s.settings || {});
    s.settings.sections = Object.assign(d.settings.sections, (s.settings && s.settings.sections) || {});
    s.qada = Object.assign(d.qada, s.qada || {});
    s.days = s.days || {};
    return Object.assign(d, s);
  } catch (e) { return null; }
}
let S = load() || defaultState();
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast('تعذّر الحفظ: مساحة التخزين ممتلئة'); } }
const UI = { view: 'today', date: todayKey(), cat: null, apPrayer: 'fajr', month: null, cmp: 'month', onb: 0, openV: {} };

const male = () => S.settings.gender === 'male';
function day(k, create) {
  if (!S.days[k] && create) S.days[k] = { p: {}, s: {}, a: {}, fr: {}, q: 0 };
  return S.days[k];
}
function statuses() { return male() ? STATUS_MALE : STATUS_FEMALE; }
function isFri(k) { return parseKey(k).getDay() === 5; }
function prayerName(p, k) { return (male() && isFri(k) && p.friday) ? p.friday : p.name; }
function sunnahFor(k) {
  const fri = male() && isFri(k);
  return SUNNAH.filter(s => !(fri && s.notFriday)).map(s => fri && s.friday
    ? Object.assign({}, s, { name: s.friday, rakat: s.fridayRakat, virtue: s.fridayVirtue, src: s.fridaySrc }) : s);
}

/* ————— التاريخ الهجري ————— */
function hijri(date) {
  const d = addDays(date, S.settings.hijriOffset || 0);
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
    const g = t => parseInt((parts.find(p => p.type === t) || {}).value, 10);
    const text = new Intl.DateTimeFormat(locale() === 'en-GB' ? 'en-GB-u-ca-islamic-umalqura' : 'ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    const names=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhirah','Rajab','Shaaban','Ramadan','Shawwal','Dhul-Qadah','Dhul-Hijjah'];
    return { d:g('day'),m:g('month'),y:g('year'),text:locale()==='en-GB'?g('day')+' '+names[g('month')-1]+' '+g('year')+' AH':text };
  } catch (e) { return { d: 0, m: 0, y: 0, text: '' }; }
}
const gregText = date => date.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/* ————— المواقيت ————— */
function timesFor(k) {
  const s = S.settings;
  if (s.lat == null) return null;
  return PT.getTimes(parseKey(k), s.lat, s.lng, s.method, s.asr);
}
function fmtTime(h) {
  let m = Math.round(h * 60) % 1440, hh = Math.floor(m / 60), mm = m % 60;
  const ap = locale()==='en-GB' ? (hh<12?'AM':'PM') : (hh<12?'ص':'م'); hh = hh % 12 || 12;
  return `${num(hh)}:${num(pad(mm)).padStart(2, locale()==='en-GB'?'0':'٠')} ${ap}`;
}
function nextPrayer() {
  const t = timesFor(todayKey()); if (!t) return null;
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
  for (const p of PRAYERS) if (t[p.id] > h) return { p, at: t[p.id], left: t[p.id] - h };
  const t2 = PT.getTimes(addDays(now, 1), S.settings.lat, S.settings.lng, S.settings.method, S.settings.asr);
  return { p: PRAYERS[0], at: t2.fajr, left: 24 - h + t2.fajr };
}
const fmtLeft = h => { const m = Math.max(0, Math.round(h * 60)); const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${num(hh)} س ${num(mm)} د` : `${num(mm)} دقيقة`; };

/* ————— المقاييس والإحصاء ————— */
function adhkarCats() { return ADHKAR.filter(c => c.daily); }
function repetitions(item, instance) {
  if (['afterprayer:fajr','afterprayer:maghrib'].includes(instance) && ['ap_ikhlas','ap_falaq','ap_nas'].includes(item.id)) return 3;
  return item.count;
}
function dhikrCount(d, c, instances) {
  const items = c.items.filter(item => item.count > 0);
  let done = 0;
  for (const instance of instances) {
    const counts = d?.a?.[instance] || {};
    done += items.filter(item => (counts[item.id] || 0) >= repetitions(item,instance)).length;
  }
  return {done, total: items.length * instances.length};
}
function categoryCount(d,c) {
  return dhikrCount(d,c,c.perPrayer ? PRAYER_IDS.map(id => c.id + ':' + id) : [c.id]);
}
function countLabel(count) { return num(count.done) + ' من ' + num(count.total); }
function catFraction(d,c,instance) {
  const count=dhikrCount(d,c,[instance]);
  return count.total ? count.done/count.total : 0;
}
function historyAdhkar(current, previous) {
  if (!S.settings.sections.adhkar) return '';
  return `<div class="stat"><div class="v">${countLabel(current)}</div><div class="k">الأذكار اليومية</div><small>الفترة السابقة: ${countLabel(previous)}</small></div>`;
}
function dayMetrics(k) {
  const d = S.days[k], sec = S.settings.sections;
  const ex = !male() && !!(d && d.ex);
  const m = { req: ex ? 0 : 5, logged: 0, ontime: 0, jamaah: 0, missed: 0, sunDone: 0, sunTotal: 0, done: 0, total: 0, adSum: 0, adN: 0, ex, fasted: !!(d && d.f), quran: (d && d.q) || 0 };
  if (!ex) {
    const st = statuses();
    for (const id of PRAYER_IDS) {
      const v = d && d.p[id]; if (!v) continue;
      const o = st.find(x => x.id === v); if (!o) continue;
      m.logged++; if (o.ontime) m.ontime++; if (o.jamaah) m.jamaah++; if (o.missed) m.missed++;
    }
    if (sec.sunnah) { const list = sunnahFor(k); m.sunTotal = list.length; m.sunDone = list.filter(s => d && d.s[s.id]).length; }
  }
  if (sec.adhkar) for (const c of adhkarCats()) {
    if (c.perPrayer) { if (ex) continue; let f = 0; for (const p of PRAYER_IDS) f += catFraction(d, c, c.id + ':' + p); m.adSum += f / 5; }
    else m.adSum += catFraction(d, c, c.id);
    const count = categoryCount(d,c); m.done += count.done; m.total += count.total;
    m.adN++;
  }
  return m;
}
function aggregate(keys) {
  const a = { days: 0, req: 0, logged: 0, ontime: 0, jamaah: 0, missed: 0, sunDone: 0, sunTotal: 0, done: 0, total: 0, adSum: 0, adN: 0, exDays: 0, fasted: 0, quran: 0 };
  for (const k of keys) {
    const m = dayMetrics(k); a.days++;
    for (const f of ['req', 'logged', 'ontime', 'jamaah', 'missed', 'sunDone', 'sunTotal', 'adSum', 'adN', 'done', 'total', 'quran']) a[f] += m[f];
    if (m.ex) a.exDays++; if (m.fasted) a.fasted++;
  }
  const pct = (x, y) => y ? Math.round(100 * x / y) : null;
  a.pOntime = pct(a.ontime, a.req); a.pJamaah = pct(a.jamaah, a.req); a.pLogged = pct(a.logged, a.req);
  a.pSunnah = pct(a.sunDone, a.sunTotal); a.pAdhkar = pct(a.adSum, a.adN);
  return a;
}
function rangeKeys(from, to) {
  const out = [], start = parseKey(S.start), end = parseKey(todayKey());
  let d = from < start ? start : new Date(from); const last = to > end ? end : to;
  while (d <= last) { out.push(keyOf(d)); d = addDays(d, 1); }
  return out;
}
function windows(kind) {
  const t = parseKey(todayKey());
  if (kind === 'day') return [[t, t], [addDays(t, -1), addDays(t, -1)], 'أمس'];
  if (kind === 'week') return [[addDays(t, -6), t], [addDays(t, -13), addDays(t, -7)], 'الأسبوع الماضي'];
  const s = new Date(t.getFullYear(), t.getMonth(), 1);
  return [[s, t], [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)], 'الشهر الماضي'];
}
function delta(cur, prev) {
  if (cur == null || prev == null) return '';
  const d = cur - prev;
  if (d === 0) return '<span class="delta flat">= ثابت</span>';
  return `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '↑ +' : '↓ −'}${num(Math.abs(d))}٪</span>`;
}
const pctTxt = v => v == null ? '—' : num(v) + '٪';
function dayScore(k) {
  const m = dayMetrics(k), parts = [];
  if (m.req) parts.push(m.ontime / m.req);
  if (m.sunTotal) parts.push(m.sunDone / m.sunTotal);
  if (m.adN) parts.push(m.adSum / m.adN);
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
}
function streak() {
  let n = 0, d = parseKey(todayKey());
  const ok = k => { const m = dayMetrics(k); return m.ex || (m.logged === 5 && m.missed === 0); };
  if (!ok(keyOf(d))) d = addDays(d, -1);
  while (keyOf(d) >= S.start && ok(keyOf(d))) { if (!dayMetrics(keyOf(d)).ex) n++; d = addDays(d, -1); }
  return n;
}

/* ————— أدوات الواجهة ————— */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 2600); }
function openSheet(html) { const s = $('#sheet'); s.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><div class="grab"></div>${html}<button class="btn block" data-act="close-sheet" style="margin-top:14px">إغلاق</button></div>`; s.hidden = false; }
function closeSheet() { window.endCompass?.(); $('#sheet').hidden = true; }
function virtueSheet(title, virtue, src) { openSheet(`<h3 style="margin-bottom:10px;color:var(--gold-ink)">${esc(title)}</h3><p class="hadith" style="margin:0">${esc(virtue)}</p><p class="src" style="margin-top:8px">المصدر: ${esc(src)}</p>`); }
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function applyTheme() {
  document.documentElement.dataset.accent=palette();
  document.querySelector('meta[name="theme-color"]').content=({blue:'#173857',rose:'#613447',green:'#093628'})[palette()];
  if(nativeApp)window.ThabatAndroid.color(document.querySelector('meta[name="theme-color"]').content);
  const manifest = document.querySelector('link[rel="manifest"]');
  const manifestPath = palette()==='green' ? 'manifest.webmanifest' : 'manifest-'+palette()+'.webmanifest';
  if(manifest.getAttribute('href')!==manifestPath) manifest.setAttribute('href',manifestPath);
  const t = S.settings.theme, dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.setProperty('--fs', S.settings.fontScale || 1);
}
const ICONS = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M3 21h18"/><path d="M12 4V2"/><path d="M9.5 21v-5a2.5 2.5 0 0 1 5 0v5"/></svg>',
  adhkar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="4" r="1.6"/><circle cx="17.7" cy="6.3" r="1.6"/><circle cx="20" cy="12" r="1.6"/><circle cx="17.7" cy="17.7" r="1.6"/><circle cx="6.3" cy="17.7" r="1.6"/><circle cx="4" cy="12" r="1.6"/><circle cx="6.3" cy="6.3" r="1.6"/><path d="M12 19v3" stroke-linecap="round"/><circle cx="12" cy="18" r="1.6"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20h16"/><path d="M7 16v-4"/><path d="M12 16V7"/><path d="M17 16v-6"/></svg>',
  qada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>'
};
function renderNav() {
  const tabs = [['today', 'اليوم'], ['adhkar', 'الأذكار والدعاء'], ['history', 'السجل']];
  if (S.settings.sections.qada) tabs.push(['qada', 'القضاء']);
  tabs.push(['settings', 'الإعدادات']);
  const n = $('#nav'); n.hidden = !S.onboarded;
  n.innerHTML = tabs.map(([id, l]) => `<button data-act="nav" data-v="${id}" class="${UI.view === id ? 'on' : ''}" aria-label="${l}">${ICONS[id]}<span>${l}</span></button>`).join('');
}
const logoHTML = `<span class="thabat-mark" role="img" aria-label="ثبات"></span>`;
function locationHeading() {
  const {lat,lng,city} = S.settings;
  if (lat == null) return '';
  let place = city;
  if (!place || place === 'إحداثيات مخصصة') {
    const nearest = nearestCity(lat,lng);
    place = nearest || (lat.toFixed(2)+'°, '+lng.toFixed(2)+'°');
  }
  return '<strong class="header-place">'+esc(place)+'</strong>';
}
function header(extra) {
  const k = UI.date, date = parseKey(k), h = hijri(date);
  return `<header class="head"><div class="wrap"><div class="row">${logoHTML}<div class="dates">${locationHeading()}<strong>${gregText(date)}</strong>${esc(h.text)}</div></div>${extra || ''}</div></header>`;
}

/* ————— الإعداد الأول ————— */
function renderOnboarding() {
  const s = S.settings, st = UI.onb;
  const dots = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i === st ? 'on' : ''}"></i>`).join('')}</div>`;
  let body = '';
  if (st === 0) body = `<div class="grow"></div>${logoHTML}
    <h2>رفيقك في المداومة على العبادات اليومية</h2><p>الصلوات والسنن والأذكار، بالفضائل الثابتة في السنة الصحيحة فقط.</p>
    <p class="hadith">«${CONSISTENCY.text}»</p><span class="src">${CONSISTENCY.src}</span><div class="grow"></div>
    <button class="btn gold block" data-act="onb-next">ابدأ</button><p class="small" style="margin-top:12px">سجل عباداتك يبقى على جهازك فقط. لا حساب، ولا إعلانات.</p>`;
  if (st === 1) body = `${dots}<h2>اختر الجنس</h2><p>لتُعرض لك أحكام المتابعة المناسبة؛ فمثلا صلاة الجماعة في المسجد تُتابَع للرجال</p>
    <button class="choice ${s.gender === 'male' ? 'on' : ''}" data-act="onb-gender" data-v="male">ذكر</button>
    <button class="choice ${s.gender === 'female' ? 'on' : ''}" data-act="onb-gender" data-v="female">أنثى</button>
    <div class="grow"></div><button class="btn gold block" data-act="onb-next" ${s.gender ? '' : 'disabled style="opacity:.5"'}>التالي</button>`;
  if (st === 2) body = `${dots}<h2>مواقيت الصلاة</h2><p>تُحسب المواقيت على جهازك، ولا يُرسل موقعك إلى أي مكان.</p>
    <button class="choice" data-act="geo">📍 استخدم موقعي الحالي<small>${s.lat != null && !s.city ? 'تم تحديد الموقع ✓' : 'يتطلب إذن الموقع مرة واحدة'}</small></button>
    <button class="btn block" data-act="other-city">البحث عن مدينة أو إدخال الإحداثيات</button>
    <div class="field"><label>طريقة الحساب</label><select data-act="set" data-k="method">${methodOptions()}</select></div>
    <div class="grow"></div><button class="btn gold block" data-act="onb-next">التالي</button><button class="btn block" style="background:transparent;color:#D9CFB4;margin-top:6px" data-act="onb-next">تخطَّ الآن</button>`;
  if (st === 3) body = `${dots}<h2>كيف تحب أن تبدأ؟</h2><p>«${CONSISTENCY.text}» — ابدأ بما تستطيع المداومة عليه، وأضف المزيد متى شئت من الإعدادات.</p>
    <button class="choice ${UI.gentle ? 'on' : ''}" data-act="onb-mode" data-v="gentle">البداية الهادئة<small>الصلوات المفروضة مع الأذكار اليومية</small></button>
    <button class="choice ${UI.gentle === false ? 'on' : ''}" data-act="onb-mode" data-v="full">كل الأقسام<small>الصلوات، السنن، الأذكار، الصيام، الجمعة، القرآن، والقضاء</small></button>
    <div class="grow"></div><button class="btn gold block" data-act="onb-done">ابدأ رحلة الثبات</button>`;
  $('#app').innerHTML = `<div class="onb">${st===0?languagePicker():""}${body}</div>`;
}
function cityOptions() {
  const s = S.settings;
  return `<option value="">${s.city && !CITIES.some(([n])=>n===s.city) ? esc(s.city) : "— اختر —"}</option>` + CITIES.map(([n]) => `<option value="${esc(n)}" ${s.city === n ? 'selected' : ''}>${n}</option>`).join('');
}
function methodOptions() { return Object.entries(PT.METHODS).map(([id, m]) => `<option value="${id}" ${S.settings.method === id ? 'selected' : ''}>${m.name}</option>`).join(''); }

/* ————— شاشة اليوم ————— */
function renderToday() {
  const k = UI.date, isToday = k === todayKey(), d = day(k), sec = S.settings.sections;
  const t = timesFor(k), ex = !male() && d && d.ex;
  let extra = `<div class="daynav"><button data-act="day" data-v="-1" aria-label="اليوم السابق" ${k <= S.start ? 'disabled' : ''}>‹</button>
    <span class="lbl">${isToday ? 'اليوم' : esc(parseKey(k).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }))}</span>
    ${isToday ? '<span style="width:44px"></span>' : '<button class="today-btn" data-act="goto-today">اليوم</button>'}
    <button data-act="day" data-v="1" aria-label="اليوم التالي" ${isToday ? 'disabled' : ''}>›</button></div>`;
  const np = isToday && nextPrayer();
  if (np) extra += `<div class="next"><span>الصلاة القادمة: <b>${prayerName(np.p, todayKey())}</b> ${fmtTime(np.at)}</span><span>بعد ${fmtLeft(np.left)}</span></div>`;
  let h = header(extra) + '<main class="wrap">';
  if (!male()) h += `<section class="card excused"><div class="row-sw"><div><h2 style="font-size:1rem">فترة العذر الشرعي</h2><div class="small muted">تُوقف متابعة الصلاة لهذا اليوم دون أن يُحسب عليكِ نقص.</div></div>
      <button class="switch ${ex ? 'on' : ''}" role="switch" aria-checked="${!!ex}" data-act="excused" aria-label="فترة العذر الشرعي"></button></div></section>`;
  if (ex) h += `<section class="card"><p class="hadith" style="margin:0">${EXCUSED_NOTE.text}</p><p class="src">${EXCUSED_NOTE.src}</p><p class="note">يمكنكِ الاستمرار في الأذكار وقراءة الأذكار المأثورة كالمعتاد.</p></section>`;
  else {
    h += `<section class="card"><div class="card-h"><h2>الصلوات المفروضة</h2><button class="info-btn" data-act="info-general" aria-label="فضل الصلاة">الفضل</button></div>`;
    for (const p of PRAYERS) {
      const v = d && d.p[p.id];
      h += `<div class="prayer"><div class="prayer-top"><span class="nm">${prayerName(p, k)}</span><button class="info-btn" data-act="info-prayer" data-v="${p.id}" aria-label="فضل صلاة ${p.name}">الفضل</button><span class="tm">${t ? fmtTime(t[p.id]) : ''}</span></div>
        <div class="chips">${statuses().map(s => `<button class="chip ${v === s.id ? 'on ' + s.id : ''}" data-act="status" data-p="${p.id}" data-v="${s.id}" aria-pressed="${v === s.id}">${s.short}</button>`).join('')}</div></div>`;
    }
    h += `</section>`;
    if (sec.sunnah) {
      const list = sunnahFor(k), done = list.filter(s => d && d.s[s.id]).length;
      h += `<section class="card"><div class="card-h"><h2>السنن الرواتب والنوافل</h2><span class="pill">${num(done)} / ${num(list.length)}</span></div>`;
      for (const s of list) h += `<div class="check ${d && d.s[s.id] ? 'on' : ''}"><button class="box" data-act="sunnah" data-v="${s.id}" aria-label="${s.name}" aria-pressed="${!!(d && d.s[s.id])}">${d && d.s[s.id] ? '✓' : ''}</button>
        <button class="t" data-act="sunnah" data-v="${s.id}">${s.name}<small>${num(s.rakat)} ${s.rakat === 1 ? 'ركعة' : s.rakat === 2 ? 'ركعتان' : 'ركعات'}${s.id === 'witr' ? ' على الأقل' : ''}</small></button>
        <button class="info-btn" data-act="info-sunnah" data-v="${s.id}" aria-label="فضل ${s.name}">الفضل</button></div>`;
      h += `</section>`;
    }
  }
  if (sec.adhkar) {
    h += `<section class="card"><div class="card-h"><h2>أذكار اليوم</h2><button class="pill" data-act="nav" data-v="adhkar">عرض الكل ‹</button></div><div class="cats">`;
    h+='<button class="cat" data-act="garden"><b>حديقة التسبيح</b></button>';
    for (const c of adhkarCats()) {
      if (c.perPrayer && ex) continue;
      const count = categoryCount(d,c), f = count.total ? count.done/count.total : 0;
      h += `<button class="cat ${f >= 1 ? 'done' : ''}" data-act="open-cat" data-v="${c.id}"><b>${c.name}</b><div><small>${countLabel(count)}</small><div class="bar"><i style="width:${Math.round(f * 100)}%"></i></div></div></button>`;
    }
    h += `</div></section>`;
  }
  if (sec.fasting) h += fastingCard(k, d, ex);
  if (sec.friday && isFri(k)) {
    h += `<section class="card"><div class="card-h"><h2>سنن يوم الجمعة</h2></div>`;
    for (const f of FRIDAY.filter(f => !f.male || male())) h += `<div class="check ${d && d.fr[f.id] ? 'on' : ''}"><button class="box" data-act="friday" data-v="${f.id}" aria-label="${f.name}">${d && d.fr[f.id] ? '✓' : ''}</button><button class="t" data-act="friday" data-v="${f.id}">${f.name}</button><button class="info-btn" data-act="info-friday" data-v="${f.id}" aria-label="الفضل">الفضل</button></div>`;
    h += `</section>`;
  }
  if (sec.quran) {
    const q = (d && d.q) || 0, tg = S.settings.quranTarget;
    h += `<section class="card"><div class="card-h"><h2>وِرد القرآن</h2><button class="info-btn" data-act="info-quran" aria-label="فضل القرآن">الفضل</button></div>
      <div class="row-sw"><div><b>${num(q)}</b> <span class="muted">من ${num(tg)} صفحات</span><div class="bar" style="width:150px"><i style="width:${Math.min(100, Math.round(100 * q / Math.max(1, tg)))}%"></i></div></div>
      <div class="counter-sm"><button data-act="quran" data-v="-1" aria-label="إنقاص صفحة">−</button><button data-act="quran" data-v="1" aria-label="زيادة صفحة" style="background:var(--green);color:#fff;border-color:var(--green)">+</button></div></div></section>`;
  }
  const sk = streak();
  if (sk > 1) h += `<p class="note" style="text-align:center">الصلوات الخمس مكتملة منذ ${num(sk)} أيام متتالية. «${CONSISTENCY.text}»</p>`;
  h += '</main>';
  $('#app').innerHTML = h;
}
function fastPlan(){
  const old=S.settings.fastingPlan||{};
  return {monday:old.monday??old.monthu??true,thursday:old.thursday??old.monthu??true,three:old.three??true};
}
function fastingReminder(evening,times){
  if(!Number.isFinite(times?.isha)||!S.settings.sections.fasting)return null;
  const tomorrow=addDays(evening,1), hj=hijri(tomorrow), plan=fastPlan();
  if(!hj.m||hj.m===9||(hj.m===10&&hj.d===1)||(hj.m===12&&hj.d>=10&&hj.d<=13))return null;
  const reasons=[];
  if(plan.monday&&tomorrow.getDay()===1)reasons.push('الاثنين');
  if(plan.thursday&&tomorrow.getDay()===4)reasons.push('الخميس');
  if(plan.three&&hj.d>=13&&hj.d<=15)reasons.push('من الأيام البيض');
  if(!reasons.length)return null;
  const at=new Date(evening);at.setHours(0,Math.round(times.isha*60)+1,0,0);
  return {at:+at,title:S.settings.language==='en'?'Tomorrow: '+reasons.map(englishText).join(', ')+' · Fasting reminder':'غدًا '+reasons.join('، ')+' · تذكير بنيّة الصيام'};
}
function fastingCard(k, d, ex) {
  const date = parseKey(k), hj = hijri(date), wd = date.getDay();
  const forbidden = (hj.m === 10 && hj.d === 1) || (hj.m === 12 && hj.d >= 10 && hj.d <= 13);
  const sug = [];
  if (hj.m === 9) sug.push('ramadan');
  if (hj.m === 12 && hj.d === 9) sug.push('arafah');
  if (hj.m === 1 && (hj.d === 9 || hj.d === 10)) sug.push('ashura');
  if (hj.m === 10 && hj.d > 1) sug.push('shawwal');
  if ([13, 14, 15].includes(hj.d) && !forbidden && hj.m !== 9) sug.push('three');
  if (((wd === 1 && fastPlan().monday) || (wd === 4 && fastPlan().thursday)) && !forbidden && hj.m !== 9) sug.push('monthu');
  const fasted = d && d.f;
  const plan = fastPlan();
  const upcoming = upcomingFasts();
  const options = [['three','صيام الأيام البيض (١٣ و١٤ و١٥ هجريًا)'], ['monday','صيام الاثنين'], ['thursday','صيام الخميس']];
  const visible = sug.filter(id => !Object.hasOwn(plan,id) || plan[id]);
  let h = `<section class="card"><div class="card-h"><h2>الصيام</h2>${visible.length ? `<span class="pill">${FASTS.find(f => f.id === visible[0]).name.split(' (')[0]}</span>` : ''}</div>`;
  if (forbidden) h += `<p class="small muted" style="margin:0">هذا يوم عيد أو من أيام التشريق، ولا يُصام. «أيام التشريق أيام أكلٍ وشرب» <span class="src">صحيح مسلم (1141)</span></p>`;
  else if (ex) h += `<p class="small muted" style="margin:0">لا صيام في أيام العذر، ويُقضى ما فات من رمضان. ${hj.m === 9 ? 'أُضيف هذا اليوم إلى قضاء الصيام.' : ''}</p>`;
  else {
    h += `<div class="row-sw"><span>صُمتُ هذا اليوم</span><button class="switch ${fasted ? 'on' : ''}" role="switch" aria-checked="${!!fasted}" data-act="fast" aria-label="صمت هذا اليوم"></button></div>`;
    for (const id of visible) { const f = FASTS.find(x => x.id === id); h += `<div class="virtue"><b>${f.name}</b>: ${f.virtue}<span class="src">${f.src}</span></div>`; }

  }
  h += '<fieldset class="fast-plan"><legend>خطة صيام التطوع</legend>' + options.map(([id,label]) =>
    `<label><input type="checkbox" data-act="fast-plan" value="${id}" ${plan[id]?'checked':''}> ${label}<small class="fast-date">${upcoming[id]?gregText(upcoming[id]):"—"}</small></label>`).join('')+'</fieldset><p class="small">يأتي تذكير نية الصيام بعد العشاء بدقيقة في الليلة السابقة. فعّل التنبيهات من الإعدادات أو صدّر المواقيت إلى التقويم.</p>';
  return h + '</section>';
}

/* ————— الأذكار ————— */
function upcomingFasts() {
  const result = {};
  const today = parseKey(todayKey());
  for (let i=1; i<=90 && Object.keys(result).length<3; i++) {
    const date=addDays(today,i), hj=hijri(date);
    if (!hj.d || hj.m===9 || (hj.m===10 && hj.d===1) || (hj.m===12 && hj.d>=10 && hj.d<=13)) continue;
    if(date.getDay()===1) result.monday ??= date;
    if(date.getDay()===4) result.thursday ??= date;
    if(hj.d>=13 && hj.d<=15) result.three ??= date;
  }
  return result;
}
function catInst(c) { return c.perPrayer ? c.id + ':' + UI.apPrayer : c.id; }
function dhikrCard(c, it) {
  const d = day(UI.date), a = (d && d.a[catInst(c)]) || {}, n = a[it.id] || 0;
  const done = repetitions(it,catInst(c)) > 0 && n >= repetitions(it,catInst(c)), open = UI.openV[c.id + it.id];
  return `<article class="dhikr ${done ? 'done' : ''}" id="dk-${it.id}" data-act="tap" data-v="${it.id}">
    ${repetitions(it,catInst(c))>=33 ? '<div class="garden-strip">'+gardenLayers(n)+'</div>' : ''}
    ${it.title ? `<div class="ttl">${it.title}</div>` : ''}<div class="txt" lang="ar" dir="rtl">${it.text}</div>${readingHTML(c,it)}
    ${open ? `<div class="virtue">${it.virtue}<span class="src">${it.src}</span></div>` : ''}
    <div class="dk-foot"><button class="mini" data-act="vtoggle" data-v="${it.id}" aria-expanded="${!!open}">الفضل</button>
      <button class="mini" data-act="dec" data-v="${it.id}" aria-label="إنقاص واحد">−١</button><button class="mini" data-act="reset" data-v="${it.id}" aria-label="إعادة العدّ">↺</button>
      <button class="counter" data-act="tap" data-v="${it.id}" aria-label="عدّ">${done ? '✓ ' + num(repetitions(it,catInst(c))) : repetitions(it,catInst(c)) > 0 ? `${num(n)} <small>/ ${num(repetitions(it,catInst(c)))}</small>` : num(n)}</button></div></article>`;
}
function renderAdhkar() {
  const k = UI.date, d = day(k), ex = !male() && d && d.ex;
  let h = header(`<div class="daynav"><span class="lbl" style="padding:0 10px">${k === todayKey() ? 'أذكار اليوم' : 'أذكار ' + parseKey(k).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</span>${k === todayKey() ? '' : '<button class="today-btn" data-act="goto-today">اليوم</button>'}</div>`) + '<main class="wrap">';
  if(UI.worship){ $('#app').innerHTML=h+worshipView(UI.worship)+'</main>'; return; }
  if (!UI.cat) {
    h+=actionButton('garden','حديقة التسبيح')+actionButton('names','أسماء الله الحسنى');
    const group = (title, list) => {
      h += `<h3 class="sec-title">${title}</h3><div class="cats">`;
      for (const c of list) {
        if (c.perPrayer && ex) continue;
        const count = categoryCount(d,c), f = count.total ? count.done/count.total : 0;
        h += `<button class="cat ${f >= 1 ? 'done' : ''}" data-act="open-cat" data-v="${c.id}"><b>${c.name}</b><div><small>${count.total ? countLabel(count) : esc(c.hint)}</small>${c.daily ? `<div class="bar"><i style="width:${Math.round(f * 100)}%"></i></div>` : ''}</div></button>`;
      }
      h += '</div>';
    };
    group('الأذكار اليومية', ADHKAR.filter(c => c.daily));
    group('أذكار المناسبات والذكر المطلق', ADHKAR.filter(c => !c.daily));
  } else {
    const c = ADHKAR.find(x => x.id === UI.cat);
    h += `<button class="back" data-act="close-cat" style="color:var(--gold-ink)">→ كل الأذكار</button><div class="card-h adhkar-category-heading"><h2 style="font-size:1.2rem">${c.name}</h2><span class="pill">${esc(c.hint)}</span></div>`;
    if (c.perPrayer) h += `<div class="seg">${PRAYERS.map(p => { const f = catFraction(d, c, c.id + ':' + p.id); return `<button class="${UI.apPrayer === p.id ? 'on' : ''}" data-act="ap" data-v="${p.id}">${prayerName(p, k)}${f >= 1 ? ' ✓' : ''}</button>`; }).join('')}</div>`;
    h += c.items.map(it => dhikrCard(c, it)).join('');
  }
  $('#app').innerHTML = h + '</main>';
}

/* ————— السجل والإحصاء ————— */
function renderHistory() {
  const t = parseKey(todayKey());
  if (!UI.month) UI.month = new Date(t.getFullYear(), t.getMonth(), 1);
  const M = UI.month, mEnd = new Date(M.getFullYear(), M.getMonth() + 1, 0);
  const mk = rangeKeys(M, mEnd), pk = rangeKeys(new Date(M.getFullYear(), M.getMonth() - 1, 1), new Date(M.getFullYear(), M.getMonth(), 0));
  const A = aggregate(mk), P = aggregate(pk);
  const [cw, pw, plabel] = windows(UI.cmp), C1 = aggregate(rangeKeys(...cw)), C0 = aggregate(rangeKeys(...pw));
  const monthName = M.toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
  let h = `<header class="head"><div class="wrap"><div class="row">${logoHTML}<div class="dates">${locationHeading()}<strong>السجل والإحصاء</strong>تقدّمك عبر الأيام والشهور</div></div></div></header><main class="wrap">`;
  const row = (label, cur, prev, show = true) => show ? `<div class="stat"><div class="v">${pctTxt(cur)}${delta(cur, prev)}</div><div class="k">${label}</div></div>` : '';
  h += `<section class="card"><div class="card-h"><h2>المقارنة</h2></div><div class="seg">${[['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري']].map(([id, l]) => `<button class="${UI.cmp === id ? 'on' : ''}" data-act="cmp" data-v="${id}">${l}</button>`).join('')}</div>
    <div class="stats">${row('الصلاة في وقتها', C1.pOntime, C0.pOntime)}${row('صلاة الجماعة', C1.pJamaah, C0.pJamaah, male())}${row('السنن والنوافل', C1.pSunnah, C0.pSunnah, S.settings.sections.sunnah)}${historyAdhkar(C1,C0)}</div>
    <p class="note">مقارنةً مع ${plabel}. ${C0.days ? '' : 'لا توجد بيانات كافية للفترة السابقة بعد.'}</p></section>`;
  h += `<section class="card"><div class="mnav"><button data-act="month" data-v="-1" aria-label="الشهر السابق" ${M <= new Date(parseKey(S.start).getFullYear(), parseKey(S.start).getMonth(), 1) ? 'disabled style="opacity:.3"' : ''}>‹</button><h2 style="font-size:1.05rem">${monthName}</h2><button data-act="month" data-v="1" aria-label="الشهر التالي" ${mEnd >= t ? 'disabled style="opacity:.3"' : ''}>›</button></div>`;
  const wds = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
  h += `<div class="cal">${wds.map(w => `<div class="wd">${w}</div>`).join('')}`;
  const lead = (M.getDay() + 1) % 7;
  for (let i = 0; i < lead; i++) h += '<span></span>';
  for (let dn = 1; dn <= mEnd.getDate(); dn++) {
    const dt = new Date(M.getFullYear(), M.getMonth(), dn), k = keyOf(dt), fut = dt > t || k < S.start;
    const sc = fut ? null : dayScore(k), m = fut ? null : dayMetrics(k);
    const bg = sc == null ? 'var(--soft)' : `rgba(var(--heat),${(0.12 + sc * 0.88).toFixed(2)})`;
    h += `<button class="${fut ? 'fut' : ''} ${k === todayKey() ? 'today' : ''} ${m && m.ex ? 'ex' : ''}" style="background:${bg};color:${sc != null && sc > .55 ? '#fff' : 'inherit'}" ${fut ? 'disabled' : `data-act="open-day" data-v="${k}"`} aria-label="${dn}">${num(dn)}</button>`;
  }
  h += `</div><div class="legend"><span><i style="background:rgba(var(--heat),.15)"></i>قليل</span><span><i style="background:rgba(var(--heat),.6)"></i>متوسط</span><span><i style="background:rgba(var(--heat),1)"></i>ممتاز</span>${male() ? '' : '<span><i style="background:var(--rose);border-radius:50%;width:8px;height:8px"></i>أيام العذر</span>'}</div><p class="note">اضغط على أي يوم لعرضه وتعديله.</p></section>`;
  h += `<section class="card"><div class="card-h"><h2>ملخّص ${monthName}</h2><span class="pill">مقارنةً بالشهر السابق</span></div><div class="stats">
    <div class="stat"><div class="v">${num(A.logged)}</div><div class="k">صلاة مسجّلة من ${num(A.req)}</div></div>
    ${row('الصلاة في وقتها', A.pOntime, P.pOntime)}${row('صلاة الجماعة', A.pJamaah, P.pJamaah, male())}
    ${male() ? '' : `<div class="stat"><div class="v">${num(A.exDays)}</div><div class="k">أيام العذر الشرعي</div></div>`}
    ${row('السنن والنوافل', A.pSunnah, P.pSunnah, S.settings.sections.sunnah)}${historyAdhkar(A,P)}
    ${S.settings.sections.fasting ? `<div class="stat"><div class="v">${num(A.fasted)}</div><div class="k">أيام الصيام</div></div>` : ''}
    ${S.settings.sections.quran ? `<div class="stat"><div class="v">${num(A.quran)}</div><div class="k">صفحة من القرآن</div></div>` : ''}
    ${A.missed ? `<div class="stat"><div class="v">${num(A.missed)}</div><div class="k">صلاة فائتة (في القضاء)</div></div>` : ''}</div></section>`;
  const Y = M.getFullYear();
  h += `<section class="card"><div class="card-h"><h2>نظرة على عام ${num(Y)}</h2><span class="pill">الصلاة في وقتها</span></div><div class="year">`;
  for (let mi = 0; mi < 12; mi++) {
    const ag = aggregate(rangeKeys(new Date(Y, mi, 1), new Date(Y, mi + 1, 0))), v = ag.pOntime;
    h += `<div title="${v == null ? '' : v + '%'}"><span>${v == null ? '' : num(v)}</span><i style="height:${v == null ? 0 : Math.max(2, v)}%;${mi === M.getMonth() ? 'background:var(--green3)' : ''}"></i>${num(mi + 1)}</div>`;
  }
  h += `</div></section></main>`;
  $('#app').innerHTML = h;
}

/* ————— القضاء ————— */
function renderQada() {
  const q = S.qada, total = PRAYER_IDS.reduce((a, p) => a + q[p], 0);
  let h = `<header class="head"><div class="wrap"><div class="row">${logoHTML}<div class="dates">${locationHeading()}<strong>القضاء</strong>${total ? `${num(total)} صلاة متبقية` : 'لا صلوات فائتة'}</div></div></div></header><main class="wrap">`;
  h += `<section class="card"><p class="hadith" style="margin:0">«${QADA_NOTE.text}»</p><p class="src">${QADA_NOTE.src}</p></section>`;
  h += `<section class="card"><div class="card-h"><h2>الصلوات الفائتة</h2><span class="pill">قضيتَ ${num(S.qadaDone)}</span></div>`;
  for (const p of PRAYERS) h += `<div class="qrow"><span class="n">${p.name}</span><button class="mini" data-act="qada" data-p="${p.id}" data-v="1" aria-label="إضافة">+</button><span class="c">${num(q[p.id])}</span><button class="btn ${q[p.id] ? '' : 'ghost'}" data-act="qada-done" data-p="${p.id}" ${q[p.id] ? '' : 'disabled'}>قضيتُ واحدة</button></div>`;
  h += `<p class="note">الصلوات التي تُسجَّل «فاتتني» تُضاف هنا تلقائيًا.${male() ? '' : ' وأيام العذر الشرعي لا تُحسب، فلا قضاء للصلاة فيها.'}</p>
    <div class="field" style="margin-top:10px"><label>إضافة أيام كاملة فائتة (خمس صلوات لكل يوم)</label><div style="display:flex;gap:8px"><input id="qdays" type="number" min="1" inputmode="numeric" placeholder="عدد الأيام" style="flex:1"><button class="btn" data-act="qada-days">إضافة</button></div></div></section>`;
  if (S.settings.sections.fasting) h += `<section class="card"><div class="card-h"><h2>قضاء الصيام</h2></div><div class="qrow"><span class="n">أيام عليّ قضاؤها</span><button class="mini" data-act="qfast" data-v="1" aria-label="إضافة">+</button><span class="c">${num(q.fast)}</span><button class="btn ${q.fast ? '' : 'ghost'}" data-act="qfast" data-v="-1" ${q.fast ? '' : 'disabled'}>قضيتُ يومًا</button></div></section>`;
  $('#app').innerHTML = h + '</main>';
}

/* ————— الإعدادات ————— */
function renderSettings() {
  const s = S.settings, sec = s.sections;
  const sw = (act, on, label, sub, k) => `<div class="row-sw"><div>${label}${sub ? `<div class="small muted">${sub}</div>` : ''}</div><button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-act="${act}" ${k ? `data-k="${k}"` : ''} aria-label="${label}"></button></div>`;
  let h = `<header class="head"><div class="wrap"><div class="row">${logoHTML}<div class="dates">${locationHeading()}<strong>الإعدادات</strong>خصّص ثبات كما يناسبك</div></div></div></header><main class="wrap">`;
  h += languagePicker();
  h += `<section class="card"><div class="card-h"><h2>الجنس</h2></div><div class="seg"><button class="${s.gender === 'male' ? 'on' : ''}" data-act="gender" data-v="male">ذكر</button><button class="${s.gender === 'female' ? 'on' : ''}" data-act="gender" data-v="female">أنثى</button></div></section>`;
  h += `<section class="card"><div class="card-h"><h2>مواقيت الصلاة</h2><span class="pill">${s.lat != null ? (esc(s.city) || 'موقعي') : 'غير محدد'}</span></div>
    <button class="btn ghost block" data-act="geo" style="margin-bottom:12px">📍 استخدم موقعي الحالي</button>
    <button class="btn block" data-act="other-city">البحث عن مدينة أو إدخال الإحداثيات</button>
    <div class="field"><label>طريقة الحساب</label><select data-act="set" data-k="method">${methodOptions()}</select></div>
    <div class="field"><label>وقت العصر</label><select data-act="set" data-k="asr"><option value="std" ${s.asr === 'std' ? 'selected' : ''}>الجمهور (ظل المثل)</option><option value="hanafi" ${s.asr === 'hanafi' ? 'selected' : ''}>الحنفية (ظل المثلين)</option></select></div>
    ${nativeApp ? nativeControls() : `${sw('remind', s.remind, 'تنبيه عند دخول وقت الصلاة', 'يعمل أثناء فتح التطبيق على الجهاز')}<p class="small">لتنبيهات الإغلاق يُرسل اشتراك الجهاز ومواعيد الصلاة فقط لخادم التنبيهات. على آيفون أضف ثبات إلى الشاشة الرئيسية أولًا.</p>${actionButton('push-toggle', pushActive()?'إيقاف تنبيهات الإغلاق':'تفعيل تنبيهات الإغلاق')}`}</section>`;
  h += `<section class="card"><div class="card-h"><h2>الأقسام</h2></div>
    ${sw('section', sec.sunnah, 'السنن الرواتب والنوافل', '', 'sunnah')}${sw('section', sec.adhkar, 'الأذكار اليومية', '', 'adhkar')}${sw('section', sec.fasting, 'الصيام', '', 'fasting')}
    ${sw('section', sec.friday, 'سنن يوم الجمعة', '', 'friday')}${sw('section', sec.quran, 'وِرد القرآن', '', 'quran')}${sw('section', sec.qada, 'القضاء', '', 'qada')}
    <div class="field" style="margin-top:8px"><label>وِرد القرآن اليومي (صفحات)</label><select data-act="set" data-k="quranTarget" data-num="1">${[1, 2, 4, 5, 10, 20].map(n => `<option value="${n}" ${s.quranTarget === n ? 'selected' : ''}>${num(n)}${n === 20 ? ' (جزء)' : ''}</option>`).join('')}</select></div></section>`;
  h += `<section class="card"><div class="card-h"><h2>العرض</h2></div>${swatches()}<label class="field">تثبيت قسم أعلى اليوم<select data-act="set" data-k="pin"><option value="">دون تثبيت</option>${Object.entries(sections).map(([key,name])=>'<option value="'+key+'" '+(s.pin===key?'selected':'')+'>'+name+'</option>').join('')}</select></label>
    <div class="field"><label>المظهر</label><select data-act="set" data-k="theme"><option value="auto" ${s.theme === 'auto' ? 'selected' : ''}>تلقائي</option><option value="light" ${s.theme === 'light' ? 'selected' : ''}>فاتح</option><option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>داكن</option></select></div>
    <div class="field"><label>حجم الخط</label><select data-act="set" data-k="fontScale" data-num="1">${[[0.9, 'صغير'], [1, 'عادي'], [1.12, 'كبير'], [1.25, 'كبير جدًا']].map(([v, l]) => `<option value="${v}" ${s.fontScale === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="field"><label>تعديل التاريخ الهجري</label><select data-act="set" data-k="hijriOffset" data-num="1">${[-2, -1, 0, 1, 2].map(v => `<option value="${v}" ${s.hijriOffset === v ? 'selected' : ''}>${v === 0 ? 'بدون تعديل' : (v > 0 ? '+' : '−') + num(Math.abs(v)) + ' يوم'}</option>`).join('')}</select></div></section>`;
  const lb = S.lastBackup ? new Date(S.lastBackup).toLocaleDateString(locale()) : 'لم تُحفظ نسخة بعد';
  h += `<section class="card"><div class="card-h"><h2>النسخ الاحتياطي</h2><span class="pill">آخر تصدير: ${lb}</span></div>${sw("backup-reminder",s.backupReminder,"تذكير داخل التطبيق كل ٣٠ يومًا","")}<p class="small muted" style="margin-top:0">بياناتك محفوظة على هذا الجهاز. احفظ نسخة احتياطية بين حين وآخر لتنقلها أو تستعيدها.</p>
    <div style="display:flex;gap:8px"><button class="btn gold" style="flex:1" data-act="export">حفظ نسخة</button><button class="btn ghost" style="flex:1" data-act="import">استعادة نسخة</button></div><input id="importFile" type="file" accept="application/json,.json" hidden></section>`;
  h += leadControl()+calendarPanel();
  h += `<section class="card"><div class="card-h"><h2>عن ثبات</h2></div><p class="small" style="margin-top:0">كل فضيلة معروضة مع مصدرها من الصحيحين أو السنن، ولا يُعرض إلا ما صحّ أو حسُن. المواقيت تُحسب على الجهاز، وتبقى سجلات العبادة على جهازك.</p>
    <button class="btn danger block" data-act="wipe">حذف كل البيانات</button></section></main>`;
  $('#app').innerHTML = h;
}

/* ————— العرض العام ————— */
function render() {
  document.documentElement.lang = S.settings.language==='en'?'en':'ar';
  document.documentElement.dir = S.settings.language==='en'?'ltr':'rtl';
  applyTheme();
  if (!S.onboarded) { if(window.Mobile)Mobile.sync(JSON.stringify({auto:false})); $('#nav').hidden = true; return renderOnboarding(); }
  renderNav();
  ({ today: renderToday, adhkar: renderAdhkar, history: renderHistory, qada: renderQada, settings: renderSettings })[UI.view]();
  if(UI.view === "today") {enhanceToday();showCalendarNudge();}
  plusRender();
}

/* ————— الأحداث ————— */
function setStatus(k, pid, v) {
  const d = day(k, true), old = d.p[pid];
  if (old === 'missed') S.qada[pid] = Math.max(0, S.qada[pid] - 1);
  if (old === v) delete d.p[pid]; else { d.p[pid] = v; if (v === 'missed') S.qada[pid]++; }
  buzz(8);
}
function setExcused(k) {
  const d = day(k, true), hj = hijri(parseKey(k));
  d.ex = !d.ex;
  if (d.ex) {
    for (const p of PRAYER_IDS) if (d.p[p] === 'missed') S.qada[p] = Math.max(0, S.qada[p] - 1);
    if (hj.m === 9 && !d.exR) { S.qada.fast++; d.exR = 1; }
    d.f = false;
  } else {
    for (const p of PRAYER_IDS) if (d.p[p] === 'missed') S.qada[p]++;
    if (d.exR) { S.qada.fast = Math.max(0, S.qada.fast - 1); delete d.exR; }
  }
}
function tapDhikr(id, deltaN) {
  const c = ADHKAR.find(x => x.id === UI.cat), it = c.items.find(i => i.id === id);
  const d = day(UI.date, true), inst = catInst(c);
  const a = d.a[inst] || (d.a[inst] = {});
  const before = a[id] || 0;
  if (deltaN === 0) a[id] = 0;
  else a[id] = Math.max(0, before + deltaN);
  if (repetitions(it,inst) > 0 && deltaN > 0 && before >= repetitions(it,inst)) a[id] = before;
  save();
  const remaining = c.items.filter(x => repetitions(x,inst) > 0 && (a[x.id] || 0) < repetitions(x,inst));
  S.resume = repetitions(it,inst) > 0 && !remaining.length ? null : {date:UI.date, cat:c.id, prayer:UI.apPrayer, item:repetitions(it,inst) > 0 && a[id] >= repetitions(it,inst) ? remaining[0].id : id}; save();
  const el = document.getElementById('dk-' + id);
  if (el) el.outerHTML = dhikrCard(c, it);
  if (repetitions(it,inst) > 0 && deltaN > 0 && before < repetitions(it,inst) && a[id] >= repetitions(it,inst)) {
    buzz([20, 40, 20]);
    const idx = c.items.indexOf(it), next = c.items.slice(idx + 1).find(x => repetitions(x,inst) > 0 && ((d.a[inst] || {})[x.id] || 0) < repetitions(x,inst));
    if (next) setTimeout(() => { const n = document.getElementById('dk-' + next.id); n && n.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250);
    else if (c.items.every(x => !(repetitions(x,inst) > 0) || ((d.a[inst] || {})[x.id] || 0) >= repetitions(x,inst))) toast(`اكتملت ${c.name}، تقبّل الله منك`);
  } else if (deltaN > 0) buzz(6);
}
function exportData() {
  if(nativeApp){window.ThabatAndroid.backup(JSON.stringify(S));return;}
  S.lastBackup = Date.now(); save();
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `thabat-backup-${todayKey()}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('تم حفظ النسخة الاحتياطية'); render();
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || typeof data.days !== 'object' || !data.settings) throw 0;
      localStorage.setItem(STORE, JSON.stringify(data)); S = load(); S.onboarded = true; save();
      toast('تمت استعادة بياناتك'); render(); scheduleReminders(); refreshPush();
    } catch (e) { toast('الملف غير صالح'); }
  };
  r.readAsText(file);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const act = b.dataset.act, v = b.dataset.v, k = UI.date;
  if (act === 'fast-plan') return;
  if(act==='calendar-export')return exportCalendar();
  if(act==='calendar-subscribe')return subscribeRenewal();
  if(nativeApp && act==='android-toggle'){if(S.settings.lat==null)return toast('اختر المدينة أولًا');syncNative();window.ThabatAndroid.toggle();return;}
  if(nativeApp && act==='android-exact')return window.ThabatAndroid.alarmAccess();
  if(nativeApp && act==='android-notifications')return window.ThabatAndroid.notificationSettings();
  if(act==='other-city'){locationSerial++;openCitySearch();return;}
  if(act==='save-coordinates')return saveCoordinates();
  if(act==='world-city'){const [name,,ar,cc,lat,lon]=worldCities[Number(v)];closeSheet();return saveLocation(lat,lon,(ar||name)+' · '+cc);}
  if (featureAction(act,v)) return;
  if (b.closest('#sheet') && !['close-sheet', 'wipe-yes'].includes(act)) return;
  switch (act) {
    case 'close-sheet': closeSheet(); return;
    case 'nav': UI.worship=null; UI.view = v; UI.cat = null; window.scrollTo(0, 0); break;
    case 'onb-next': UI.onb++; break;
    case 'onb-gender': delete S.settings.accent; S.settings.gender = v; break;
    case 'onb-mode': UI.gentle = v === 'gentle'; break;
    case 'onb-done': {
      if (UI.gentle) S.settings.sections = { sunnah: false, adhkar: true, fasting: false, friday: true, quran: false, qada: true };
      S.onboarded = true; S.start = todayKey(); UI.view = 'today'; save();
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e2) {}
      break;
    }
    case 'geo': useGeo(); return;
    case 'day': { const nd = keyOf(addDays(parseKey(k), +v)); if (nd >= S.start && nd <= todayKey()) UI.date = nd; break; }
    case 'goto-today': UI.date = todayKey(); break;
    case 'status': setStatus(k, b.dataset.p, v); break;
    case 'excused': setExcused(k); break;
    case 'sunnah': { const d = day(k, true); d.s[v] = !d.s[v]; if (!d.s[v]) delete d.s[v]; buzz(8); break; }
    case 'friday': { const d = day(k, true); d.fr[v] = !d.fr[v]; break; }
    case 'quran': { const d = day(k, true); d.q = Math.max(0, (d.q || 0) + +v); break; }
    case 'fast': { const d = day(k, true); d.f = !d.f; break; }
    case 'info-general': return virtueSheet('فضل الصلاة', PRAYER_GENERAL.map(x => x.text).join(' — '), PRAYER_GENERAL.map(x => x.src).join('؛ '));
    case 'info-prayer': { const p = PRAYERS.find(x => x.id === v); return virtueSheet('فضل صلاة ' + p.name, p.virtue, p.src); }
    case 'info-sunnah': { const s = sunnahFor(k).find(x => x.id === v); return virtueSheet(s.name, s.virtue, s.src); }
    case 'info-friday': { const f = FRIDAY.find(x => x.id === v); return virtueSheet(f.name, f.virtue, f.src); }
    case 'info-quran': return virtueSheet('فضل قراءة القرآن', QURAN_VIRTUE.text, QURAN_VIRTUE.src);
    case 'open-cat': UI.cat = v; UI.view = 'adhkar'; window.scrollTo(0, 0); break;
    case 'close-cat': UI.cat = null; window.scrollTo(0, 0); break;
    case 'ap': UI.apPrayer = v; break;
    case 'tap': return tapDhikr(v, 1);
    case 'dec': return tapDhikr(v, -1);
    case 'reset': return tapDhikr(v, 0);
    case 'vtoggle': { const key = UI.cat + v; UI.openV[key] = !UI.openV[key]; const c = ADHKAR.find(x => x.id === UI.cat); const el = document.getElementById('dk-' + v); if (el) el.outerHTML = dhikrCard(c, c.items.find(i => i.id === v)); return; }
    case 'cmp': UI.cmp = v; break;
    case 'month': UI.month = new Date(UI.month.getFullYear(), UI.month.getMonth() + +v, 1); break;
    case 'open-day': UI.date = v; UI.view = 'today'; window.scrollTo(0, 0); break;
    case 'qada': S.qada[b.dataset.p] += 1; break;
    case 'qada-done': S.qada[b.dataset.p] = Math.max(0, S.qada[b.dataset.p] - 1); S.qadaDone++; buzz(10); toast('تقبّل الله منك'); break;
    case 'qada-days': { const n = parseInt($('#qdays').value, 10); if (!(n > 0)) return toast('اكتب عدد الأيام أولًا'); PRAYER_IDS.forEach(p => S.qada[p] += n); toast(`أُضيفت ${num(n * 5)} صلاة`); break; }
    case 'qfast': S.qada.fast = Math.max(0, S.qada.fast + +v); break;
    case 'gender': S.settings.gender = v; break;
    case 'section': S.settings.sections[b.dataset.k] = !S.settings.sections[b.dataset.k]; if(b.dataset.k==='fasting'){scheduleReminders();refreshPush();} break;
    case 'remind': {
      if (!('Notification' in window)) return toast('هذا المتصفح لا يدعم الإشعارات');
      if (!S.settings.remind) {
        Notification.requestPermission().then(p => { S.settings.remind = p === 'granted'; save(); render(); scheduleReminders(); if (p !== 'granted') toast('لم يُسمح بالتنبيهات'); });
        return;
      }
      S.settings.remind = false; scheduleReminders(); break;
    }
    case 'export': return exportData();
    case 'import': $('#importFile').click(); return;
    case 'wipe': return openSheet(`<h3 style="color:var(--bad);margin-bottom:8px">حذف كل البيانات</h3><p style="margin:0">سيتم حذف كل سجلاتك نهائيًا من هذا الجهاز. ننصح بحفظ نسخة احتياطية أولًا.</p><button class="btn danger block" data-act="wipe-yes" style="margin-top:14px">نعم، احذف كل شيء</button>`);
    case 'wipe-yes': if(nativeApp && window.ThabatAndroid.enabled())window.ThabatAndroid.toggle(); if(pushActive()){disableDevicePush();} try { localStorage.removeItem(STORE); } catch (e3) {} S = defaultState(); UI.onb = 0; UI.view = 'today'; UI.date = todayKey(); closeSheet(); break;
    default: return;
  }
  save(); render();
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'importFile' && el.files[0]) return importData(el.files[0]);
  const act = el.dataset.act;
  if(el.id==='language'){S.settings.language=el.value;save();render();scheduleReminders();refreshPush();return;}
  if(el.id==='azan-kind'){S.settings.shortAzan=el.value==='2';save();syncNative();return;}
  if(el.id==='garden-phrase'){S.gardenPhrase=el.value;save();render();return;}
  if(el.id==='all-prayers'||el.dataset.prayerChoice){
    const ids=el.id==='all-prayers'?PRAYERS.map(p=>p.id):Array.from(document.querySelectorAll('[data-prayer-choice]:checked'),x=>x.dataset.prayerChoice);
    if(!ids.length){el.checked=true;return toast('اختر صلاة واحدة على الأقل أو أوقف التنبيهات');}
    S.settings.alertIds=ids;save();render();scheduleReminders();refreshPush();return;
  }
  if(el.id==='prayer-lead'){
    if(!el.validity.valid || el.value===''){el.value=leadMinutes();return toast('أدخل عددًا صحيحًا بين ٠ و٦٠');}
    S.settings.prayerLead=Number(el.value);save();scheduleReminders();refreshPush();return;
  }
  if (act === 'fast-plan') {
    S.settings.fastingPlan = {...fastPlan(),[el.value]:el.checked};
  } else if (act === 'city') {
    locationSerial++; const c = CITIES.find(x => x[0] === el.value); if (!c) return;
    Object.assign(S.settings, { city: c[0], lat: c[1], lng: c[2] });
  } else if (act === 'set') {
    S.settings[el.dataset.k] = el.dataset.num ? Number(el.value) : el.value;
  } else return;
  save(); render(); scheduleReminders(); if(['city','set','fast-plan'].includes(act)) refreshPush();
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ————— التنبيهات أثناء فتح التطبيق ————— */
let remindTimers = [];
function scheduleReminders() {
  if(nativeApp){syncNative();return;}
  remindTimers.forEach(clearTimeout); remindTimers = [];
  if (pushActive() || !S.settings.remind || !('Notification' in window) || Notification.permission !== 'granted') return;
  const t = timesFor(todayKey()); if (!t) return;
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const fast=fastingReminder(now,t);
  if(fast&&fast.at>+now)remindTimers.push(setTimeout(()=>notify(fast.title,'ثبات'),fast.at-now));
  for (const p of alertPrayers()) {
    const ms = (t[p.id] - h) * 3600000;
    const lead=leadMinutes(), early=ms-lead*60000;
    if(lead && early>0)remindTimers.push(setTimeout(()=>notify('اقترب موعد صلاة '+prayerName(p,todayKey()),'بقي '+num(lead)+' دقيقة'),early));
    if (ms > 0 && ms < 86400000) remindTimers.push(setTimeout(() => notify(`حان وقت صلاة ${prayerName(p, todayKey())}`, p.virtue), ms));
  }
}
function notify(title, body) {
  if(S.settings.language==="en"){title=englishText(title);body=englishText(body||"");}
  const opts = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang:document.documentElement.lang,dir:document.documentElement.dir };
  if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(title, opts));
  else try { new Notification(title, opts); } catch (e) {}
}

/* ————— بدء التشغيل ————— */
let lastDay = todayKey();
setInterval(() => {
  const tk = todayKey();
  if (tk !== lastDay) { if (UI.date === lastDay) UI.date = tk; lastDay = tk; refreshPush(); scheduleReminders(); render(); }
  else if (S.onboarded && UI.view === 'today' && UI.date === tk) {
    const n = document.querySelector('.next'); const np = nextPrayer();
    if (n && np) n.innerHTML = `<span>الصلاة القادمة: <b>${prayerName(np.p, tk)}</b> ${fmtTime(np.at)}</span><span>بعد ${fmtLeft(np.left)}</span>`;
  }
}, 30000);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
if (!nativeApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
render(); scheduleReminders();

refreshPush();

if(applePhone){ const syncRenewal=()=>updateFeed(calendarState()).catch(()=>{}); syncRenewal();window.addEventListener('online',syncRenewal); }
