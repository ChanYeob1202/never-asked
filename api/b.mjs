import {handleBox} from '../lib/box.mjs'
import {blobStore} from '../lib/blob-store.mjs'
const run=req=>handleBox(req,blobStore)
export {run as GET,run as PUT}
