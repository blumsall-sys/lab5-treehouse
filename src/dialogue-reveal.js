// One policy for all NPC dialogue. Long passages finish within maxDurationMs.
export const DIALOGUE_REVEAL={enabled:true,wordIntervalMs:55,maxDurationMs:1800};
export class DialogueReveal{
 constructor({settings=DIALOGUE_REVEAL,storage,now=()=>performance.now(),frame=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id),reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
  try{storage??=globalThis.sessionStorage}catch{}
  Object.assign(this,{settings,storage,now,frame,cancel,reducedMotion});this.seen={};
  try{const seen=JSON.parse(storage.getItem('lab5-dialogue-seen')||'{}');if(seen&&typeof seen==='object'&&!Array.isArray(seen))this.seen=seen}catch{}
 }
 stop(){if(this.frameId!==undefined)this.cancel(this.frameId);this.frameId=undefined;this.finish=null;}
 play(element,id,text){
  this.stop();const seen=this.seen[id]===text;this.seen[id]=text;
  try{this.storage.setItem('lab5-dialogue-seen',JSON.stringify(this.seen))}catch{}
  element.textContent=text;
  if(seen||!this.settings.enabled||this.reducedMotion())return;
  const ends=[...text.matchAll(/\S+\s*/g)].map(match=>match.index+match[0].length);
  if(!ends.length)return;
  // A hidden copy reserves the final height; assistive technology reads the full
  // sentence once, while only one visual text node changes during the reveal.
  const document=element.ownerDocument,space=document.createElement('span'),visible=document.createElement('span');
  space.className='speech-space';space.textContent=text;space.setAttribute('aria-hidden','true');
  visible.className='speech-reveal';visible.setAttribute('aria-hidden','true');
  element.setAttribute('aria-label',text);element.replaceChildren(space,visible);
  const duration=Math.min(ends.length*this.settings.wordIntervalMs,this.settings.maxDurationMs),start=this.now();let count=-1;
  const finish=()=>{this.stop();element.textContent=text;element.removeAttribute('aria-label');};this.finish=finish;
  const tick=()=>{
   const words=Math.min(ends.length,1+Math.floor((this.now()-start)/duration*ends.length));
   if(words!==count){visible.textContent=text.slice(0,ends[words-1]);count=words;}
   if(words===ends.length){finish();return;}this.frameId=this.frame(tick);
  };tick();
  element.onclick=()=>this.finish?.();
 }
}
