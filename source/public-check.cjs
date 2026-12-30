(async()=>{
 const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
 const base=new URL(process.env.ATLAS_URL||'http://127.0.0.1:8627/')
 if(!base.pathname.endsWith('/'))base.pathname+='/'
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const ctx=await browser.newContext({viewport:{width:1400,height:955}})
 console.log('Starting cookies', (await ctx.cookies()).length)
 const page=await ctx.newPage(),errors=[]
 const fs=require('node:fs'),checks=[],seen=new Set()
 const staticFiles=['app.js','data.js','study.css','study.js','models/catalog.js','interaction.js','atlas.css','studies.js','responsive.css']
 page.on('response',resp=>{
  const url=new URL(resp.url())
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return
  const name=url.pathname.slice(base.pathname.length)
  if((staticFiles.includes(name)||/^models\/web\/[a-z-]+\.glb$/.test(name))&&resp.status()===200)
   checks.push(resp.body().then(buf=>{
     const expected=fs.readFileSync(name)
     if(!expected.equals(buf)){
      const offset=buf.findIndex((byte,i)=>expected[i]!==byte)
      errors.push(name+' differs from local version at byte '+offset+' ('+buf.length+' received, '+expected.length+' expected)')
     }
     seen.add(name)
   }).catch(e=>errors.push(name+' '+e.message)))
 })
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 const r=await page.goto(base.href,{waitUntil:'domcontentloaded',timeout:60000})
 assert.equal(r.status(),200)
 assert.match(await page.title(),/Hominin Atlas/)
 const card=await page.locator('meta[name="twitter:image"]').getAttribute('content')
 assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),card)
 assert(card.endsWith('/assets/hominin-atlas.jpg'))
 const photo=await ctx.request.get(new URL('assets/hominin-atlas.jpg',base).href)
 assert.equal(photo.status(),200)
 assert(fs.readFileSync('assets/hominin-atlas.jpg').equals(await photo.body()))
 console.log('public response',r.status(),page.url().split('?')[0],await page.title())
 await page.waitForSelector('#stage.in3d',{timeout:20000}).catch(()=>{})
 console.log(await page.locator('body').innerText().then(t=>t.slice(0,125)),errors)
 await page.screenshot({path:'source/tests/published.png'})
 assert.equal(await page.locator('#stage.in3d').count(),1)
 const notice=page.getByRole('complementary',{name:'Tripo referral'})
 await notice.waitFor()
 const offer=notice.getByRole('link',{name:'Get 60% off + 500 credits'})
 assert.equal(await offer.getAttribute('href'),'https://studio.tripo3d.ai/?via=thebuggeddev&invite_code=XBT2C4')
 assert.equal(await offer.getAttribute('target'),'_blank')
 for(const [width,height] of [[1440,950],[844,390],[390,844],[320,650]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>document.fonts.ready)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   const box=await notice.boundingBox()
   const header=await page.locator('.page > header').boundingBox()
   assert(box.height>=43 && box.y+box.height<=header.y+1)
   await offer.click({trial:true})
   await notice.getByRole('button').click({trial:true})
   await page.screenshot({path:'source/tests/tripo-'+width+'.png'})
 }
 await notice.getByRole('button').click()
 assert(await notice.isHidden())
 assert(await page.locator('.brand').evaluate(el=>document.activeElement===el))
 await page.setViewportSize({width:1400,height:955})
 await page.reload()
 await page.waitForSelector('#stage.in3d:not([aria-busy])')
 assert(await notice.isHidden())
 console.log('Tripo referral, layouts, dismissal and reload passed')
 if(await page.locator('.landmark').count()){
   for(const id of [0,1,2,3,4,5,6,7]){
    if(id)await page.locator('#species .row').nth(id).click()
    await page.waitForSelector('#stage.in3d:not([aria-busy])',{timeout:25000})
    console.log(await page.locator('#info h1').innerText(),await page.locator('.landmark:visible').count())
    await page.locator('.landmark:visible').first().hover()
    await page.locator('#hint').waitFor({state:'visible'})
    await page.mouse.move(5,5)
    await page.locator('.study-link').click()
    await page.locator('dialog .fit-card').waitFor({timeout:3500})
    assert.equal(await page.locator('dialog .fit-values dd').count(),3)
    await page.locator('dialog [data-action="close"]').first().click()
   }
 }
 await Promise.all(checks)
 console.log('Verified public files',seen.size)
 assert.equal(seen.size,staticFiles.length+8)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
