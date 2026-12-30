"""Bake cosine-weighted visibility and surface variation, verify the base opening,
then write Meshopt-compressed web assets and generic GLB files for DCC software."""
from restore import *
import struct,io
from revisions import new_center
def occlusion(sc,v,n,N=144):
 # Decorrelate cosine hemisphere samples around each local normal.
 rand=np.random.default_rng(666)
 alpha=(rand.random(len(v))*np.pi*2).astype('f')
 e=unit(np.cross(n,np.roll(n,1,axis=1)+np.array([.28,.34,.45],'f')))
 k=np.cross(n,e)
 start=v+.00063*n
 shade=np.zeros(len(v),'f')
 for i in range(N):
  a=alpha+2.39996323*i
  r=np.sqrt((i+.5)/N)
  d=np.sqrt(1-r*r)*n+r*(np.cos(a)[:,None]*e+np.sin(a)[:,None]*k)
  t=sc.run(start,d.astype('f'),output=1)['tfar'].clip(0,1)
  shade+=.32*np.exp(-t*4.2)+.21*np.exp(-t*14)+.47*step(.99,.93,t)
 return 1-shade/N
def bake(s):
 t=time.time()
 a=np.load(cache/('fixed-'+s+'.npz'))
 cleanmesh=biggest(solid(a['v'],a['f'])).to_mesh()
 v=np.array(cleanmesh.vert_properties[:,:3]);f=np.array(cleanmesh.tri_verts)
 # Cache locality improves both GPU reuse and ray packet coherence.
 ind=np.empty(f.size,'I')
 mo.optimize_vertex_cache(ind,f.ravel(),vertex_count=len(v))
 vv=np.empty_like(v)
 nv=mo.optimize_vertex_fetch(vv,ind,v)
 v=vv[:nv];f=ind.reshape(-1,3)
 n=norm(v,f)
 sc=scene(v,f)
 z,rx,rz,h,cy,*_=FIT[s]
 z=new_center(s,z)
 origins=np.array([[dx*rx,-.1,z+dz*rz] for dx in (-.38,0,.38) for dz in (-.38,0,.38)],'f')
 heights=sc.run(origins,np.tile(np.array([0,1,0],'f'),(9,1)),output=1)['tfar']-.1
 print(s,len(f),np.round(heights,3))
 assert min(heights)>cy and max(heights)<1.01,'closed or perforated base'
 ao=occlusion(sc,v,n)
 # Resample the original surface brightness, discarding the baked yellow hue.
 a=np.load(cache/(s+'.npz'))
 oldv=a['v'];ix=a['ix']
 _,_,uv,buf=read(s)
 base=Image.open(io.BytesIO(buf))
 base.draft('RGB',(2048,2048))
 lum=np.asarray(base.convert('L'))
 h,w=lum.shape
 u,vv=uv[ix].T
 orig=lum[(vv*(h-1)).astype('i'),(u*(w-1)).astype('i')].astype('f')/255
 dist,idx=cKDTree(oldv).query(v)
 lum=orig[idx]-.76
 lum*=step(.019,.004,dist)
 np.savez(cache/('bake-'+s+'.npz'),v=v,f=f,n=n,ao=ao,lum=lum,depth=heights)
 print('light baked in',round(time.time()-t,1))
