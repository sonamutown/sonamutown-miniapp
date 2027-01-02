async function load(kv){
 const raw=await kv.get('stats');
 if(raw) return JSON.parse(raw);
 const out={total:parseInt(await kv.get('total')||'0',10),day:{},month:{},year:{},country:{}};
 const list=await kv.list();
 for(const k of list.keys){const i=k.name.indexOf(':');if(i<0)continue;const p=k.name.slice(0,i);if(out[p])out[p][k.name.slice(i+1)]=parseInt(await kv.get(k.name)||'0',10);}
 return out;
}
export async function onRequestPost({request,env}){
 try{
 const kv=env.VISITS_KV; if(!kv) return Response.json({ok:true});
 const s=await load(kv);
 const country=request.headers.get('cf-ipcountry')||'XX';
 const d=new Date(Date.now()+9*3600*1000).toISOString().slice(0,10);
 s.total++; s.day[d]=(s.day[d]||0)+1; s.month[d.slice(0,7)]=(s.month[d.slice(0,7)]||0)+1; s.year[d.slice(0,4)]=(s.year[d.slice(0,4)]||0)+1; s.country[country]=(s.country[country]||0)+1;
 await kv.put('stats',JSON.stringify(s));
 }catch(e){}
 return Response.json({ok:true});
}
export async function onRequestGet({env}){
 try{ if(!env.VISITS_KV) return Response.json({total:0,day:{},month:{},year:{},country:{}}); return Response.json(await load(env.VISITS_KV)); }
 catch(e){ return Response.json({total:0,day:{},month:{},year:{},country:{}}); }
}
