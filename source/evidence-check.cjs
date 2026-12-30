(async()=>{
 const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try {
  const p=await b.newPage({viewport:{width:375,height:812},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto('http://127.0.0.1:8627/')
  for(let i=0;i<8;i++){
   if(i)await p.evaluate(i=>choose(i),i)
   await p.waitForSelector('#stage.in3d:not([aria-busy])')
   await p.locator('.study-link').tap()
   await p.locator('dialog .fit-card').waitFor()
   assert.equal(await p.locator('.fit-values dd').count(),3)
   assert.equal(await p.locator('.vault-study').count(),[1,5,6].includes(i)?1:0)
   if(i===5||i===0)await p.screenshot({path:'source/tests/fossil-'+i+'.png'})
   const result=await p.evaluate(()=>{
    const d=document.querySelector('dialog')
    return [current().name,d.innerText.includes(current().reconstruction),d.scrollWidth-d.clientWidth,
     [...d.querySelectorAll('a')].every(a=>a.protocol==='https:'&&a.innerText.trim().length>2),
     d.querySelectorAll('a').length]
   })
   console.log(result)
   assert(result[1]&&result[2]<2&&result[3]&&result[4]>=9)
   await p.locator('dialog [data-action="close"]').first().tap()
   await p.waitForSelector('#stage.in3d:not([aria-busy])')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
