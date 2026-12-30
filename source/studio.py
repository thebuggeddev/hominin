"""Editable eight-scene Blender studio and a proof render of each restored model."""
import bpy,bmesh,sys,json
import numpy as np
from mathutils.kdtree import KDTree
from pathlib import Path
controls=json.loads(Path('source/comparison/fit.json').read_text())
from mathutils import Vector
from math import radians
bpy.ops.wm.read_factory_settings(use_empty=True)
models=list(Path('output/Restored skulls').resolve().glob('*.glb'))
ids="sapiens neanderthalensis heidelbergensis erectus habilis afarensis africanus ramidus".split()
assert len(models)==8
root=Path('output').resolve()
proof=Path('tmp/cycles').resolve();proof.mkdir(exist_ok=True)
scenes=[]
def aim(o):o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
def light(scene,name,power,color,pos,size,tall):
 lamp=bpy.data.lights.new(name,'AREA');lamp.shape='RECTANGLE'
 lamp.energy=power;lamp.color=color;lamp.size=size;lamp.size_y=tall
 obj=bpy.data.objects.new(name,lamp)
 scene.collection.objects.link(obj);obj.location=pos;aim(obj)
def texture(mat):
 mat.name="Bone | satin ivory"
 nt=mat.node_tree
 p=next(a for a in nt.nodes if a.type=='BSDF_PRINCIPLED')
 p.inputs['Roughness'].default_value=.59
 p.inputs['Specular IOR Level'].default_value=.28
 p.inputs['Subsurface Weight'].default_value=.026
 p.inputs['Subsurface Scale'].default_value=.004
 x,y=p.location
 tex=nt.nodes.new('ShaderNodeTexNoise');tex.name="Fine cancellous grain";tex.location=(x-610,y-570)
 tex.inputs["Scale"].default_value=310;tex.inputs["Detail"].default_value=3.1;tex.inputs['Roughness'].default_value=.68
 bump=nt.nodes.new('ShaderNodeBump');bump.location=(x-295,y-590)
 bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.00075
 nt.links.new(tex.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],p.inputs['Normal'])
for i,s in enumerate(ids):
 path=next(p for p in models if p.stem.endswith('-'+s))
 if i:bpy.context.window.scene=bpy.data.scenes.new(s)
 scene=bpy.context.scene;scenes.append(scene)
 scene.name=path.stem.replace('-',' ').capitalize()
 bpy.ops.import_scene.gltf(filepath=str(path))
 obj,=[o for o in scene.objects if o.type=='MESH']
 mesh=obj.data
 bm=bmesh.new();bm.from_mesh(mesh)
 defects=sum(1 for e in bm.edges if not e.is_manifold)
 print('Studio',s,len(bm.faces),'triangles, non-manifold edges',defects,flush=True)
 assert defects==0 and len(mesh.color_attributes)>0
 bm.free()
 # Match each GLB vertex to the same point on the prior dense study.
 # Importers can reorder vertices, so always check coordinates.
 pair=np.load('tmp/meshes/correspond-'+s+'.npz')
 def blender_xyz(a):return np.column_stack((a[:,0],-a[:,2],a[:,1])).astype('f')
 cur=blender_xyz(pair['v']);prev=blender_xyz(pair['prior'])
 tree=KDTree(len(cur))
 for j,val in enumerate(cur):tree.insert(val,j)
 tree.balance()
 order=[]
 for vtx in mesh.vertices:
  p,j,delta=tree.find(vtx.co)
  assert delta < 1.e-5,(s,vtx.co,p,delta)
  order.append(j)
 obj.shape_key_add(name='Fossil evidence fit',from_mix=False)
 before=obj.shape_key_add(name='Previous study',from_mix=False)
 before.data.foreach_set('co',prev[order].ravel())
 before.value=0.
 obj['Compare']='Set Previous study to 1 to see the pre-fit shape on this topology. Shading stays fixed.'
 bpy.context.view_layer.objects.active=obj
 bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
 obj.location=(0,0,0);obj.rotation_mode='XYZ';obj.rotation_euler.z=radians(39)
 obj.name=scene.name+' | reconstruction'
 obj["Source"]="Tripo educational model refined against research geometry or published measurements. Independent display scale."
 obj["Reference"]=["Zlatý kůň and early Homo sapiens","Saccopastore 1","Kabwe 1","Sangiran 17 and KNM-ER 3733","KNM-ER 1813","A.L. 444-2","Sts 5","ARA-VP-6/500 reconstruction"][i]
 if 'reference' in controls[s]:
  # In the local mesh frame the reference is a midline height curve.
  r=controls[s]
  dy,dz=r['axis'];y0,z0=r['brow']
  g=bpy.data.curves.new('Reference roof','CURVE');g.dimensions='3D'
  spline=g.splines.new('POLY');spline.points.add(14)
  for j,h in enumerate(r['reference']):
   u=.15+.05*j
   pt=Vector((0,-z0-r['length']*(dz*u+dy*h),y0+r['length']*(dy*u-dz*h)))
   spline.points[j].co=(*(pt+obj.data.vertices[0].co-Vector(cur[order[0]])),1)
  overlay=bpy.data.objects.new('Profile reference | '+obj["Reference"],g)
  scene.collection.objects.link(overlay);overlay.parent=obj;overlay.show_in_front=True
  overlay.hide_render=True;overlay.hide_set(True)
  overlay['Guide']='Enable in Outliner to compare 15 vault heights, normalized to the same brow-to-back length.'
 texture(mesh.materials[0])
 world=bpy.data.worlds.new("Warm paper");scene.world=world
 world.use_nodes=True
 world.node_tree.nodes.get("Background").inputs[0].default_value=(.58,.55,.50,1.)
 world.node_tree.nodes.get("Background").inputs[1].default_value=.30
 camera=bpy.data.cameras.new('Study camera');camera.type='ORTHO';camera.ortho_scale=1.13
 cam=bpy.data.objects.new('Study camera',camera);scene.collection.objects.link(cam)
 cam.location=(0,-4,.13);aim(cam);scene.camera=cam
 light(scene,'Silk | key',82,(1,.946,.87),(-1.52,-1.53,1.89),1.43,1.76)
 light(scene,'Window | fill',20,(.79,.88,1),(.99,-1.62,.52),1.54,2.25)
 light(scene,'Strip | rim',148,(1,.93,.80),(1.2,.95,1.42),.67,1.57)
 light(scene,'Bounce | lower',6,(1,.8,.66),(-.55,-.85,-.93),1.76,.63)
 scene.render.engine='CYCLES';scene.cycles.samples=72;scene.cycles.use_denoising=True
 scene.cycles.max_bounces=4;scene.render.film_transparent=True
 scene.view_settings.view_transform='AgX'
 scene.view_settings.look='AgX - Medium High Contrast'
 scene.render.resolution_x=1440;scene.render.resolution_y=1440
 scene.render.resolution_percentage=100
 scene.render.filepath='//renders/'+path.stem+'.png'
 scene.render.image_settings.file_format='PNG'
 scene.render.image_settings.color_mode='RGBA'
bpy.context.window.scene=scenes[0]
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active
  sp.overlay.show_overlays=False;sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=6
  sp.shading.color_type='VERTEX';sp.shading.light='STUDIO'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Hominin Atlas.blend'),compress=True)
for s,scene in zip(ids,scenes):
 bpy.context.window.scene=scene
 scene.render.resolution_percentage=42;scene.cycles.samples=8
 scene.render.filepath=str(proof/(s+'.png'))
 bpy.ops.render.render(write_still=True,scene=scene.name)
