import json,struct,io,sys
from pathlib import Path
from PIL import Image
p=Path(sys.argv[1]);raw=p.read_bytes();length=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+length]);start=20+length;binary=raw[start+8:];views=g['bufferViews'];images={im['bufferView']:im for im in g.get('images',[]) if 'bufferView'in im};out=bytearray()
for m in g.get('materials',[]):
 m['alphaMode']='OPAQUE';m.pop('alphaCutoff',None)
for i,v in enumerate(views):
 data=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
 if i in images:
  im=Image.open(io.BytesIO(data));im.thumbnail((1024,1024));buf=io.BytesIO();im.convert('RGB').save(buf,format='JPEG',quality=88);data=buf.getvalue();images[i]['mimeType']='image/jpeg'
 while len(out)%4:out.append(0)
 v['byteOffset']=len(out);v['byteLength']=len(data);out.extend(data)
while len(out)%4:out.append(0)
g['buffers'][0]['byteLength']=len(out);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
result=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+out
p.write_bytes(result);print(json.dumps({'path':str(p),'bytes':len(result),'meshes':len(g.get('meshes',[])),'animations':[a.get('name') for a in g.get('animations',[])],'triangles':sum(g['accessors'][pr['indices']]['count']//3 for m in g['meshes'] for pr in m['primitives'])}))
