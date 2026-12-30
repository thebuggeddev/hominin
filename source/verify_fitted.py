"""Check that the saved project retained editable before/after shapes."""
import bpy,sys
from pathlib import Path
import numpy as np
target=sys.argv[-1] if '--' in sys.argv else 'output/Hominin Atlas.blend'
bpy.ops.wm.open_mainfile(filepath=str(Path(target).resolve()))
assert len(bpy.data.scenes)==8
guides=0
for scene in bpy.data.scenes:
 obj,=[o for o in scene.objects if o.type=='MESH' and not o.hide_render]
 for study in [o for o in scene.objects if o.type=='MESH' and o.hide_render]:
  assert study.parent==obj and study['License']=='CC0 1.0'
  assert len(study.data.vertices) in (26359,372201,311122)
  assert len(study.data.polygons) in (0,49991)
  print('Verified',study.name,len(study.data.vertices))
 basis,prior=obj.data.shape_keys.key_blocks
 assert prior.value==0 and prior.name=='Previous study'
 def positions(block):
  v=np.empty(3*len(block.data),'f')
  block.data.foreach_get('co',v)
  return v.reshape(-1,3)
 a,b=positions(basis),positions(prior)
 mag=np.linalg.norm(a-b,axis=1)
 assert .005<mag.max()<.075 and np.isfinite(mag).all()
 visible=[o for o in scene.objects if o.type=='CURVE']
 for ref in visible:
  assert len(ref.data.splines[0].points)==15 and ref.parent==obj and ref.hide_render
  guides+=1
 print(scene.name,round(float(mag.max()),4),obj['Reference'])
assert guides==3
print('Verified eight shape pairs and three reference profiles.')
if '--publish' in sys.argv:
 assert sum(1 for s in bpy.data.scenes for o in s.objects if o.type=='MESH' and o.hide_render)==3
 for sc in bpy.data.scenes:
  sc.render.filepath='//renders/'+sc.name.lower().replace(' ','-')+'.png'
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(Path('output/Hominin Atlas.blend').resolve()),relative_remap=False,compress=True)
