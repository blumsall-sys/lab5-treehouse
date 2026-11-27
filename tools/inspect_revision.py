import bpy,numpy as np
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
# Preserve current unsaved user work before adjusting our authored colliders.
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Before_Playtest_Fixes.blend'),copy=True)
world=bpy.context.scene.world
result={'world':{'name':world.name,'nodes':[]} if world else None,'wall_samples':{}}
if world and world.node_tree:
 for n in world.node_tree.nodes:
  result['world']['nodes'].append({'type':n.type,'image':n.image.filepath if hasattr(n,'image') and n.image else None,'inputs':{i.name:list(i.default_value) if hasattr(i.default_value,'__len__') else i.default_value for i in n.inputs if hasattr(i,'default_value') and i.type in {'VECTOR','VALUE'}}})
o=bpy.data.objects['Rustic wooden studio with sunset'];n=len(o.data.points);a=np.empty(n*3,np.float32);o.data.attributes['position'].data.foreach_get('vector',a);a=a.reshape(-1,3);m=np.array(o.matrix_world);a=a@m[:3,:3].T+m[:3,3]
for y in [9,10,11,12,13,14]:
 p=a[(abs(a[:,1]-y)<.2)&(a[:,2]>2.6)&(a[:,2]<3.2)&(a[:,0]<-2)]
 result['wall_samples'][str(y)]=np.quantile(p[:,0],[.02,.1,.5,.9,.98]).tolist() if len(p) else []
