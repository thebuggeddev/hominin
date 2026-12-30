const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const data=(p,type)=>'data:'+type+';base64,'+fs.readFileSync(p).toString('base64')
let html=read('index.html')
const art={}
for(const name of fs.readdirSync('art').filter(n=>n.endsWith('.webp'))){
 art[name.slice(0,-5)]=fs.readFileSync('art/'+name).toString('base64')
}
const models={}
for(const name of fs.readdirSync('models/web').filter(n=>n.endsWith('.glb'))){
 models[name.split('-').pop().slice(0,-4)]=fs.readFileSync('models/web/'+name).toString('base64')
}
let script=`window.inlineSkulls=${JSON.stringify(models)}
const artURLs = Object.fromEntries(Object.entries(${JSON.stringify(art)}).map(([key,val])=>[key, URL.createObjectURL(new Blob([Uint8Array.from(atob(val),c=>c.charCodeAt(0))],{type:'image/webp'}))]))
document.querySelectorAll('[data-art]').forEach(img=>{img.src=artURLs[img.dataset.art]})
`
html=html.replaceAll('assets/mark.svg',data('assets/mark.svg','image/svg+xml'))
  .replace(/src="art\/([\w-]+)\.webp"/g,'data-art="$1"')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,css)=>{
   const content=read(css).replace(/url\(['"]?([^'")]+)['"]?\)/g,(_,p)=>`url("${data(p,p.endsWith('woff2')?'font/woff2':'image/svg+xml')}")`)
   return `<style>${content}</style>`
  })
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,src)=>{
   script+='\n;'+read(src)
     .replaceAll('src="art/${name}.webp"','src="${artURLs[name]}"')
     .replaceAll('src="art/${s.id}-skull.webp"','src="${artURLs[s.id+\'-skull\']}"')
     .replaceAll('`art/${s.id}-${views[angle]}.webp`',`artURLs[s.id+'-'+views[angle]]`)
     .replaceAll("'assets/viewer.js'","'"+data('assets/viewer.js','text/javascript')+"'")+'\n'
   return ''
  })
const credits=['fonts','assets'].flatMap(dir=>fs.readdirSync(dir).filter(n=>n.endsWith('LICENSE.txt')).map(n=>n+'\n'+read(dir+'/'+n))).join('\n')
html=html.replace('</body>',()=>`<script>\n${script.replaceAll('</script','<\\/script')}\n</script><script type="text/plain" id="licenses">${credits}</script></body>`)
fs.mkdirSync('offline',{recursive:true})
fs.writeFileSync('offline/Hominin Atlas.html',html)
console.log('Open offline/Hominin Atlas.html in your browser.')
