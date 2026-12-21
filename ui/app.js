// Language: the person's own choice, else the language of the link they opened, else the browser's
const linkLang=(()=>{try{return JSON.parse(decodeURIComponent(location.hash.slice(7))).lang}catch{}})()
let lang=localStorage.getItem('lang')||(['ko','en'].includes(linkLang)?linkLang:navigator.language.startsWith('ko')?'ko':'en')
const L=(ko,en)=>lang==='en'?en:ko
const W=w=>lang==='en'?{엄마:'Mom',아빠:'Dad',부모님:'Mom & Dad'}[w]||w:w
const setLang=()=>{localStorage.setItem('lang',lang==='en'?'ko':'en');location.reload()}
const langBtn=()=>`<button class="lang" onclick="setLang()">${L('English','한국어')}</button>`
const $=q=>document.querySelector(q),main=$('main'),questions=lang==='en'?[
['Dreams & youth','When you were my age,\nwhat did you dream about?'],['Childhood','What was your favorite\ngame as a kid?'],['Our family','How did you feel when\nyou first held me?'],['A precious memory','If you could go back to one day,\nwhich day would it be?'],['Music','Could you play me a song\nyou loved at twenty?'],['My story','Is there a story about me as a kid\nthat I have never heard?'],['Heart','When do you laugh\nthe most these days?'],['Taste of memory','Is there a childhood food\nyou still think about?']]:[
['꿈과 청춘','내 나이 때는\n어떤 꿈을 꿨어?'],['어린 시절','어릴 때 가장 좋아했던\n놀이는 뭐였어?'],['우리 가족','나를 처음 안았을 때\n어떤 기분이었어?'],['소중한 기억','딱 하루로 돌아간다면\n언제로 가고 싶어?'],['음악','스무 살 때 즐겨 듣던 노래를\n조금만 들려줄래?'],['나의 이야기','내가 모르는 내 어릴 적\n이야기가 있어?'],['마음','요즘 언제 제일 많이 웃어?'],['추억의 맛','지금도 가끔 생각나는\n어린 시절 음식이 있어?']]
document.documentElement.lang=lang;document.title=L('미처 묻지 못한 말','Never Asked')
$('#brandname').textContent=L('미처 묻지 못한 말','Never Asked');$('#navask').textContent=L('질문하기','Ask');$('#navbox').textContent=L('보관함','Archive');$('#navguide').textContent=L('사용법','Guide');$('#langbtn').textContent=L('English','한국어')
let who='엄마',i=0,custom='',timer,rec,stream,clock,blob,screen=0,urls=[]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=d=>'<svg class="icon" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const mic=icon('M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4')
const msg=t=>{clearTimeout(timer);$('#msg').textContent=t;timer=setTimeout(()=>$('#msg').textContent='',4000)}
const clean=()=>{screen++;clearInterval(clock);if(rec?.state==='recording'){rec.onstop=null;rec.stop()}stream?.getTracks().forEach(t=>t.stop());urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
const url=b=>{let u=URL.createObjectURL(b);urls.push(u);return u}
function show(html,n=0){clean();main.innerHTML=html;document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('on',n===j));scrollTo(0,0)}
const q=()=>custom||questions[i][1]
function home(){show(`<div class="title"><h1>${L('누구에게 물어볼까요?','Who would you like to ask?')}</h1><div class="tabs">${['엄마','아빠','부모님'].map(w=>`<button class="${who===w?'selected':''}" aria-pressed="${who===w}" onclick="who='${w}';home()">${W(w)}</button>`).join('')}</div></div>
<section class="card"><div><div class="tag">${L(who+'에게','For '+W(who))} · ${custom?L('나의 질문','My question'):questions[i][0]}</div><h2>${esc(q())}</h2><div class="tools"><button onclick="custom='';i=(i+1)%questions.length;home()">${icon('M20 10a8 8 0 1 0-1 7M20 4v6h-6')}${L('다른 질문','Another question')}</button><button onclick="edit()">${icon('M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4')}${L('직접 쓰기','Write my own')}</button></div></div>${$('#tape').innerHTML}</section>
<div class="actions"><button class="main" onclick="create(this)">${icon('M4 5h16v14H4zM4 6l8 6 8-6')}${L('질문 링크 만들기','Create question link')}</button><button class="outline" onclick="answer()">${mic}${L('부모님 화면 체험','Preview the parent screen')}</button></div><p class="muted">${L('부모님은 가입 없이 목소리로 답할 수 있어요.','Your parents can answer with their voice, no sign-up needed.')} <a href="#" onclick="intro();return false">${L('사용법 보기','How it works')}</a></p>`)}
// First-visit introduction and how-to; reopened from the link under the home screen
function intro(){localStorage.setItem('seen','1');const steps=lang==='en'?[
['Pick a question','Choose one of our questions for Mom or Dad, or write your own.'],
['Send the link','Create a question link and send it in your family chat. Your parent answers with their voice, no app or sign-up needed.'],
['Listen in your archive','When they answer, a number shows on Archive. Turn on notifications to hear about it right away.'],
['Keep your archive link','Save “My archive link” in a message to yourself, so you can open your answers on any phone.']]:[
['질문 고르기','엄마, 아빠에게 묻고 싶은 질문을 고르거나 직접 써요.'],
['링크 보내기','질문 링크를 만들어 가족 대화방에 보내요. 부모님은 앱 설치나 가입 없이 목소리로 답해요.'],
['보관함에서 듣기','답이 오면 보관함에 숫자가 떠요. 알림을 켜 두면 바로 알 수 있어요.'],
['보관함 링크 저장하기','‘내 보관함 링크’를 카톡 나와의 채팅에 보내 두면 휴대폰이 바뀌어도 답장을 들을 수 있어요.']]
 show(`<div class="panel intro"><section class="card"><h1>${L('미처 묻지 못한 말','Never Asked')}</h1><p>${L('평소엔 쑥스러워 묻지 못했던 질문을 부모님께 보내고, 그 대답을 부모님 목소리로 간직하는 곳이에요.','Send your parents the questions you never got around to asking, and keep their answers in their own voice.')}</p></section>
<ol class="steps">${steps.map(([t,d],n)=>`<li><b>${n+1}. ${t}</b><p>${d}</p></li>`).join('')}</ol>
<button class="main" onclick="home()">${L('시작하기','Get started')}</button><p class="muted">${L('녹음은 암호화되어 질문을 만든 사람만 들을 수 있어요.','Recordings are encrypted. Only the person who asked can listen.')}</p></div>`,2)}
function edit(){show(`<div class="panel"><h1>${L(who+'에게 하고 싶은 말','What you want to ask '+W(who))}</h1><textarea maxlength="150" aria-label="${L('질문','Question')}">${esc(q())}</textarea><button onclick="home()">${L('취소','Cancel')}</button><button class="main" onclick="custom=$('textarea').value.trim();home()">${L('이 질문으로 할게요','Use this question')}</button></div>`);$('textarea').select()}
const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join(''),rand=n=>hex(crypto.getRandomValues(new Uint8Array(n))),enc=new TextEncoder()
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const keyFor=async w=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('voice:'+w)),'AES-GCM',false,['encrypt','decrypt'])
const list=()=>JSON.parse(localStorage.getItem('letters')||'[]')
const save=a=>localStorage.setItem('letters',JSON.stringify(a))
const api=(a,method='GET',body,headers={})=>fetch('/v/'+a.id,{method,headers:{'X-Key':a.r||a.w,...headers},body,cache:'no-store'})
const link=a=>location.origin+'/#reply='+encodeURIComponent(JSON.stringify({id:a.id,w:a.w,q:a.q,who:a.who,lang}))
// 내 보관함 링크: the question list, encrypted with a key from the link secret, kept on the server so any device can open it
const boxKey=()=>localStorage.getItem('box'),boxLink=()=>location.origin+'/#box='+boxKey()
const gone=()=>JSON.parse(localStorage.getItem('gone')||'[]')
const boxParts=async k=>({id:(await digest('box-id:'+k)).slice(0,32),auth:await digest('box-auth:'+k),key:await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('box-enc:'+k)),'AES-GCM',false,['encrypt','decrypt'])})
async function sync(){let k=boxKey();if(!k)return
 let p=await boxParts(k),res=await fetch('/b/'+p.id,{headers:{'X-Key':p.auth},cache:'no-store'}),remote={letters:[],gone:[]}
 if(res.status===200){let raw=Uint8Array.from(atob(await res.text()),c=>c.charCodeAt(0));remote=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},p.key,raw.slice(12))))}
 else if(res.status!==404)throw Error()
 let g=[...new Set([...gone(),...remote.gone])].slice(-500),seen=new Set(g),all=[],both=[...list(),...remote.letters],heard=new Set(both.filter(a=>a.heard).map(a=>a.id))
 for(let a of both)if(!seen.has(a.id)){seen.add(a.id);all.push(heard.has(a.id)?{...a,heard:1}:a)}
 all.sort((x,y)=>y.date-x.date);save(all);localStorage.setItem('gone',JSON.stringify(g))
 let iv=crypto.getRandomValues(new Uint8Array(12)),sealed=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},p.key,enc.encode(JSON.stringify({letters:all,gone:g})))),bytes=new Uint8Array(12+sealed.length),str=''
 bytes.set(iv);bytes.set(sealed,12);for(let x of bytes)str+=String.fromCharCode(x)
 let put=await fetch('/b/'+p.id,{method:'PUT',headers:{'X-Key':p.auth},body:btoa(str)});if(![200,201].includes(put.status))throw Error()}
