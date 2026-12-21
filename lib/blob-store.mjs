import {put,head,get,del,BlobNotFoundError} from '@vercel/blob'
const opts={access:'private'}
const missing=e=>e instanceof BlobNotFoundError||e?.name==='BlobNotFoundError'
export const blobStore={
 async getJSON(key){try{const r=await get(key,{...opts,useCache:false});if(!r||r.statusCode===304)return null;return JSON.parse(await new Response(r.stream).text())}catch(e){if(missing(e))return null;throw e}},
 async exists(key){try{await head(key);return true}catch(e){if(missing(e))return false;throw e}},
 async stream(key){const r=await get(key,{...opts,useCache:false});return r.stream},
 // never overwrites: if the key already exists, the write is refused and we report false
 async create(key,body,contentType){try{await put(key,body,{...opts,contentType,addRandomSuffix:false,allowOverwrite:false});return true}catch(e){if(await this.exists(key))return false;throw e}},
 async write(key,body,contentType){await put(key,body,{...opts,contentType,addRandomSuffix:false,allowOverwrite:true})},
 async remove(keys){await del(keys)}
}
