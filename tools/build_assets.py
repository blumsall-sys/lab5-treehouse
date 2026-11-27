import bpy, numpy as np, json, math, sys
from pathlib import Path
from mathutils import Matrix, Vector
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
out=root/'source-assets';out.mkdir(exist_ok=True)
# Export the edited point data, including object transforms and Gaussian orientation.
C=Matrix(((1,0,0),(0,0,1),(0,-1,0)))
stats={}
for o in list(bpy.data.objects):
 if o.type!='POINTCLOUD':continue
 n=len(o.data.points)
 def read(name,prop,k):
  a=np.empty(n*k,np.float32);o.data.attributes[name].data.foreach_get(prop,a);return a.reshape(n,k)
 p=read('position','vector',3);sc=read('scale','vector',3);q=read('rotation','value',4);rgba=read('radiance:base','vector',4)
 M=C.to_4x4()@o.matrix_world;mat=np.array(M);p=p@mat[:3,:3].T+mat[:3,3]
 # Blender stores radiance RGB and linear opacity, scale as standard deviations.
 rot=(C@o.matrix_world.to_3x3()).to_quaternion();w,x,y,z=rot
 a,b,c,d=q.T.copy();q=np.column_stack((w*a-x*b-y*c-z*d,w*b+x*a+y*d-z*c,w*c-x*d+y*a+z*b,w*d+x*c-y*b+z*a))
 names=['x','y','z','f_dc_0','f_dc_1','f_dc_2','opacity','scale_0','scale_1','scale_2','rot_0','rot_1','rot_2','rot_3']
 alpha=np.clip(rgba[:,3],1e-6,1-1e-6)
 values=np.column_stack((p,(rgba[:,:3]-.5)/.28209479177387814,np.log(alpha/(1-alpha)),np.log(np.maximum(sc,1e-9)),q)).astype('<f4')
 name='interior' if 'Rustic' in o.name else 'exterior'
 with open(out/(name+'.ply'),'wb') as f:
  f.write(('ply\nformat binary_little_endian 1.0\nelement vertex '+str(n)+'\n'+''.join('property float '+k+'\n' for k in names)+'end_header\n').encode());f.write(values.tobytes())
 stats[name]={'points':n,'radiance_sample':rgba[:3].tolist(),'file':str(out/(name+'.ply'))}
# Native solid proxy boxes. They are wireframes in Blender and hidden in runtime.
col=bpy.data.collections.get('LAB5_RUNTIME_COLLISION')
if col is None:col=bpy.data.collections.new('LAB5_RUNTIME_COLLISION');bpy.context.scene.collection.children.link(col)
boxes=[]
def box(name,center,size,kind='wall',rx=0):
 existing=bpy.data.objects.get(name)
 if existing:return
 verts=[(x*size[0]/2,y*size[1]/2,z*size[2]/2) for x,y,z in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]]
 faces=[(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);col.objects.link(o);o.location=center;o.rotation_euler.x=rx;o.display_type='WIRE';o.hide_render=True;o['runtime_kind']=kind
 return o
box('COL_Arrival',(0,-.5,-.16),(1.8,1.8,.25),'floor')
box('COL_Bridge',(0,2,.40),(1.35,4.9,.22),'floor',math.atan(.28))
box('COL_LabFloor',(0,9.8,.91),(7.5,11.8,.22),'floor',math.atan(-.021))
for s in [-1,1]:
 box('COL_BridgeRail_'+str(s),(s*.79,1.8,1.25),(.16,5.0,2.3))
 box('COL_LabSide_'+str(s),(s*3.65,10,2.6),(.3,11.7,3.5))
 box('COL_Front_'+str(s),(s*2.4,4.05,2.5),(3.25,.22,3.4))
box('COL_Back',(0,15.6,2.5),(7.5,.3,3.4))
box('COL_CounterWest',(-2.9,10.7,1.55),(1.15,4.9,1.1))
box('COL_CounterEast',(2.95,10.4,1.55),(1.05,4.8,1.1))
box('COL_BackWorkbench',(0,14.8,1.55),(6.5,1.0,1.1))
box('COL_Host',(1.79,12.88,2.02),(.75,.75,2.0))
for o in col.objects:
 boxes.append({'id':o.name,'kind':o['runtime_kind'],'center':[o.location.x,o.location.z,-o.location.y],'size':[o.dimensions.x,o.dimensions.z,o.dimensions.y],'rotationX':-o.rotation_euler.x})
world={'version':1,'spawn':[0,0.08,.45],'yaw':0,'boxes':boxes,'host':[1.79,2.05,-12.88],'terminal':[-2.24,2.4,-11.65]}
(root/'public/content').mkdir(exist_ok=True)
(root/'public/content/world.json').write_text(json.dumps(world,indent=2))
# QA proxy geometry before export. No UVs needed on invisible physics geometry.
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import qa_check
qa=qa_check.run(objects=[o.name for o in col.objects],uv=False)
(root/'docs/collision-qa.json').write_text(json.dumps(qa,indent=2,default=str))
# Preserve scene as a separate working copy.
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Lab5_Runtime_Working.blend'),copy=True)
# Export props and rig in their original world placement, with both NLA clips.
selected=list(bpy.context.selected_objects);active=bpy.context.view_layer.objects.active
def export(objs,path,**kw):
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,**kw)
export([bpy.data.objects[n] for n in ['computer','geometry_0.002']],root/'public/assets/props/terminal.glb',export_animations=False)
rig=bpy.data.objects['NPC_HERO_ANIMATED_'];tracks=list(rig.animation_data.nla_tracks);muted=[t.mute for t in tracks]
try:
 for t in tracks:t.mute=False
 export([rig,bpy.data.objects['geometry_0.001']],root/'public/assets/characters/host.glb',export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True)
finally:
 for t,m in zip(tracks,muted):t.mute=m
 bpy.ops.object.select_all(action='DESELECT')
 for o in selected:o.select_set(True)
 bpy.context.view_layer.objects.active=active
result={'exports':stats,'collision_qa':qa,'files':[(str(p.relative_to(root)),p.stat().st_size) for p in (root/'public/assets').rglob('*.glb')]}
