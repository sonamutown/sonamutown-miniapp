async function inc(kv,key){const v=parseInt(await kv.get(key)||'0',10)+1;await kv.put(key,String(v));return v;}
export async function onRequestPost({request,env}){
 try{
 const kv=env.VISITS_KV; if(!kv) return Response.json({ok:true});
 const country=request.headers.get('cf-ipcountry')||'XX';
 const now=new Date(Date.now()+9*3600*1000); const d=now.toISOString().slice(0,10);
 await inc(kv,'total');await inc(kv,'day:'+d);await inc(kv,'month:'+d.slice(0,7));await inc(kv,'year:'+d.slice(0,4));await inc(kv,'country:'+country);
 }catch(e){}
 return Response.json({ok:true});
}
export async function onRequestGet({env}){
 const out={total:0,day:{},month:{},year:{},country:{}};
 try{
 const kv=env.VISITS_KV; if(!kv) return Response.json(out);
 out.total=parseInt(await kv.get('total')||'0',10);
 const list=await kv.list();
 for(const k of list.keys){const i=k.name.indexOf(':'); if(i<0)continue; const p=k.name.slice(0,i); if(out[p]) out[p][k.name.slice(i+1)]=parseInt(await kv.get(k.name)||'0',10);}
 }catch(e){out.error=String(e&&e.message||e);}
 return Response.json(out);
}
