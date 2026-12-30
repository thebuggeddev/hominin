(async()=>{
 const fs=require('node:fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict')
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:1040}})
 const errors=[]
 p.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,650));if(m.type()==='error')errors.push(m.text())}})
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(12000)
 const local=process.env.ATLAS_URL||'http://127.0.0.1:8627/'
 const r=await p.goto(process.env.SINGLE?require('node:url').pathToFileURL('offline/Hominin Atlas.html').href:local)
 if(!process.env.SINGLE)assert.equal(r.status(),200)
 await p.evaluate(()=>document.fonts.ready)
 const $=a=>p.locator(a).first(),act=a=>$('[data-action="'+a+'"]').click()
 const ready=async()=>{await p.waitForFunction(()=>!!model&&!stage.hasAttribute('aria-busy'));await p.waitForTimeout(190)}
 fs.mkdirSync('source/tests',{recursive:true})
 const snap=async(id,full=false)=>{await p.waitForTimeout(250);await(full?p:$('#stage')).screenshot({path:'source/tests/'+id+'.png'})}
 await ready()
 assert.equal(await p.title(),'Homo sapiens · Hominin Atlas')
 assert.match(await $('.brand').textContent(),/^Hominin Atlas/)
 await snap('live',true)
 console.log('3D ready')
 if(process.env.ONE)return
 if(process.env.SINGLE){
  for(let i=1;i<8;i++){
   await p.evaluate(i=>choose(i),i)
   await ready()
   assert.equal(await p.locator('.landmark').count(),11)
  }
  await snap('offline')
  assert.deepEqual(errors,[])
  console.log('Eight offline models ready')
  return
 }
 for(let i=0;i<8;i++){
  if(i)await $('#species [data-value="'+i+'"]').click()
  await ready()
  const state=await p.evaluate(()=>[current().id,model.pose,$$('.landmark').length,$('#markers').hidden])
  console.log(state)
  assert.deepEqual(state.slice(1),['home',11,false])
  const visible=await p.locator('.landmark:visible').count()
  console.log('visible',visible)
  assert(visible>=6)
  await snap('live-'+state[0])
  if(i===0){
   await $('.landmark.l1').hover();await $('#hint').waitFor({state:'visible'})
   await snap('hot')
   await p.mouse.move(5,5);await $('#hint').waitFor({state:'hidden'})
   await $('.landmark.l0').focus();await $('#hint').waitFor({state:'visible'})
   await p.keyboard.press('Escape');await $('#hint').waitFor({state:'hidden'})
   await act('layers');await act('light');await snap('rake')
   await act('layers');await act('light')
   await act('labels');assert(await $('#markers').isHidden())
   await act('disc');assert(await $('.plain').count())
   await snap('bone')
   await act('rotate')
   await $('[data-action="pose"][data-value="base"]').click()
   await snap('base')
   await act('rotate')
   await $('[data-action="pose"][data-value="crown"]').click()
   await snap('crown')
   await act('disc');await act('labels')
   assert(await $('canvas').isVisible())
   assert(await $('#markers').isVisible())
   const box=await $('canvas').boundingBox()
   await p.mouse.move(box.x+155,box.y+180);await p.mouse.down()
   await p.mouse.move(box.x+280,box.y+250,{steps:6});await p.mouse.up()
   assert(await $('#markers').isVisible())
   await act('auto');await p.waitForTimeout(200);await act('auto');await act('reset')
   await act('isolate');await snap('isolate');await $('.exit').click()
  }
 }
 await p.evaluate(()=>choose(0));await ready()
 for(const [w,h] of [[1280,800],[860,1000],[390,844],[320,650],[844,390]]){
  await p.setViewportSize({width:w,height:h});await snap('live-'+w,true)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1))
  if(w===390){
   await $('.landmark.l1').click();await snap('hover-mobile')
   await $('#hint button').click();await $('dialog').waitFor({state:'visible'})
   await $('dialog [data-action="close"]').click()
   await act('labels');await act('rotate');await $('[data-action="pose"][data-value="base"]').click();await snap('phone-base');await act('labels')}
 }
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})()

