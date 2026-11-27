import bpy,json,sys
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
col=bpy.data.collections['LAB5_RUNTIME_COLLISION'];name='COL_TerminalDesk'
if name not in bpy.data.objects:
 me=bpy.data.meshes.new(name);me.from_pydata([(x*.9,y*.95,z*.6) for x,y,z in [(-1,-1,-1),(-1,-1,1),(-1,1,-1),(-1,1,1),(1,-1,-1),(1,-1,1),(1,1,-1),(1,1,1)]],[],[(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)]);me.update();o=bpy.data.objects.new(name,me);col.objects.link(o);o.location=(-2.35,11.65,1.6);o.display_type='WIRE';o.hide_render=True;o['runtime_kind']='wall';me.materials.append(bpy.data.materials['M_CollisionDebug'])
for o in col.objects:o.hide_render=True
world=json.loads((root/'public/content/world.json').read_text())
if not any(b['id']==name for b in world['boxes']):world['boxes'].append({'id':name,'kind':'wall','center':[-2.35,1.6,-11.65],'size':[1.8,1.2,1.9],'rotationX':0})
(root/'public/content/world.json').write_text(json.dumps(world,indent=2))
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import qa_check
reports={o.name:qa_check.run(objects=[o.name],uv=False) for o in col.objects};(root/'docs/collision-qa.json').write_text(json.dumps(reports,indent=2,default=str))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Lab5_Collision_Reviewed.blend'))
result={'qa_pass':all(q['pass'] for q in reports.values()),'file':bpy.data.filepath,'objects':len(col.objects)}
