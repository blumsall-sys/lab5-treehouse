import bpy,json,math,sys
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
col=bpy.data.collections['LAB5_RUNTIME_COLLISION'];mat=bpy.data.materials['M_CollisionDebug']
def box(name,p,size,kind='wall',rx=0,rz=0):
 o=bpy.data.objects.get(name)
 if o is None:me=bpy.data.meshes.new(name);o=bpy.data.objects.new(name,me);col.objects.link(o)
 else:me=o.data;me.clear_geometry()
 me.from_pydata([(x*size[0]/2,y*size[1]/2,z*size[2]/2) for x,y,z in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]],[],[(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)]);me.update()
 if not me.materials:me.materials.append(mat)
 o.location=p;o.rotation_euler=(rx,0,rz);o.scale=(1,1,1);o.display_type='WIRE';o.hide_render=True;o['runtime_kind']=kind
for name in ['COL_Back','COL_BackWorkbench','COL_LabSideWestRear']:
 o=bpy.data.objects.get(name)
 if o:bpy.data.objects.remove(o,do_unlink=True)
box('COL_LabSide_1',(3.65,8.775,2.6),(.25,9.25,3.5))
box('COL_RearFloor',(0,17.65,.94),(10,5.8,.22),'floor',math.atan(.05))
# Perimeter follows measured wall/window positions around the rounded rear bay.
points=[(-3.5,12.85),(-3.5,14.75),(-4.65,16),(-4.65,16.8),(-4.4,17.5),(-3.7,18.1),(-2.7,18.8),(-1.5,19.5),(-.5,19.85),(.4,19.8),(1.1,19.65),(2.1,19.05),(3.3,18.2),(3.85,17.3),(4.05,16.2),(3.45,14.8),(3.65,13.4)]
for i,(a,b) in enumerate(zip(points,points[1:])):
 dx=b[0]-a[0];dy=b[1]-a[1];box(f'COL_RearPerimeter_{i:02}',((a[0]+b[0])/2,(a[1]+b[1])/2,2.6),(math.hypot(dx,dy)+.16,.18,3.5),rz=math.atan2(dy,dx))
bpy.context.view_layer.update()
world=json.loads((root/'public/content/world.json').read_text(encoding='utf-8'));world['boxes']=[]
for o in col.objects:
 ds=[max(c[i] for c in o.bound_box)-min(c[i] for c in o.bound_box) for i in range(3)]
 world['boxes'].append({'id':o.name,'kind':o['runtime_kind'],'center':[o.location.x,o.location.z,-o.location.y],'size':[ds[0],ds[2],ds[1]],'rotationX':o.rotation_euler.x,'rotationY':o.rotation_euler.z})
(root/'public/content/world.json').write_text(json.dumps(world,indent=2),encoding='utf-8')
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts');import qa_check
qa={o.name:qa_check.run(objects=[o.name],uv=False) for o in col.objects};(root/'docs/collision-qa.json').write_text(json.dumps(qa,indent=2,default=str))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Lab5_Rear_Windows_Audio.blend'))
result={'pass':all(q['pass'] for q in qa.values()),'proxies':len(qa),'triangles':len(qa)*12,'file':bpy.data.filepath}
