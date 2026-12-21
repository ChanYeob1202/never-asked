const $=q=>document.querySelector(q),main=$('main'),questions=[
['꿈과 청춘','내 나이 때는\n어떤 꿈을 꿨어?'],['어린 시절','어릴 때 가장 좋아했던\n놀이는 뭐였어?'],['우리 가족','나를 처음 안았을 때\n어떤 기분이었어?'],['소중한 기억','딱 하루로 돌아간다면\n언제로 가고 싶어?'],['음악','스무 살 때 즐겨 듣던 노래를\n조금만 들려줄래?'],['나의 이야기','내가 모르는 내 어릴 적\n이야기가 있어?'],['마음','요즘 언제 제일 많이 웃어?'],['추억의 맛','지금도 가끔 생각나는\n어린 시절 음식이 있어?']]
let who='엄마',i=0,custom='',timer,rec,stream,clock,blob,screen=0,urls=[]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=d=>'<svg class="icon" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const mic=icon('M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4')
const msg=t=>{clearTimeout(timer);$('#msg').textContent=t;timer=setTimeout(()=>$('#msg').textContent='',4000)}
const clean=()=>{screen++;clearInterval(clock);if(rec?.state==='recording'){rec.onstop=null;rec.stop()}stream?.getTracks().forEach(t=>t.stop());urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
const url=b=>{let u=URL.createObjectURL(b);urls.push(u);return u}
function show(html,n=0){clean();main.innerHTML=html;document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('on',n===j));scrollTo(0,0)}
const q=()=>custom||questions[i][1]
function home(){show(`<div class="title"><h1>누구에게 물어볼까요?</h1><div class="tabs">${['엄마','아빠','부모님'].map(w=>`<button class="${who===w?'selected':''}" aria-pressed="${who===w}" onclick="who='${w}';home()">${w}</button>`).join('')}</div></div>
<section class="card"><div><div class="tag">${who}에게 · ${custom?'나의 질문':questions[i][0]}</div><h2>${esc(q())}</h2><div class="tools"><button onclick="custom='';i=(i+1)%questions.length;home()">${icon('M20 10a8 8 0 1 0-1 7M20 4v6h-6')}다른 질문</button><button onclick="edit()">${icon('M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4')}직접 쓰기</button></div></div>${$('#tape').innerHTML}</section>
<div class="actions"><button class="main" onclick="create(this)">${icon('M4 5h16v14H4zM4 6l8 6 8-6')}질문 링크 만들기</button><button class="outline" onclick="answer()">${mic}부모님 화면 체험</button></div><p class="muted">부모님은 가입 없이 목소리로 답할 수 있어요.</p>`)}
function edit(){show(`<div class="panel"><h1>${who}에게 하고 싶은 말</h1><textarea maxlength="150" aria-label="질문">${esc(q())}</textarea><button onclick="home()">취소</button><button class="main" onclick="custom=$('textarea').value.trim();home()">이 질문으로 할게요</button></div>`);$('textarea').select()}
const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join(''),rand=n=>hex(crypto.getRandomValues(new Uint8Array(n))),enc=new TextEncoder()
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
const keyFor=async w=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('voice:'+w)),'AES-GCM',false,['encrypt','decrypt'])
const list=()=>JSON.parse(localStorage.getItem('letters')||'[]')
const save=a=>localStorage.setItem('letters',JSON.stringify(a))
const api=(a,method='GET',body,headers={})=>fetch('/v/'+a.id,{method,headers:{'X-Key':a.r||a.w,...headers},body,cache:'no-store'})
const link=a=>location.origin+'/#reply='+encodeURIComponent(JSON.stringify({id:a.id,w:a.w,q:a.q,who:a.who}))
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
async function watch(ask,only){let sub=await subscription(ask);if(!sub)return false;let body=JSON.stringify(sub);await Promise.all((only||list()).filter(a=>a.r).map(a=>api(a,'PATCH',body,{'Content-Type':'application/json'}).catch(()=>{})));return true}
function notifyButton(){if(canPush())return Notification.permission==='granted'?'<p class="muted">이 기기에서 답장 알림을 받고 있어요.</p>':Notification.permission==='denied'?'':'<button class="outline" id="notify">답이 오면 알림 받기</button>'
 return ios?'<p class="muted">아이폰은 공유 버튼에서 ‘홈 화면에 추가’를 한 뒤 열면 답장 알림을 받을 수 있어요.</p>':''}
