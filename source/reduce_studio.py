from restore import *
for s in sys.argv[1:] or IDs:
 a=np.load(cache/('fitted-'+s+'.npz'))
 m=biggest(solid(a['v'],a['f'])).to_mesh()
 v,f=simplify(np.ascontiguousarray(m.vert_properties[:,:3]),m.tri_verts,249000)
 print(s,len(f),solid(v,f).status())
 np.savez(cache/('fixed-'+s+'.npz'),v=v,f=f)
 proof(s,v,f,'studio-')
