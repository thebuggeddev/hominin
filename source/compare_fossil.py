"""Measure proportions on our meshes, research surfaces and landmark data.
Measurements in the review are approximations with the same definitions on both builds.
"""
from fossil_profiles import *
from inspect_skulls import scene
# Picked on the 300-pixel orthographic proofs: approximate porion, nasion row,
# prosthion row. The porion pair is projected to the midsagittal plane.
PICK=dict(zip(IDs,[(155,171,124,209),(161,163,110,194),(159,155,107,193),
 (158,153,117,191),(170,153,108,191),(184,129,102,184),(191,138,109,200),(187,144,101,193)]))
def shape(v,g):
 # Heights above the brow-to-back chord at three stations. Use a narrow
 # median strip, taking the superior envelope within each station.
 mid=v[abs(v[:,0])<.022*np.ptp(v[:,2])]
 back=mid[mid[:,2]<0]
 d=np.linalg.norm(back[:,1:]-g,axis=1)
 occ=back[d.argmax(),1:]
 axis=(occ-g)/d.max()
 up=np.array([-axis[1],axis[0]])
 vals=(mid[:,1:]-g)/d.max()
 heights=[(vals@up)[abs(vals@axis-p)<.018].max() for p in [.25,.50,.75]]
 return np.asarray(heights),d.max(),occ,axis,up
def surf(s,v):
 row={'neanderthalensis':208,'afarensis':222,'africanus':231}[s]
 u=510/np.ptp(v[:,2])
 sub=v[(abs(v[:,0]*u)<9)&(abs(300-v[:,1]*u-row)<10)]
 g=sub[sub[:,2].argmax(),1:]
 return shape(v,g),g
def rat(g,p,b,pr):
 d=lambda a,b:np.linalg.norm(a-b)
 return np.array([d(g,b)/d(p,g),d(g,pr)/d(g,b),d(p,g)/d(p,pr),d(p,b)/d(p,g)])
def baab():
 import openpyxl
 book=openpyxl.load_workbook(ct/'baab.xlsx',read_only=True)
 out={}
 for row in list(book.worksheets[0].values)[3:23]:
  a=np.array(row[1:124],float).reshape(-1,3)
  out[row[0]]=rat(a[4],(a[14]+a[25])/2,a[2],a[6])
 return out
def skull(s,v,f,offset=0.):
 d=metrics(s,v,f)
 g=np.array(d['brow'])
 q=shape(v,g)
 geo=scene(v,f)
 h=v[:,1].max()/2
 u=299/1.1
 px,py,ny,pry=PICK[s]
 def anterior(row):
  y=h+(149.5-row)/u
  vs=v[(abs(v[:,0])<.014)&(abs(v[:,1]-y)<.008)]
  return np.array([y,vs[:,2].max()])
 z0=FIT[s][-3]+offset
 br=np.array([1.3-geo.run(np.array([[0,1.3,z0]],'f'),np.array([[0,-1,0]],'f'),output=1)['tfar'][0],z0])
 po=np.array([h+(149.5-py)/u,(149.5-px)/u])
 pr=anterior(pry);na=anterior(ny)
 return dict(roof=q[0],gol=q[1],occ=q[2],g=g,po=po,br=br,pr=pr,na=na,ratio=rat(g,po,br,pr),ardi=np.linalg.norm(na-po)/np.linalg.norm(pr-po),ci=d['ci'],zyi=d['zyi'])
def loadskulls(folder,edition=False):
 control=json.loads(Path("source/comparison/fit.json").read_text()) if edition else {}
 vals={}
 for s in IDs:
  a=np.load(folder/('bake-'+s+'.npz'))
  vals[s]=skull(s,a['v'],a['f'],control[s]['seam'] if edition else 0.)
 return vals
if __name__=='__main__':
 print('fossil / model', 'BR-GL/PO-GL, GL-PR/GL-BR, PO-GL/PO-PR, PO-BR/PO-GL')
 for i,v in baab().items():
  if i in ['K1813','Kabw','S17','Sc1','K3733','Q6','Sk5','Q9','Ferr','Chap']:print(i,v.round(3))
 for s,a in loadskulls(ct/'previous').items():
  print(s, 'ratios',a['ratio'].round(3),'roof',a['roof'].round(3),'gl',a['g'].round(3),'po',a['po'].round(3),'br',a['br'].round(3),'pr',a['pr'].round(3))
  if s=='ramidus':print('Ardi',a['ardi'])
  if (ct/(s+'-aligned.npy')).exists():
   (q,l,occ,axis,up),g=surf(s,np.load(ct/(s+'-aligned.npy')))
   print(s,'surface',q.round(3),'gl',g.round(3),'occ',occ.round(3),'length',l)