function bindNotify(){if($('#notify'))$('#notify').onclick=async e=>{e.target.disabled=true;try{if(await watch(true)){msg('답이 오면 알려 드릴게요.');e.target.outerHTML='<p class="muted">이 기기에서 답장 알림을 받고 있어요.</p>'}else{msg('알림이 허용되지 않았어요.');e.target.disabled=false}}catch{msg('알림을 켜지 못했어요.');e.target.disabled=false}}}
function boxCard(){return boxKey()?`<section class="item"><b>내 보관함 링크</b><p>이 링크를 카톡 ‘나와의 채팅’에 보내 두세요. 휴대폰이 바뀌어도, 다른 기기에서도 이 링크로 답장을 들을 수 있어요. 나만 갖고 있어야 하는 링크예요.</p><div class="actions"><button class="main" id="boxcopy">보관함 링크 복사</button>${navigator.share?'<button class="outline" id="boxshare">카톡으로 보내기</button>':''}</div></section>`:''}
function bindBox(){if($('#boxcopy'))$('#boxcopy').onclick=async()=>{try{await navigator.clipboard.writeText(boxLink());msg('복사했어요. 나와의 채팅에 붙여넣어 두세요.')}catch{prompt('보관함 링크를 복사해 주세요',boxLink())}}
 if($('#boxshare'))$('#boxshare').onclick=()=>navigator.share({text:'미처 묻지 못한 말 · 내 보관함',url:boxLink()}).catch(()=>{})}
async function create(btn){
 btn.disabled=true;btn.textContent='만드는 중…'
 try{
 let a={id:rand(16),r:rand(32),w:rand(32),q:q(),who,date:Date.now()}
 save(list())
 let res=await api(a,'POST',undefined,{'X-Write':await digest(a.w)})
 if(res.status!==201)throw Error()
 save([a,...list()]);if(!boxKey())localStorage.setItem('box',rand(32))
 sync().catch(()=>{});watch(false,[a]).catch(()=>{})
 if(btn.isConnected)sharing(a)
 }catch{msg('링크를 만들지 못했어요. 연결과 브라우저 저장 설정을 확인해 주세요.');btn.disabled=false;btn.textContent='다시 시도'}}
function sharing(a){show(`<div class="panel"><h1>${a.who}에게 질문을 보내세요</h1><section class="card"><h2>${esc(a.q)}</h2></section><p>링크를 가진 사람은 7일 안에 한 번 답할 수 있어요.<br>가족에게만 보내 주세요.</p><div class="actions"><button id="copy" class="main">링크 복사</button>${navigator.share?'<button id="share" class="outline">메시지로 공유</button>':''}</div>${notifyButton()}<p>답변은 보관함에서 들을 수 있어요. 보관함의 ‘내 보관함 링크’를 저장해 두면 다른 기기에서도 열 수 있어요.</p><button onclick="archive()">보관함 열기</button></div>`);bindNotify()
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(link(a));msg('복사했어요. 가족 대화방에 붙여넣으세요.')}catch{prompt('링크를 복사해 주세요',link(a))}}
 if($('#share'))$('#share').onclick=()=>navigator.share({text:a.who+', 목소리로 답해 줄래?',url:link(a)}).catch(()=>{})}
