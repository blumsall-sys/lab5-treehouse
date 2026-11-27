import bpy, sys
sys.path.insert(0,r'C:\Users\eleme\.codex\skills\blender-core\scripts')
import env_report
print(env_report.run())
from mathutils import Vector
result={'file':bpy.data.filepath,'objects':[],'actions':[]}
for o in bpy.data.objects:
    item={'name':o.name,'type':o.type,'location':list(o.location),'rotation':list(o.rotation_euler),'scale':list(o.scale),'collections':[c.name for c in o.users_collection]}
    if o.type in {'MESH','POINTCLOUD'}:
        item.update(dimensions=list(o.dimensions),vertices=len(o.data.vertices) if o.type=='MESH' else len(o.data.points),attributes=[(a.name,a.data_type,a.domain) for a in o.data.attributes])
        if o.type=='MESH':
            bb=[o.matrix_world@Vector(v) for v in o.bound_box]
            item['bounds']=[[min(v[i] for v in bb) for i in range(3)],[max(v[i] for v in bb) for i in range(3)]]
    if o.animation_data:
        item['nla']=[{'name':t.name,'mute':t.mute,'strips':[{'name':s.name,'action':s.action.name if s.action else None,'range':[s.frame_start,s.frame_end]} for s in t.strips]} for t in o.animation_data.nla_tracks]
    result['objects'].append(item)
for a in bpy.data.actions: result['actions'].append({'name':a.name,'range':list(a.frame_range)})
