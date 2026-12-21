// Same rules as the original Cloudflare Worker (api.mjs), with the R2 bucket replaced
// by a small store interface backed by Vercel Blob (see lib/blob-store.mjs).
// Each question lives under mail/<id>/: meta.json holds {r,w,exp} (hashes only),
// voice holds the encrypted answer. Both are private blobs.
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
export const MAX_BYTES=4400000 // Vercel Functions accept request bodies up to 4.5 MB
export async function handle(req,store){
 const u=new URL(req.url),method=req.method
 const out=(status,body=null,type='text/plain')=>new Response(body,{status,headers:{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
 const id=u.searchParams.get('id')||u.pathname.split('/').pop(),s=req.headers.get('X-Key')||''
 if(!/^[a-f0-9]{32}$/.test(id)||!/^[a-f0-9]{64}$/.test(s))return out(404)
 const metaKey='mail/'+id+'/meta.json',voiceKey='mail/'+id+'/voice',h=await hash(s)
 const m=await store.getJSON(metaKey)
 if(method==='POST'){
  let w=req.headers.get('X-Write')
  if(!/^[a-f0-9]{64}$/.test(w||'')||m)return out(409)
  return out(await store.create(metaKey,JSON.stringify({r:h,w,exp:String(Date.now()+7*86400000)}),'application/json')?201:409)
 }
 if(!m)return out(404)
 const reader=h===m.r,writer=h===m.w
 if(!reader&&!writer)return out(403)
 if(method==='DELETE'&&reader){await store.remove([metaKey,voiceKey]);return out(200)}
 if(method==='DELETE')return out(403)
 const answered=await store.exists(voiceKey)
 if(method==='GET'&&reader&&answered)return out(200,await store.stream(voiceKey),'application/octet-stream')
 if(answered)return out(409)
 if(Date.now()>Number(m.exp))return out(410)
 if(method==='GET')return out(202)
 if(method!=='PUT'||!writer)return out(403)
 const n=Number(req.headers.get('content-length'))
 if(n<30||n>MAX_BYTES)return out(413)
 const body=new Uint8Array(await req.arrayBuffer())
 if(body.byteLength<30||body.byteLength>MAX_BYTES)return out(413)
 // create() never overwrites, so only the first answer is kept
 return out(await store.create(voiceKey,body,'application/octet-stream')?201:409)
}
