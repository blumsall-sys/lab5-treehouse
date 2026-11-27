import bpy,json,sys,math
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
col=bpy.data.collections['LAB5_RUNTIME_COLLISION'];material=bpy.data.materials['M_CollisionDebug']
def box(name,center,size,kind='wall',rx=0):
 o=bpy.data.objects.get(name)
 if o is None:
  me=bpy.data.meshes.new(name);o=bpy.data.objects.new(name,me);col.objects.link(o)
 else:me=o.data;me.clear_geometry()
 verts=[(x*size[0]/2,y*size[1]/2,z*size[2]/2) for x,y,z in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]]
 me.from_pydata(verts,[],[(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)]);me.update()
 if not me.materials:me.materials.append(material)
 o.location=center;o.rotation_euler=(rx,0,0);o.scale=(1,1,1);o.display_type='WIRE';o.hide_render=True;o['runtime_kind']=kind
 return o
# Follow the measured west desk alcove instead of blocking it with one straight wall.
box('COL_LabSide_-1',(-3.65,6.15,2.6),(.3,4.0,3.5))
box('COL_DeskAlcoveFront',(-4.45,8.15,2.6),(1.9,.25,3.5))
box('COL_DeskAlcoveSide',(-5.3,10.5,2.6),(.25,4.95,3.5))
box('COL_DeskAlcoveBack',(-4.45,12.85,2.6),(1.9,.25,3.5))
box('COL_LabSideWestRear',(-3.65,14.25,2.6),(.3,3.05,3.5))
box('COL_CounterWest',(-4.9,10.5,1.55),(.7,4.5,1.1))
floor=bpy.data.objects['COL_LabFloor'];a=floor.rotation_euler.x;y=10.5;z=floor.location.z+math.tan(a)*(y-floor.location.y)
box('COL_DeskAlcoveFloor',(-4.45,y,z),(1.9,5.0,.22),'floor',a)
# Continuous solid support and closed rear/sides at the tree end of the bridge.
box('COL_Arrival',(0,-.55,-.16),(2.4,2.5,.25),'floor')
box('COL_ArrivalBack',(0,-1.7,1.25),(2.5,.2,3.0))
box('COL_ArrivalTree',(0,-1.2,1.5),(.9,.65,3.2))
for sign in [-1,1]:box('COL_ArrivalSide_'+str(sign),(sign*1.12,-1.0,1.25),(.18,1.6,3.0))
world=json.loads((root/'public/content/world.json').read_text())
world['boxes']=[]
for o in col.objects:
 dims=[max(c[i] for c in o.bound_box)-min(c[i] for c in o.bound_box) for i in range(3)]
 world['boxes'].append({'id':o.name,'kind':o['runtime_kind'],'center':[o.location.x,o.location.z,-o.location.y],'size':[dims[0],dims[2],dims[1]],'rotationX':o.rotation_euler.x})
world['environment']={'asset':'assets/world/exterior-pano.jpg','yaw':0}
(root/'public/content/world.json').write_text(json.dumps(world,indent=2))
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import qa_check
reports={o.name:qa_check.run(objects=[o.name],uv=False) for o in col.objects}
(root/'docs/collision-qa.json').write_text(json.dumps(reports,indent=2,default=str))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Lab5_Playtest_Fixes.blend'))
result={'qa_pass':all(q['pass'] for q in reports.values()),'proxy_count':len(reports),'file':bpy.data.filepath}
