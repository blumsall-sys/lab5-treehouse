import sys,subprocess,json,wave
from pathlib import Path
sys.path.insert(0,str(Path('source-assets/python-tools').resolve()));import imageio_ffmpeg
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe();source=Path(r'G:/Lab 5 Demo Ported to Github Host/Sounds');out=Path('public/assets/audio');out.mkdir(exist_ok=True)
files={'click':'button-click-1.wav','computer':'Computer_120-bpm-click-16b44k.wav','footsteps':'footsteps_sneakers-on-wood.wav','wind':'wind_sfx.wav'}
records=[]
for key,file in files.items():
 with wave.open(str(source/file)) as w:duration=w.getnframes()/w.getframerate()
 original_duration=duration
 cmd=[ffmpeg,'-v','error','-y','-i',str(source/file)]
 if key=='footsteps':
  # Use the continuous walking run rather than isolated steps and long pauses.
  cmd+=['-ss','23','-t','5.8'];duration=5.8
 if key in ['wind','footsteps']:
  # Join tail and head through a short overlap so repeated playback has no hard seam.
  fade=.35 if key=='wind' else .08
  # Trim before the crossfade graph so its timeline is local to the selected run.
  prefix='[0:a]atrim=start=23:duration=5.8,asetpts=PTS-STARTPTS[clip];[clip]' if key=='footsteps' else '[0:a]'
  if key=='footsteps':cmd=cmd[:-4]
  post='volume=30dB' if key=='wind' else 'acompressor=threshold=0.03:ratio=3:attack=5:release=60:makeup=3,alimiter=limit=0.85'
  graph=f'{prefix}asplit=3[a][b][c];[a]atrim=start={fade}:end={duration-fade},asetpts=PTS-STARTPTS[body];[b]atrim=start={duration-fade},asetpts=PTS-STARTPTS[tail];[c]atrim=end={fade},asetpts=PTS-STARTPTS[head];[tail][head]acrossfade=d={fade}:c1=tri:c2=tri[seam];[body][seam]concat=n=2:v=0:a=1,{post}[out]'
  cmd+=['-filter_complex',graph,'-map','[out]']
 runtime_name=key+'-v2' if key in ['wind','footsteps'] else key
 cmd+=['-ar','44100','-ac','2','-codec:a','libmp3lame','-b:a','128k' if key=='wind' else '96k',str(out/(runtime_name+'.mp3'))]
 subprocess.run(cmd,check=True)
 records.append({'id':key,'source':file,'source_duration_seconds':original_duration,'selected_duration_seconds':duration,'runtime':str(out/(runtime_name+'.mp3')),'bytes':(out/(runtime_name+'.mp3')).stat().st_size})
Path('docs/AUDIO_REGISTER.json').write_text(json.dumps(records,indent=2));print(json.dumps(records))