// 새 답장 숫자: answers that arrived but were not listened to yet, on the 보관함 button and the app icon
async function badge(){let n=0;await Promise.all(list().filter(a=>a.r&&!a.heard).map(async a=>{try{if((await api(a,'HEAD')).status===200)n++}catch{}}))
 let b=$('#badge');if(b){b.textContent=n>9?'9+':n;b.hidden=!n}
 if(navigator.setAppBadge)(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})}
let heardTimer
function markHeard(a){save(list().map(x=>x.id===a.id?{...x,heard:1}:x));clearTimeout(heardTimer);heardTimer=setTimeout(()=>sync().catch(()=>{}).then(badge),800)}
// 답장 알림: web push to this device when a parent answers
const VAPID='__VAPID_PUBLIC_KEY__',ios=/iPhone|iPad|iPod/.test(navigator.userAgent)
const canPush=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&VAPID.length>40
const urlB64=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
async function subscription(ask){if(!canPush())return null
 if(Notification.permission!=='granted'){if(!ask||await Notification.requestPermission()!=='granted')return null}
 let reg=await navigator.serviceWorker.register('/sw.js');reg=await navigator.serviceWorker.ready
 return await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64(VAPID)})}
async function watch(ask,only){let sub=await subscription(ask);if(!sub)return false;let body=JSON.stringify({...sub.toJSON(),lang});await Promise.all((only||list()).filter(a=>a.r).map(a=>api(a,'PATCH',body,{'Content-Type':'application/json'}).catch(()=>{})));return true}
function notifyButton(){if(canPush())return Notification.permission==='granted'?'<p class="muted">'+L('이 기기에서 답장 알림을 받고 있어요.','This device gets a notification when an answer arrives.')+'</p>':Notification.permission==='denied'?'':'<button class="outline" id="notify">'+L('답이 오면 알림 받기','Notify me when they answer')+'</button>'
 return ios?'<p class="muted">'+L('아이폰은 공유 버튼에서 ‘홈 화면에 추가’를 한 뒤 열면 답장 알림을 받을 수 있어요.','On iPhone, tap Share → “Add to Home Screen” and open it from there to get answer notifications.')+'</p>':''}
