import sys,subprocess
from pathlib import Path
from PIL import Image,ImageDraw
sys.path.insert(0,str(Path('source-assets/python-tools').resolve()))
import imageio_ffmpeg
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe();target=Path('source-assets/playtest-frames');target.mkdir(exist_ok=True)
result=subprocess.run([ffmpeg,'-i',r'C:/Users/eleme/Videos/Lab5_ProtoType2_Screenrecording.mp4','-vf','fps=1/12,scale=640:-1','-frames:v','24','-y',str(target/'frame-%02d.jpg')],capture_output=True,text=True)
print(result.stderr[-1400:])
files=list(target.glob('*.jpg'));sheet=Image.new('RGB',(1920,math.ceil(len(files)/3)*380)) if False else Image.new('RGB',(1920,((len(files)+2)//3)*380))
d=ImageDraw.Draw(sheet)
for i,p in enumerate(files):
 im=Image.open(p);im.thumbnail((640,350));x=i%3*640;y=i//3*380;sheet.paste(im,(x,y));d.text((x+10,y+353),f'~{i*12+6}s',fill='white')
sheet.save('docs/playtest-recording-review.jpg');print('frames',len(files))
