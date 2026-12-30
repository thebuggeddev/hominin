// Capture the eight real WebGL models together for a social preview.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')

const plate = `<!doctype html><html lang="en"><meta charset="utf-8">
<link rel="stylesheet" href="atlas.css">
<script src="data.js"></script><script src="models/catalog.js"></script>
<script src="assets/viewer.js"></script>
<style>
body{width:1600px;height:900px;padding:34px 54px 38px;color:#f9eddb;overflow:hidden;
 background:radial-gradient(ellipse at 46% 42%,#493439 0%,#33252a 61%,#201b20 100%)}
body:after{mix-blend-mode:screen;opacity:.085}
.title{display:flex;align-items:center;justify-content:space-between;
 height:112px;border-bottom:1px solid #d69e7161;margin:0 16px;padding-bottom:15px}
h1{font:400 80px/1 var(--body);letter-spacing:-4px}
sup{font:34px var(--body);vertical-align:top;color:#f69a78;margin-left:7px}
p{font:italic 40px/1.1 var(--body);letter-spacing:-.6px;color:#efc5a7}
section{display:grid;grid-template-columns:repeat(4,1fr);row-gap:22px;margin-top:26px}
figure{position:relative;text-align:center}
figure:before{content:"";position:absolute;left:12%;width:76%;top:251px;height:16px;
 background:radial-gradient(ellipse,#0f0608a6,transparent 70%);filter:blur(4px)}
img{margin:auto;position:relative;width:340px;height:264px;mix-blend-mode:normal}
figcaption{font:italic 31px/1.1 var(--body);margin-top:10px;letter-spacing:-.5px}
small{display:block;font:400 18px/1.4 var(--ui);margin-top:4px;letter-spacing:.2px;color:#ebc1ac}
#render{position:absolute;left:-900px;top:0;width:510px;height:396px}
</style>
<div class="title"><h1>Hominin Atlas<sup>✦</sup></h1><p>4.4 million years of human evolution</p></div>
<section></section><div id="render"><canvas></canvas></div></html>`

async function capture(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try {
  const page=await browser.newPage({viewport:{width:1600,height:900}})
  await page.route('**/share.html',route=>route.fulfill({body:plate,contentType:'text/html'}))
  await page.goto('http://127.0.0.1:8627/share.html')
  const count=await page.evaluate(async()=>{
   const panel=document.querySelector('section'),area=document.querySelector('#render')
   const canvas=area.querySelector('canvas')
   const ordered=catalog.slice().sort((a,b)=>b.age[0]-a.age[0])
   for(const [idx,s] of ordered.entries()){
    const desc=skullModels[s.id]
    const bytes=await fetch('models/'+desc.file).then(r=>r.arrayBuffer())
    const scene=await window.readGLB(bytes,desc)
    const model=scene.attach(canvas,area,[60,44,-41,-55,58,41,-48,0][idx],()=>{})
    const figure=document.createElement('figure')
    const bone=new Image()
    bone.src=canvas.toDataURL()
    await bone.decode()
    const name=document.createElement('figcaption')
    name.textContent=s.name
    const range=document.createElement('small')
    range.textContent=s.when.replace(/^~/,'')
    name.append(range)
    figure.append(bone,name)
    panel.append(figure)
    model.dispose()
   }
   await document.fonts.ready
   return panel.children.length
  })
  assert.equal(count,8)
  await page.screenshot({path:'assets/hominin-atlas.jpg',type:'jpeg',quality:95})
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1})
