// Same scenario as the original test.mjs, run against the Vercel handler with an in-memory store
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {handle} from './lib/handler.mjs'
const db=new Map()
const store={getJSON:async k=>db.has(k)?JSON.parse(db.get(k)):null,exists:async k=>db.has(k),stream:async k=>db.get(k),create:async(k,b)=>{if(db.has(k))return false;db.set(k,b);return true},remove:async ks=>ks.forEach(k=>db.delete(k))}
const req=(method,k,body)=>handle(new Request('https://test/api/v?id='+'a'.repeat(32),{method,headers:{'X-Key':k,'X-Write':createHash('sha256').update('b'.repeat(64)).digest('hex'),'Content-Length':String(body?.length||0)},body}),store)
let r='c'.repeat(64),w='b'.repeat(64)
for(let [method,key,status] of [['POST',r,201],['POST',r,409],['GET',w,202],['PUT',w,201],['PUT',w,409],['GET',w,409],['GET',r,200],['GET','d'.repeat(64),403],['DELETE',w,403],['DELETE',r,200],['GET',r,404]])assert.equal((await req(method,key,method==='PUT'?'0'.repeat(50):undefined)).status,status,method+' '+status)
// oversize upload is refused
await req('POST',r);assert.equal((await req('PUT',w,'0'.repeat(4400001))).status,413)
console.log('ok')
