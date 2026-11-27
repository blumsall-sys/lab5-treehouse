from pathlib import Path
import json
root=Path('.')
assets=[]
for p in (root/'public/assets').rglob('*'):
 if p.is_file():assets.append({'path':p.as_posix(),'bytes':p.stat().st_size})
(root/'docs/ASSET_REGISTER.json').write_text(json.dumps(assets,indent=2))
p=root/'src/main.js';s=p.read_text(encoding='utf-8');s=s.replace("$('#browse').onclick=directory;","$('#browse').onclick=()=>directory();");p.write_text(s,encoding='utf-8')
