"""Blender 5 modeling pass on the dense restored surfaces, in normalized GLTF coordinates.
Use the Blender studio script to assemble the final meshes in Blender's Z-up frame.
These sculpt falloffs describe a teaching model, not measured anthropometry."""
import bpy,sys, time
from pathlib import Path
import numpy as np
C=Path('tmp/meshes')
IDs='sapiens neanderthalensis heidelbergensis erectus habilis afarensis africanus ramidus'.split()
def soft(x):
 t=np.clip(x,0,1)
 return t*t*(3.-2.*t)
def ramp(a,b,t):return soft((t-a)/(b-a))
def g(x):return np.exp(-x*x)
def mesh(name,verts,faces):
 m=bpy.data.meshes.new(name)
 m.vertices.add(len(verts))
 m.vertices.foreach_set('co',verts.astype('f').ravel())
 m.loops.add(faces.size)
 m.loops.foreach_set('vertex_index',faces.astype('i').ravel())
 m.polygons.add(len(faces))
 m.polygons.foreach_set('loop_start',np.arange(0,faces.size,3,dtype='i'))
 m.update(calc_edges=True)
 o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
 bpy.context.view_layer.objects.active=o
 return o
def attr(collection,prop,n):
 a=np.empty(len(collection)*n,'f')
 collection.foreach_get(prop,a)
 return a.reshape(-1,n)
def smooth(o,label,weight,iterations,factor):
 group=o.vertex_groups.new(name=label)
 levels=(weight.clip(0,1)*18).round().astype(int)
 for l in range(1,19):
  idx=np.flatnonzero(levels==l)
  if len(idx):group.add(idx.tolist(),l/18,'REPLACE')
 mod=o.modifiers.new(label,'SMOOTH')
 mod.factor=factor;mod.iterations=iterations;mod.vertex_group=group.name
 bpy.ops.object.modifier_apply(modifier=mod.name)
