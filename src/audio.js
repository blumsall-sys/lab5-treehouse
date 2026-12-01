export class GameAudio {
 constructor(url,{createContext=()=>new (window.AudioContext||window.webkitAudioContext)(),fetcher=(...args)=>fetch(...args),configureSession=()=>{if(navigator.audioSession)navigator.audioSession.type='playback'},onChange=()=>{}}={}){
  this.url=url;this.createContext=createContext;this.fetcher=fetcher;this.configureSession=configureSession;this.onChange=onChange;this.buffers=new Map();this.decoded=new Set();this.errors=new Map();this.loops=new Map();this.volume=.65;this.ambience=true;this.outside=false;this.walking=false;this.visible=true;
 }
 status(){return {enabled:this.enabled!==false,state:this.context?.state||'locked',loaded:this.decoded.size,errors:[...this.errors.keys()],volume:this.volume};}
 notify(){this.onChange(this.status());}
 unlock(){
  if(this.enabled===false)return Promise.resolve();
  try{
   try{this.configureSession()}catch{}
   if(!this.context){this.context=this.createContext();this.master=this.context.createGain();this.master.gain.value=this.volume;this.master.connect(this.context.destination);this.context.onstatechange=()=>{this.syncLoops();this.notify()};}
   // Start a silent source synchronously in the trusted tap, before any fetch or
   // decode promise. touchend/click retry this when mobile Safari is interrupted.
   if(!this.primed||this.context.state!=='running'){
    const source=this.context.createBufferSource();source.buffer=this.context.createBuffer(1,1,this.context.sampleRate||44100);source.connect(this.context.destination);source.onended=()=>source.disconnect();source.start();this.primed=true;
   }
   const resumed=this.context.resume();
   for(const name of ['wind','footsteps','click','computer'])void this.load(name).catch(()=>{});
   this.syncLoops();this.notify();
   return Promise.resolve(resumed).then(()=>{this.syncLoops();this.notify();},()=>this.notify());
  }catch{this.notify();return Promise.resolve();}
 }
 load(name){
  if(!this.context)return Promise.reject(Error('Audio awaits a user gesture'));
  const filename=name==='wind'||name==='footsteps'?`${name}-v2`:name;
  if(!this.buffers.has(name))this.buffers.set(name,this.fetcher(this.url(`assets/audio/${filename}.mp3`)).then(r=>{if(!r.ok)throw Error(`${name}: HTTP ${r.status}`);return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).then(buffer=>{this.decoded.add(name);this.errors.delete(name);this.notify();return buffer;}).catch(e=>{this.buffers.delete(name);this.errors.set(name,e.message);this.notify();console.warn('Sound unavailable:',name,e.message);throw e;}));
  return this.buffers.get(name);
 }
 setEnabled(value){this.enabled=!!value;this.setVolume(this.volume);this.syncLoops();this.notify();}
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
  if(!volume||this.errors.has(name))return;
  const item={volume,gain:this.context.createGain()};item.gain.gain.value=0;item.gain.connect(this.master);this.loops.set(name,item);
  void this.load(name).then(buffer=>{
   const source=this.context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(item.gain);source.start();item.source=source;
   item.gain.gain.setTargetAtTime(item.volume,this.context.currentTime,fade);
  }).catch(()=>{this.loops.delete(name);item.gain.disconnect();});
 }
 effect(name){
  if(!this.context||!this.visible||this.enabled===false)return;
  void this.load(name).then(buffer=>{if(!this.visible||this.enabled===false)return;const source=this.context.createBufferSource(),gain=this.context.createGain();source.buffer=buffer;gain.gain.value=name==='computer'?.65:.4;source.connect(gain);gain.connect(this.master);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();}).catch(()=>{});
 }
}
