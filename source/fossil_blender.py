"""Local Blender study. Re-fit the previous dense sculpts, never the simplified viewer files."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sculpt_blender import *
ctrl=json.loads((Path(__file__).parent/'comparison'/'fit.json').read_text())
def fit(s):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 prev=np.load(C/('audited-'+s+'.npz'))
 v,f=prev['v'],prev['f']
 fm,rx,rz,floor,roof,width,bite,b,t=np.load(C/('dense-'+s+'.npz'))['fit']
 c=ctrl[s]
 o=mesh(s,v,f)
 o.shape_key_add(name='Prior reconstruction',from_mix=False)
 x,y,z=v.T;ax=abs(x)
 def shift(name,dx=0,dy=0,dz=0):
  k=o.shape_key_add(name=name,from_mix=False)
  k.data.foreach_set('co',(v+np.column_stack(np.broadcast_arrays(dx,dy,dz)).astype('f')).ravel())
  k.value=1.
 if 'height' in c:
  # Smooth interpolation of the normalized lengths along the glabella-opisthocranion chord.
  G=c['brow'];Y,Z=c['axis'];length=c['length']
  a=((y-G[0])*Y+(z-G[1])*Z)/length
  h=(-(y-G[0])*Z+(z-G[1])*Y)/length
  pts=np.r_[0,.065,np.arange(.15,.90,.05),.95,1.02]
  amp=np.r_[0.,0.,c['height'],0.,0.]
  w=np.interp(a,pts,amp)*length*ramp(.045,.25,h)*ramp(.346,.11,ax)
  shift('Research profile | vault',dy=-Z*w,dz=Y*w)
 if c['raise_y']:
  mask=ramp(t+.029,v[:,1].max()-.046,y)*ramp(.38,.17,z)
  shift('Relative height | basion to bregma',dy=c['raise_y']*mask)
 if c['seam']:
  # Translate the coronal junction and adjacent roof. Protect forehead and lambda.
  mask=ramp(t-.018,t+.158,y)*ramp(.33,.056,abs(z-b))*ramp(.337,.19,ax)
  shift('Frontal chord | bregma',dz=c['seam']*mask)
 if s=='afarensis':
  mask=ramp(.145,.32,ax)*ramp(-.287,-.07,z)*ramp(.318,.153,z)*g((y-.512)/.185)
  shift('A.L. 444-2 | lateral arch sweep',dx=x*c['cheeks']*mask)
 if s=='habilis':
  # Slightly reduce the upper temporal flare following the reconstructed
  # KNM-ER 1813 index, preserving the narrower dental arcade.
  mask=ramp(.475,.562,y)*ramp(.262,-.02,z)*ramp(.092,.277,ax)
  shift('KNM-ER 1813 | temporal profile',dx=-.041*x*mask)
 if s=='ramidus':
  # Reduce the brow-nasal projection relative to the tooth-bearing portion.
  delta=c['joint'];root=g((y-.670)/.071)*g(x/.113)*ramp(.11,.30,z)
  jaw=ramp(.187,.40,z)*g((y-.255)/.165)
  shift('ARA-VP-6/500 | upper face',dz=delta*(jaw-root))
 if c['depth_ratio']!=1:
  # The generic hollow is for visual depth only. Blend a reduction toward
  # the measured relative endocast height without moving the cranial base.
  yc,zc,radii={
   'heidelbergensis':(.590,-.115,(.227,.238,.286)),
   'erectus':(.478,-.116,(.215,.190,.272)),
   'habilis':(.607,-.136,(.222,.242,.264))}[s]
  u,r,w=radii
  rho=np.sqrt((x/u)**2+((y-yc)/r)**2+((z-zc)/w)**2)
  m=ramp(1.137,1.017,rho)*ramp(floor+.052,floor+.174,y)
  shift('Internal clearance | landmark spans',dy=m*(y-yc)*(c['depth_ratio']-1))
 bpy.context.view_layer.update()
 ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
 obj=ev.to_mesh()
 out=attr(obj.vertices,'co',3)
 ev.to_mesh_clear()
 assert out.shape==v.shape and np.isfinite(out).all()
 def areas(a):
  i,j,k=a[f[:,0]],a[f[:,1]],a[f[:,2]]
  return np.cross(j-i,k-i)
 a,b=areas(v),areas(out)
 reversed_faces=((a*b).sum(axis=1)<0)&(np.linalg.norm(a,axis=1)>1.e-9)
 print(s,'dense vertices',len(v),'maximum shift',round(float(np.linalg.norm(out-v,axis=1).max()),4),'flips',int(reversed_faces.sum()),flush=True)
 assert not reversed_faces.any()
 np.savez(C/('fitted-'+s+'.npz'),v=out,f=f)
for s in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else IDs:fit(s)
