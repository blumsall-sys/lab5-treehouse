import bpy,numpy as np
result={}
for o in bpy.data.objects:
 if o.type!='POINTCLOUD':continue
 r={}
 for name,prop,n in [('scale','vector',3),('rotation','value',4),('radiance:base','color',4)]:
  a=np.empty(len(o.data.points)*n,dtype=np.float32)
  try:o.data.attributes[name].data.foreach_get(prop,a);r[name]={'sample':a[:n*3].tolist(),'quantile':np.quantile(a.reshape(-1,n),[0,.5,1],axis=0).tolist()}
  except Exception as e:r[name]=str(e)
 result[o.name]=r
