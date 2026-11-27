import bpy
result={'objects':[o.name for o in bpy.data.objects if 'NPC' in o.name or 'geometry' in o.name], 'frames':bpy.context.scene.frame_current}
