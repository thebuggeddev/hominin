const tripoNotice=$('.tripo-notice')
const tripoDismissedKey='hominin:tripo-dismissed'
try{tripoNotice.hidden=localStorage.getItem(tripoDismissedKey)==='1'}
catch{tripoNotice.hidden=false}
const imports=new Map(), ignoreModels=new Set()
let loadCount=0, rendererReady, pendingModel
function disableModel(){
 stage.removeAttribute('aria-busy');pendingModel?.abort();loadCount++
 model?.dispose()
 model=null
}
function preview(){
 const s=current()
 show('Skull model',`<div class="prose"><p>${model?'You are viewing a 3D skull. Drag to orbit or use the wheel to zoom.':'The illustrated plate has four extra views. Preview a self-contained GLB to orbit the skull freely in 3D.'}</p><p>Local previews stay in this tab. Reloading clears the preview. The eight 3D skulls are interpretive reconstructions. Hover over a dot or tap it to read a label. Layers also lets you switch between soft studio lighting and raking light for surface detail. An imported model has no mapped landmarks.</p></div>
 <div class="bar">${button('upload',icon('Upload')+'Choose a GLB','btn primary')}${model?button('drawing','Show illustration'):imports.has(s.id)||skullModels[s.id]?button('usemodel','View 3D model'):''}</div>`,s.name)
}
async function loadModel(){
 const s=current(), local=imports.get(s.id), config=skullModels[s.id]
 if(ignoreModels.has(s.id)||(!local&&!config))return
 const token=++loadCount
 pendingModel?.abort()
 pendingModel=new AbortController()
 if(!local&&!window.inlineSkulls&&location.protocol==='file:')return
 stage.setAttribute('aria-busy','true')
 try{
  if(!rendererReady)rendererReady=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='assets/viewer.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
  })
  const buffer=local?await local.arrayBuffer():window.inlineSkulls?Uint8Array.from(atob(window.inlineSkulls[s.id]),v=>v.charCodeAt(0)).buffer:await fetch('models/'+config.file,{signal:pendingModel.signal}).then(r=>{if(!r.ok)throw Error('File missing');return r.arrayBuffer()})
  await rendererReady
  if(token!==loadCount)return
  const scene=await window.readGLB(buffer,local?null:config)
  if(token!==loadCount){scene.dispose();return}
  model?.dispose()
  model=scene.attach($('canvas'),specimen,local?35:config.yaw??35,()=>{if(rotating)auto(false);else paint()},positionDots)
  model.light(lightMode)
  reset()
 }catch(error){
  if(token!==loadCount)return
  if(local)imports.delete(s.id)
  if(!model)reset()
  console.warn('3D view unavailable',error)
  toast(local?'Unable to open this GLB. Try a self-contained file.':'Illustrated view active. 3D requires WebGL 2.')
 }finally{if(token===loadCount)stage.removeAttribute('aria-busy')}
}
$('#upload').onchange=e=>{
 const file=e.target.files[0]
 if(!file)return
 imports.set(current().id,file);ignoreModels.delete(current().id)
 e.target.value='';closeDialog();loadModel()
}
function help(){
 show('Explore a skull',`<div class="prose"><p>Drag to orbit the 3D skull. The arrow keys turn it a quarter turn. Choose Rotate for the front, sides, back, crown or underside. Use Auto Rotate for a slow spin. The illustrated view has five angles.</p><p>Use Zoom, the wheel or the + and − keys for detail. Choose Isolate for a clear view. Reset or Home returns to the initial view. Press L or use the labels button. Dots stay on the visible surface. Hover, tap or use Tab to show a label. Choose Study feature for a longer explanation. Use the 3D skull button above the model to switch to the illustration.</p><p>Choose a feature label to study it. Use Layers to hide sketches or the disc and to try a local 3D model.</p></div><div class="bar">${button('model','Model preview')}${button('close','Got it','btn primary')}</div>`,'Viewer guide')
}
function options(){
 show(current().name,`<div class="lesson-list">${[['model','Box','3D skull & illustration'],['notes','NotebookPen','Write a study note'],['sources','BookOpen','Scientific sources & methods'],['help','CircleHelp','Viewer guide']].map(([a,i,t])=>button(a,icon(i)+t+icon('ChevronRight'),'lesson-link')).join('')}</div>`,'Species options')
}
function clearSearch(){$('#results').hidden=true;search.value=''}
function searchResults(){
 const q=search.value.trim().toLowerCase()
 const matches=catalog.filter(s=>[s.name,s.alias,s.when,s.place,s.traits,s.summary,...s.labels,s.study,s.specimen,s.volume].join(' ').toLowerCase().includes(q))
 const others=[['volumes','Brain evolution & size'],['timeline','Evolution timeline'],['systems','Brain anatomy & cognition'],['lessons','All lessons'],['sources','Scientific sources']].filter(([,title])=>title.toLowerCase().includes(q))
 const drop=$('#results')
 drop.innerHTML=matches.map(s=>libraryRow(s,false)).join('')+others.map(([a,t])=>button(a,icon('BookOpen')+t,'menu-item')).join('')||'<p class="small">No matches. Try “brow” or “Africa”.</p>'
 drop.hidden=false
}
search.oninput=searchResults
search.onfocus=searchResults
$('.search-wrap').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target===search){$('#results button')?.click();search.blur()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault()
  const options=[search,...$$('#results button')]
  options[(options.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)+options.length)%options.length].focus()
 }
})
document.addEventListener('change',e=>{
 if(e.target.matches('.pair')){comparePair[+e.target.dataset.side]=+e.target.value;compare()}
 if(e.target.matches('.note-list')){choose(+e.target.value);notebook()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open){
  if(hot!==-1){const b=markButtons[hot];b.focus();hideHint();return}
  if(!pop.hidden)hidePop()
  else if(!$('#results').hidden){clearSearch();search.blur()}
  else if(isolated){isolated=false;paint()}
  else reset()
 }
 if(e.key.toLowerCase()==='l'&&!modal.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==search&&!isolated){
  e.preventDefault();$('.label-toggle').click()
 }
 if(e.key==='/'&&!modal.open&&e.target!==search){e.preventDefault();search.focus()}
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.search-wrap'))$('#results').hidden=true
 if(!e.target.closest('#popover,.tools'))hidePop()
 const target=e.target.closest('button[data-action]')
 if(!target)return
 const a=target.dataset.action,v=target.dataset.value,n=+v,s=current()
 if(!['rotate','zoom','layers','larger','smaller','fit','decor','disc','labels'].includes(a))hidePop()
 if(target.closest('#results'))clearSearch()
 switch(a){
  case 'dismiss-tripo':
   tripoNotice.hidden=true
   try{localStorage.setItem(tripoDismissedKey,'1')}catch{}
   $('.brand').focus({preventScroll:true})
   break
  case 'pick':choose(n);break
  case 'home':choose(0);break
  case 'explore':reset();window.scrollTo({top:0});break
  case 'previous':choose((index+catalog.length-1)%catalog.length);break
  case 'following':choose((index+1)%catalog.length);break
  case 'headstudy':headStudy(s);break
  case 'fossil':fossil(s);break
  case 'close':closeDialog();break
  case 'favorite':{
   const liked=saved.includes(s.id)
   if(liked)saved=saved.filter(id=>id!==s.id)
   else saved.push(s.id)
   if(persist())toast(liked?'Removed from saved species':'Saved to your library')
   details();library();break
  }
  case 'saved':savedOnly=!savedOnly;library();break
  case 'favorites':speciesBrowser('saved');break
  case 'library':speciesBrowser();break
  case 'lessons':lessonList();break
  case 'lesson':lesson(s);break
  case 'study':choose(n);lesson(current());break
  case 'finish':if(!learned.includes(s.id))learned.push(s.id);persist();startQuiz();break
  case 'quiz':startQuiz();break
  case 'answer':answer(n);break
  case 'next':next();break
  case 'notes':notebook();break
  case 'export':exportNotes();break
  case 'profile':progress();break
  case 'sources':sourcesPanel(s);break
  case 'portrait':brainPlate(s);break
  case 'systems':systems();break
  case 'inspect':
   hideHint()
   if(n<6)feature(s,n)
   else{
    const [name,short,description]=details3D[n-6]
    show(name,`<div class="prose"><h4>${short}</h4><p>${description}</p></div><div class="bar">${button('sources','Scientific sources')}${button('close','Back to skull','btn primary')}</div>`,s.name)
   }
   break
  case 'light':
   lightMode=lightMode==='studio'?'raking':'studio'
   model?.light(lightMode);hidePop();break
  case 'feature':feature(s,n);break
  case 'volumes':volumes();break
  case 'compare':comparePair=[s.compare,index];compareMode='skull';compare();break
  case 'compare-brains':comparePair=[s.compare,index];compareMode='section';compare();break
  case 'viewmode':compareMode=v;compare();break
  case 'timeline':timeline();break
  case 'period':stopTour();tourIndex=n;moment();break
  case 'visit':choose(chronology[tourIndex]);break
  case 'playtime':playTime();break
  case 'help':help();break
  case 'options':options();break
  case 'model':preview();break
  case 'upload':$('#upload').click();break
  case 'drawing':closeDialog();ignoreModels.add(s.id);disableModel();reset();break
  case 'usemodel':closeDialog()
   if(location.protocol==='file:'&&!window.inlineSkulls&&!imports.has(s.id)){toast('Open Hominin Atlas.html for offline 3D.');break}
   ignoreModels.delete(s.id);loadModel();break
  case 'angle':auto(false);angle=n;paint();break
  case 'rotate':case 'zoom':case 'layers':showPop(a);break
  case 'restore':case 'reset':reset();break
  case 'pose':
   auto(false);zoom=1
   model?.view(v);paint();break
  case 'spin':turn(1);break
  case 'auto':case 'animate':auto(!rotating);break
  case 'isolate':isolated=!isolated;paint();break
  case 'larger':zoomTo(zoom+.2);break
  case 'smaller':zoomTo(zoom-.2);break
  case 'fit':zoomTo(1);break
  case 'disc':
   if(zoom!==1){zoom=1;disc=true}else disc=!disc
   paint();if(popType==='layers') showPop('layers',true);break
  case 'decor':decor=!decor;paint();showPop('layers',true);break
  case 'labels':{
   const viaMenu=target.closest('#popover')
   labels=$('#markers').hidden
   if(labels&&!model?.hasLabels){
    angle=0;zoom=1;auto(false)
    if(model){ignoreModels.add(s.id);disableModel();drawLabels()}
   }
   try{localStorage.setItem('hominin:labels',labels?'on':'off')}catch{}
   paint()
   if(viaMenu)showPop('layers',true)
   break
  }
 }
})
window.addEventListener('hashchange',()=>{if(fromURL()!==index)choose(fromURL(),false)})
choose(index,false)