function answer(a){blob=null;show(`<div class="panel">${a?'':'<small>체험 모드 · 녹음은 전송되지 않아요</small>'}<section class="card"><div class="tag">${a?.who||who}에게 묻고 싶어요</div><h2>${esc(a?.q||q())}</h2></section><div id="controls"></div></div>`);ready(a)}
function ready(a){$('#controls').innerHTML=`<button class="record" id="start">녹음 시작</button><p>편하게 말씀해 주세요. 최대 5분이에요.<br>마이크 사용을 물으면 ‘허용’을 눌러 주세요.</p><div id="help"></div>`;$('#start').onclick=()=>record(a)}
async function record(a){
 let s=screen,btn=$('#start');btn.disabled=true;btn.textContent='준비 중'
 try{
 let live=await navigator.mediaDevices.getUserMedia({audio:true});if(screen!==s){live.getTracks().forEach(t=>t.stop());return}
 stream=live;let chunks=[],r=rec=new MediaRecorder(live,{audioBitsPerSecond:64000})
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 r.onstop=()=>{live.getTracks().forEach(t=>t.stop());clearInterval(clock);if(s!==screen)return;blob=new Blob(chunks,{type:r.mimeType||chunks[0]?.type});if(!blob.size){ready(a);msg('소리가 저장되지 않았어요. 다시 시도해 주세요.')}else review(a)}
 r.start(1000);let t=Date.now();$('#controls').innerHTML='<div class="time">00:00</div><button class="record" id="stop">녹음 마치기</button><p>녹음 중이에요. 다 말씀하시면 눌러 주세요.</p>';$('#stop').onclick=()=>{if(r.state==='recording')r.stop()}
 clock=setInterval(()=>{let n=Math.floor((Date.now()-t)/1000);$('.time').textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');if(n>=300)$('#stop').click()},250)
 }catch{if(s!==screen)return;stream?.getTracks().forEach(t=>t.stop());ready(a);$('#help').innerHTML='<p>마이크를 열 수 없어요. Safari나 Chrome에서 링크를 열거나 녹음 파일을 골라 주세요.</p><input type="file" accept="audio/*" aria-label="녹음 파일 선택">';$('input').onchange=e=>{let f=e.target.files[0];if(f?.type.startsWith('audio/')&&f.size<4400000){blob=f;review(a)}else msg('4MB 미만의 음성 파일을 골라 주세요.')}}}
function review(a){let u=url(blob);$('#controls').innerHTML=`<h1>다시 들어볼까요?</h1><audio controls src="${u}"></audio><div class="actions">${a?'<button class="main" id="send">답변 보내기</button>':'<a class="btn main" download="목소리.'+ext(blob)+'" href="'+u+'">녹음 내려받기</a>'}<button class="outline" id="again">다시 녹음</button></div><p>${a?'보내면 질문을 만든 사람이 들을 수 있어요. 녹음은 그 사람이 삭제할 때까지 보관돼요.':'체험을 마치면 녹음은 사라져요.'}</p>`;$('#again').onclick=()=>answer(a);if(a)$('#send').onclick=async()=>{
 $('#send').disabled=$('#again').disabled=true;$('#send').textContent='보내는 중…'
 try{let iv=crypto.getRandomValues(new Uint8Array(12)),payload=new Blob([blob.type.split(';')[0],'\n',blob]),sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(a.w),await payload.arrayBuffer()),res=await api(a,'PUT',new Blob([iv,sealed]))
 if(res.status===201){blob=null;done('목소리를 보냈어요','고맙습니다. 이제 창을 닫으셔도 돼요.');return}
 if(res.status===413){msg('녹음 파일이 너무 커요. 5분 이내로 다시 녹음해 주세요.');return}if([409,404,410].includes(res.status)){msg('이미 답했거나 닫힌 질문이에요.');return}throw Error()
 }catch{msg('전송하지 못했어요. 연결을 확인하고 다시 눌러 주세요.')}
 finally{if($('#send')){$('#send').disabled=$('#again').disabled=false;$('#send').textContent='답변 보내기'}}}}
const ext=b=>b.type.includes('mp4')?'m4a':b.type.includes('mpeg')?'mp3':b.type.split('/')[1]?.split(';')[0]||'webm'
function done(title,desc){show('<div class="panel"><section class="card"><h1>'+title+'</h1><p>'+desc+'</p></section></div>')}
async function archive(){let s=++screen;try{await sync()}catch{};badge();if(s!==screen)return;let all=list();show(`<div class="title"><h1>목소리 보관함</h1><button class="outline" onclick="archive()">새로고침</button></div><p>소중한 녹음은 따로 내려받아 두세요.</p>${boxCard()}${all.length?notifyButton():''}${all.length?'':'<div class="panel"><section class="card"><p>아직 보낸 질문이 없어요.</p><button class="main" onclick="home()">첫 질문 고르기</button></section></div>'}`,1)
 for(let a of all){let el=document.createElement('div');el.className='item';el.innerHTML=`<div class="row"><small>${a.who}에게 · ${new Date(a.date).toLocaleDateString('ko')}</small><button class="danger">삭제</button></div><b>${esc(a.q)}</b><div class="state">확인 중…</div>`;main.append(el);el.querySelector('button').onclick=async()=>{if(!confirm('질문과 녹음을 영구 삭제할까요? 링크도 닫혀요.'))return;try{let res=await api(a,'DELETE');if(![200,404].includes(res.status))throw Error();save(list().filter(x=>x.id!==a.id));localStorage.setItem('gone',JSON.stringify([...gone(),a.id]));archive()}catch{msg('삭제하지 못했어요. 다시 시도해 주세요.')}};loadVoice(a,el.querySelector('.state'))};bindBox();bindNotify()}
async function loadVoice(a,el){try{let res=await api(a);if(!el.isConnected)return
 if(res.status===202){el.innerHTML='<small>답변 기다리는 중</small> <button>링크 다시 보기</button>';el.querySelector('button').onclick=()=>sharing(a);return}
 if([404,410].includes(res.status)){el.textContent='닫힌 질문이에요.';return}
 if(res.status!==200)throw Error()
 let raw=new Uint8Array(await res.arrayBuffer()),data=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},await keyFor(a.w),raw.slice(12))),idx=data.indexOf(10),type=new TextDecoder().decode(data.slice(0,idx));if(!/^audio\/[a-z0-9.+-]+$/i.test(type))throw Error()
 let b=new Blob([data.slice(idx+1)],{type}),u=url(b),fresh=!list().find(x=>x.id===a.id)?.heard;if(fresh)markHeard(a);el.innerHTML=`${fresh?'<small class="new">새 답장</small>':''}<audio controls src="${u}"></audio><a class="btn outline" href="${u}" download="목소리.${ext(b)}">녹음 내려받기</a>`
 }catch{el.textContent='답변을 열지 못했어요. 새로고침해 주세요.'}}
