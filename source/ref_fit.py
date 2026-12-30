"""Derive profile and ratio controls before Blender. The saved JSON contains
fitted scalar controls, no study landmark coordinates or museum meshes.
"""
from compare_fossil import *
from scipy.ndimage import gaussian_filter1d
def curve(v,g,q):
 _,l,oc,dx,dy=q
 mid=v[abs(v[:,0])<.022*np.ptp(v[:,2])]
 v0=(mid[:,1:]-g)/l
 return np.array([(v0@dy)[abs(v0@dx-p)<.018].max() for p in np.arange(.15,.9,.05)])
def create():
 data=loadskulls(ct/'previous')
 controls={}
 refs=baab()
 ends=np.load(ct/'endo.npz')
 for s,a in data.items():
  g=a['g'];v=np.load(ct/'previous'/('bake-'+s+'.npz'))['v']
  c=dict(brow=g.tolist(),axis=shape(v,g)[3].tolist(),length=a['gol'],seam=0.,raise_y=0.,depth_ratio=1.)
  if s in ('neanderthalensis','afarensis','africanus'):
   ref=np.load(ct/(s+'-aligned.npy'))
   r,gg=surf(s,ref)
   # Compare percent heights from the same chord, not absolute size.
   target=curve(ref,gg,r);before=curve(v,g,shape(v,g))
   norm=gaussian_filter1d(target-before,1.05)
   c.update(height=(norm.clip(-.032,.032)*.74).tolist(),reference=target.tolist(),before=before.tolist())
   if s=='afarensis':
    width=np.ptp(ref[:,0])/r[1]
    c['cheeks']=min(.082,.51*(width/(a['zyi']/100)-1))
  if s in IDs[:5]:
   # Transfer part of the disparity in frontal chord relative to the
   # glabella-to-midporion distance. Keep the vault's overall contour.
   group={'sapiens':['Q6','Q9','Sk5'],'neanderthalensis':['Chap','Ferr','Sc1'],'heidelbergensis':['Kabw'],'erectus':['K3733','S17'],'habilis':['K1813']}[s]
   target=np.median([refs[t][0] for t in group])
   c['frontal_target']=target
   c['seam']=-float(np.clip(.46*(target-a['ratio'][0])*np.linalg.norm(a['po']-g),0,.038))
   # Limit height shifts to a fraction of the difference in BBH / GOL.
   reference={'sapiens':128.5/197.7,'erectus':110/206,'heidelbergensis':131/206,'habilis':.655}
   if s in reference:
    base=np.array(json.loads((ct/'previous'/'metrics.json').read_text())[s]['basion'])
    src=np.linalg.norm(a['br']-base)/a['gol']
    c['raise_y']=float(np.clip((reference[s]-src)*a['gol']*.57,-.019,.026))
    c['height_target']=reference[s]
  if s=='sapiens':
   # Account for the simultaneous reduction in height, otherwise the
   # brow-to-bregma chord becomes shorter than on the preceding model.
   c['seam']=-.034
   c['raise_y']=-.014
  if s=='erectus':c['raise_y']=.022
  if s in ['habilis','erectus','heidelbergensis']:
   # A conservative comparison of superior-inferior and AP spans on the
   # study axes. Only reduce excess height of the artificial hollow.
   tag={'habilis':'ER1813','erectus':'SANGIRAN17','heidelbergensis':'KABWE'}[s]
   dims=np.ptp(ends[tag],axis=0)
   rx,ry,rz=FIT[s][6]
   c['depth_ratio']=float(np.clip(1+.42*(dims[2]/dims[0]*rz/ry-1),.923,1))
  if s=='ramidus':
   # Projected porion / upper-face distances in Suwa et al., figure 4.
   c['joint']=float(np.clip(.37*(a['ardi']-.73)*np.linalg.norm(a['pr']-a['po']),0,.016))
  controls[s]=c
 Path('source/comparison/fit.json').write_text(json.dumps(controls,indent=2,default=float))
if __name__=='__main__':create()