function bindNotify(){if($('#notify'))$('#notify').onclick=async e=>{e.target.disabled=true;try{if(await watch(true)){msg(L('답이 오면 알려 드릴게요.','We will let you know when they answer.'));e.target.outerHTML='<p class="muted">'+L('이 기기에서 답장 알림을 받고 있어요.','This device gets a notification when an answer arrives.')+'</p>'}else{msg(L('알림이 허용되지 않았어요.','Notifications were not allowed.'));e.target.disabled=false}}catch{msg(L('알림을 켜지 못했어요.','Could not turn on notifications.'));e.target.disabled=false}}}
function boxCard(){return boxKey()?`<section class="item"><b>${L('내 보관함 링크','My archive link')}</b><p>${L('이 링크를 카톡 ‘나와의 채팅’에 보내 두세요. 휴대폰이 바뀌어도, 다른 기기에서도 이 링크로 답장을 들을 수 있어요. 나만 갖고 있어야 하는 링크예요.','Save this link somewhere only you can see, like a message to yourself. It opens your archive and answers on any device, even a new phone. Keep it to yourself.')}</p><div class="actions"><button class="main" id="boxcopy">${L('보관함 링크 복사','Copy archive link')}</button>${navigator.share?'<button class="outline" id="boxshare">'+L('카톡으로 보내기','Send to myself')+'</button>':''}</div></section>`:''}
function bindBox(){if($('#boxcopy'))$('#boxcopy').onclick=async()=>{try{await navigator.clipboard.writeText(boxLink());msg(L('복사했어요. 나와의 채팅에 붙여넣어 두세요.','Copied. Paste it into a message to yourself.'))}catch{prompt(L('보관함 링크를 복사해 주세요','Copy your archive link'),boxLink())}}
 if($('#boxshare'))$('#boxshare').onclick=()=>navigator.share({text:L('미처 묻지 못한 말 · 내 보관함','Never Asked · My archive'),url:boxLink()}).catch(()=>{})}
