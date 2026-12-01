let pc;
import {prepareAssetCache,clearSceneCache,pruneSceneCache} from './asset-cache.js';
import './style.css';
import './playtest-fixes.css';
import './brand.css';
import {DialogueReveal} from './dialogue-reveal.js';
import {floorAt,move,targetAt,EYE} from './physics.js';
import {GameAudio} from './audio.js';
import {soundPreference} from './audio-preferences.js';
const $=s=>document.querySelector(s),canvas=$('#world'),panel=$('#panel');
const base=import.meta.env.BASE_URL,url=p=>base+p;
const sounds=new GameAudio(url);
const dialogueReveal=new DialogueReveal();
let state='LANDING',app,camera,world,dialogue,projects,host,hostClips=[],target,ready=false,loading=false;
let position=[0,.08,.45],yaw=0,pitch=0,velocity=0,accumulator=0,debug=false;
let conversationView=null,streamedWorld,runtime;
const startup={saved:0,fetched:0,savedBytes:0,fetchedBytes:0};
function reportStartup(){canvas.dataset.startup=JSON.stringify(startup);}
const keys=new Set(),touchMove=[0,0],touchLook={};let dragPointer,dragDistance=0;
const coarse=matchMedia('(pointer:coarse)').matches;
const mobile=coarse||navigator.userAgentData?.mobile===true;
let settings={sensitivity:1,invert:false,quality:'balanced',ambience:true,volume:.65},soundPreferences={};
try{settings={...settings,...JSON.parse(localStorage.getItem('lab5-settings')||'{}')};soundPreferences=JSON.parse(localStorage.getItem('lab5-sound-v2')||'{}')||{}}catch{}
if(typeof soundPreferences!=='object'||Array.isArray(soundPreferences))soundPreferences={};
settings.sound=soundPreference(mobile,soundPreferences);
function syncSoundControls(){
 const audio=sounds.status(),blocked=settings.sound&&audio.state!=='running';
 canvas.dataset.audio=JSON.stringify(audio);
 document.querySelectorAll('[data-sound-toggle]').forEach(button=>{button.textContent=!settings.sound?'Sound off':blocked?'Tap for sound':'Sound on';button.setAttribute('aria-pressed',String(settings.sound));});
 const note=$('#audio-note');if(note)note.textContent=!settings.sound?'Sound is off. Turn it on to hear the lab.':blocked?'Tap the sound button to start or resume audio.':audio.errors.length?'Some sounds could not load. Tap Retry audio.':audio.loaded<4?'Loading audio…':'Sound is on. Ambience plays outside; footsteps and interactions play in the lab.';
 const retry=$('#retry-audio');if(retry)retry.hidden=!settings.sound||(!blocked&&!audio.errors.length);
}
sounds.onChange=syncSoundControls;
sounds.setVolume(settings.volume);sounds.setAmbience(settings.ambience);sounds.setEnabled(settings.sound);
function setSound(value){
 settings.sound=value;sounds.setEnabled(value);
 soundPreferences[mobile?'mobile':'desktop']=value;
 try{localStorage.setItem('lab5-sound-v2',JSON.stringify(soundPreferences))}catch{}
 if(value){void sounds.unlock();sounds.effect('click');}syncSoundControls();
}
function toggleSound(){if(settings.sound&&sounds.status().state!=='running'){void sounds.unlock();sounds.effect('click');}else setSound(!settings.sound);}
const unlockAudio=e=>{if(e?.target?.closest?.('[data-sound-toggle],#sound-enabled,#retry-audio'))return;void sounds.unlock();};
document.addEventListener('pointerdown',unlockAudio,{capture:true});
document.addEventListener('touchend',unlockAudio,{capture:true,passive:true});
document.addEventListener('keydown',unlockAudio,{capture:true});
document.addEventListener('click',e=>{unlockAudio(e);if(e.target.closest('button,a'))sounds.effect('click');},{capture:true});
document.addEventListener('visibilitychange',()=>{sounds.update({outside:ready&&position[2]>-4.4,walking:false,visible:!document.hidden});if(!document.hidden&&settings.sound)unlockAudio();});
window.addEventListener('pageshow',()=>{if(settings.sound&&sounds.context)unlockAudio();});
function setState(next){
 dialogueReveal.stop();
 sounds.setWalking(false);
 if(state==='DIALOGUE'&&next!=='DIALOGUE'&&conversationView){({yaw,pitch}=conversationView);conversationView=null;}
 state=next;document.body.dataset.state=next;keys.clear();touchMove.fill(0);dragPointer=null;if(next!=='EXPLORE')document.exitPointerLock?.();
}
function modal(title,body,wide=false,close=true,variant=''){
 dialogueReveal.stop();
 if(panel.open)panel.close();panel.className=[wide?'wide':'',variant].filter(Boolean).join(' ');
 panel.innerHTML=`${close?'<button class="close" aria-label="Close">×</button>':''}<h2 id="panel-title">${title}</h2>${body}`;
 panel.querySelector('.close')?.addEventListener('click',resume);panel.showModal();
}
function resume(){if(!ready){landing();return;}if(streamedWorld)streamedWorld.gsplat.lodRangeMin=0;panel.close();setState('EXPLORE');playHost(false);$('#hint').textContent=coarse?'Left stick / Move · Drag / Look':'Click the scene to look around · WASD / Move · E / Interact';}
function landing(){setState('LANDING');modal('A little closer to<br>the <em>canopy.</em>',`<p class="eyebrow" style="margin-top:24px">LAB5 / INTERACTIVE WORLDS</p><p>Leave the ground behind. Cross the bridge, step into the workshop and see what’s taking shape at Lab5.</p><div class="buttons"><button id="enter" class="primary">Enter the lab </button><button id="browse">Browse demos</button></div><div class="rule"></div><div class="controls"><span><b>WASD</b> Move</span><span><b>Mouse</b> Look around</span><span><b>E / Click</b> Interact</span><span><b>Esc</b> Pause / Back</span></div><div class="buttons sound-choice"><button data-sound-toggle aria-pressed="false">Sound off</button></div><div class="meta" id="audio-note" role="status"></div><button id="retry-audio" hidden>Retry audio</button>`,false,false);$('#enter').onclick=start;$('#browse').onclick=()=>directory();panel.querySelector('[data-sound-toggle]').onclick=toggleSound;$('#retry-audio').onclick=()=>{void sounds.unlock();sounds.effect('click')};syncSoundControls();}
async function json(path){const r=await fetch(`${url(path)}?v=${__CONTENT_VERSION__}`,{cache:'no-store'});if(!r.ok)throw Error(`${path}: HTTP ${r.status}`);return r.json();}
function progress(p,text){const bar=$('#load-bar');if(bar)bar.style.width=`${p}%`;if($('#load-detail'))$('#load-detail').textContent=text;}
async function fetchAsset(path,type,onProgress=()=>{}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);let blobUrl;
 try{
  const response=await fetch(url(path),{signal:controller.signal});if(!response.ok)throw Error(`${path}: HTTP ${response.status}`);
  const total=Number(response.headers.get('Content-Length'))||0,reader=response.body.getReader();let loaded=0;const chunks=[];
  while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.length;onProgress(loaded,total);}
  blobUrl=URL.createObjectURL(new Blob(chunks));
  return await new Promise((resolve,reject)=>{const asset=new pc.Asset(path,type,{url:blobUrl,filename:path});app.assets.add(asset);asset.once('load',()=>resolve(asset));asset.once('error',e=>{app.assets.remove(asset);reject(Error(`${path}: ${e}`))});app.assets.load(asset);});
 }finally{clearTimeout(timer);if(blobUrl)URL.revokeObjectURL(blobUrl);}
}
async function initEngine(){
 pc=await import('./engine.js');
 pc.meshoptInitialize({url:url(runtime.decoder.path)});
 const device=await pc.createGraphicsDevice(canvas,{deviceTypes:['webgl2'],antialias:false,alpha:false,powerPreference:'high-performance'});
 app=new pc.Application(canvas,{graphicsDevice:device});app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);app.setCanvasResolution(pc.RESOLUTION_AUTO);device.maxPixelRatio=settings.quality==='high'?Math.min(devicePixelRatio,2):1;
 app.scene.ambientLight=new pc.Color(.7,.68,.61);app.scene.toneMapping=pc.TONEMAP_LINEAR;
 camera=new pc.Entity('PlayerCamera');camera.addComponent('camera',{fov:70,nearClip:.06,farClip:350,clearColor:new pc.Color(.22,.28,.25)});app.root.addChild(camera);
 const sun=new pc.Entity('GoldenHour');sun.addComponent('light',{type:'directional',color:new pc.Color(1,.83,.63),intensity:1.7,castShadows:false});sun.setEulerAngles(45,-65,0);app.root.addChild(sun);
 app.on('update',update);app.start();window.addEventListener('resize',()=>app.resizeCanvas());
}
async function start(){
 if(loading)return;if(ready){resume();return;}loading=true;setState('LOADING');
 modal('The lab is coming into view.',`<p>Preparing the bridge, workshop and your host.</p><div class="progress"><div id="load-bar"></div></div><div id="load-detail" role="status">Opening scene…</div>`,false,false);
 try{
  const started=performance.now();
  [world,dialogue,projects,runtime]=await Promise.all([json('content/world.json'),json('content/dialogue.json'),json('content/projects.json'),json('content/runtime.json')]);
  startup.cache=await prepareAssetCache(base,data=>{startup[data.source]++;startup[data.source+'Bytes']+=data.bytes;reportStartup();});
  void pruneSceneCache(base,[...runtime.world.files.map(file=>file.path),...['environment','host','terminal','decoder'].map(name=>runtime[name].path)]);
  if(!app)await initEngine();position=[...world.spawn];yaw=world.yaw;buildDebug();
  camera.setPosition(position[0],position[1]+EYE,position[2]);camera.setEulerAngles(pitch,yaw,0);
  let count=0;
  const done=label=>{count++;progress(count/4*100,`Prepared ${label} · ${startup.saved?'reusing saved scene files':'loading scene files'}`);};
  const environment=fetchAsset(runtime.environment.path,'texture').then(asset=>{
   asset.resource.projection=pc.TEXTUREPROJECTION_EQUIRECT;
   app.scene.skybox=pc.EnvLighting.generateSkyboxCubemap(asset.resource,coarse?512:1024);
   app.scene.skyboxRotation=new pc.Quat().setFromEulerAngles(0,world.environment.yaw,0);app.scene.skyboxIntensity=1;done('the canopy');
  });
  const meshes=['host','terminal'].map(name=>fetchAsset(runtime[name].path,'container').then(asset=>{
   const e=asset.resource.instantiateRenderEntity();app.root.addChild(e);
   if(name==='host'){host=e;hostClips=asset.resource.animations||[];initHost();}done(name==='host'?'your host':'the computer');
  }));
  const scenery=new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('The workshop is taking too long to load. Please retry.')),120000);
   const asset=new pc.Asset('Streamed workshop','gsplat',{url:url(runtime.world.path)});app.assets.add(asset);
   asset.once('error',e=>reject(Error(`Workshop: ${e}`)));
   asset.once('load',()=>{
    streamedWorld=new pc.Entity('Workshop');streamedWorld.addComponent('gsplat',{asset,lodRangeMin:2,lodRangeMax:2});app.root.addChild(streamedWorld);
    app.scene.gsplat.splatBudget=0;app.scene.gsplat.splatBudgetMode=pc.GSPLAT_BUDGET_LIMIT;streamedWorld.gsplat.lodBaseDistance=runtime.world.fullDetailDistance;streamedWorld.gsplat.lodMultiplier=3;
    const onFrame=(cam,layer,isReady,loadingCount)=>{
     if(isReady&&loadingCount===0){clearTimeout(timeout);app.systems.gsplat.off('frame:ready',onFrame);startup.coarseMs=Math.round(performance.now()-started);done('the bridge');resolve();}
    };
    app.systems.gsplat.on('frame:ready',onFrame);
   });app.assets.load(asset);
  });
  await Promise.all([environment,...meshes,scenery]);
  ready=true;startup.interactiveMs=Math.round(performance.now()-started);reportStartup();progress(100,'Ready');setState('PAUSE');
  modal('You’re on the bridge.',`<p>Follow the bridge into the lab. Nearby detail sharpens as you explore.</p><button id="begin" class="primary">Start exploring </button>`);
  $('#begin').onclick=()=>{
   streamedWorld.gsplat.lodRangeMin=0;resume();lock();
  };
 }catch(e){console.error(e);setState('ERROR');modal('The lab couldn’t load.',`<p id="error-text"></p><div class="buttons"><button id="retry" class="primary">Retry</button><button id="fallback">Browse demos</button></div>`);$('#error-text').textContent=e.message;$('#retry').onclick=()=>location.reload();$('#fallback').onclick=()=>directory();}
 finally{loading=false;}
}
function initHost(){
 if(!hostClips.length)return;
 host.addComponent('anim',{activate:true});
 const states=[{name:'START'},{name:'Idle',speed:1,loop:true},{name:'Talk',speed:1,loop:true}];
 host.anim.loadStateGraph({layers:[{name:'base',states,transitions:[{from:'START',to:'Idle'}]}],parameters:{}});
 const idle=hostClips.find(a=>/idle/i.test(a.name))||hostClips[0],talk=hostClips.find(a=>/talk/i.test(a.name))||hostClips[1]||idle;
 host.anim.assignAnimation('Idle',idle.resource);host.anim.assignAnimation('Talk',talk.resource);
}
function playHost(talk){try{host?.anim?.baseLayer.transition(talk?'Talk':'Idle',.25)}catch(e){console.warn(e)}}
function lock(){if(!coarse&&state==='EXPLORE')canvas.requestPointerLock?.()?.catch?.(()=>{$('#status').textContent='Pointer lock unavailable. Drag to look around.'})}
const debugEntities=[];
function buildDebug(){
 for(const b of world.boxes){const e=new pc.Entity(b.id);e.addComponent('render',{type:'box'});e.setPosition(...b.center);e.setLocalScale(...b.size);e.setEulerAngles((b.rotationX||0)*180/Math.PI,(b.rotationY||0)*180/Math.PI,0);const m=new pc.StandardMaterial();m.diffuse=new pc.Color(b.kind==='floor'?.2:.9,b.kind==='floor'?.8:.4,.3);m.opacity=.24;m.blendType=pc.BLEND_NORMAL;m.depthWrite=false;m.update();e.render.meshInstances.forEach(mi=>mi.material=m);e.enabled=false;app.root.addChild(e);debugEntities.push(e);}
}
function update(dt){
 if(!world)return;
 const previous=[position[0],position[2]];
 if(state==='EXPLORE'){
   accumulator=Math.min(accumulator+dt,.1);
   while(accumulator>=1/60){
    let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+touchMove[0];
    let z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+touchMove[1];
    const n=Math.max(1,Math.hypot(x,z));x=x/n*2.3/60;z=z/n*2.3/60;const a=yaw*Math.PI/180;
    move(position,x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a),world.boxes);
    const floor=floorAt(position[0],position[2],world.boxes);velocity-=9.81/60;
    if(position[1]+velocity/60<=floor&&floor<=position[1]+.3){position[1]=floor;velocity=0;}else position[1]+=velocity/60;
    if(position[1]<-5)reset();accumulator-=1/60;
   }
 }
 camera.setPosition(position[0],position[1]+EYE,position[2]);camera.setEulerAngles(pitch,yaw,0);
 const walked=Math.hypot(position[0]-previous[0],position[2]-previous[1])>.001&&Math.abs(velocity)<.01&&state==='EXPLORE';
 sounds.update({outside:ready&&position[2]>-4.4,walking:walked,visible:!document.hidden});
 $('#location').textContent=position[2]<-4?'02 / THE WORKSHOP':'01 / THE APPROACH';
 const targets=[{id:'host',label:'E · Talk to your host',center:world.host,size:[1,2.1,.9],collider:'COL_Host'},{id:'terminal',label:'E · Use the computer',center:world.terminal,size:[1.2,1.1,1.1],collider:'COL_CounterWest'}];
 target=state==='EXPLORE'?targetAt(camera.getPosition().toArray(),camera.forward.toArray(),targets,world.boxes):null;
 $('#focus').hidden=!target;if(target)$('#focus').textContent=target.label;
 if(debug)$('#status').textContent=`${position.map(n=>n.toFixed(2)).join(', ')} · ${Math.round(1/dt)} fps · ${target?.id||'—'}`;
}
function reset(){position=[...world.spawn];yaw=0;pitch=0;velocity=0;keys.clear();$('#fade').style.opacity=1;setTimeout(()=>$('#fade').style.opacity=0,300)}
function interact(playClick=true){if(state!=='EXPLORE'||!target)return;if(playClick)sounds.effect('click');if(target.id==='host')talk();else{sounds.effect('computer');directory(true);}}
function frameConversation(){
 if(state!=='DIALOGUE')return;
 const portrait=innerWidth<1000&&innerHeight>innerWidth;
 const dx=world.host[0]-position[0],dz=world.host[2]-position[2];
 const dy=2.84-(position[1]+EYE),vfov=camera.camera.fov*Math.PI/180;
 const hfov=2*Math.atan(Math.tan(vfov/2)*canvas.clientWidth/canvas.clientHeight);
 // Orient the view so the face stays left of a side panel or above a bottom sheet.
 // Player position and the pre-dialogue look direction are preserved.
 yaw=Math.atan2(-dx,-dz)*180/Math.PI-(portrait?0:Math.atan(.48*Math.tan(hfov/2))*180/Math.PI);
 pitch=Math.atan2(dy,Math.hypot(dx,dz))*180/Math.PI-Math.atan((portrait?.52:.16)*Math.tan(vfov/2))*180/Math.PI;
}
function talk(node){
 if(state!=='DIALOGUE')conversationView={yaw,pitch};
 setState('DIALOGUE');frameConversation();playHost(true);let seen=false;try{seen=sessionStorage.getItem('lab5-greeted')==='1';sessionStorage.setItem('lab5-greeted','1')}catch{}
 const d=dialogue[node||(seen?'return':'intro')];
 modal(d.speaker,`<p id="speech"></p><div class="choices"><button data-topic="about">What is Lab5?</button><button data-topic="made">How was this world made?</button><button data-topic="projects">What can I explore?</button><button id="show-projects">Show me the demos</button><button id="leave">I’ll look around</button></div>`,false,true,'conversation');
 dialogueReveal.play($('#speech'),node||'greeting',d.text);panel.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>talk(b.dataset.topic));$('#show-projects').onclick=()=>directory();$('#leave').onclick=resume;
}
window.addEventListener('resize',frameConversation);
async function directory(terminal=false){
 setState('DIRECTORY');playHost(false);
 try{projects||=await json('content/projects.json');}catch(e){modal('Directory unavailable',`<p>Reload the page to try again.</p>`);return;}
 modal(terminal?'Lab5 / Desktop':'Choose your next view.',`<p class="eyebrow" style="margin-top:20px">${terminal?'WORKSTATION · DEMO DIRECTORY':'EXPERIMENTS IN SPACE & PRESENCE'}</p><div class="grid">${projects.map((p,i)=>`<article class="card">${p.mode==='hub'?`<img src="${url(p.image)}" alt="${p.title}" loading="lazy" draggable="false">`:`<a class="coming-art" href="${p.target}" target="_blank" rel="noopener noreferrer" aria-label="Coming soon: request a private demonstration"><span>LAB5 / PRIVATE DEMONSTRATION</span><strong>Coming<br>soon.</strong><span>REQUEST A PRIVATE VIEWING</span></a>`}<div class="card-content"><div class="number">0${i+1} / ${p.subtitle}</div><h3>${p.title}</h3><p>${p.summary}</p>${p.mode==='hub'?`<button data-launch="${p.id}" class="primary">Enter world</button>`:`<a class="contact-button" href="${p.target}" target="_blank" rel="noopener noreferrer">Request a private demo</a>`}</div></article>`).join('')}</div><div class="meta">More demos are coming soon. Contact Ben to arrange a private demonstration.</div>`,true);
 panel.querySelectorAll('[data-launch]').forEach(b=>b.onclick=()=>launch(projects.find(p=>p.id===b.dataset.launch)));
}
async function launch(project){
 if(project.mode!=='hub')return;
 if(!ready){await start();return;}
 resume();
}
function pause(){setState('PAUSE');playHost(false);modal('Take a moment.',`<p>The lab will be here when you’re ready.</p><div class="buttons"><button id="continue" class="primary">Continue exploring</button><button id="directory">Browse demos</button><button id="reset">Reset position</button></div><div class="rule"></div><div class="meta" id="audio-note" role="status"></div><button id="retry-audio" hidden>Retry audio</button><label>Sound <input id="sound-enabled" type="checkbox" ${settings.sound?'checked':''}></label><label>Ambience <input id="ambience" type="checkbox" ${settings.ambience?'checked':''}></label><label>Sound volume <input id="volume" type="range" min="0" max="1" step="0.05" value="${settings.volume}"></label><label>Look sensitivity <input id="sensitivity" type="range" min="0.3" max="2" step="0.1" value="${settings.sensitivity}"></label><label>Invert vertical look <input id="invert" type="checkbox" ${settings.invert?'checked':''}></label><label>Rendering quality <select id="quality"><option value="balanced">Balanced</option><option value="high">High</option></select></label><div class="buttons"><button id="collision">${debug?'Hide':'Show'} collision guides</button><button id="fullscreen">Fullscreen</button></div><div class="buttons"><button id="clear-cache">Clear saved scene files</button></div><div class="meta" id="cache-note">Scene files are saved on this device when storage is available. Esc closes one layer.</div>`);$('#continue').onclick=resume;$('#directory').onclick=()=>directory();$('#reset').onclick=()=>{reset();resume()};$('#quality').value=settings.quality;
 const save=()=>{try{localStorage.setItem('lab5-settings',JSON.stringify(settings))}catch{}};
 $('#clear-cache').onclick=async()=>{await clearSceneCache();$('#cache-note').textContent='Saved scene files cleared. They will download again when needed.'};
 $('#sound-enabled').onchange=e=>setSound(e.target.checked);$('#retry-audio').onclick=()=>{void sounds.unlock();sounds.effect('click')};syncSoundControls();
 $('#ambience').onchange=e=>{settings.ambience=e.target.checked;sounds.setAmbience(settings.ambience);save()};$('#volume').oninput=e=>{settings.volume=Number(e.target.value);sounds.setVolume(settings.volume);save()};
 $('#sensitivity').oninput=e=>{settings.sensitivity=Number(e.target.value);save()};$('#invert').onchange=e=>{settings.invert=e.target.checked;save()};$('#quality').onchange=e=>{settings.quality=e.target.value;if(app)app.graphicsDevice.maxPixelRatio=settings.quality==='high'?Math.min(devicePixelRatio,2):1;save()};$('#collision').onclick=()=>{debug=!debug;debugEntities.forEach(e=>e.enabled=debug);if(!debug)$('#status').textContent='';pause()};$('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();}
$('#sound').onclick=toggleSound;syncSoundControls();
$('#projects').onclick=()=>directory();$('#menu').onclick=()=>ready?pause():landing();$('#focus').onclick=()=>interact(false);
panel.addEventListener('cancel',e=>{e.preventDefault();if(state==='LOADING')return;resume()});
window.addEventListener('keydown',e=>{if(e.code==='Escape'){if(state==='EXPLORE')pause();return;}if(state!=='EXPLORE')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)interact();});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();touchMove.fill(0);if(ready&&state==='EXPLORE')pause()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='EXPLORE'&&!coarse)pause()});
canvas.addEventListener('click',()=>{if(state!=='EXPLORE'||dragDistance>5)return;if(target)interact();else lock()});
function look(dx,dy){yaw-=dx*.12*settings.sensitivity;pitch=Math.max(-85,Math.min(85,pitch-dy*.12*settings.sensitivity*(settings.invert?-1:1)));}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&state==='EXPLORE')look(e.movementX,e.movementY)});
canvas.addEventListener('pointerdown',e=>{dragDistance=0;if(state==='EXPLORE'&&document.pointerLockElement!==canvas){dragPointer=e.pointerId;touchLook.x=e.clientX;touchLook.y=e.clientY;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===dragPointer&&state==='EXPLORE'){dragDistance+=Math.hypot(e.clientX-touchLook.x,e.clientY-touchLook.y);look(e.clientX-touchLook.x,e.clientY-touchLook.y);touchLook.x=e.clientX;touchLook.y=e.clientY}});canvas.addEventListener('pointerup',()=>dragPointer=null);canvas.addEventListener('pointercancel',()=>dragPointer=null);
const stick=$('#stick');let stickId;function stickUpdate(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,n=Math.max(40,Math.hypot(x,y));touchMove[0]=x/n;touchMove[1]=y/n;stick.firstElementChild.style.transform=`translate(${x/n*32}px,${y/n*32}px)`;}
stick.onpointerdown=e=>{if(state!=='EXPLORE')return;stickId=e.pointerId;stick.setPointerCapture(stickId);stickUpdate(e)};stick.onpointermove=e=>{if(e.pointerId===stickId)stickUpdate(e)};stick.onpointerup=stick.onpointercancel=()=>{stickId=null;touchMove.fill(0);stick.firstElementChild.style.transform=''};
// Read-only diagnostics for reproducible engine/position checks.
window.lab5Diagnostics=()=>({state,ready,position:[...position],yaw,pitch,target:target?.id,engine:pc?.version,backend:app?.graphicsDevice.deviceType,environment:!!app?.scene.skybox,clips:hostClips.map(a=>a.name)});
landing();