def sculpt(s):
 start=time.time()
 bpy.ops.wm.read_factory_settings(use_empty=True)
 m=np.load(C/('dense-'+s+'.npz'));v=m['v'];f=m['f']
 fm,rx,rz,basal,palate,width,bite,bregma,temple=m['fit']
 o=mesh(s,v,f)
 x,y,z=v.T;ax=abs(x)
 # Reduce the clusters of noise across the mandibular body and medial orbital walls.
 jaw=ramp(bite-.036,bite-.10,y)*ramp(.13,.29,z)
 socket=g((ax-.142)/.081)*g((y-temple+.086)/.072)*ramp(.12,.215,z)*ramp(.337,.24,z)
 smooth(o,'Cancellous artifacts',.92*jaw+.67*socket,9,.53)
 v=attr(o.data.vertices,'co',3)
 n=attr(o.data.vertices,'normal',3)
 x,y,z=v.copy().T;ax=abs(x)
 def field(cx,cy,cz,wx,wy,wz):
  return g((ax-cx)/wx)*g((y-cy)/wy)*g((z-cz)/wz)
 # Keep the central aperture clear while rounding the paired articular surfaces.
 c=rx+.038-.14*(z-fm-.021)
 cond=g((ax-c)/.032)*g((z-fm-.024)/.060)*g((y-basal)/.083)
 v[:,1]-=cond*.018
 # A low median seam and transverse seam across the hard palate.
 roof=.30 if not palate else palate
 span=ramp(.147,.194,z)*ramp(.368,.31,z)*ramp(.122,.07,ax)*g((y-roof)/.052)*ramp(.0,-.74,n[:,1])
 v[:,1]+=span*(.0045*g(x/.005)+.0032*g((z-.208+.003*np.cos(49*x))/.005)+.007*g(x/.071))
 # Round the inner lip of the dental arcade on the simplified palate.
 edge=g((ax-.088+.135*(z-.23))/.017)*g((y-roof+.015)/.041)*ramp(.10,.182,z)*ramp(.367,.313,z)
 v[:,1]-=edge*(.009+.002*np.cos(z*100))
 # Emphasize natural transitions between incisors, cuspids and cheek teeth.
 t=g((y-bite)/.052)*ramp(.270,.415,z)
 v[:,2]+=t*(.002*g((ax-.024)/.027)-.0025*g((ax-.065)/.012))
 v[:,1]+=t*.00165*np.sin(148*x+IDs.index(s))
 # Local edits in different coordinate windows for the eight individual sculpts.
 if s=='sapiens':
  v[:,2]-=.007*field(.13,.621,.34,.092,.047,.115)
  v[:,2]+=.007*field(0,.051,.426,.054,.042,.054)
  v[:,0]-=.004*np.sign(x)*field(.206,.114,.114,.044,.09,.11)
 elif s=='neanderthalensis':
  v[:,2]+=.012*field(.049,.367,.406,.10,.10,.117)
  v[:,0]+=np.sign(x)*.006*field(.077,.361,.42,.055,.091,.088)
  v[:,2]-=.010*field(.03,.387,-.485,.166,.083,.074)
  v[:,2]-=.009*field(.01,.055,.431,.10,.056,.090)
 elif s=='heidelbergensis':
  # Twin supraorbital arches over a short forehead.
  v[:,1]+=.011*(field(.138,.641,.303,.069,.069,.168)-.52*field(0,.648,.306,.062,.076,.163))
  v[:,2]-=.010*field(.012,.642,.324,.08,.068,.095)
  v[:,0]+=.005*np.sign(x)*field(.218,.112,.135,.057,.085,.125)
 elif s=='erectus':
  # Reduce the knife-like edge at the crown and preserve the posterior turn.
  v[:,1]-=.010*field(0,.701,-.081,.046,.094,.245)
  v[:,1]+=.004*field(.122,.537,.306,.09,.054,.096)
  v[:,2]-=.010*field(.08,.346,-.463,.17,.04,.09)
 elif s=='habilis':
  v[:,2]-=.018*field(.137,.662,.335,.107,.062,.093)
  v[:,2]-=.011*field(.02,.310,.442,.13,.126,.099)
  v[:,0]-=.005*np.sign(x)*field(.14,.221,.348,.07,.079,.12)
 elif s=='afarensis':
  v[:,0]-=np.sign(x)*.011*field(.232,.674,.062,.062,.12,.108)
  v[:,2]+=.009*field(.06,.164,.423,.136,.115,.106)
  v[:,0]+=.006*np.sign(x)*field(.173,.234,.263,.067,.074,.084)
 elif s=='africanus':
  v[:,2]-=.013*field(.126,.677,.298,.118,.056,.123)
  v[:,2]+=.008*field(.044,.762,.224,.124,.067,.117)
  v[:,0]+=.006*np.sign(x)*field(.157,.202,.248,.075,.066,.1)
 elif s=='ramidus':
  v[:,2]-=.011*field(.138,.701,.315,.125,.064,.117)
  v[:,2]+=.009*field(.074,.477,.352,.089,.083,.107)
  v[:,1]-=(y-.217)*.17*field(.113,.212,.411,.032,.091,.095)
  v[:,2]-=.006*field(.117,.19,.429,.039,.06,.092)
 o.data.vertices.foreach_set('co',v.ravel());o.data.update()
 # Two shallow posterior nasal recesses, divided by a central septal ridge.
 # The view from the base is modeled, without claiming interior sinus paths.
 z0=fm+[.181,.186,.190,.185,.193,.206,.227,.191][IDs.index(s)]
 y0=(palate or .306)+[.000,0,.008,-.001,.003,.005,.001,.009][IDs.index(s)]
 tools=[]
 for sign in [-1,1]:
  bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=32)
  tool=bpy.context.object
  pos=attr(tool.data.vertices,'co',3)
  a,b,c=pos.copy().T
  pos[:,0]=sign*(.035+.003*c)+.028*np.sign(a)*abs(a)**.79
  pos[:,1]=y0+.068*b
  pos[:,2]=z0+.036*np.sign(c)*abs(c)**.79+.033*b
  tool.data.vertices.foreach_set('co',pos.ravel());tool.data.update()
  tools.append(tool)
 bpy.context.view_layer.objects.active=o
 for tool in tools:
  bo=o.modifiers.new('Posterior nasal aperture','BOOLEAN')
  bo.operation='DIFFERENCE';bo.solver='EXACT';bo.object=tool
  bpy.ops.object.modifier_apply(modifier=bo.name)
  bpy.data.objects.remove(tool,do_unlink=True)
 a=attr(o.data.vertices,'co',3)
 mask=g((abs(a[:,0])-.034)/.046)*g((a[:,2]-z0)/.063)*g((a[:,1]-y0)/.08)
 smooth(o,'Soften aperture margins',mask,3,.29)
 d=o.data;d.calc_loop_triangles()
 v=attr(d.vertices,'co',3)
 tri=np.empty(len(d.loop_triangles)*3,'i')
 d.loop_triangles.foreach_get('vertices',tri)
 np.savez(C/('studio-'+s+'.npz'),v=v,f=tri.reshape(-1,3))
 print('Blender sculpt',s,len(v),len(tri)//3,round(time.time()-start,2),flush=True)
if __name__=='__main__':
 for s in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else IDs):sculpt(s)
