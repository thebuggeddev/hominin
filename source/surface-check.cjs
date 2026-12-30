(async()=>{
 const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1200,height:900},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto('http://127.0.0.1:8627/')
 const ready=()=>p.waitForSelector('#stage.in3d:not([aria-busy])')
 const visible=()=>p.locator('.landmark:visible').evaluateAll(arr=>arr.map(b=>Number(b.classList[1].slice(1))))
 for(let i=0;i<8;i++){
  if(i)await p.locator('#species .row').nth(i).click()
  await ready()
  const info={}
  const found=new Set()
  for(const pose of ['home','front','left','right','back','base','crown']){
   await p.evaluate(pose=>{model.view(pose);paint()},pose)
   const list=await visible()
   list.forEach(i=>found.add(i))
   info[pose]=list.join(',')
   if(!i&&['base','back','crown'].includes(pose))await p.locator('#stage').screenshot({path:'source/tests/dots-'+pose+'.png'})
  }
  console.log(i,found.size,JSON.stringify(info))
  assert.equal(found.size,11)
  assert(!info.back.split(',').includes('5'))
  assert(info.base.split(',').includes('8'))
 }
 await p.setViewportSize({width:375,height:800})
 await p.evaluate(()=>reset())
 await p.locator('.landmark.l1').tap()
 await p.locator('#hint').waitFor({state:'visible',timeout:1500})
 await p.locator('#hint button').tap()
 await p.locator('dialog').waitFor({state:'visible',timeout:1500})
 await p.locator('dialog [data-action="close"]').tap()
 assert.deepEqual(errors,[])
 console.log('All poses and touch passed')
 }finally{await browser.close()}
})()
