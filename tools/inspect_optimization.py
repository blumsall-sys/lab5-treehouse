import bpy,numpy as np,json
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0');out=root/'source-assets/optimization';out.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Before_Optimization.blend'),copy=True)
result={'file':bpy.data.filepath,'splats':{},'meshes':{}}
for o in bpy.data.objects:
 if o.type=='POINTCLOUD':
  n=len(o.data.points);a=np.empty(n*3,np.float32);o.data.attributes['position'].data.foreach_get('vector',a);a=a.reshape(-1,3);m=np.array(o.matrix_world);a=a@m[:3,:3].T+m[:3,3]
  # Blender frame. Near corridor/interior is protected in its entirety.
  protected=(a[:,0]>-7)&(a[:,0]<6)&(a[:,1]>-3)&(a[:,1]<22)&(a[:,2]>-2)&(a[:,2]<11)
  exterior=(a[:,0]>-12)&(a[:,0]<12)&(a[:,1]>-6)&(a[:,1]<10)&(a[:,2]>-7)&(a[:,2]<18)
  result['splats'][o.name]={'count':n,'protected':int(protected.sum()),'near_envelope':int((protected|exterior).sum()),'matrix':[list(r) for r in o.matrix_world]}
 if o.type=='MESH' and not o.name.startswith('COL_'):
  o.data.calc_loop_triangles();result['meshes'][o.name]={'vertices':len(o.data.vertices),'triangles':len(o.data.loop_triangles),'dimensions':list(o.dimensions)}
(out/'live-inventory.json').write_text(json.dumps(result,indent=2));
