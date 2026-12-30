"""Run with blender --background --factory-startup --python-exit-code 1 --python source/blender_check.py"""
from pathlib import Path
import bpy, bmesh
models = sorted(Path('output/Restored skulls').resolve().glob('*.glb'))
assert len(models)==8
for model in models:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(model))
    obj, = [x for x in bpy.context.scene.objects if x.type=='MESH']
    assert len(obj.data.color_attributes)>0
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bad=sum(1 for edge in bm.edges if not edge.is_manifold)
    print('Geometry check',model.stem, len(bm.faces),'triangles',bad,'non-manifold edges',len(obj.data.color_attributes),'color layer(s)')
    assert len(bm.faces)>190000 and bad==0
    bm.free()
