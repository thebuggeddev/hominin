"""Register the three CC0 references in their own normalized display frame.
Only use these overlays for the compared midline vault region.
"""
from compare_fossil import *
import trimesh
d=json.loads(Path('source/comparison/fit.json').read_text())
for s in ['neanderthalensis','afarensis','africanus']:
 p=np.load(ct/(s+'-aligned.npy'))
 (q,L,occ,axis,up),g=surf(s,p)
 source=(p[:,1:]-g)@np.stack([axis,up]).T/L
 to=d[s];dy,dz=to['axis']
 v=np.column_stack((p[:,0]/L,source@np.array([[dy,dz],[-dz,dy]])))*to['length']+[0,*to['brow']]
 f=np.empty((0,3),'i')
 if s=='neanderthalensis':
  t=trimesh.load(ct/'SCP1.mesh.ply',process=False)
  assert len(t.vertices)==len(v)==26359 and len(t.faces)==49991
  f=np.asarray(t.faces,dtype='i')
 assert abs(np.ptp(v[:,0])/np.ptp(p[:,0])-to['length']/L)<.00001
 np.savez(ct/('guide-'+s+'.npz'),v=v[:,[0,2,1]]*[1,-1,1],f=f)
