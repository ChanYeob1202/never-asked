self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.title||'미처 묻지 못한 말',{body:d.body||'목소리 답장이 도착했어요.',tag:'answer'}))})
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/#archive'))})
