from PIL import Image
from pathlib import Path
root=Path('public/assets');(root/'ui').mkdir(exist_ok=True)
source=Path(r'G:/Lab 5 Demo Ported to Github Host/Marble World Labs Downloads')
for name,file in [('exterior','Sunset View from Treehouse Lodge_pano.png'),('interior','Rustic wooden studio with sunset_pano.png')]:
 im=Image.open(source/file).convert('RGB');im.thumbnail((4096,2048));im.save(root/'world'/f'{name}-pano.jpg',quality=88)
 w,h=im.size;im=im.crop((w*.25,h*.25,w*.75,h*.75));im.thumbnail((900,600));im.save(root/'ui'/f'{name}.jpg',quality=88)
