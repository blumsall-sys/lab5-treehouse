import hashlib,subprocess,json,shutil
from pathlib import Path
from PIL import Image
root=Path('.');work=root/'source-assets/optimization';out=root/'public/assets/optimized';out.mkdir(exist_ok=True)
digest=hashlib.sha256((work/'world-lod0.ply').read_bytes()).hexdigest()[:12];folder=out/('world-'+digest)
folder.mkdir(exist_ok=True)
subprocess.run(['node','node_modules/@playcanvas/splat-transform/bin/cli.mjs',str(work/'world-lod0.ply'),'-l','0',str(work/'world-lod1.ply'),'-l','1',str(work/'world-lod2.ply'),'-l','2',str(folder/'lod-meta.json'),'--lod-chunk-count','128','--lod-chunk-extent','5','-g','cpu','--webp-effort','6'],check=True)
im=Image.open(r'G:/COMFYUI MODEL BACKUPS/Golden-Hour Pacific Northwest Wilderness Panorama.png');im.thumbnail((2048,1024));target=work/'environment.webp';im.save(target,format='WEBP',quality=88)
data=target.read_bytes();image_hash=hashlib.sha256(data).hexdigest()[:12];env_path=out/f'environment-{image_hash}.webp';env_path.write_bytes(data)
meshes=json.loads((work/'meshes.json').read_text());files=[{'path':p.relative_to(root/'public').as_posix(),'bytes':p.stat().st_size} for p in folder.rglob('*') if p.is_file()]
manifest={'version':1,'world':{'path':(folder/'lod-meta.json').relative_to(root/'public').as_posix(),'lodLevels':3,'fullDetailDistance':12,'files':files},'environment':{'path':env_path.relative_to(root/'public').as_posix(),'bytes':len(data)},**meshes}
(root/'public/content/runtime.json').write_text(json.dumps(manifest,indent=2));print(json.dumps({'environment':len(data),'streamed_files':len(files),'streamed_bytes':sum(f['bytes'] for f in files),'mesh_bytes':sum(meshes[k]['bytes'] for k in ['host','terminal'])}))