async function create(btn){
 btn.disabled=true;btn.textContent=L('만드는 중…','Creating…')
 try{
 let a={id:rand(16),r:rand(32),w:rand(32),q:q(),who,date:Date.now()}
 save(list())
 let res=await api(a,'POST',undefined,{'X-Write':await digest(a.w)})
 if(res.status!==201)throw Error()
 save([a,...list()]);if(!boxKey())localStorage.setItem('box',rand(32))
 sync().catch(()=>{});watch(false,[a]).catch(()=>{})
 if(btn.isConnected)sharing(a)
 }catch{msg(L('링크를 만들지 못했어요. 연결과 브라우저 저장 설정을 확인해 주세요.','Could not create the link. Check your connection and browser storage settings.'));btn.disabled=false;btn.textContent=L('다시 시도','Try again')}}
function sharing(a){show(`<div class="panel"><h1>${L(a.who+'에게 질문을 보내세요','Send your question to '+W(a.who))}</h1><section class="card"><h2>${esc(a.q)}</h2></section><p>${L('링크를 가진 사람은 7일 안에 한 번 답할 수 있어요.<br>가족에게만 보내 주세요.','Whoever has the link can answer once within 7 days.<br>Only send it to family.')}</p><div class="actions"><button id="copy" class="main">${L('링크 복사','Copy link')}</button>${navigator.share?'<button id="share" class="outline">'+L('메시지로 공유','Share in a message')+'</button>':''}</div>${notifyButton()}<p>${L('답변은 보관함에서 들을 수 있어요. 보관함의 ‘내 보관함 링크’를 저장해 두면 다른 기기에서도 열 수 있어요.','You can listen to the answer in your archive. Save “My archive link” there to open it on other devices too.')}</p><button onclick="archive()">${L('보관함 열기','Open archive')}</button></div>`);bindNotify()
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(link(a));msg(L('복사했어요. 가족 대화방에 붙여넣으세요.','Copied. Paste it into your family chat.'))}catch{prompt(L('링크를 복사해 주세요','Copy the link'),link(a))}}
 if($('#share'))$('#share').onclick=()=>navigator.share({text:L(a.who+', 목소리로 답해 줄래?',W(a.who)+', would you answer me with your voice?'),url:link(a)}).catch(()=>{})}