async function openApp(){
 if(!location.hash.startsWith('#reply=')){badge();setInterval(()=>{if(!document.hidden)badge()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)badge()})}
 if(location.hash.startsWith('#box=')){let k=location.hash.slice(5);history.replaceState(null,'','/#archive');if(/^[a-f0-9]{64}$/.test(k))localStorage.setItem('box',k);archive();return}
 if(location.hash==='#archive'){archive();return}
 if(!location.hash.startsWith('#reply=')){home();return}
 $('header').style.display='none';try{let a=JSON.parse(decodeURIComponent(location.hash.slice(7)));if(!['엄마','아빠','부모님'].includes(a.who)||typeof a.q!=='string'||a.q.length>150||!/^[a-f0-9]{32}$/.test(a.id)||!/^[a-f0-9]{64}$/.test(a.w))throw Error()
 delete a.r;answer(a);let s=screen,res=await api(a);if(screen===s&&!stream&&[403,404,409,410].includes(res.status))done(res.status===409?'이미 답한 질문이에요':'닫힌 질문이에요','새 질문 링크를 요청해 주세요.')}catch{done('질문을 열 수 없어요','연결을 확인하고 링크를 다시 열어 주세요.')}}
window.onhashchange=()=>location.reload();window.addEventListener('pagehide',clean);openApp()
