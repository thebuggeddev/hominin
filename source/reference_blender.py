"""Attach the CC0 reference geometry as invisible, non-rendering study layers."""
import bpy,numpy as np
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=str(Path('output/Hominin Atlas.blend').resolve()))
added=0
for scene in bpy.data.scenes:
 s=scene.name.split()[-1]
 if s not in ('neanderthalensis','afarensis','africanus'):continue
 bpy.context.window.scene=scene
 obj,=[o for o in scene.objects if o.type=='MESH']
 guide,=[o for o in scene.objects if o.type=='CURVE']
 # The profile curve was already centered when the studio was assembled.
 # Recompute that translation from the basis bounds to place reference nodes.
 a=np.load('tmp/meshes/bake-'+s+'.npz')['v']
 a=a[:,[0,2,1]]*[1,-1,1]
 ctr=(a.max(axis=0)+a.min(axis=0))*.5
 src=np.load('tmp/ct/guide-'+s+'.npz')
 vv=(src['v']-ctr).astype('f');ff=src['f']
 name={ 'neanderthalensis':'CT surface | Saccopastore 1','afarensis':'FE nodes | A.L. 444-2','africanus':'FE nodes | Sts 5'}[s]
 me=bpy.data.meshes.new(name)
 me.vertices.add(len(vv));me.vertices.foreach_set('co',vv.ravel())
 if len(ff):
  me.loops.add(ff.size);me.loops.foreach_set('vertex_index',ff.ravel())
  me.polygons.add(len(ff));me.polygons.foreach_set('loop_start',np.arange(0,ff.size,3,dtype='i'))
 me.update(calc_edges=True)
 layer=bpy.data.objects.new(name,me)
 scene.collection.objects.link(layer);layer.parent=obj
 layer.display_type='WIRE';layer.show_in_front=True
 layer.hide_render=True;layer.hide_set(True)
 layer.color=(.75,.09,.055,1)
 layer['Source']='https://doi.org/10.5061/dryad.'+('28631' if len(ff) else '4b8gthtd7')
 layer['License']='CC0 1.0'
 layer['Registration']='Isotropic scale. Aligned on the midline brow-to-back chord for profile comparison only.'
 layer['How to view']='Enable in the Outliner. Select this object and enter Edit Mode to see individual vertices.'
 print(name,len(me.vertices),len(me.polygons),flush=True)
 added+=1
assert added==3
bpy.context.window.scene=bpy.data.scenes['Homo sapiens']
note=bpy.data.texts.new('Read me | fossil studies')
note.write("""Hominin Atlas • eight educational reconstructions

Each scene opens at the current fit. Move the Previous study shape key from 0 to 1 to inspect the earlier shape. Shading stays fixed.

In the Neanderthal and two Australopithecus scenes, use the Outliner eye icons to show the profile curve and reference object. In a side view the profile compares the middle part of the skull roof. Use Edit Mode on an FE nodes object to see individual points from the published finite element model, including nodes inside the skull. These layers are excluded from renders and from the public model files.

The CC0 references are A.L. 444-2 and Sts 5 node coordinates from Strait, doi.org/10.5061/dryad.4b8gthtd7, plus the Saccopastore 1 surface from Profico and colleagues, doi.org/10.5061/dryad.28631. All three have been repositioned and scaled. The normalization only supports comparison along the brow-to-back chord. Other regions can disagree substantially, especially where bone is missing or reconstructed. None of these teaching meshes is a diagnostic or volumetric scan.
""")
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('tmp/ct/Atlas-with-guides.blend').resolve()),compress=True)
