/* ثبات — يعمل دون اتصال */
const VERSION = 'thabat-v24-stats';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js','plus.js','duas.js','names.js','icons/land0.webp','icons/land1.webp','icons/land2.webp', 'features.js','language.js','readings-en.js', 'push.js', 'calendar.js','city-list.js','locations.js', 'data.js', 'praytimes.js', 'manifest.webmanifest', 'manifest-blue.webmanifest','manifest-rose.webmanifest',
  'icons/thabat-mark.png','icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('thabat-') && k !== VERSION && k !== 'thabat-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(/^\/(api|downloads|apps|stats)\b/.test(url.pathname))return;
  if (url.pathname.includes('/api/') || /^\/(apps|downloads|azkar\.json|thabat\.json)/.test(url.pathname)) return;
  if (e.request.method !== 'GET') return;
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    e.respondWith(caches.open('thabat-fonts').then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; }).catch(() => hit || caches.match('index.html'));
    return hit || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
self.addEventListener('push', event=>{
  const data=event.data?.json() || {};
  const en=data.language==='en';
  const names=en?{fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'}:{fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
  event.waitUntil(self.registration.showNotification(data.prayer==='fast'?data.title:(en?(data.early?'Prepare for ':'Time for '):data.early?'ثبات · اقترب موعد صلاة ':'ثبات · حان وقت صلاة ')+(names[data.prayer] || ''),{icon:'icons/icon-192.png',tag:'prayer-'+data.at,lang:en?'en':'ar',dir:en?'ltr':'rtl'}));
});
