import bpy, sys, json
result={'modules':{k:getattr(v,'__file__',None) for k,v in sys.modules.items() if 'lab5' in k},'materials':[],'points':{}}
for m in bpy.data.materials:
    result['materials'].append({'name':m.name,'nodes':[(n.type,n.image.name if n.type=='TEX_IMAGE' and n.image else '') for n in m.node_tree.nodes] if m.node_tree else []})
import numpy as np
for o in bpy.data.objects:
    if o.type=='POINTCLOUD':
        a=np.empty(len(o.data.points)*3,dtype=np.float32);o.data.attributes['position'].data.foreach_get('vector',a);a=a.reshape(-1,3)
        mat=np.array(o.matrix_world);a=a@mat[:3,:3].T+mat[:3,3]
        result['points'][o.name]={'quantiles':np.quantile(a,[.01,.1,.5,.9,.99],axis=0).tolist()}
        # compact world-space samples for floorplan/side elevation
        np.save(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0/source-assets/'+('interior' if 'Rustic' in o.name else 'exterior')+'_points.npy',a[::15])