function answer(a){blob=null;show(`<div class="panel">${a?langBtn():'<small>'+L('체험 모드 · 녹음은 전송되지 않아요','Preview · nothing is sent')+'</small>'}<section class="card"><div class="tag">${L((a?.who||who)+'에게 묻고 싶어요','A question for you, '+W(a?.who||who))}</div><h2>${esc(a?.q||q())}</h2></section><div id="controls"></div></div>`);ready(a)}
function ready(a){$('#controls').innerHTML=`<button class="record" id="start">${L('녹음 시작','Start recording')}</button><p>${L('편하게 말씀해 주세요. 최대 5분이에요.<br>마이크 사용을 물으면 ‘허용’을 눌러 주세요.','Take your time. Up to 5 minutes.<br>If asked about the microphone, tap “Allow”.')}</p><div id="help"></div>`;$('#start').onclick=()=>record(a)}
async function record(a){
 let s=screen,btn=$('#start');btn.disabled=true;btn.textContent=L('준비 중','Getting ready')
 try{
 let live=await navigator.mediaDevices.getUserMedia({audio:true});if(screen!==s){live.getTracks().forEach(t=>t.stop());return}
 stream=live;let chunks=[],r=rec=new MediaRecorder(live,{audioBitsPerSecond:64000})
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 r.onstop=()=>{live.getTracks().forEach(t=>t.stop());clearInterval(clock);if(s!==screen)return;blob=new Blob(chunks,{type:r.mimeType||chunks[0]?.type});if(!blob.size){ready(a);msg(L('소리가 저장되지 않았어요. 다시 시도해 주세요.','No sound was recorded. Please try again.'))}else review(a)}
 r.start(1000);let t=Date.now();$('#controls').innerHTML='<div class="time">00:00</div><button class="record" id="stop">'+L('녹음 마치기','Stop recording')+'</button><p>'+L('녹음 중이에요. 다 말씀하시면 눌러 주세요.','Recording. Tap when you are done.')+'</p>';$('#stop').onclick=()=>{if(r.state==='recording')r.stop()}
 clock=setInterval(()=>{let n=Math.floor((Date.now()-t)/1000);$('.time').textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');if(n>=300)$('#stop').click()},250)
 }catch{if(s!==screen)return;stream?.getTracks().forEach(t=>t.stop());ready(a);$('#help').innerHTML='<p>'+L('마이크를 열 수 없어요. Safari나 Chrome에서 링크를 열거나 녹음 파일을 골라 주세요.','Could not open the microphone. Open the link in Safari or Chrome, or choose a recording file.')+'</p><input type="file" accept="audio/*" aria-label="'+L('녹음 파일 선택','Choose a recording')+'">';$('input').onchange=e=>{let f=e.target.files[0];if(f?.type.startsWith('audio/')&&f.size<4400000){blob=f;review(a)}else msg(L('4MB 미만의 음성 파일을 골라 주세요.','Choose an audio file under 4 MB.'))}}}
function review(a){let u=url(blob);$('#controls').innerHTML=`<h1>${L('다시 들어볼까요?','Listen back?')}</h1><audio controls src="${u}"></audio><div class="actions">${a?'<button class="main" id="send">'+L('답변 보내기','Send answer')+'</button>':'<a class="btn main" download="'+L('목소리','voice')+'.'+ext(blob)+'" href="'+u+'">'+L('녹음 내려받기','Download recording')+'</a>'}<button class="outline" id="again">${L('다시 녹음','Record again')}</button></div><p>${a?L('보내면 질문을 만든 사람이 들을 수 있어요. 녹음은 그 사람이 삭제할 때까지 보관돼요.','Once sent, the person who asked can listen. It is kept until they delete it.'):L('체험을 마치면 녹음은 사라져요.','This preview recording disappears when you leave.')}</p>`;$('#again').onclick=()=>answer(a);if(a)$('#send').onclick=async()=>{
 $('#send').disabled=$('#again').disabled=true;$('#send').textContent=L('보내는 중…','Sending…')
 try{let iv=crypto.getRandomValues(new Uint8Array(12)),payload=new Blob([blob.type.split(';')[0],'\n',blob]),sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(a.w),await payload.arrayBuffer()),res=await api(a,'PUT',new Blob([iv,sealed]))
 if(res.status===201){blob=null;done(L('목소리를 보냈어요','Your voice was sent'),L('고맙습니다. 이제 창을 닫으셔도 돼요.','Thank you. You can close this window now.'));return}
 if(res.status===413){msg(L('녹음 파일이 너무 커요. 5분 이내로 다시 녹음해 주세요.','The recording is too large. Please record under 5 minutes.'));return}if([409,404,410].includes(res.status)){msg(L('이미 답했거나 닫힌 질문이에요.','This question was already answered or is closed.'));return}throw Error()
 }catch{msg(L('전송하지 못했어요. 연결을 확인하고 다시 눌러 주세요.','Could not send. Check your connection and try again.'))}
 finally{if($('#send')){$('#send').disabled=$('#again').disabled=false;$('#send').textContent=L('답변 보내기','Send answer')}}}}
const ext=b=>b.type.includes('mp4')?'m4a':b.type.includes('mpeg')?'mp3':b.type.split('/')[1]?.split(';')[0]||'webm'
function done(title,desc){show('<div class="panel"><section class="card"><h1>'+title+'</h1><p>'+desc+'</p></section></div>')}
async function archive(){let s=++screen;try{await sync()}catch{};badge();if(s!==screen)return;let all=list();show(`<div class="title"><h1>${L('목소리 보관함','Voice archive')}</h1><button class="outline" onclick="archive()">${L('새로고침','Refresh')}</button></div><p>${L('소중한 녹음은 따로 내려받아 두세요.','Download the recordings you treasure, just in case.')}</p>${boxCard()}${all.length?notifyButton():''}${all.length?'':'<div class="panel"><section class="card"><p>'+L('아직 보낸 질문이 없어요.','You have not sent a question yet.')+'</p><button class="main" onclick="home()">'+L('첫 질문 고르기','Pick a first question')+'</button></section></div>'}`,1)
 for(let a of all){let el=document.createElement('div');el.className='item';el.innerHTML=`<div class="row"><small>${L(a.who+'에게','To '+W(a.who))} · ${new Date(a.date).toLocaleDateString(L('ko','en-US'))}</small><button class="danger">${L('삭제','Delete')}</button></div><b>${esc(a.q)}</b><div class="state">${L('확인 중…','Checking…')}</div>`;main.append(el);el.querySelector('button').onclick=async()=>{if(!confirm(L('질문과 녹음을 영구 삭제할까요? 링크도 닫혀요.','Delete this question and its recording for good? The link will close too.')))return;try{let res=await api(a,'DELETE');if(![200,404].includes(res.status))throw Error();save(list().filter(x=>x.id!==a.id));localStorage.setItem('gone',JSON.stringify([...gone(),a.id]));archive()}catch{msg(L('삭제하지 못했어요. 다시 시도해 주세요.','Could not delete. Please try again.'))}};loadVoice(a,el.querySelector('.state'))};bindBox();bindNotify()}
async function loadVoice(a,el){try{let res=await api(a);if(!el.isConnected)return
 if(res.status===202){el.innerHTML='<small>'+L('답변 기다리는 중','Waiting for an answer')+'</small> <button>'+L('링크 다시 보기','Show link again')+'</button>';el.querySelector('button').onclick=()=>sharing(a);return}
 if([404,410].includes(res.status)){el.textContent=L('닫힌 질문이에요.','This question is closed.');return}
 if(res.status!==200)throw Error()
 let raw=new Uint8Array(await res.arrayBuffer()),data=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},await keyFor(a.w),raw.slice(12))),idx=data.indexOf(10),type=new TextDecoder().decode(data.slice(0,idx));if(!/^audio\/[a-z0-9.+-]+$/i.test(type))throw Error()
 let b=new Blob([data.slice(idx+1)],{type}),u=url(b),fresh=!list().find(x=>x.id===a.id)?.heard;if(fresh)markHeard(a);el.innerHTML=`${fresh?'<small class="new">'+L('새 답장','New answer')+'</small>':''}<audio controls src="${u}"></audio><a class="btn outline" href="${u}" download="${L('목소리','voice')}.${ext(b)}">${L('녹음 내려받기','Download recording')}</a>`
 }catch{el.textContent=L('답변을 열지 못했어요. 새로고침해 주세요.','Could not open the answer. Please refresh.')}}
