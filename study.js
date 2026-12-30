let tour, tourIndex=0, comparePair=[], compareMode='skull', questionIndex=0, quizScore=0, chosen=null
function closeDialog(){stopTour();if(modal.open)modal.close()}
modal.onclose=()=>{if(!modal.open){stopTour();$('#modal').innerHTML=''}}
modal.addEventListener('click',e=>{if(e.target===modal)closeDialog()})
function show(title,html,kicker='Hominin Atlas',wide=false){
 stopTour();hidePop();clearSearch()
 if(rotating)auto(false)
 modal.classList.remove('drawer')
 modal.classList.toggle('broad',wide)
 $('#modal').innerHTML=`<div class="dialog-top"><div><h2>${kicker}</h2><h3 id="dialogTitle">${title}</h3></div><button data-action="close" aria-label="Close window" class="icon-btn">${icon('X')}</button></div>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function links(list){
 return `<div class="links">${list.map(([title,href])=>`<a href="${href}" target="_blank" rel="noopener">${title} ${icon('ExternalLink')}</a>`).join('')}</div>`
}
function roofStudy(e){
 if(!e.curves)return ''
 const samples=e.curves.flat()
 const max=Math.max(...samples)+.023, min=Math.min(...samples)-.026
 const stroke=['#94745c','#be5338','#554575']
 const lines=e.curves.map((points,i)=>`<polyline points="${points.map((n,j)=>[10+j*27,(max-n)/(max-min)*104].join(',')).join(' ')}" fill="none" stroke="${stroke[i]}" stroke-width="${i===1?3.5:2.4}" stroke-dasharray="${['5 5','none','1 5'][i]}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
 return `<svg class="vault-study" viewBox="0 0 398 122" role="img" aria-label="Height of the skull roof at 15 locations from front to back, normalized to skull length. The solid line shows the current model.">
 <path stroke="#deccb6" d="M10 95H388 M10 56H388 M10 18H388"/>${lines}
 <g fill="#674c3a" font-size="13"><text x="10" y="116">Front</text><text x="388" text-anchor="end" y="116">Back</text></g></svg>`
}
function sourcesPanel(s){
 const e=s.evidence
 const reading=[...new Map([...e.links,...s.comparisons].map(a=>[a[1],a])).values()]
 show('Fossil evidence',`<div class="prose"><h4>${e.reference}</h4>
 <p class="evidence-basis">${e.basis}</p><p>${e.finding}</p>
 <aside class="fit-card"><strong>${e.metric}</strong>${roofStudy(e)}
 <dl class="fit-values ${e.curves?'curves':''}">${e.values.map((v,i)=>`<div><dt>${['Previous','Model','Reference'][i]}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <p>${e.limit}</p></aside>
 <p class="small">These are approximate comparisons. The 3D skull is a teaching reconstruction. Its jaw, teeth, seams and internal cavity include estimates.</p>
 ${links(reading)}
 <h4>What to look for</h4><p>${s.reconstruction}</p>
 <h4>Species and brain research</h4>${links(s.links)}
 <h4>How to read the estimates</h4><p>Dates and regions follow the Smithsonian’s species profiles. Their ranges summarize known evidence and may change with discoveries. These eight groups occupied overlapping branches of our family tree.</p>
 <p>Volumes are approximate museum averages, except for Ardi’s estimated range. The modern human figure comes from the Smithsonian. Other estimates come from the Australian Museum. For <em>H. erectus</em> its volume estimate represents a narrower, mainly Asian sample.</p>
 <p>A fossil braincase gives an estimate of the space the brain occupied. Body size, sampling and reconstruction affect comparisons. Volume alone cannot tell us how an individual thought.</p>

 <h4>Reading the 3D skull</h4><p>These Tripo skulls were refined in Blender to show broad differences in profile. Hover over a dot or tap it to study the visible bone. In Layers, switch to raking light to study shallow ridges. Each is scaled to fill the viewer. Choose Rotate → Underside to find the foramen magnum, the opening for the spinal cord. Crown shows the midline sagittal suture and the transverse coronal suture.</p>
 <p>The cranial base, sutures, teeth and interior are approximate. The internal hollow provides visual depth. It cannot be used to measure brain volume. The models are not scans of the named fossils.</p>
 ${links([['OpenStax · The skull','https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull'],['StatPearls · Anatomy of the nasal cavity','https://www.ncbi.nlm.nih.gov/books/NBK544232/']])}
 <h4>About the illustrations</h4><p>These AI-assisted drawings and restored skull views illustrate typical features. They are interpretive reconstructions, scaled to fit each frame. Fossils rarely preserve enough detail to recover exact brain folds, hair or facial appearance. Use the linked specimens for research measurements.</p>
 ${links(sources)}</div>`,s.name)
}
function brainPlate(s){
 show(s.name,`<div class="prose">
 ${img(s.id+'-profile','plate-large',s.name+' illustrated brain reconstruction')}
 <h4>Estimated volume · ${s.size}</h4>
 <p>${s.finding}</p>
 <p class="small">The cutaway illustrates where the brain sat. Individual folds and facial details are reconstructed. The drawing is scaled to the page.</p>
 ${links(s.links)}</div>
 <div class="bar">${button('volumes','Volume chart')}${button('compare-brains','Compare brains '+icon('ArrowRight'),'btn primary')}</div>`,'Brain study · '+s.alias)
}
function speciesBrowser(mode='all'){
 const list=catalog.filter(s=>mode==='all'||saved.includes(s.id))
 show('Species library',`<label class="library-filter">${icon('Search')}<input type="search" placeholder="Search names or traits" aria-label="Filter species"></label>
 <div class="bar">${button('library','All eight','tab '+(mode==='all'?'active':''))}${button('favorites',icon('Heart')+`Saved (${saved.length})`,'tab '+(mode==='saved'?'active':''))}</div>
 <div class="browse"></div>
 <div class="collection-links">${button('volumes',icon('Brain')+'Volume chart','btn')}${button('timeline',icon('History')+'Timeline','btn')}</div>`,'Field collection',true)
 modal.classList.add('drawer')
 function filter(value){
  const found=list.filter(s=>[s.name,s.alias,s.traits,s.place,s.focus,s.when].join(' ').toLowerCase().includes(value.trim().toLowerCase()))
  $('.browse').innerHTML=found.map(s=>libraryRow(s)).join('')||`<p>${list.length?'No matches. Try “jaw” or “Africa”.':'Use the heart on a species to save it.'}</p>`
 }
 filter('')
 $('.library-filter input').oninput=e=>filter(e.target.value)
 $('.library-filter input').onkeydown=e=>{if(e.key==='Enter')$('.browse button')?.click()}
}
function headStudy(s){
 show(s.name,`<div class="prose">
 <div class="head-pair">${img(s.id+'-study','',s.name+' profile drawing')}${img(s.id+'-right','',s.name+' lateral skull')}</div>
 <h4>${s.focus}</h4><p>${s.profileNote}</p>
 <p class="small">The lines mark approximate facial landmarks for drawing. The portrait is a reconstruction and the two views are scaled independently.</p>
 </div><div class="bar">${button('feature','Inspect '+features[s.landmark],'btn',s.landmark)}${button('fossil','Study the fossil '+icon('ArrowRight'),'btn primary')}</div>`,s.alias+' · Profile study')
}
function fossil(s){
 show(s.specimen,`<div class="prose"><div class="illustrated">${img(s.id+'-skull','',s.name+' reconstruction')}<p>${s.note}</p></div>
 <h4>${s.study}</h4><p>${s.finding}</p>
 <p class="small">The drawing shows a reconstructed adult of this species. See the specimen records below for the fossil evidence.</p>${links(s.links)}</div>
 <div class="bar">${button('notes',icon('NotebookPen')+'Take notes')}${button('lesson','View lesson '+icon('ArrowRight'),'btn primary')}</div>`,s.name+' · Fossil study')
}
function lessonList(){
 show('Human evolution',`<div class="bar">${button('systems','Brain anatomy','tab')}${button('volumes','Brain size','tab')}${button('timeline','Timeline','tab')}</div><div class="lesson-list">${catalog.map((s,i)=>button('study',`${img(s.id+'-profile')}<span><em>${s.name}</em><br>${s.study}</span>${icon(learned.includes(s.id)?'BookOpenCheck':'ChevronRight')}`,'lesson-link',i)).join('')}</div>`,`${learned.length} of 8 lessons completed`)
}
function lesson(s){
 show(s.study,`<div class="prose"><div class="illustrated">${img(s.id+'-profile','',s.name+' reconstruction')}<p>${s.observe}</p></div>
 <h4>What the evidence suggests</h4><p>${s.finding}</p>
 <aside><h2>Fossil study</h2><h4>${s.specimen}</h4><p>${s.note}</p></aside>
 ${links(s.links)}</div><div class="bar">${button('compare',icon('Copy')+'Compare')}${button('notes',icon('NotebookPen')+'Take notes')}${button('finish',learned.includes(s.id)?'Take quiz':'Finish & take quiz','btn primary')}</div>`,s.name+' · Lesson '+(index+1))
}
function feature(s,i){
 const [x,y]=points[index][i]
 show(features[i],`<div class="prose"><div class="detail"><img style="transform-origin:${x}% ${y}%;transform:scale(1.8)" src="art/${s.id}-skull.webp" alt="Enlarged ${features[i].toLowerCase()}"><i style="left:${x}%;top:${y}%"></i></div>
 <h4>${s.labels[i]}</h4><p>${explain[i]}</p></div><div class="bar">${button('lesson','Open lesson')}${button('feature','Next feature '+icon('ArrowRight'),'btn primary',(i+1)%6)}</div>`,s.name+' · Feature '+(i+1)+' of 6')
}
function systems(){
 const s=current()
 show(s.outline,`<div class="prose">
 <div class="brain-pair">${img(s.id+'-section','',s.name+' schematic brain section')}${img(s.id+'-profile','',s.name+' reconstruction')}</div>
 <h4>${s.name} · ${s.size}</h4>
 <p>${s.brainNote}</p>
 <p class="small">The section is schematic. A cast of the skull’s interior can reveal volume and outline. The precise folds and inner structures of an extinct brain remain uncertain.</p>
 <details><summary>Read the brain section</summary>
 <p><strong>Cerebrum.</strong> The folded upper region fills much of the vault. In living humans its networks support perception, planning and language.</p>
 <p><strong>Cerebellum.</strong> The smaller structure at the back helps coordinate movement and balance.</p>
 <p><strong>Brainstem.</strong> The stalk below connects to the spinal cord. It helps regulate breathing and heart rate.</p>
 ${links([...sources,['OpenStax · The central nervous system','https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system']])}</details></div>
 <div class="bar">${button('volumes','Volume chart')}${button('compare-brains','Compare brains '+icon('ArrowRight'),'btn primary')}</div>`,s.name+' · System context')
}
function volumes(){
 show('How much space did the brain occupy?',`<p class="intro">Estimated volumes in cubic centimeters. Choose a bar to study the species. Each bar starts at zero.</p>
 <div class="chart">${[7,5,6,4,3,2,1,0].map(i=>{
  const s=catalog[i]
  return button('pick',`<em>${s.short}</em><span><i style="width:${(s.range?350:s.volume)/15}%"></i></span><b>${s.size}</b>`,'plot '+(s.range?'range':''),i)
 }).join('')}</div><div class="prose"><p>Most bars show approximate averages. The shaded end of Ardi’s bar shows the range of estimates. The sample used for <em>H. erectus</em> is mainly Asian. Notice the Neanderthal estimate exceeds our own. Volume alone cannot measure intelligence.</p></div>
 <div class="bar">${button('sources','Sources & methods')}${button('compare','Compare skulls '+icon('Copy'),'btn primary')}</div>`,'Brain evolution',true)
}
const chronology=[7,5,6,4,3,2,1,0]
function stopTour(){clearInterval(tour);tour=null}
function timeline(){
 tourIndex=chronology.indexOf(index)
 show('Evolution timeline',`<p class="intro">Millions of years before the present. Overlap shows when different groups could have lived at the same time. The order does not imply direct ancestry.</p>
 <div class="chart"><div class="ticks"><span>4.5</span><span>3</span><span>1.5</span><span>Today</span></div>${chronology.map((i,j)=>{
 const s=catalog[i]
 return button('period',`<em>${s.short}</em><span><i style="margin-left:${100-s.age[0]*100/4.5}%;width:${(s.age[0]-s.age[1])*100/4.5}%"></i></span>`,'plot time',j)
 }).join('')}</div><div id="moment"></div><div class="bar">${button('playtime',icon('Play')+'Play timeline')}${button('visit','Explore this species '+icon('ArrowRight'),'btn primary')}</div>`,'Human skull & brain evolution',true)
 moment()
}
function moment(){
 const s=catalog[chronology[tourIndex]]
 $$('.time').forEach((e,i)=>e.classList.toggle('now',i===tourIndex))
 $('#moment').innerHTML=`${img(s.id+'-profile')}<div><h4>${s.name}</h4><em>${s.when} · ${s.size}</em><p>${s.summary}</p></div>`
 $('[data-action="playtime"]').innerHTML=tour?icon('Pause')+'Pause':icon('Play')+'Play timeline'
}
function playTime(){
 if(tour){stopTour();moment();return}
 if(tourIndex===7)tourIndex=0
 tour=setInterval(()=>{if(document.hidden)return;tourIndex++;if(tourIndex===7)stopTour();moment()},3200)
 moment()
}
function compare(){
 const [a,b]=comparePair.map(i=>catalog[i])
 const choices=['skull','right','front','section','back']
 show('Compare species',`<div class="bar modes">${choices.map((mode,i)=>button('viewmode',['Skulls','Side','Front','Brain','Back'][i],'tab '+(compareMode===mode?'active':''),mode)).join('')}</div>
 <div class="comparison">${[a,b].map((s,i)=>`<div><select class="pair" aria-label="Species ${i+1}" data-side="${i}">${catalog.map((other,j)=>`<option value="${j}" ${s===other?'selected':''} ${comparePair[1-i]===j?'disabled':''}>${other.name}</option>`).join('')}</select>
 ${img(s.id+'-'+compareMode,compareMode==='skull'&&i?'mirror':'',s.name)}
 <h4>${s.size}</h4><em>${s.when}</em><p>${s.traits}</p>${button('pick','Study '+s.short,'btn',catalog.indexOf(s))}</div>`).join('')}</div>
 <p class="small">Illustrations fit each frame independently. Compare contours here and use the volume chart for scale.</p>
 <div class="bar">${button('volumes','Volume chart')}${button('timeline','Timeline')}</div>`,'Anatomy studio',true)
}
const common=[
 ['What does a fossil endocast record?','The space inside a braincase','The activity of individual neurons','The exact thickness of every brain fold','An endocast preserves the cavity’s contours, giving clues to brain size and shape.'],
 ['Which conclusion is supported by comparing brain volumes?','Two groups can have different average volumes','A bigger brain always means higher intelligence','Every species is the ancestor of the next','Brain size varies within groups. A volume estimate alone cannot establish cognitive abilities or ancestry.']
]
let quizSet, order
function startQuiz(){
 quizSet=[current().question,...common];questionIndex=quizScore=0;question()
}
function question(){
 const q=quizSet[questionIndex],s=current()
 chosen=null
 order=[1,2,3]
 for(let i=2;i>0;i--){let r=Math.floor(Math.random()*(i+1));[order[i],order[r]]=[order[r],order[i]]}
 show(q[0],`<div class="choices">${order.map((n,i)=>button('answer',`<b>${'ABC'[i]}</b>${q[n]}`,'answer',n)).join('')}</div><p id="feedback" role="status"></p><div id="next" class="bar"></div>`,s.name+` · Question ${questionIndex+1} of 3`)
}
function answer(n){
 if(chosen!==null)return
 chosen=n
 if(n===1)quizScore++
 $$('.answer').forEach(b=>{b.disabled=true;b.classList.toggle('correct',+b.dataset.value===1);b.classList.toggle('incorrect',n!==1&&+b.dataset.value===n)})
 $('#feedback').textContent=(n===1?'Correct. ':'Take another look. ')+quizSet[questionIndex][4]
 $('#next').innerHTML=button('next',(questionIndex===2?'Results':'Next question')+icon('ArrowRight'),'btn primary')
 $('#next button').focus()
}
function next(){
 if(++questionIndex<3){question();return}
 scores[current().id]=Math.max(quizScore,scores[current().id]||0);persist()
 show(`${quizScore} of 3 correct`,`<p class="intro">${quizScore===3?'You identified the evidence behind each answer.':'Review the lesson and try the questions again.'}</p><div class="bar">${button('lesson','Read lesson')}${button('quiz','Try again')}${button('lessons','All lessons','btn primary')}</div>`,current().name+' · Quiz results')
}
function notebook(){
 const s=current()
 show('Study notes',`<select class="note-list" aria-label="Choose a species notebook">${catalog.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${item.name}${notes[item.id]?' · ✎':''}</option>`).join('')}</select>
 <textarea rows="8" placeholder="What do you notice about the brow, jaw or shape of the braincase?" aria-label="Your observations">${esc(notes[s.id]||'')}</textarea>
 <div id="save-status" class="small">Notes stay in this browser.</div>
 <div class="bar">${button('export',icon('Download')+'Export all notes')}${button('close','Done','btn primary')}</div>`,s.alias)
 $('textarea').oninput=e=>{
  notes[s.id]=e.target.value
  $('#save-status').textContent=persist()?'Saved in this browser.':'Stored for this session only. Export to keep a copy.'
 }
}
function exportNotes(){
 const text=catalog.filter(s=>notes[s.id]?.trim()).map(s=>`${s.name}\n${s.when} · ${s.size}\n\n${notes[s.id]}`).join('\n\n————\n\n')
 if(!text){$('#save-status').textContent='Write a note before exporting.';return}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='Hominin Atlas notes.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function progress(){
 show('Your study progress',`<div class="prose"><p>${learned.length} of 8 lessons completed · ${saved.length} saved · ${Object.keys(scores).length} quizzes taken</p></div><div class="lesson-list">${catalog.map((s,i)=>button('pick',`<span>${s.name}</span><small>${learned.includes(s.id)?'Read':'Unread'} · ${s.id in scores?'Best '+scores[s.id]+'/3':'No quiz yet'}</small>`,'lesson-link',i)).join('')}</div><div class="bar">${button('favorites','Saved species')}${button('notes','Study notes')}${button('lessons','Lessons','btn primary')}</div>`,'Saved in this browser')
}
