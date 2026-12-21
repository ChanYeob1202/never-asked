# 미처 묻지 못한 말 (Never Asked) — Vercel + Blob

Live: https://never-asked-blob.vercel.app

- `ui/` vanilla JS page; `build.mjs` inlines it into `public/index.html`
- `api/v.mjs` serverless function behind `/v/:id` (see `vercel.json`)
- `lib/handler.mjs` the original Worker rules; `lib/blob-store.mjs` stores data in a private Vercel Blob store
  (`mail/<id>/meta.json` holds reader/writer hashes and expiry, `mail/<id>/voice` holds the AES-GCM encrypted answer)
- Needs `BLOB_READ_WRITE_TOKEN` (added automatically when a Blob store is connected to the project)
- Uploads are capped at 4.4 MB (Vercel's 4.5 MB request body limit)

```
npm install
npm test    # handler rules with an in-memory store
npm run build
```
