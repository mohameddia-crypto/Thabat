/* حساب مواقيت الصلاة على الجهاز (مبني على الخوارزمية الفلكية المعروفة من PrayTimes.org) */
const PT = (() => {
  const METHODS = {
    egypt:   { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
    makkah:  { name: 'أم القرى (مكة المكرمة)', fajr: 18.5, ishaMin: 90 },
    mwl:     { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
    karachi: { name: 'جامعة العلوم الإسلامية بكراتشي', fajr: 18, isha: 18 },
    isna:    { name: 'أمريكا الشمالية (ISNA)', fajr: 15, isha: 15 }
  };
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const acot = x => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const fixAngle = a => fix(a, 360), fixHour = a => fix(a, 24);

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = fixAngle(357.529 + 0.98560028 * D);
    const q = fixAngle(280.459 + 0.98564736 * D);
    const L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fixHour(RA) };
  }

  function getTimes(date, lat, lng, methodId, asrSchool) {
    const M = METHODS[methodId] || METHODS.egypt;
    const tz = -date.getTimezoneOffset() / 60;
    const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
    const midDay = t => fixHour(12 - sunPos(jd + t).eqt);
    const angleTime = (angle, t, ccw) => {
      const decl = sunPos(jd + t).decl, noon = midDay(t);
      const T = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return noon + (ccw ? -T : T);
    };
    const asrTime = (factor, t) => {
      const decl = sunPos(jd + t).decl;
      return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t);
    };
    let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = k => t[k] / 24;
      t = {
        fajr: angleTime(M.fajr, p('fajr'), true),
        sunrise: angleTime(0.833, p('sunrise'), true),
        dhuhr: midDay(p('dhuhr')),
        asr: asrTime(asrSchool === 'hanafi' ? 2 : 1, p('asr')),
        sunset: angleTime(0.833, p('sunset')),
        isha: M.ishaMin ? null : angleTime(M.isha, p('isha'))
      };
      if (M.ishaMin) t.isha = t.sunset + M.ishaMin / 60;
    }
    const nightLen = 24 - (t.sunset - t.sunrise);
    if (isNaN(t.fajr)) t.fajr = t.sunrise - nightLen * M.fajr / 60;
    if (isNaN(t.isha)) t.isha = t.sunset + nightLen * (M.isha || 18) / 60;
    const out = {};
    for (const k in t) {
      let v = t[k] + tz - lng / 15;
      if (k === 'dhuhr') v += 1 / 60;
      out[k] = fixHour(v);
    }
    out.maghrib = out.sunset;
    return out;
  }
  return { METHODS, getTimes };
})();
