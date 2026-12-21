// Server rules, run against an in-memory store
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {handle} from './lib/handler.mjs'
import {handleBox} from './lib/box.mjs'
const db=new Map()
const store={getJSON:async k=>db.has(k)?JSON.parse(db.get(k)):null,exists:async k=>db.has(k),stream:async k=>db.get(k),create:async(k,b)=>{if(db.has(k))return false;db.set(k,b);return true},write:async(k,b)=>{db.set(k,b)},remove:async ks=>ks.forEach(k=>db.delete(k))}
let sent=[]
const notify=async subs=>{sent.push(subs)}
const sha=s=>createHash('sha256').update(s).digest('hex')
const req=(method,k,body,headers={})=>handle(new Request('https://test/api/v?id='+'a'.repeat(32),{method,headers:{'X-Key':k,'X-Write':sha('b'.repeat(64)),...(body?{}:{'Content-Length':'0'}),...headers},body}),store,notify)
let r='c'.repeat(64),w='b'.repeat(64)
const sub=JSON.stringify({endpoint:'https://fcm.googleapis.com/fcm/send/abc',keys:{p256dh:'BPk',auth:'xyz'}})
for(let [method,key,status,body,headers] of [
 ['POST',r,201],['POST',r,409],['GET',w,202],['HEAD',r,202],
 ['PATCH',w,403,sub],['PATCH',r,400,'{"endpoint":"https://evil.example/x","keys":{"p256dh":"a","auth":"b"}}'],['PATCH',r,204,sub],['PATCH',r,204,sub],
 ['PUT',w,201,'0'.repeat(50),{'Content-Length':'50'}],['PUT',w,409,'0'.repeat(50),{'Content-Length':'50'}],
 ['GET',w,409],['HEAD',r,200],['GET',r,200],['GET','d'.repeat(64),403],['DELETE',w,403],['DELETE',r,200],['GET',r,404]])
 assert.equal((await req(method,key,body,headers)).status,status,method+' '+status)
assert.equal(sent.length,1,'one notification for one answer');assert.equal(sent[0][0].lang,'ko');assert.equal(sent[0].length,1,'duplicate subscription stored once')
assert.ok(![...db.keys()].length,'delete removes meta, voice and subscriptions')
await req('POST',r);assert.equal((await req('PUT',w,'0'.repeat(4400001),{'Content-Length':'4400001'})).status,413)
// box
const box=(method,k,body)=>handleBox(new Request('https://test/api/b?id='+'e'.repeat(32),{method,headers:{'X-Key':k},body}),store)
let k='f'.repeat(64)
assert.equal((await box('GET',k)).status,404)
assert.equal((await box('PUT',k,'QUJD')).status,201)
assert.equal(await (await box('GET',k)).text(),'QUJD')
assert.equal((await box('PUT',k,'REVG')).status,200)
assert.equal(await (await box('GET',k)).text(),'REVG')
assert.equal((await box('GET','0'.repeat(64))).status,403)
assert.equal((await box('PUT','0'.repeat(64),'WFla')).status,403)
assert.equal((await box('PUT',k,'not base64!')).status,413)
console.log('ok')