def shade(s,v,f,n,ao,lum):
 A=adj(v,f)
 ao=.64*ao+.36*(A@ao)
 x,y,z=v.T
 *_,teeth,b,p,l=FIT[s]
 t=step(.066,.031,abs(y-teeth))*step(.114,.24,z)*step(.196,.15,abs(x))
 # Small-scale concavity, occlusion, broad mottling and subtle enamel contrast.
 curve=np.sum((A@v-v)*n,axis=1)
 warm=np.clip((1-ao)*1.1+.55*step(-.0004,.0018,curve),0,1)
 edge=np.clip(curve*110,-.08,.15)
 tone=.96+.075*t-edge+.245*lum.clip(-.54,.16)*(1-.78*crownmask(v,s))
 tone+=.024*np.sin(x*46+y*23+np.sin(z*100))+.016*np.cos(y*87-z*54)+.014*np.sin(z*91+x*163)
 # Evaluate surface tones in prior material coordinates, including the
 # relocated coronal seam. Simplification keeps a subset of dense vertices.
 dense=np.load(cache/('fitted-'+s+'.npz'))['v']
 dist,idx=cKDTree(dense).query(v)
 assert dist.max()<.0001
 pre=np.load(cache/('audited-'+s+'.npz'))['v'][idx]
 tone*=1-.29*seams(s,pre)
 tone*=.032+.968*ao**1.69
 # Additional extinction for the deep, enclosed interior of the skull.
 _,_,_,floor,cy,cz,(rx,ry,rz),*extra=FIT[s]
 xp,yp,zp=pre.T
 inside=((xp/rx)**2+((yp-cy)/ry)**2+((zp-cz)/rz)**2)
 tone*=1-.87*step(1.09,1.01,inside)*step(floor+.03,floor+.136,y)
 col=np.array([[.775,.689,.579]])-warm[:,None]*np.array([[.046,.122,.154]])
 col+=t[:,None]*np.array([.037,.074,.116])
 return np.clip(np.round(col*tone[:,None]*255),1,255).astype('B')
def glb(s,v,f,n,c,zipmesh):
 name=next(Path('models').glob('*-'+s+'.glb')).stem
 ext='EXT_meshopt_compression'
 payload=bytearray()
 g=dict(asset=dict(version='2.0',generator="Hominin Atlas"),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name.replace('-',' ').capitalize())],
   meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2),indices=3,material=0)])],
   materials=[dict(name='Bone • reconstructed',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.73))],
   buffers=[{}],bufferViews=[],accessors=[])
 uncompressed=0
 def store(a,kind,typ,normalized=False,index=False):
  nonlocal uncompressed
  stride=a.nbytes//len(a)
  view=dict(buffer=0,byteOffset=len(payload),byteLength=a.nbytes,target=34963 if index else 34962)
  if not index:view.update(byteStride=stride)
  acc=dict(bufferView=len(g["bufferViews"]),componentType=kind,count=len(a),type=typ)
  if normalized:acc['normalized']=True
  if len(g['accessors'])==0:acc.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
  if zipmesh:
   enc=mo.encode_index_buffer(a,vertex_count=len(v)) if index else mo.encode_vertex_buffer(a)
   args=dict(buffer=0,byteOffset=len(payload),byteLength=len(enc),count=len(a),byteStride=stride,mode='TRIANGLES' if index else 'ATTRIBUTES')
   view.update(buffer=1,byteOffset=uncompressed,extensions={ext:args})
   uncompressed+=a.nbytes
   payload.extend(enc)
  else:payload.extend(a.tobytes())
  payload.extend(b'\0'*(-len(payload)%4))
  g['bufferViews'].append(view);g['accessors'].append(acc)
 if zipmesh:
  mo.encode_vertex_version(0);mo.encode_index_version(1)
  g.update(extensionsUsed=[ext],extensionsRequired=[ext])
 store(v,5126,'VEC3')
 store(np.round(n*8192).astype('f')/8192 if zipmesh else n,5126,'VEC3')
 store(np.column_stack((c,np.full(len(c),255,'B'))),5121,'VEC4',True)
 store(f.ravel(),5125,'SCALAR',index=True)
 g["buffers"][0]['byteLength']=len(payload)
 if zipmesh:g['buffers'].append(dict(byteLength=uncompressed,extensions={ext:dict(fallback=True)}))
 header=json.dumps(g,separators=(',',':')).encode()
 header+=b' '*(-len(header)%4)
 folder=Path('models/web') if zipmesh else Path('output/Restored skulls')
 folder.mkdir(parents=True,exist_ok=True)
 (folder/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(payload),len(header),b'JSON')+header+struct.pack('<I4s',len(payload),b'BIN\0')+payload)
if __name__=='__main__':
 for s in sys.argv[1:] or IDs:
  if not os.getenv('SKIP_BAKE'):bake(s)
  a=np.load(cache/('bake-'+s+'.npz'));v,f,n=a['v'],a['f'],a['n']
  c=shade(s,v,f,n,a['ao'],a['lum'])
  for web in [True,False]:glb(s,v,f,n,c,web)
