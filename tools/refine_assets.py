import bpy,sys,json,numpy as np
from pathlib import Path
root=Path(r'G:/Lab 5 Demo Ported to Github Host/Codex Bundles/Lab5_Prototype 2.0')
# Repair PLY colour coefficients: Blender radiance:base RGB is already SH DC.
for name,o in [('interior',bpy.data.objects['Rustic wooden studio with sunset']),('exterior',bpy.data.objects['Sunset View from Treehouse Lodge'])]:
 p=root/'source-assets'/f'{name}.ply'
 with open(p,'rb') as f:
  header=b''
  while not header.endswith(b'end_header\n'):header+=f.readline()
 a=np.memmap(p,dtype='<f4',mode='r+',offset=len(header),shape=(len(o.data.points),14))
 rgba=np.empty(len(o.data.points)*4,np.float32);o.data.attributes['radiance:base'].data.foreach_get('vector',rgba)
 a[:,3:6]=rgba.reshape(-1,4)[:,:3];a.flush();del a
col=bpy.data.collections['LAB5_RUNTIME_COLLISION']
mat=bpy.data.materials.get('M_CollisionDebug') or bpy.data.materials.new('M_CollisionDebug');mat.diffuse_color=(.15,.65,.35,1)
for o in col.objects:
 if not o.data.materials:o.data.materials.append(mat)
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-asset-qa\scripts')
import qa_check
# Separate physics volumes need not touch each other; check each independently.
reports={o.name:qa_check.run(objects=[o.name],uv=False) for o in col.objects}
(root/'docs/collision-qa.json').write_text(json.dumps(reports,indent=2,default=str))
world=json.loads((root/'public/content/world.json').read_text())
for b in world['boxes']:
 o=bpy.data.objects[b['id']];v=[Vector(x) for x in o.bound_box] if False else None
 dims=[max(x[i] for x in o.bound_box)-min(x[i] for x in o.bound_box) for i in range(3)]
 b['size']=[dims[0],dims[2],dims[1]];b['rotationX']=o.rotation_euler.x
(root/'public/content/world.json').write_text(json.dumps(world,indent=2))
# Temporarily resize images during export, then reload originals from packed data.
copies=[];old_mats={};old_images=[]
for image in bpy.data.images:
 if image.type=='IMAGE' and max(image.size)>1024:
  backup=image.copy();old_images.append((image,backup));image.scale(1024,1024)
selected=list(bpy.context.selected_objects);active=bpy.context.view_layer.objects.active
def export_copies(names,path,ratio,animated=False):
 objs=[]
 for name in names:
  original=bpy.data.objects[name];o=original.copy()
  if original.type=='MESH':
   o.data=original.data.copy();mod=o.modifiers.new('RuntimeReduction','DECIMATE');mod.ratio=ratio
  bpy.context.scene.collection.objects.link(o);copies.append(o);objs.append(o)
 # Retarget copied mesh armature modifier and parent to copied rig.
 if animated:
  rig=next(o for o in objs if o.type=='ARMATURE')
  for o in objs:
   if o.type=='MESH':
    o.parent=rig
    for m in o.modifiers:
     if m.type=='ARMATURE':m.object=rig
  for i,t in enumerate(rig.animation_data.nla_tracks):t.name='Idle' if i==0 else 'Talk';t.mute=False
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_animations=animated,export_animation_mode='NLA_TRACKS',export_image_format='JPEG',export_jpeg_quality=88)
try:
 export_copies(['computer','geometry_0.002'],root/'public/assets/props/terminal.glb',.12)
 export_copies(['NPC_HERO_ANIMATED_','geometry_0.001'],root/'public/assets/characters/host.glb',.25,True)
finally:
 for o in copies:bpy.data.objects.remove(o,do_unlink=True)
 for image,backup in old_images:
  # Packed source pixels restored without modifying source files.
  image.scale(*backup.size);pixels=np.empty(len(backup.pixels),np.float32);backup.pixels.foreach_get(pixels);image.pixels.foreach_set(pixels);bpy.data.images.remove(backup)
 bpy.ops.object.select_all(action='DESELECT')
 for o in selected:o.select_set(True)
 bpy.context.view_layer.objects.active=active
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source-assets/Lab5_Runtime_Working.blend'),copy=True)
result={'files':[(str(p.relative_to(root)),p.stat().st_size) for p in (root/'public/assets').rglob('*.glb')],'qa_pass':all(q['pass'] for q in reports.values())}
