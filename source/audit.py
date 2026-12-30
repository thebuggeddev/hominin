"""Compare scale-independent proportions, with a sensitivity check for head pitch.
The silhouette proxies are only for evaluating these eight reconstructions.
Frame convention matches inspect_skulls.proof. No fossil coordinates are inferred.
"""
from restore import *
# Glabella row and approximate head pitch from the 300-pixel side and front
# proofs (upper meatus region to lower orbital rim, positive towards the nose).
SETTINGS=dict(zip(IDs,[(113,5),(94,12),(91,13),(101,9),(97,6),(81,2),(94,0),(83,5)]))
# Mask the zygomatic arch when sampling cranial breadth. Select the lowest
# usable vault row, then a window for the arches above the ramus. Based on
# front and side views, held constant across both versions.
REGIONS=dict(zip(IDs,[
 (.51,.384,.493),(.402,.321,.404),(.483,.396,.480),(.390,.288,.386),
 (.565,.398,.510),(.620,.431,.552),(.635,.400,.548),(.60,.437,.555)]))
def metrics(s,v,f):
 sc=scene(v,f)
 fm,rx,rz,floor,cy,*_=FIT[s]
 p=FIT[s][-2]
 row,deg=SETTINGS[s]
 x,y,z=v.T
 mid=abs(x)<.012
 # Sample the central brow. Exclude the nose, lateral brow and orbital roof.
 y0=y.max()/2+(149.5-row)*1.1/299
 j=np.flatnonzero(mid & (abs(y-y0)<.023))
 j=j[z[j].argmax()]
 gl=np.array([y[j],z[j]])
 back=np.column_stack([y,z])[mid & (z<-.21)&(y>floor-.045)]
 gol=np.linalg.norm(back-gl,axis=1).max()
 def breadth(mask):
  i=np.flatnonzero(mask)
  a=i[x[i].argmax()];b=i[x[i].argmin()]
  return x[a]-x[b],(v[a]+v[b])[1:]/2
 low,bot,top=REGIONS[s]
 xcb,e=breadth((z<.025)&(y>low))
 zyb,c=breadth((z>-.006)&(y>bot)&(y<top))
 # The longest continuous central opening as seen from below.
 sample=fm+np.arange(-.20,.15,.0005)
 o=np.array([[0,-.1,t] for t in sample],'f')
 height=sc.run(o,np.tile(np.array([0,1,0],'f'),(len(o),1)),output=1)['tfar']-.1
 inside=np.flatnonzero((height>cy)&(height<1.03))
 spans=np.split(inside,np.where(np.diff(inside)>1)[0]+1)
 span=max(spans,key=len)
 a,b=span[0],span[-1]
 opi=np.array([np.median(height[a-16:a-6]),sample[a]])
 ba=np.array([np.median(height[b+7:b+17]),sample[b]])
 angles=np.radians(np.array([deg-5,deg,deg+5]))
 d=np.stack([np.sin(angles),np.cos(angles)])
 occ=(back@d).min(axis=0)
 idx=100*(opi@d-occ)/(gl@d-occ)
 tilt=deg-np.degrees(np.arctan2(*(ba-opi)))
 # Window sensitivity, since the transition to the arch can be unclear.
 bounds=[100*breadth((z<.025)&(y>low+shift))[0]/gol for shift in (-.009,.009)]
 return dict(brow=gl,sensitivity=bounds,GOL=gol,XCB=xcb,eu=e,zy=c,ci=100*xcb/gol,zyi=100*zyb/gol,opisthion=opi,basion=ba,fmi=idx,tilt=tilt)
if __name__=='__main__':
 out={}
 for s in IDs:
  a=np.load(Path(sys.argv[1] if len(sys.argv)>1 else cache)/('bake-'+s+'.npz'))
  vals=metrics(s,a['v'],a['f'])
  out[s]={k:np.asarray(v,dtype=float).round(4).tolist() for k,v in vals.items()}
  print(s,' '.join(k+'='+str(np.round(v,3 if k in ['GOL','XCB','brow','eu','zy','opisthion','basion'] else 1)) for k,v in vals.items()))
 if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(out,indent=2))
