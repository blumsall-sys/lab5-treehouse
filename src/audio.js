export class GameAudio {
 constructor(url,{createContext=()=>new (window.AudioContext||window.webkitAudioContext)(),fetcher=(...args)=>fetch(...args)}={}){
  this.url=url;this.createContext=createContext;this.fetcher=fetcher;this.buffers=new Map();this.loops=new Map();this.volume=.65;this.ambience=true;this.outside=false;this.walking=false;this.visible=true;
 }
 unlock(){
  if(this.enabled===false)return Promise.resolve();
  try{
   if(!this.context){this.context=this.createContext();this.master=this.context.createGain();this.master.gain.value=this.volume;this.master.connect(this.context.destination);}
   const resumed=this.context.resume();
   for(const name of ['wind','footsteps','click','computer'])void this.load(name).catch(()=>{});
   return Promise.resolve(resumed).catch(()=>{});
  }catch{return Promise.resolve();}
 }
 load(name){
  if(!this.context)return Promise.reject(Error('Audio awaits a user gesture'));
  const filename=name==='wind'||name==='footsteps'?`${name}-v2`:name;
  if(!this.buffers.has(name))this.buffers.set(name,this.fetcher(this.url(`assets/audio/${filename}.mp3`)).then(r=>{if(!r.ok)throw Error(`${name}: HTTP ${r.status}`);return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).catch(e=>{console.warn('Sound unavailable:',name,e.message);throw e;}));
  return this.buffers.get(name);
 }
 setEnabled(value){this.enabled=!!value;this.setVolume(this.volume);this.syncLoops();}
 setVolume(value){this.volume=Math.max(0,Math.min(1,value));if(this.master)this.master.gain.setTargetAtTime(this.enabled===false?0:this.volume,this.context.currentTime,.03);}
 setAmbience(value){this.ambience=value;this.syncLoops();}
 setWalking(value){this.walking=value;this.syncLoops();}
 update({outside,walking,visible=true}){this.outside=outside;this.walking=walking;this.visible=visible;this.syncLoops();}
 syncLoops(){
  if(!this.context)return;
  if(this.enabled===false){for(const item of this.loops.values()){item.volume=0;item.gain.gain.setTargetAtTime(0,this.context.currentTime,.03);}return;}
  this.loop('wind',this.visible&&this.ambience&&this.outside?.24:0,.5);
  this.loop('footsteps',this.visible&&this.walking?.45:0,.025);
 }
 loop(name,volume,fade){
  const existing=this.loops.get(name);
  if(existing){if(existing.volume!==volume){existing.volume=volume;existing.gain.gain.cancelScheduledValues(this.context.currentTime);existing.gain.gain.setTargetAtTime(volume,this.context.currentTime,fade);}return;}
  if(!volume)return;
  const item={volume,gain:this.context.createGain()};item.gain.gain.value=0;item.gain.connect(this.master);this.loops.set(name,item);
  void this.load(name).then(buffer=>{
   const source=this.context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(item.gain);source.start();item.source=source;
   item.gain.gain.setTargetAtTime(item.volume,this.context.currentTime,fade);
  }).catch(()=>{this.loops.delete(name);item.gain.disconnect();});
 }
 effect(name){
  if(!this.context||!this.visible||this.enabled===false)return;
  void this.load(name).then(buffer=>{if(!this.visible)return;const source=this.context.createBufferSource(),gain=this.context.createGain();source.buffer=buffer;gain.gain.value=name==='computer'?.65:.4;source.connect(gain);gain.connect(this.master);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();}).catch(()=>{});
 }
}