async function openApp(){
 if(!location.hash.startsWith('#reply=')){badge();setInterval(()=>{if(!document.hidden)badge()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)badge()})}
 if(location.hash.startsWith('#box=')){let k=location.hash.slice(5);history.replaceState(null,'','/#archive');if(/^[a-f0-9]{64}$/.test(k))localStorage.setItem('box',k);archive();return}
 if(location.hash==='#archive'){archive();return}
 if(!location.hash.startsWith('#reply=')){localStorage.getItem('seen')||list().length?home():intro();return}
 $('header').style.display='none';try{let a=JSON.parse(decodeURIComponent(location.hash.slice(7)));if(!['엄마','아빠','부모님'].includes(a.who)||typeof a.q!=='string'||a.q.length>150||!/^[a-f0-9]{32}$/.test(a.id)||!/^[a-f0-9]{64}$/.test(a.w))throw Error()
 delete a.r;answer(a);let s=screen,res=await api(a);if(screen===s&&!stream&&[403,404,409,410].includes(res.status))done(res.status===409?L('이미 답한 질문이에요','This question was already answered'):L('닫힌 질문이에요','This question is closed'),L('새 질문 링크를 요청해 주세요.','Ask for a new question link.'))}catch{done(L('질문을 열 수 없어요','Could not open the question'),L('연결을 확인하고 링크를 다시 열어 주세요.','Check your connection and open the link again.'))}}
window.onhashchange=()=>location.reload();window.addEventListener('pagehide',clean);openApp()
