import webpush from 'web-push'
const {VAPID_PUBLIC_KEY:pub,VAPID_PRIVATE_KEY:priv,VAPID_SUBJECT:subject='https://never-asked-blob.vercel.app'}=process.env
if(pub&&priv)webpush.setVapidDetails(subject,pub,priv)
// The payload carries no question text or names: the server never sees them.
export async function notify(subs){
 if(!pub||!priv)return
 const text={ko:{title:'미처 묻지 못한 말',body:'목소리 답장이 도착했어요. 보관함에서 들어 보세요.'},en:{title:'Never Asked',body:'A voice answer just arrived. Listen in your archive.'}}
 await Promise.allSettled(subs.map(s=>webpush.sendNotification({endpoint:s.endpoint,keys:s.keys},JSON.stringify(text[s.lang]||text.ko),{TTL:7*86400,urgency:'normal'})))
}
