import {handle} from '../lib/handler.mjs'
import {blobStore} from '../lib/blob-store.mjs'
const run=req=>handle(req,blobStore)
export {run as GET,run as POST,run as PUT,run as DELETE}
