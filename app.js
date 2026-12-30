'use strict'
const $=(q,el=document)=>el.querySelector(q), $$=(q,el=document)=>[...el.querySelectorAll(q)]
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
const img=(name,cls='',alt='')=>`<img src="art/${name}.webp" class="${cls}" alt="${alt}">`
const button=(action,label,cls='btn',value='')=>`<button class="${cls}" data-action="${action}" data-value="${value}">${label}</button>`
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const stage=$('#stage'), specimen=$('#specimen'), skull=$('#skull'), modal=$('dialog'), search=$('#find'), pop=$('#popover')
let model=null
let saved=['sapiens'], notes={}, learned=[], scores={}
// Read existing study records when a returning visitor first opens the renamed atlas.
const key='hominin:study:v1'
try{
 const mem=JSON.parse(localStorage.getItem(key)??localStorage.getItem('atelier:study:v1'))
 if(mem)({saved,notes,learned,scores}=mem)
}catch{}
function persist(){
 try{localStorage.setItem(key,JSON.stringify({saved,notes,learned,scores}));return true}
 catch{toast('Storage unavailable. Changes last for this session.');return false}
}
let toastTimer
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3200)}
function fromURL(){return Math.max(0,catalog.findIndex(s=>s.id===location.hash.slice(1)))}
let index=fromURL(), savedOnly=false, angle=0,zoom=1, disc=true, labels=true, decor=true, isolated=false, rotating=false, autoTimer, popType=''
const current=()=>catalog[index]
try{labels=(localStorage.getItem('hominin:labels')??localStorage.getItem('atelier:labels'))!=='off'}catch{}
const views=['skull','right','back','left','front'], viewNames=['Illustration','Facing right','Back','Facing left','Front']
const nav=[['Compass','Explore'],['Network','Systems'],['Eraser','Lessons'],['LibraryBig','Library'],['NotebookPen','Notes']]
const toolset=[['RotateCw','Rotate'],['Search','Zoom'],['CircleDashed','Isolate'],['Layers','Layers'],['Copy','Compare'],['RotateCcw','Reset']]
const features=['Cranial Vault','Brow Ridge','Jaw & Teeth','Forehead','Face','Chin']
const explain=[
 'The vault is the roof and sides of the braincase. Its inner surface helps researchers reconstruct the space the brain occupied.',
 'The ridge of bone above each eye socket varies in thickness and shape. Look at the shadow it casts over the eye in profile.',
 'The mandible is the moving lower jaw. Its depth, tooth size and muscle attachments give clues about the forces involved in chewing.',
 'In side view, trace the frontal bone from just above the eyes to the crown. The slope changes the outline of the vault.',
 'Look at how far the face projects in front of the braincase. The term for forward projection is prognathism.',
 'The bony point at the front of the lower jaw is particularly prominent in living humans. Compare the jawline below the incisors.'
]
const dots=['#e48273','#6593ca','#efad51','#6a91c1','#edab54','#d77589']
// Coordinates on each individually cropped three-quarter skull, as percentages.
const points=[
 [[32,12],[63,37],[55,87],[86,25],[95,57],[85,96]],
 [[35,15],[55,26],[49,83],[74,15],[93,55],[86,94]],
 [[35,15],[54,29],[49,81],[75,15],[93,55],[85,94]],
 [[35,15],[57,29],[48,83],[75,17],[93,55],[84,93]],
 [[35,15],[56,29],[51,83],[73,15],[90,54],[84,94]],
 [[35,15],[50,24],[46,82],[68,16],[90,55],[85,94]],
 [[35,15],[50,27],[43,84],[69,16],[92,50],[82,93]],
 [[35,15],[55,27],[44,84],[71,13],[92,53],[83,92]]
]
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
$('nav').innerHTML=nav.map(([n,t],i)=>button(t.toLowerCase(),icon(n)+`<span>${t}</span>`,i?'':'active')).join('')
$('.tools').innerHTML=toolset.map(([n,t])=>button(t.toLowerCase(),icon(n)+`<span>${t}</span>`,'tool')).join('')
function libraryRow(s,selected=true){
 const i=catalog.indexOf(s)
 return `<button data-action="pick" data-value="${i}" title="${s.name}" aria-label="${s.name}, ${s.when}" class="row ${selected&&i===index?'active':''} ${s.name.length>18?'long':''}" ${selected&&i===index?'aria-current="true"':''}>${img(s.id+'-skull')}<span><span class="name">${s.name}</span><small>${s.when}</small></span>${saved.includes(s.id)?`<span class="heart">${icon('Heart')}</span>`:''}</button>`
}
function library(){
 $('.save-filter').classList.toggle('selected',savedOnly)
 $('.save-filter').setAttribute('aria-pressed',savedOnly)
 $('.sidehead h2').textContent=savedOnly?'Saved species':'Species library'
 $('#species').innerHTML=catalog.filter(s=>!savedOnly||saved.includes(s.id)).map(s=>libraryRow(s)).join('')||button('saved','No saved species yet. Show all','empty')
}
function details(){
 const s=current(), liked=saved.includes(s.id)
 $('#info').innerHTML=`<div class="info-head"><button class="icon-btn ${liked?'liked':''}" data-action="favorite" aria-label="${liked?'Unsave':'Save'} ${s.name}" aria-pressed="${liked}">${icon('Heart')}</button><h2>The species</h2><button class="icon-btn" aria-label="Species options" data-action="options">${icon('Ellipsis')}</button></div>
 <h1 class="${s.name.length>18?'long':''}">${s.name}</h1>
 <button class="portrait" data-action="portrait" aria-label="Enlarge brain illustration for ${s.name}">${img(s.id+'-profile','',s.name+' illustrated brain reconstruction')}<em>${s.alias}</em><span>${icon('Expand')}</span></button>
 <p class="summary">${s.summary}</p>
 <div class="facts"><div class="fact-title"><h2>Key facts</h2>${button('sources','Fossil evidence '+icon('ArrowUpRight'),'study-link')}</div>
 ${[['brain','Brain size',s.size,'volumes'],['Skull','Time range',s.when,'timeline'],['PersonStanding','Key traits',s.traits,'lesson'],['MapPin','Distribution',s.place,'sources']].map(([n,t,v,a])=>button(a,`${n==='brain'?img(s.id+'-section'):icon(n)}<strong>${t}</strong><span>${v}</span>`,'fact')).join('')}</div>
 <div class="actions">
 ${button('lesson','View Lesson'+icon('ArrowRight'),'btn primary wide')}
 ${button('animate',icon(rotating?'Pause':'Play')+(rotating?'Pause':'Animate'),'btn purple')}
 ${button('quiz',icon('CircleHelp')+'Quiz','btn green')}
 ${button('compare',icon('Copy')+'Compare','btn purple wide')}
 </div>`
}
function shelf(){
 const s=current(), other=catalog[s.compare]
 const select=$('#selected-head')
 select.innerHTML=`${img(s.id+'-skull')}<span><em>${s.name}</em><small>${s.alias} · ${index+1} / 8</small></span>${icon('ChevronDown')}`
 select.setAttribute('aria-label',`${s.name}. Choose another species`)
 $('.guide').innerHTML=img(s.id+'-study','',`${s.name} profile study`)+`<span>${s.short}</span>`
 $('.guide').title=`Examine the profile of ${s.name}`
 $('.tip img').replaceWith(fragment(img(s.id+'-right')))
 $('.lineage').innerHTML=[4,1,2].map(a=>`<button title="${viewNames[a]}" aria-label="${viewNames[a]} view" data-action="angle" data-value="${a}">${img(s.id+'-'+views[a])}</button>`).join('')
 const card=(action,name,title,art,cls='',value='')=>button(action,
   `<span class="tile-caption"><h2>${name}</h2>${icon('ArrowUpRight')}</span><strong>${title}</strong>${art}`,'tile '+cls,value)
 const [fossil,place]=s.specimen.split(', ')
 const [fx,fy]=[[77,25],[83,55],[62,30],[64,31],[75,53],[68,71],[61,73],[80,72]][index]
 const detail=['Rise above the brow','Large nasal opening','Heavy bone above the eyes','Across both eye sockets','Moderate jaw projection','Large molars and small canines','Wide grinding surfaces','A low canine tip'][index]
 $('#shelf').innerHTML=[
   card('headstudy','Profile study',s.short,`<div class="study-art">${img(s.id+'-study')}${img(s.id+'-right')}</div>`,'profile-card'),
   card('feature','Key landmark',s.focus,`<div class="study-art"><div class="loupe" style="--x:${fx}%;--y:${fy}%;">${img(s.id+'-skull')}</div><span>${detail}</span></div>`,'trait-card',s.landmark),
   card('compare','Compare species',`${s.short} &amp; ${other.short}`,`<div class="tile-art">${img(s.id+'-skull')}<b>vs.</b>${img(other.id+'-skull','mirror')}</div>`,'compare-card'),
   card('fossil','Fossil study',fossil,`<div class="study-art"><div>${icon('MapPin')}${place}<p>${s.study}</p></div>${img('clipboard')}</div>`,'fossil-card'),
   card('systems','System context',s.outline,`<div class="study-art">${img(s.id+'-section','',s.name+' brain study')}<em>${s.size}</em></div>`,'brain-card')
 ].join('')
 $('#shelf').setAttribute('aria-label',`Study ${s.name}`)
}
function fragment(html){
 const t=document.createElement('template')
 t.innerHTML=html
 return t.content
}
function choose(i,update=true){
 if(catalog[i]===undefined)return
 $('#toast').hidden=true
 index=i
 if(update&&location.hash!=='#'+current().id) location.hash=current().id
 document.title=current().name+' · Hominin Atlas'
 if(!saved.includes(current().id)) savedOnly=false
 closeDialog()
 clearSearch()
 auto(false)
 library();details();shelf()
 disableModel()
 reset()
 if(update&&stage.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'})
 if(imports.has(current().id)||skullModels[current().id]) loadModel()
}
const marks=$('#markers')
const details3D=[
 ['Sagittal suture','The seam between the two parietal bones.','Follow the midline along the crown toward the back. The suture meets the coronal suture toward the front. Its exact course varies between individuals.'],
 ['Occipital bone','Forms the back and part of the base of the skull.','Look at the outline in profile. A long vault and a more rounded one can enclose similar brain volumes. The occipital bone surrounds the foramen magnum below.'],
 ['Foramen magnum','The spinal opening at the base of the skull.','The spinal cord continues into the brainstem here. The dot marks the rear rim of this reconstructed opening. Its exact size and position are estimates.'],
 ['Hard palate','The bony roof of the mouth.','The hard palate separates the mouth from the nasal cavity. The dental arch surrounds it. Its surface and the paired recesses behind it are simplified here.'],
 ['Zygomatic arch','A bony bridge from the cheek toward the ear.','The arch joins parts of the zygomatic and temporal bones. The masseter muscle, which helps close the jaw, attaches to it.']
]
const colors=[...dots,'#9d77ad','#be8454','#ba625b','#548d84','#448d89']
let hot=-1,pinned=false,markButtons=[],hint=null,lightMode='studio',retire
function landmarkName(i){return i<6?features[i]:details3D[i-6][0]}
function landmarkNote(i){return i<6?current().labels[i]+(i===0?' · '+current().size:''):details3D[i-6][1]}
function hideHint(){
 clearTimeout(retire)
 const active=markButtons[hot]
 if(active)active.setAttribute('aria-expanded','false')
 if(hint)hint.hidden=true
 hot=-1;pinned=false
}
function moveHint(){
 if(!hint||hot<0)return
 const b=markButtons[hot]
 if(!b||b.hidden||marks.hidden){hideHint();return}
 const width=hint.offsetWidth,height=hint.offsetHeight
 const x=+b.dataset.x,y=+b.dataset.y
 const left=clamp(x-width/2,8,marks.clientWidth-width-8)
 const below=y-height<30
 const top=below?y+17:y-height-17
 hint.style.left=left+'px'
 hint.style.top=clamp(top,5,marks.clientHeight-height-5)+'px'
 hint.style.setProperty('--pointer',clamp(x-left,14,width-14)+'px')
 hint.classList.toggle('below',below)
}
function reveal(i,pin=false){
 clearTimeout(retire)
 if(i===hot&&pinned&&!pin)return
 if(hot!==i)hideHint()
 if(rotating)auto(false)
 hot=i;pinned=pin
 const label=landmarkName(i)
 markButtons[i].setAttribute('aria-expanded','true')
 hint.style.setProperty('--accent',colors[i])
 hint.innerHTML=`<strong>${label}</strong><span>${landmarkNote(i)}</span>`+
  button('inspect','Study feature '+icon('ChevronRight'),'drill',i)
 hint.hidden=false
 moveHint()
}
function later(){
 clearTimeout(retire)
 retire=setTimeout(()=>{if(!pinned&&!marks.contains(document.activeElement)&&!hint?.matches(':hover'))hideHint()},140)
}
function drawLabels(){
 hideHint()
 const count=model?.hasLabels?colors.length:features.length
 marks.innerHTML=colors.slice(0,count).map((dot,i)=>`<button type="button" class="landmark l${i}" style="--accent:${dot}" aria-label="${esc(landmarkName(i)+'. '+landmarkNote(i))}" aria-expanded="false" aria-controls="hint" hidden></button>`).join('')+
  '<div id="hint" hidden></div>'
 hint=$('#hint')
 hint.onpointerenter=()=>clearTimeout(retire)
 hint.onpointerleave=later
 markButtons=$$('.landmark',marks)
 markButtons.forEach((b,i)=>{
  b.onpointerenter=e=>{if(e.pointerType!=='touch'&&!pinned)reveal(i)}
  b.onpointerleave=later
  b.onfocus=()=>{if(b.matches(':focus-visible'))reveal(i)}
  b.onblur=()=>{pinned=false;later()}
  b.onclick=()=>{
   if(hot===i&&pinned){hideHint();b.blur()}
   else reveal(i,true)
  }
  b.onkeydown=e=>{
   if(e.key==='Tab'&&!e.shiftKey&&hot===i){e.preventDefault();hint.querySelector('button').focus()}
  }
 })
 hint.onfocusout=()=>{pinned=false;later()}
 hint.onkeydown=e=>{
  if(e.key==='Tab'&&e.shiftKey&&hot>=0){e.preventDefault();markButtons[hot].focus()}
 }
 positionDots()
}
document.addEventListener('pointerdown',e=>{if(!marks.contains(e.target))hideHint()})
function positionDots(){
 if(marks.hidden||!markButtons.length||!marks.clientWidth)return
 const base=marks.getBoundingClientRect(),obj=model?$('canvas'):skull
 const r=obj.getBoundingClientRect(),seen=[]
 for(const [i,b] of markButtons.entries()){
  const pos=model?model.project(i):points[index][i]
  if(!pos){b.hidden=true;continue}
  const x=r.left-base.left+pos[0]*r.width/100,y=r.top-base.top+pos[1]*r.height/100
  b.hidden=x<10||x>base.width-10||y<10||y>base.height-10||seen.some(v=>Math.hypot(x-v[0],y-v[1])<24)
  if(b.hidden)continue
  seen.push([x,y])
  b.dataset.x=x;b.dataset.y=y
  b.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`
 }
 moveHint()
}
function paint(){
 const s=current()
 stage.classList.toggle('plain',!disc)
 stage.classList.toggle('bare',!decor)
 stage.classList.toggle('isolated',isolated)
 stage.classList.toggle('enlarged',zoom!==1)
 stage.classList.toggle('in3d',!!model)
 const showLabels=labels&&!isolated&&(model?model.hasLabels:angle===0&&!rotating&&zoom===1)
 if(!showLabels)hideHint()
  $('#markers').hidden=!showLabels
 const toggle=$('.label-toggle')
 toggle.hidden=isolated
 toggle.setAttribute('aria-pressed',String(showLabels))
 toggle.innerHTML=icon('Tags')+'<span>'+(showLabels?'Hide labels':'Show labels')+'</span>'
 toggle.title=showLabels?'Hide labels (L)':'Show labels (L)'
 stage.classList.toggle('unlabeled',!showLabels)
 $('.lineage').hidden=!!model
 $$('.lineage button').forEach(b=>b.setAttribute('aria-pressed',String(angle===+b.dataset.value)))
 $('.disc').setAttribute('aria-pressed',String(disc))
 const path=`art/${s.id}-${views[angle]}.webp`
 if(skull.getAttribute('src')!==path)skull.src=path
 skull.alt=`${s.name} skull, ${viewNames[angle].toLowerCase()}`
 skull.style.transform=`scale(${zoom})`
 skull.hidden=!!model
 $('canvas').hidden=!model
 const badge=$('#angle')
 const captions={home:'3D skull',front:'Front',back:'Back',right:'Facing right',left:'Facing left',crown:'Crown',base:'Underside',free:'3D skull'}
 badge.hidden=!angle&&!model&&!rotating&&zoom===1&&!ignoreModels.has(s.id)
 badge.textContent=(model?captions[model.pose]:viewNames[angle])+(zoom===1?'':` · ${Math.round(zoom*100)}%`)
 badge.dataset.action=model?'model':ignoreModels.has(s.id)?'usemodel':'model'
 if(!model&&ignoreModels.has(s.id))badge.textContent='View 3D skull'
 badge.title=model?'3D model and illustration options':'View 3D skull'
  $('#stand em').textContent=s.name.length>16?s.short:s.name
 $('#stand em').classList.toggle('long',s.short.length>14)
 $('.disc').innerHTML=icon(disc?'EyeOff':'Eye')+`<span>${disc?'Hide':'Show'} disc</span>`
 $('.disc').hidden=isolated||zoom!==1
 $('.auto').innerHTML=icon(rotating?'Pause':'Play')+`<span>${model?'Auto Rotate':'Auto View'}</span><i class="switch"></i>`
 $('.auto').setAttribute('aria-pressed',rotating)
 $('#tiptext').innerHTML=model?(model.pose==='base'?'Study the opening<br>for the spinal cord.':showLabels?(matchMedia('(hover:hover)').matches?'Hover over a dot.<br>Drag to rotate.':'Tap a dot.<br>Drag to rotate.'):'Drag to rotate.<br>Zoom for detail.'):showLabels?'Drag to turn.<br>Try a label.':'Drag to turn.<br>Try a side view.'
 if(model)model.zoom(zoom)
 requestAnimationFrame(positionDots)
}
skull.addEventListener('load',positionDots)
new ResizeObserver(positionDots).observe(skull)
new ResizeObserver(positionDots).observe(stage)
new ResizeObserver(()=>requestAnimationFrame(positionDots)).observe(specimen)
document.fonts.ready.then(positionDots)
function turn(step){
 if(model)model.turn(step)
 else angle=(angle+step+5)%5
 paint()
}
function zoomTo(z){
 zoom=clamp(Math.round(z*100)/100,.6,2.4)
 paint()
 if(popType==='zoom')showPop('zoom',true)
}
function auto(on){
 clearInterval(autoTimer);rotating=on
 if(model)model.auto(on)
 else if(on)autoTimer=setInterval(()=>{if(!document.hidden&&!modal.open)turn(1)},2050)
 const m=$('[data-action="animate"]') 
 if(m)m.innerHTML=icon(on?'Pause':'Play')+(on?'Pause':'Animate')
 paint()
}
function reset(){
 hidePop();isolated=false;zoom=1;angle=0
 auto(false)
 if(model)model.reset()
 paint();drawLabels()
}
function hidePop(){
 pop.hidden=true;popType='';$$('.tool').forEach(t=>t.classList.remove('selected'))
}
function showPop(type,refresh=false){
 if(type===popType&&!refresh){hidePop();return}
 hidePop();popType=type;pop.hidden=false
 $(`.tool[data-action="${type}"]`)?.classList.add('selected')
 const line=(a,t,n,v='')=>button(a,icon(n)+t,'menu-item',v)
 const opt=(a,t,state)=>line(a,t,state?'Eye':'EyeOff')
 let html=''
 if(type==='zoom')html=`<div class="inline">${button('smaller',icon('Minus'),'icon-btn')}<span>${Math.round(zoom*100)}%</span>${button('larger',icon('Plus'),'icon-btn')}</div>${line('fit','Actual size','Scan')}`
 if(type==='layers')html=opt('labels','Feature labels',!$('#markers').hidden)+opt('disc','Display disc',disc&&zoom===1)+opt('decor','Study sketches',decor)+(model?line('light',lightMode==='studio'?'Use raking light':'Use studio light','Lightbulb'):'')+line('model',model?'Model & illustration':'View 3D model','Box')
 if(type==='rotate')html=model?[['home','Initial view'],['front','Front'],['right','Facing right'],['back','Back'],['left','Facing left'],['crown','Crown'],['base','Underside']].map(([id,text])=>line('pose',text,model.pose===id?'Check':'RotateCw',id)).join(''):views.map((v,i)=>line('angle',viewNames[i],angle===i?'Check':'RotateCw',i)).join('')
 pop.innerHTML=html
 pop.className='drop '+type
 if(type==='zoom'){
  $('[data-action="smaller"]',pop).setAttribute('aria-label','Zoom out')
  $('[data-action="larger"]',pop).setAttribute('aria-label','Zoom in')
 }
}
let gesture=null
specimen.addEventListener('pointerdown',e=>{
 hidePop()
 if(rotating) auto(false)
 if(model)return
 gesture={id:e.pointerId,x:e.clientX}
 specimen.setPointerCapture(e.pointerId)
})
specimen.addEventListener('pointermove',e=>{
 if(!gesture||e.pointerId!==gesture.id||model)return
 const dx=e.clientX-gesture.x
 if(Math.abs(dx)>Math.min(stage.clientWidth*.14,74)){turn(Math.sign(dx));gesture.x=e.clientX}
})
specimen.addEventListener('lostpointercapture',()=>gesture=null)
specimen.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight','+','-','=','Home'].includes(e.key)){
  e.preventDefault()
  if(rotating)auto(false)
  if(e.key==='Home')reset()
  else if(e.key.startsWith('Arrow'))turn(e.key==='ArrowRight'?1:-1)
  else zoomTo(zoom+(e.key==='-'?-.2:.2))
 }
})
let pinch=null
specimen.addEventListener('touchstart',e=>{
 if(model&&e.touches.length===2){
  const [a,b]=e.touches
  pinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),start:zoom}
 }
},{passive:true})
specimen.addEventListener('touchmove',e=>{
 if(model&&pinch&&pinch.distance>0&&e.touches.length===2){
  const [a,b]=e.touches
  const factor=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.distance
  const next=clamp(Math.round(pinch.start*factor*10)/10,.6,2.4)
  if(next!==zoom)zoomTo(next)
 }
},{passive:true})
specimen.addEventListener('touchend',()=>pinch=null)
specimen.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&matchMedia('(max-width: 750px)').matches)return
 e.preventDefault();zoomTo(zoom-Math.sign(e.deltaY)*.1)
},{passive:false})
