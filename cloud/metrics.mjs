const headers={'Cache-Control':'private, no-store'};
const json=x=>Response.json(x,{headers});
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export class Metrics{
 constructor(state){
  this.sql=state.storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS hits(d TEXT,app TEXT,v TEXT,kind TEXT,b TEXT,n INTEGER,PRIMARY KEY(d,app,v,kind,b))');
  this.sql.exec('CREATE INDEX IF NOT EXISTS byapp ON hits(app,kind,d)');
 }
 async fetch(req){
  const p=new URL(req.url).pathname;
  const rows=(q,...args)=>Array.from(this.sql.exec(q,...args));
  if(p==='/hit'){
   const {app,v,kind,b}=await req.json();
   this.sql.exec('INSERT INTO hits VALUES(?,?,?,?,?,1) ON CONFLICT(d,app,v,kind,b) DO UPDATE SET n=n+1',day(),app,v,kind,b);
   return json(true)
  }
  if(p==='/totals')return json(Object.fromEntries(rows("SELECT app,sum(n) n FROM hits WHERE kind='apk' GROUP BY app").map(r=>[r.app,r.n])));
  const report={today:day()};
  for(const [key,period] of Object.entries({all:"'—'",version:'v',daily:'d',weekly:"date(d,'-6 days','weekday 1')",monthly:'substr(d,1,7)'})){
   report[key]=rows("SELECT app,"+period+" period, sum(CASE WHEN kind='apk' THEN n ELSE 0 END) downloads,count(DISTINCT CASE WHEN kind='apk' THEN b END) browsers,sum(CASE WHEN kind='web' THEN n ELSE 0 END) opens FROM hits "+(key==='version'?"WHERE kind='apk' ":"")+"GROUP BY 1,2 ORDER BY 2 DESC,1 LIMIT 740")
  }
  return json(report)
 }
}
async function hash(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),n=>n.toString(16).padStart(2,'0')).join('')}
export async function track(req,env,ctx){
 const path=new URL(req.url).pathname;
 const stats=()=>env.METRICS.get(env.METRICS.idFromName('directory'));
 if(path==='/api/totals')return stats().fetch('https://internal/totals');
 if(path==='/api/report'){
  if(!env.STATS_PASSWORD)return new Response(null,{status:503,headers});
  if(req.method!=='POST'||await hash(req.headers.get('Authorization')||'')!==await hash('Bearer '+env.STATS_PASSWORD))return new Response(null,{status:401,headers});
  return stats().fetch('https://internal/report')
 }
 const apk=/^\/downloads\/(Thabat|Azkar)-([0-9.]+)\.apk$/.exec(path);
 const web=/^\/api\/open\/(Thabat|Azkar)$/.exec(path);
 if(!apk&&!web)return;
 const app=(apk||web)[1];
 const r=apk?await env.ASSETS.fetch(req):new Response(null,{status:302,headers:{Location:app==='Thabat'?'/':'https://mohameddia-crypto.github.io/Azkar/'}});
 if(req.method!=='GET'||(apk&&r.status!==200&&!(r.status===206&&/^bytes=0-/.test(req.headers.get('Range')||'')))||/prefetch|prerender/i.test([req.headers.get('Purpose'),req.headers.get('Sec-Purpose')].join(' ')))return r;
 const res=new Response(r.body,r);res.headers.set('Cache-Control','private, no-store');
 const prior=/(?:^|; *)__Host-thabat=([a-f0-9-]{36})(?:;|$)/.exec(req.headers.get('Cookie')||'');
 const id=prior?prior[1]:crypto.randomUUID();
 if(!prior)res.headers.append('Set-Cookie','__Host-thabat='+id+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=7776000');
 ctx.waitUntil((async()=>{const b=await hash(app+id);await stats().fetch('https://internal/hit',{method:'POST',body:JSON.stringify({app,b,v:apk?apk[2]:'web',kind:apk?'apk':'web'})})})().catch(()=>console.error('Metrics write failed')));
 return res
}
