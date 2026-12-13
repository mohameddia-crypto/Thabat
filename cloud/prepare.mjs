import {mkdir,cp,readdir} from 'node:fs/promises';
await mkdir('public',{recursive:true});
for(const name of await readdir('.')){
  if(name.endsWith('.json')||name==='icons'||name==='downloads'||/\.(html|css|js|webmanifest)$/.test(name))await cp(name,'public/'+name,{recursive:true});
}
