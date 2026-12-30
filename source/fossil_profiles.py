"""Compute scalar profile comparisons from CC0 research models in tmp/ct.
Baab et al. supplementary landmarks and endocast data are only used locally for
comparative measurements. Never embed the authors' coordinates in the release.
"""
from pathlib import Path
from scipy.spatial import cKDTree
from scipy.optimize import minimize
import numpy as np
import json
from PIL import Image, ImageDraw
from audit import SETTINGS,REGIONS,IDs,FIT,metrics,cache
ct=Path('tmp/ct')
def strand(filename):
 # Tetrahedral mesh node blocks precede connectivity and load data.
 coords=[]
 with (ct/filename).open('rb') as fp:
  for row in fp:
   if row.startswith(b'   Node '):
    r=row.split()
    assert int(r[1])==len(coords)+1 and len(r)==6
    coords.append([float(t) for t in r[3:6]])
   if row.startswith(b'/ BRICK ELEMENTS'):break
  else:raise ValueError('Incomplete node block')
 return np.array(coords)
def reference(s):
 if s=='neanderthalensis':
  import trimesh
  raw=np.asarray(trimesh.load(ct/'SCP1.mesh.ply',process=False).vertices)
 elif s=='afarensis':
  raw=np.load(ct/'AL4442_M2.npy') if (ct/'AL4442_M2.npy').exists() else strand('AL4442_M2.txt')
  assert raw.shape==(372201,3)
 else:
  raw=strand('Sts5-nodes.txt')
  assert raw.shape==(311122,3)
 v=raw[:,[0,2,1]]*[1,-1 if s=='africanus' else 1,-1]
 # Plane of best approximate bilateral symmetry. Keep the scale isotropic.
 mid=(v.max(axis=0)+v.min(axis=0))/2
 L=np.ptp(v[:,2])
 p=(v-mid)/L
 tree=cKDTree(p)
 sub=p[::max(1,len(p)//14000)]
 def plane(params):
  ax,ay,d=params
  n=np.array([1,ax,ay]);n/=np.linalg.norm(n)
  return n,d
 def error(params):
  n,d=plane(params)
  dist=tree.query(sub-2*(sub@n-d)[:,None]*n)[0]
  return np.minimum(dist,.040).mean()
 res=minimize(error,[0.,0.,0.],method='Powell',bounds=[(-.14,.14),(-.14,.14),(-.065,.065)],options={'xtol':.00004,'ftol':.00001,'maxiter':12})
 n,d=plane(res.x)
 up=np.cross([0,0,1],n);up/=np.linalg.norm(up)
 ref=(p-n*d)@np.stack([n,up,np.cross(n,up)]).T*L
 np.save(ct/(s+'-aligned.npy'),ref)
 return ref
def drawref(s,v):
 # Plot a true midsagittal section of the node cloud for choosing glabella.
 L=np.ptp(v[:,2])
 w=600
 pic=Image.new('RGB',(w,w),'#fcf8ef');d=ImageDraw.Draw(pic)
 x,y,z=v.T
 u=(w//2-z*510/L).round().astype(int);t=(w//2-y*510/L).round().astype(int)
 for M,color in [(np.ones(len(x),bool),'#d4c8bc'),(abs(x)<.021*L,'#453626')]:
  d.point(list(zip(u[M].tolist(),t[M].tolist())),fill=color)
 for i in range(50,600,50):
  d.line([0,i,600,i],fill='#a58771');d.text((8,i-13),str(i),fill='black')
 pic.save(ct/(s+'-trace.png'))
 print(s,len(v),L,v.min(axis=0),v.max(axis=0))
if __name__=='__main__':
 for s in ('neanderthalensis','afarensis','africanus'):
  dest=ct/(s+'-aligned.npy')
  drawref(s,np.load(dest) if dest.exists() else reference(s))
