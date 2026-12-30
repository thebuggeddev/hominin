const fs = require('fs'), lib=require('lucide')
const glyphs = "Compass Network Eraser LibraryBig NotebookPen Search ChevronDown Bookmark Heart ChevronRight RotateCw ZoomIn Scan Eye EyeOff Layers Copy RotateCcw Play Pause Lightbulb MoveRight ArrowRight ArrowLeft Brain Skull PersonStanding MapPin CircleHelp BookOpen PanelsLeftBottom CalendarDays Globe2 MoreHorizontal X Check ChevronLeft BookmarkCheck Ellipsis Menu UserRound CircleDashed Box FilePenLine Download Trash2 SlidersHorizontal Cylinder Minus Plus Maximize Minimize Tags TextSearch NotebookText BookMarked FolderOpen Image FileBox Upload CloudOff Info Star ArrowUpRight Share2 LocateFixed ExternalLink BookOpenCheck CheckCheck MoveHorizontal Expand Shrink Volume2 RefreshCcw Pyramid History StickyNote Settings2 Microscope PencilRuler Waypoints GraduationCap ArrowDownToLine CircleDot Flower2 Shapes Sparkle".split(' ')
const icons={}
for(const name of glyphs){
 if(lib[name])icons[name]=lib[name].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([key,val])=>key+'="'+val+'"').join(' ')+'/>').join('')
 else console.log('Unused or missing',name)
}
fs.writeFileSync('assets/icons.js','window.icons='+JSON.stringify(icons))
for(const spec of ['eb-garamond/400-normal','eb-garamond/400-italic','eb-garamond/500-normal','kalam/400-normal','caveat/500-normal','dm-sans/wght-normal']){
 const [name,style]=spec.split('/'), dir='node_modules/@fontsource'+(name=='dm-sans'?'-variable':'')+'/'+name;
 fs.copyFileSync(dir+'/files/'+name+'-latin-'+style+'.woff2','fonts/'+name+'-'+style+'.woff2')
 fs.copyFileSync(dir+'/LICENSE','fonts/'+name+'-LICENSE.txt')
}
for(const name of ['lucide','three'])fs.copyFileSync('node_modules/'+name+'/LICENSE','assets/'+name+'-LICENSE.txt')
