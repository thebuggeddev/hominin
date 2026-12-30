"""Second pass. Run inside Blender on the dense studio meshes.
Shape keys are relative to the previous sculpt so repeated builds do not accumulate.
See audit.py and the review for comparison material and limitations.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sculpt_blender import *
from revisions import BASE
def correct(s):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 prev=np.load(C/('studio-'+s+'.npz'))
 v,f=prev['v'],prev['f']
 x,y,z=v.T
 ax=abs(x)
 o=mesh(s,v,f)
 o.shape_key_add(name='First study',from_mix=False)
 edits=[]
 def adjust(name,dx=0,dy=0,dz=0):
  key=o.shape_key_add(name=name,from_mix=False)
  delta=np.column_stack(np.broadcast_arrays(dx,dy,dz)).astype('f')
  key.data.foreach_set('co',(v+delta).ravel())
  key.value=1.
  edits.append(name)
 if s in BASE:
  offset,slope=BASE[s]
  fm,rx,rz,floor,*_=np.load(C/('dense-'+s+'.npz'))['fit']
  # Move the rim and paired condyles together. Protect the palate, external
  # auditory region, occipital pole and the upper part of the cranial cavity.
  r=z-fm
  weight=ramp(.226,.120,ax)*ramp(.246,.103,abs(r))*ramp(floor+.208,floor+.065,y)
  # Pivot near the anterior lip in the two australopiths, so the posterior
  # part of the hard palate stays at its previous height.
  lever=r if s=='sapiens' else (r-.070)*ramp(.095,.045,r)
  adjust('Occipital base and rim',dy=slope*lever*weight,dz=offset*weight)
 if s=='erectus':
  # Increase width low down at the supramastoid region, preserving the crown.
  belt=g((y-.419)/.115)*g((z+.128)/.205)*ramp(.11,.274,ax)*ramp(.095,-.030,z)
  adjust('Lower temporal breadth',dx=x*.077*belt)
 if s=='habilis':
  cheek=ramp(.16,.318,ax)*ramp(-.16,-.004,z)*ramp(.311,.195,z)*g((y-.46)/.146)
  adjust('Zygomatic arch flare',dx=-x*.061*cheek)
 if s=='africanus':
  # Keep the face broad relative to the vault. Taper through both arches
  # instead of pinching the anterior zygomatic roots.
  lateral=ramp(.087,.262,ax)
  vault=ramp(.25,.005,z)*ramp(.35,.58,y)
  cheek=ramp(-.27,-.062,z)*ramp(.343,.192,z)*g((y-.501)/.185)
  adjust('Parietal breadth and arch flare',dx=-x*lateral*(.050*vault+.078*cheek*(1-.65*vault)))
 if s=='ramidus':
  # Suwa et al. 2009. Distinguish the projecting central midface from the
  # more posterior, less flared zygomatic roots in this reconstruction.
  cheek=ramp(.10,.252,ax)*g((y-.50)/.148)*ramp(-.108,.056,z)*ramp(.37,.24,z)
  adjust('Zygomatic root position',dx=-.051*x*cheek,dz=-.029*cheek)
  central=g(x/.126)*g((y-.492)/.110)*ramp(.20,.345,z)
  adjust('Central midface',dz=.012*central)
 bpy.context.view_layer.update()
 evaluated=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
 m=evaluated.to_mesh()
 assert len(m.polygons)==len(f) and len(m.vertices)==len(v)
 result=attr(m.vertices,'co',3)
 evaluated.to_mesh_clear()
 displ=np.linalg.norm(result-v,axis=1)
 assert np.isfinite(result).all() and bool(displ.max()>.0005)==bool(edits)
 # Check for face reversals in deformed regions before simplification.
 def areas(a):
  i,j,k=a[f[:,0]],a[f[:,1]],a[f[:,2]]
  return np.cross(j-i,k-i)
 a,b=areas(v),areas(result)
 flips=np.sum(((a*b).sum(axis=1)<0)&(np.linalg.norm(a,axis=1)>1e-9))
 print(s,edits or ['Retain'],round(float(displ.max()),5),'flips',flips,flush=True)
 assert flips==0
 np.savez(C/('audited-'+s+'.npz'),v=result,f=f)
for s in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else IDs):correct(s)
