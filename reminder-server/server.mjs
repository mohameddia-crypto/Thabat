import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import webpush from 'web-push';
const {PUBLIC_KEY,PRIVATE_KEY,CONTACT,ORIGIN}=process.env;
if(!ORIGIN || !PUBLIC_KEY || !PRIVATE_KEY || !CONTACT) throw Error('Configure ORIGIN, CONTACT, PUBLIC_KEY and PRIVATE_KEY.');
webpush.setVapidDetails(CONTACT,PUBLIC_KEY,PRIVATE_KEY);
const db=new DatabaseSync(process.env.DB_PATH || 'reminders.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS devices (token TEXT PRIMARY KEY, endpoint TEXT UNIQUE, subscription TEXT, events TEXT)');
const names=new Set(['fajr','dhuhr','asr','maghrib','isha','fast']);
function validSubscription(sub){
  const u=new URL(sub.endpoint);
  const allowed=['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'];
  return u.protocol==='https:' && !u.username && !u.password && !u.port &&
    (allowed.includes(u.hostname) || u.hostname.endsWith('.notify.windows.com') || u.hostname.endsWith('.push.apple.com')) &&
    /^[\w-]{87}$/.test(sub.keys?.p256dh) && /^[\w-]{22}$/.test(sub.keys?.auth);
}
const hash=value=>createHash('sha256').update(value).digest('hex');
http.createServer(async(req,res)=>{
  function send(code,data={}){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
  if(req.url!=='/api/reminders') return send(404);
  if(req.method==='GET') return send(200,{publicKey:PUBLIC_KEY});
  if(req.headers.origin!==ORIGIN || req.headers['content-type']!=='application/json') return send(403);
  try{
    let body=''; for await(const chunk of req){body+=chunk;if(body.length>24000)return send(413);}
    const {token,subscription,events}=JSON.parse(body);
    if(typeof token!=='string'||!/^[-a-f0-9]{36}$/.test(token))return send(400);
    const key=hash(token);
    if(req.method==='DELETE'){db.prepare('DELETE FROM devices WHERE token=?').run(key);return send(200);}
    if(req.method!=='POST'||!validSubscription(subscription)||!Array.isArray(events)||!events.length||events.length>385)return send(400);
    const now=Date.now();
    if(!events.every((e,i)=>names.has(e.prayer)&&Number.isSafeInteger(e.at)&&e.at>now-60000&&e.at<now+36*86400000&&(!i||e.at>=events[i-1].at)))return send(400);
    db.prepare('INSERT INTO devices VALUES (?,?,?,?) ON CONFLICT(token) DO UPDATE SET endpoint=excluded.endpoint,subscription=excluded.subscription,events=excluded.events').run(key,subscription.endpoint,JSON.stringify(subscription),JSON.stringify(events));
    send(200);
  }catch{send(400);}
}).listen(Number(process.env.PORT || 8787),'127.0.0.1');
let running=false;
async function tick(){
  if(running)return;
  running=true;
  try{
    for(const row of db.prepare('SELECT * FROM devices').all()){
      const events=JSON.parse(row.events), now=Date.now();
      if(events[0]?.at>now)continue;
      const due=events.filter(e=>e.at<=now).at(-1);
      if(due && now-due.at<5*60000){
        try{await webpush.sendNotification(JSON.parse(row.subscription),JSON.stringify(due),{TTL:120,timeout:8000});}
        catch(err){if([404,410].includes(err.statusCode)){db.prepare('DELETE FROM devices WHERE token=? AND events=?').run(row.token,row.events);continue;}continue;}
      }
      const left=events.filter(e=>e.at>now);
      if(left.length)db.prepare('UPDATE devices SET events=? WHERE token=? AND events=?').run(JSON.stringify(left),row.token,row.events);
      else db.prepare('DELETE FROM devices WHERE token=? AND events=?').run(row.token,row.events);
    }
  }finally{running=false;}
}
setInterval(()=>tick().catch(()=>console.error('Reminder scan failed')),15000);
