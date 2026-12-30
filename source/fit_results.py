"""Check the simplified assets. Store small derived measurements for the report
and establish vertex correspondence for the editable Blender shape keys."""
from ref_fit import *
from scipy.spatial import cKDTree
d=json.loads(Path('source/comparison/fit.json').read_text())
records={}
for s in IDs:
 r=d[s]
 a=np.load(cache/('bake-'+s+'.npz'))
 raw=np.load(cache/('fitted-'+s+'.npz'))['v']
 v,f=a['v'],a['f']
 dist,idx=cKDTree(raw).query(v)
 assert dist.max()<.0001
 pre=np.load(cache/('audited-'+s+'.npz'))['v'][idx]
 np.savez(cache/('correspond-'+s+'.npz'),v=v,prior=pre)
 if not (ct/'previous'/('bake-'+s+'.npz')).exists():continue
 records[s]={}
 for label in ('previous','revised'):
  old=label=='previous'
  saved=np.load(ct/'previous'/('bake-'+s+'.npz')) if old else a
  w,t=saved['v'],saved['f']
  m=skull(s,w,t,0 if old else r['seam'])
  base=metrics(s,w,t)['basion']
  values=dict(frontal=m['ratio'][0],bbh=np.linalg.norm(m['br']-base)/m['gol'],width=m['ci']/100,cheeks=m['zyi']/100,face=m['ardi'])
  if 'reference' in r:
   # These are in-sample residuals, not independent validation.
   y=curve(w,m['g'],shape(w,m['g']))
   values.update(curve=y.tolist(),delta=np.abs(y-r['reference']).mean())
  records[s][label]=values
 print(s,*[k+' '+str(round(records[s]['previous'][k]*100,2))+' -> '+str(round(val*100,2)) for k,val in records[s]['revised'].items() if k not in ('curve',)])
if len(records)==8:
 Path('source/comparison/outcomes.json').write_text(json.dumps(records,indent=2,default=float))
