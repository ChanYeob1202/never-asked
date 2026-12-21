import fs from 'node:fs'
let js=fs.readFileSync('ui/app.js','utf8')
.replace('onclick="create(this)"','onclick="answer()"').replace('질문 링크 만들기','부모님께 건네기')
.replace('onclick="answer()">${mic}부모님 화면 체험','onclick="archive()">보관함 열기')
.replace('부모님은 가입 없이 목소리로 답할 수 있어요.','기기 체험판 · 녹음은 이 브라우저에만 저장돼요.')
.replace('체험 모드 · 녹음은 전송되지 않아요','이 기기에서 목소리 남기기')
.replace('체험을 마치면 녹음은 사라져요.','브라우저 데이터를 지우면 녹음도 사라져요.')
.replace('<a class="btn main" download','<button id="keep" class="main">보관함에 저장</button><a class="btn outline" download')
.replace("$('#again').onclick", "if(!a)$('#keep').onclick=async()=>{try{await dbAction('put',{id:Date.now(),who,q:q(),blob});archive()}catch{msg('저장이 제한돼 있어요. 녹음을 내려받아 주세요.')}};$('#again').onclick")
js=js.slice(0,js.indexOf('async function archive()'))+`
function dbAction(method,arg){return new Promise((ok,fail)=>{
let req=indexedDB.open('voiceBox',1)
req.onupgradeneeded=()=>req.result.createObjectStore('voice',{keyPath:'id'})
req.onerror=fail
req.onsuccess=()=>{let db=req.result,tx=db.transaction('voice','readwrite'),s=tx.objectStore('voice'),r=arg===undefined?s[method]():s[method](arg);tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=fail}
})}
async function archive(){
show('<h1>목소리 보관함</h1><p>이 브라우저에 저장한 녹음이에요.</p>',1)
try{let items=await dbAction('getAll');if(!items.length)main.innerHTML+='<section class="card">아직 녹음이 없어요.</section>'
for(let a of items.reverse()){let el=document.createElement('div'),u=url(a.blob);el.className='item';el.innerHTML='<small>'+esc(a.who)+' · '+new Date(a.id).toLocaleDateString('ko')+'</small><b>'+esc(a.q)+'</b><audio controls src="'+u+'"></audio><a class="btn outline" download="목소리.'+ext(a.blob)+'" href="'+u+'">내려받기</a><button class="danger">삭제</button>';el.querySelector('button').onclick=async()=>{if(confirm('녹음을 지울까요?')){await dbAction('delete',a.id);archive()}};main.append(el)}
}catch{msg('이 브라우저는 파일 보관을 지원하지 않아요.')}}
home()
`
new Function(js)
fs.writeFileSync('../Never-Asked.html',fs.readFileSync('ui/index.html','utf8').replace('<script src="app.js"></script>',()=>'<script>'+js+'</script>'))
