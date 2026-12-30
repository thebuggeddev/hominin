from bake import *
# Three-quarter view proof in model space. Pick surface locations with raycasts.
out=Image.new("RGB",(1200,600),"white")
picks=[
[(93,55),(173,112),(143,244),(229,85),(248,165),(226,273)],
[(86,74),(166,94),(143,230),(205,70),(244,159),(223,248)],
[(89,65),(156,90),(135,237),(203,62),(252,164),(225,258)],
[(85,82),(159,101),(139,224),(204,83),(244,163),(226,238)],
[(85,65),(153,91),(134,240),(204,65),(242,165),(220,261)],
[(85,66),(153,81),(129,232),(180,61),(231,149),(219,258)],
[(85,55),(151,91),(118,238),(199,69),(241,161),(217,264)],
[(82,58),(150,84),(126,223),(199,65),(241,154),(214,260)]]
catalog={}
for i,s in enumerate(IDs):
 a=np.load(cache/('bake-'+s+'.npz'));v=a['v'];f=a['f']
 yaw=[43,43,42,41,41,41,41,41][i]
 r=np.radians(yaw);R=np.array([[np.cos(r),0,np.sin(r)],[0,1,0],[-np.sin(r),0,np.cos(r)]])
 sc=scene(v@R.T,f)
 h=v[:,1].max()
 im,dep=ortho(sc,[0,0,1],[0,h/2,0],300)
 im=im.convert('RGB')
 d=ImageDraw.Draw(im)
 for j in range(0,300,30):
  d.line((j,0,j,300),fill='#d5c6b1')
  d.line((0,j,300,j),fill='#d5c6b1')
 pts=[]
 for x,y in picks[i]:
  z=1.2-dep[y,x]
  assert -1<z<1,(s,x,y)
  pts.append((np.array([(x-149.5)*1.1/299,h/2+(149.5-y)*1.1/299,z])@R).round(5).tolist())
  d.ellipse((x-3,y-3,x+3,y+3),fill='red')
 # Direct surface samples from above, behind, below and laterally.
 geo=scene(v,f)
 def hit(origin,axis):
  rr=geo.run(np.array([origin],'f'),np.array([axis],'f'),output=1)
  z=rr['tfar'][0]
  assert 0<z<2,(s,origin)
  return (np.array(origin)+z*np.array(axis)).round(6).tolist()
 fm,rx,rz,*_=FIT[s]
 # Zygomatic arch height at the middle of each bridge.
 zy,zz=[(.432,.167),(.39,.126),(.441,.161),(.332,.153),(.45,.16),(.485,.114),(.492,.156),(.496,.16)][i]
 pts.extend([hit([0,1.3,fm-.064],[0,-1,0]),
             hit([0,h*.476,-1],[0,0,1]),
             hit([0,-1,new_center(s,fm)-rz-.007],[0,1,0]),
             hit([.018,-1,.25],[0,1,0]),
             hit([-1,zy,zz],[1,0,0])])
 # The near side of each paired structure has its own surface coordinate.
 alt={}
 for k in (0,1,2,4,10):
  dest=np.array(pts[k])*[-1,1,1]
  axis=np.array([-.7,0,-.71414284]) if k!=10 else np.array([-1.,0,0])
  alt[k]=hit(dest-axis*.64,axis)
 catalog[s]=dict(file='web/'+next(Path('models').glob('*-'+s+'.glb')).name,yaw=yaw,bite=FIT[s][9],anchors=pts,opposite=alt)
 out.paste(im,(i%4*300,i//4*300))
out.save(cache/'marks.png')
Path("models/catalog.js").write_text('// Surface landmarks in each GLB’s coordinate system. Regenerate with source/landmarks.py.\nwindow.skullModels = {\n'+',\n'.join('  '+k+': '+json.dumps(a) for k,a in catalog.items())+'\n}\n')
