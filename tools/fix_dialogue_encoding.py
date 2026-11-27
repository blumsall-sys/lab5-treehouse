import json
from pathlib import Path
p=Path('public/content/dialogue.json');d=json.loads(p.read_text(encoding='utf-8'))
for node in d.values():
 if '\u00e2' in node['text']:
  node['text']=node['text'].encode('cp1252').decode('utf-8')
p.write_text(json.dumps(d,indent=2),encoding='utf-8')
