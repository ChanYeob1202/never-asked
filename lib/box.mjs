// "내 보관함 링크": an encrypted copy of the child's question list, so the archive opens on any device.
// The client derives three values from the secret in the link: the box id, an auth token (sent as X-Key)
// and an AES key (never sent). The server keeps only sha256(auth token) and the ciphertext.
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
export const BOX_MAX=1000000
export async function handleBox(req,store){
 const u=new URL(req.url),method=req.method
 const out=(status,body=null,type='text/plain')=>new Response(body,{status,headers:{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
 const id=u.searchParams.get('id')||u.pathname.split('/').pop(),s=req.headers.get('X-Key')||''
 if(!/^[a-f0-9]{32}$/.test(id)||!/^[a-f0-9]{64}$/.test(s))return out(404)
 const key='box/'+id+'.json',h=await hash(s),box=await store.getJSON(key)
 if(box&&box.a!==h)return out(403)
 if(method==='GET')return box?out(200,box.data,'text/plain'):out(404)
 if(method!=='PUT')return out(405)
 const data=await req.text()
 if(!data||data.length>BOX_MAX||!/^[A-Za-z0-9+/=]+$/.test(data))return out(413)
 const body=JSON.stringify({a:h,data})
 if(!box)return out(await store.create(key,body,'application/json')?201:409)
 await store.write(key,body,'application/json')
 return out(200)
}
