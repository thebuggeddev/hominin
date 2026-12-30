"""Produce orthographic geometry proofs and a watertightness report. GLB coordinates Y up, Z anterior."""
import json, sys, os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
import manifold3d as mf
from scipy.spatial import cKDTree
IDs='sapiens neanderthalensis heidelbergensis erectus habilis afarensis africanus ramidus'.split()
cache=Path('tmp/meshes')
cache.mkdir(exist_ok=True,parents=True)
def read(s):
 b=next(Path("models").glob("*-"+s+".glb")).read_bytes()
 n=int.from_bytes(b[12:16],"little")
 g=json.loads(b[20:20+n]);data=memoryview(b)[n+28:]
 def buff(i):
  v=g["bufferViews"][i];o=v.get("byteOffset",0)
  return data[o:o+v["byteLength"]]
 def acc(i):
  a=g["accessors"][i]
  return np.frombuffer(buff(a["bufferView"]),{5126:"f",5125:"I",5123:"H"}[a["componentType"]],offset=a.get("byteOffset",0)).reshape(a["count"],-1)
 p=g["meshes"][0]["primitives"][0]
 a=p["attributes"]
 tex=g["materials"][p["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]
 return acc(a["POSITION"]),acc(p["indices"]).reshape(-1,3),acc(a["TEXCOORD_0"]),buff(g["images"][g["textures"][tex]["source"]]["bufferView"])
def scene(v,f):
 sc=EmbreeScene()
 TriangleMesh(sc,np.ascontiguousarray(v,'f'),np.ascontiguousarray(f,'i'))
 return sc
def ortho(sc, d, ctr, n=300):
 u=np.array(d,dtype='f')
 top=np.array([0,1,0] if u[1]==0 else [0,0,-u[1]])
 right=np.cross(top,u)
 xx,yy=np.meshgrid(np.linspace(-.55,.55,n),np.linspace(.55,-.55,n))
 origins=np.ascontiguousarray(ctr+u*1.2+xx.reshape(-1,1)*right+yy.reshape(-1,1)*top,'f')
 dirs=np.tile(-u,(len(origins),1))
 rr=sc.run(origins,dirs,output=1)
 dep=rr['tfar'].reshape(n,n)
 norm=rr['Ng'].astype('f')
 norm/=np.linalg.norm(norm,axis=1,keepdims=True).clip(min=1e-7)
 lum=(norm@(right*-.44+top*.7+u*.64)).clip(0,1)*150+(norm@u).clip(0,1)*57+30
 lum[dep.ravel()>2]=255
 return Image.fromarray(lum.reshape(n,n).astype('B')),dep
def proof(s,v,f,pre='',n=300):
 sc=scene(v,f);h=v[:,1].max()
 img=Image.new('L',(n*5,n),255)
 for i,d in enumerate([[0,0,1],[1,0,0],[0,0,-1],[0,1,0],[0,-1,0]]):
  im,dep=ortho(sc,d,[0,h/2,0],n)
  img.paste(im,(n*i,0))
  if i==4:
   np.save(cache/(pre+s+'-floor.npy'),dep-1.2+h/2)
 img.save(cache/(pre+s+'.png'))
def clean(s):
 v,f,uv,buf=read(s)
 _,ix,inv=np.unique(v.view('V12').ravel(),return_index=True,return_inverse=True)
 v=np.array(v[ix]); f=inv[f].astype('i')
 t=mf.Manifold(mf.Mesh(v,f.astype('I')))
 print(s, v.shape[0],f.shape[0],t.status(),t.genus(),t.volume(),flush=True)
 np.savez(cache/(s+'.npz'),v=v,f=f,ix=ix)
 proof(s,v,f)
if __name__=='__main__':
 for s in sys.argv[1:] or IDs:clean(s)
