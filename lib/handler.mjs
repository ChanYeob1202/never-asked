// Same rules as the original Cloudflare Worker (api.mjs), with the R2 bucket replaced
// by a small store interface backed by Vercel Blob (see lib/blob-store.mjs).
// Each question lives under mail/<id>/: meta.json holds {r,w,exp} (hashes only),
// voice holds the encrypted answer, push.json the child's push subscriptions. All private blobs.
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
// only real browser push services, so the server never posts to arbitrary URLs
const pushHost=e=>{try{const u=new URL(e);return u.protocol==='https:'&&e.length<1000&&/(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname)}catch{return false}}
const validSub=s=>s&&typeof s.endpoint==='string'&&pushHost(s.endpoint)&&typeof s.keys?.p256dh==='string'&&s.keys.p256dh.length<200&&typeof s.keys?.auth==='string'&&s.keys.auth.length<100
export const MAX_BYTES=4400000 // Vercel Functions accept request bodies up to 4.5 MB
export async function handle(req,store,notify=async()=>{}){
 const u=new URL(req.url),method=req.method
 const out=(status,body=null,type='text/plain')=>new Response(body,{status,headers:{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
 const id=u.searchParams.get('id')||u.pathname.split('/').pop(),s=req.headers.get('X-Key')||''
 if(!/^[a-f0-9]{32}$/.test(id)||!/^[a-f0-9]{64}$/.test(s))return out(404)
 const metaKey='mail/'+id+'/meta.json',voiceKey='mail/'+id+'/voice',pushKey='mail/'+id+'/push.json',h=await hash(s)
 const m=await store.getJSON(metaKey)
 if(method==='POST'){
  let w=req.headers.get('X-Write')
  if(!/^[a-f0-9]{64}$/.test(w||'')||m)return out(409)
  return out(await store.create(metaKey,JSON.stringify({r:h,w,exp:String(Date.now()+7*86400000)}),'application/json')?201:409)
 }
 if(!m)return out(404)
 const reader=h===m.r,writer=h===m.w
 if(!reader&&!writer)return out(403)
 if(method==='DELETE'&&reader){await store.remove([metaKey,voiceKey,pushKey]);return out(200)}
 // reader registers a device for "answer arrived" push notifications
 if(method==='PATCH'&&reader){
  let sub;try{sub=JSON.parse(await req.text())}catch{return out(400)}
  if(!validSub(sub))return out(400)
  const subs=((await store.getJSON(pushKey))||[]).filter(x=>x.endpoint!==sub.endpoint)
  await store.write(pushKey,JSON.stringify([...subs,{endpoint:sub.endpoint,keys:{p256dh:sub.keys.p256dh,auth:sub.keys.auth},lang:sub.lang==='en'?'en':'ko'}].slice(-5)),'application/json')
  return out(204)
 }
 if(method==='PATCH')return out(403)
 if(method==='DELETE')return out(403)
 const answered=await store.exists(voiceKey)
 // HEAD lets the archive check for new answers without downloading them
 if(method==='HEAD'&&reader&&answered)return out(200)
 if(method==='GET'&&reader&&answered)return out(200,await store.stream(voiceKey),'application/octet-stream')
 if(answered)return out(409)
 if(Date.now()>Number(m.exp))return out(410)
 if(method==='GET'||method==='HEAD')return out(202)
 if(method!=='PUT'||!writer)return out(403)
 const n=Number(req.headers.get('content-length'))
 if(n<30||n>MAX_BYTES)return out(413)
 const body=new Uint8Array(await req.arrayBuffer())
 if(body.byteLength<30||body.byteLength>MAX_BYTES)return out(413)
 // create() never overwrites, so only the first answer is kept
 if(!await store.create(voiceKey,body,'application/octet-stream'))return out(409)
 // tell the child's devices; a failed notification never fails the answer
 try{const subs=await store.getJSON(pushKey);if(subs?.length)await notify(subs)}catch{}
 return out(201)
}
