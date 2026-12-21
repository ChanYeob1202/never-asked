// Inlines ui/app.js into one page, like the original build, and writes it to public/
import fs from 'node:fs'
fs.mkdirSync('public',{recursive:true})
const html=fs.readFileSync('ui/index.html','utf8').replace('<script src="app.js"></script>',()=>'<script>'+fs.readFileSync('ui/app.js','utf8')+'</script>')
if(!html.includes('<script>'))throw Error('app.js was not inlined')
fs.writeFileSync('public/index.html',html)
