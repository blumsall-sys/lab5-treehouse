import bpy,numpy as np
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Before_Rear_Audio_Revision.blend'),copy=True)
o=bpy.data.objects['Rustic wooden studio with sunset'];n=len(o.data.points);a=np.empty(n*3,np.float32);o.data.attributes['position'].data.foreach_get('vector',a);a=a.reshape(-1,3);m=np.array(o.matrix_world);a=a@m[:3,:3].T+m[:3,3]
result={'file':bpy.data.filepath,'floor':{},'walls':{},'rear':{}}
for y in np.arange(12,21,.5):
 p=a[(abs(a[:,1]-y)<.2)&(a[:,2]>.75)&(a[:,2]<1.25)]
 result['floor'][str(y)]=np.quantile(p[:,[0,2]],[.02,.1,.5,.9,.98],axis=0).tolist() if len(p) else []
 p=a[(abs(a[:,1]-y)<.2)&(a[:,2]>2.3)&(a[:,2]<3.2)]
 result['walls'][str(y)]=np.quantile(p[:,0],[.02,.1,.5,.9,.98]).tolist() if len(p) else []
for x in np.arange(-3,4):
 p=a[(abs(a[:,0]-x)<.2)&(a[:,1]>15)&(a[:,2]>2)&(a[:,2]<3)]
 result['rear'][str(x)]=np.quantile(p[:,1],[.5,.9,.98]).tolist() if len(p) else []
