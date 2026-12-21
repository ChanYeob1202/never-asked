// Inlines ui/app.js into one page, like the original build, and writes it to public/
import fs from 'node:fs'
fs.mkdirSync('public',{recursive:true})
const js=fs.readFileSync('ui/app.js','utf8').replace('__VAPID_PUBLIC_KEY__',()=>process.env.VAPID_PUBLIC_KEY||'')
const html=fs.readFileSync('ui/index.html','utf8').replace('<script src="app.js"></script>',()=>'<script>'+js+'</script>')
if(!html.includes('<script>'))throw Error('app.js was not inlined')
fs.writeFileSync('public/index.html',html)
fs.copyFileSync('ui/sw.js','public/sw.js')
