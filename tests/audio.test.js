import {test} from 'node:test';import assert from 'node:assert/strict';import {GameAudio} from '../src/audio.js';
function harness(){
 const sources=[],gains=[];let created=0,requests=0;
 const context={currentTime:0,destination:{},resume:async()=>{},decodeAudioData:async()=>({}),createGain(){const gain={value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}};const node={gain,connect(){},disconnect(){}};gains.push(node);return node;},createBufferSource(){const s={connect(){},disconnect(){},start(){this.started=true}};sources.push(s);return s;}};
 const audio=new GameAudio(p=>p,{createContext:()=>{created++;return context},fetcher:async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}}});
 return {audio,sources,gains,get created(){return created},get requests(){return requests}};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('sound opt-in blocks audio loading until enabled and mutes all audio when disabled',async()=>{
 const h=harness();h.audio.setEnabled(false);await h.audio.unlock();h.audio.effect('click');
 assert.equal(h.created,0);assert.equal(h.requests,0);
 h.audio.setEnabled(true);await h.audio.unlock();h.audio.update({outside:true,walking:true});await flush();
 assert.equal(h.created,1);assert.ok(h.requests>0);
 h.audio.setEnabled(false);assert.equal(h.audio.master.gain.value,0);
 assert.equal(h.audio.loops.get('wind').gain.gain.value,0);assert.equal(h.audio.loops.get('footsteps').gain.gain.value,0);
 h.audio.setEnabled(true);assert.equal(h.audio.master.gain.value,.65);
});
test('audio makes no requests and creates no context before a user gesture',()=>{const h=harness();h.audio.update({outside:true,walking:false});assert.equal(h.created,0);assert.equal(h.requests,0)});
test('outside wind loops, respects ambience off and is silent indoors',async()=>{
 const {audio}=harness();await audio.unlock();audio.update({outside:true,walking:false});await flush();assert.equal(audio.loops.get('wind').source.loop,true);assert.ok(audio.loops.get('wind').gain.gain.value>0);
 audio.setAmbience(false);assert.equal(audio.loops.get('wind').gain.gain.value,0);
 audio.setAmbience(true);audio.update({outside:false,walking:false});assert.equal(audio.loops.get('wind').gain.gain.value,0);
});
test('walking loop stops for stationary, modal or hidden-page states',async()=>{
 const {audio}=harness();await audio.unlock();audio.update({outside:false,walking:true});await flush();assert.ok(audio.loops.get('footsteps').gain.gain.value>0);
 audio.setWalking(false);assert.equal(audio.loops.get('footsteps').gain.gain.value,0);
 audio.update({outside:true,walking:true,visible:false});assert.equal(audio.loops.get('footsteps').gain.gain.value,0);assert.equal(audio.loops.get('wind')?.gain.gain.value||0,0);
});
test('computer and click use the supplied one-shot buffers',async()=>{const {audio,sources}=harness();await audio.unlock();audio.effect('computer');audio.effect('click');await flush();assert.equal(sources.filter(s=>s.started&&!s.loop).length,2)});
