async function inc(kv,key){const v=parseInt(await kv.get(key)||'0',10)+1;await kv.put(key,String(v));return v;}
export async function onRequestPost({request,env}){
 const kv=env.VISITS_KV; if(!kv) return Response.json({ok:true});
 const country=request.headers.get('cf-ipcountry')||'XX';
 const now=new Date(Date.now()+9*3600*1000); const d=now.toISOString().slice(0,10);
 await Promise.all([inc(kv,'total'),inc(kv,'day:'+d),inc(kv,'month:'+d.slice(0,7)),inc(kv,'year:'+d.slice(0,4)),inc(kv,'country:'+country)]);
 return Response.json({ok:true});
}
export async function onRequestGet({env}){
 const kv=env.VISITS_KV; if(!kv) return Response.json({total:0,day:{},month:{},year:{},country:{}});
 const out={total:parseInt(await kv.get('total')||'0',10),day:{},month:{},year:{},country:{}};
 let cursor; do{const list=await kv.list(cursor?{cursor}:{}); for(const k of list.keys){const [p,...rest]=k.name.split(':'); if(out[p]) out[p][rest.join(':')]=parseInt(await kv.get(k.name)||'0',10);} cursor=list.list_complete?null:list.cursor;}while(cursor);
 return Response.json(out);
}
