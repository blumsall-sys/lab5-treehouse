import bpy,sys,json
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
col=bpy.data.collections['LAB5_RUNTIME_COLLISION']
mat=bpy.data.materials.get('M_CollisionDebug') or bpy.data.materials.new('M_CollisionDebug');mat.diffuse_color=(.1,.65,.35,1)
for o in col.objects:
 if not o.data.materials:o.data.materials.append(mat)
 o.hide_render=False
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Lab5_Collision_Reviewed.blend'))
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import review_shots
print(review_shots.run(objects=[o.name for o in col.objects],out=str(root/'docs/collision-review.png'),mode='random'))
