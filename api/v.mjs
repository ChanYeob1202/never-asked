import {handle} from '../lib/handler.mjs'
import {blobStore} from '../lib/blob-store.mjs'
import {notify} from '../lib/notify.mjs'
const run=req=>handle(req,blobStore,notify)
export {run as GET,run as POST,run as PUT,run as DELETE,run as PATCH,run as HEAD}
