import numpy as np
from PIL import Image,ImageDraw
for name in ['exterior','interior']:
 p=np.load('source-assets/'+name+'_points.npy');p=p[(p[:,0]>-9)&(p[:,0]<9)&(p[:,1]>-5)&(p[:,1]<21)&(p[:,2]>.5)&(p[:,2]<3.5)]
 im=Image.new('RGB',(900,1300),(20,24,28));d=ImageDraw.Draw(im)
 for x,y,z in p:
  c=(230,170,80) if z<1.25 else (70,120,150)
  d.point(((x+9)*50,1300-(y+5)*50),fill=c)
 for x in range(-8,9): d.line(((x+9)*50,0,(x+9)*50,1300),fill=(45,45,45));d.text(((x+9)*50,10),str(x),fill='white')
 for y in range(-4,21): d.line((0,1300-(y+5)*50,900,1300-(y+5)*50),fill=(45,45,45));d.text((5,1300-(y+5)*50),str(y),fill='white')
 im.save('docs/'+name+'-map.png')
