const headers={'Cache-Control':'private, no-store'};
async function readId(secret){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
function localParts(time,zone){
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  return Object.fromEntries(fmt.formatToParts(time).map(x=>[x.type,x.value]));
}
function nineAM(d,zone){
  const aim=+d+9*3600000;let guess=aim;
  for(let i=0;i<3;i++){const p=localParts(guess,zone), delta=aim-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);if(!delta)break;guess+=delta;}
  return new Date(guess);
}
const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
export function feed(state,origin,now=new Date()){
  const en=state.language==='en';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thabat//Monthly export reminder//AR','CALSCALE:GREGORIAN',en?'X-WR-CALNAME:Thabat calendar reminder':'X-WR-CALNAME:تذكير تصدير ثبات','REFRESH-INTERVAL;VALUE=DURATION:PT1H','X-PUBLISHED-TTL:PT1H'];
  const p=localParts(now,state.zone), start=Date.UTC(+p.year,+p.month-1,+p.day);
  for(let i=0;i<62;i++){
    const day=new Date(start+i*86400000), date=day.toISOString().slice(0,10);
    const month=new Date(Date.UTC(day.getUTCFullYear(),day.getUTCMonth()+(day.getUTCDate()>=27?1:0),1)).toISOString().slice(0,7);
    if(date<state.first || state.covered>=month)continue;
    const at=nineAM(day,state.zone);
    lines.push('BEGIN:VEVENT','UID:'+date+'-export@thabat.local','DTSTAMP:'+stamp(new Date(state.updated)),'DTSTART:'+stamp(at),'DTEND:'+stamp(new Date(+at+60000)),en?'SUMMARY:Thabat · Export prayer times':'SUMMARY:ثبات · تصدير مواقيت الصلاة','URL:'+origin+'/','TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY',en?'DESCRIPTION:Open Thabat and export your prayer calendar':'DESCRIPTION:افتح ثبات واضغط تصدير التقويم','END:VALARM','END:VEVENT');
  }
  return lines.concat('END:VCALENDAR','').join('\r\n');
}
export class Renewal {
  constructor(ctx){this.storage=ctx.storage;}
  async fetch(req){
    const url=new URL(req.url);
    if(req.method==='POST'){
      const {first,covered,zone,language}=await req.json();
      const old=await this.storage.get('state');
      const state={first:old?.first||first,covered:old?.covered>covered?old.covered:covered,zone,language};
      if(!old||old.covered!==state.covered||old.zone!==zone||old.language!==language)await this.storage.put('state',{...state,updated:Date.now()});
      return new Response(null,{status:204});
    }
    const state=await this.storage.get('state');
    if(!state)return new Response(null,{status:404});
    return new Response(feed(state,url.origin),{headers:{...headers,'Content-Type':'text/calendar; charset=utf-8'}});
  }
}
import {track} from './metrics.mjs';
export {Metrics} from './metrics.mjs';
export default {async fetch(req,env,ctx){
  const result=await track(req,env,ctx);
  if(result)return result;
  const url=new URL(req.url);
  const stub=id=>env.RENEWALS.get(env.RENEWALS.idFromName(id));
  if(url.pathname==='/api/calendar' && req.method==='POST'){
    if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return new Response(null,{status:403});
    try{
      const data=await req.json();
      if(!/^[a-f0-9-]{72}$/.test(data.secret)||!/^\d{4}-\d\d-27$/.test(data.first)||!/^$|^\d{4}-(0[1-9]|1[0-2])$/.test(data.covered)||typeof data.zone!=='string')throw Error();
      localParts(Date.now(),data.zone);
      const id=await readId(data.secret);
      const result=await stub(id).fetch(new Request(req.url,{method:'POST',body:JSON.stringify({first:data.first,covered:data.covered,zone:data.zone,language:data.language==="en"?"en":"ar"})}));
      if(!result.ok)return result;
      return Response.json({id},{headers});
    }catch{return new Response(null,{status:400});}
  }
  const match=/^\/api\/calendar\/([a-f0-9]{64})\.ics$/.exec(url.pathname);
  if(match&&req.method==='GET')return stub(match[1]).fetch(req);
  if(url.pathname.startsWith('/api/'))return new Response(null,{status:404});
  return env.ASSETS.fetch(req);
}};
