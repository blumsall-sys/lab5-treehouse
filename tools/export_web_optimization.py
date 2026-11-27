import bpy,numpy as np,json,hashlib
from pathlib import Path
from mathutils import Matrix
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0');out=root/'source-assets/optimization';out.mkdir(exist_ok=True)
C=Matrix(((1,0,0),(0,0,1),(0,-1,0)))
all_values=[];stats={};protected_before=[];protected_after=[]
for o in bpy.data.objects:
 if o.type!='POINTCLOUD':continue
 n=len(o.data.points)
 def read(name,prop,k):
  a=np.empty(n*k,np.float32);o.data.attributes[name].data.foreach_get(prop,a);return a.reshape(n,k)
 p=read('position','vector',3);sc=read('scale','vector',3);q=read('rotation','value',4);rgba=read('radiance:base','vector',4)
 M=C.to_4x4()@o.matrix_world;m=np.array(M);p=p@m[:3,:3].T+m[:3,3]
 rot=(C@o.matrix_world.to_3x3()).to_quaternion();w,x,y,z=rot;a,b,c,d=q.T.copy();q=np.column_stack((w*a-x*b-y*c-z*d,w*b+x*a+y*d-z*c,w*c-x*d+y*a+z*b,w*d+x*c-y*b+z*a))
 alpha=np.clip(rgba[:,3],1e-6,1-1e-6);values=np.column_stack((p,rgba[:,:3],np.log(alpha/(1-alpha)),np.log(np.maximum(sc,1e-9)),q)).astype('<f4')
 # Protected full-detail volume contains every walkable floor plus broad margins,
 # all walls/ceilings, both sides of bridge, workstation and host sightlines.
 lower=np.array([-7,-2,-22]);upper=np.array([6,11,3]);radius=np.max(sc,axis=1)*3
 protected=np.all((p>=lower)&(p<=upper),axis=1)
 keep=np.all((p+radius[:,None]>=lower)&(p-radius[:,None]<=upper),axis=1) if 'Sunset' in o.name else np.ones(n,dtype=bool)
 assert np.all(keep[protected]);protected_before.append(values[protected].tobytes());protected_after.append(values[keep][protected[keep]].tobytes())
 stats[o.name]={'source':n,'protected':int(protected.sum()),'retained':int(keep.sum()),'distant_removed':int((~keep).sum())};all_values.append(values[keep])
names=['x','y','z','f_dc_0','f_dc_1','f_dc_2','opacity','scale_0','scale_1','scale_2','rot_0','rot_1','rot_2','rot_3'];data=np.concatenate(all_values)
with open(out/'world-lod0.ply','wb') as f:
 f.write(('ply\nformat binary_little_endian 1.0\nelement vertex '+str(len(data))+'\n'+''.join('property float '+k+'\n' for k in names)+'end_header\n').encode());f.write(data.tobytes())
before=hashlib.sha256(b''.join(protected_before)).hexdigest();after=hashlib.sha256(b''.join(protected_after)).hexdigest();assert before==after
result={'splats':stats,'total_retained':len(data),'protected_records_sha256':before,'protected_unchanged':before==after,'protected_bounds_browser':[lower.tolist(),upper.tolist()]}
(root/'docs/SPLAT_PRESERVATION.json').write_text(json.dumps(result,indent=2));
