import bpy,numpy as np
result={'ops':[x for x in dir(bpy.ops.wm) if 'ply' in x or 'splat' in x], 'radiance':{},'route':{}}
for o in bpy.data.objects:
 if o.type=='POINTCLOUD':
  at=o.data.attributes['radiance:base'];result['radiance'][o.name]={'props':[p.identifier for p in at.data[0].bl_rna.properties], 'sample':str(at.data[0])}
for n in ['ply_export','ply_import']:
 if hasattr(bpy.ops.wm,n):result[n]=[(p.identifier,p.description) for p in getattr(bpy.ops.wm,n).get_rna_type().properties]
from pathlib import Path
for name in ['exterior','interior']:
 a=np.load(str(Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0/source-assets')/(name+'_points.npy')))
 result['route'][name]=[(y,np.quantile(a[(abs(a[:,0])<.4)&(abs(a[:,1]-y)<.25),2],[.1,.5,.9]).tolist()) for y in range(0,15) if np.any((abs(a[:,0])<.4)&(abs(a[:,1]-y)<.25))]
