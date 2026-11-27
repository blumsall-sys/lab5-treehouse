import bpy,sys
from pathlib import Path
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import review_shots
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
obs=list(bpy.data.collections['LAB5_RUNTIME_COLLISION'].objects)
for o in obs:o.hide_render=False
for mode in ['random','wire']:
 print(review_shots.run(objects=[o.name for o in obs],out=str(root/'docs'/f'collision-{mode}.png'),mode=mode))
