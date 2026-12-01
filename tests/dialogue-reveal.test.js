import {test} from 'node:test';import assert from 'node:assert/strict';
import {DialogueReveal} from '../src/dialogue-reveal.js';
function harness(options={}){
 let time=0,next=0;const callbacks=new Map(),saved=new Map();
 const reveal=new DialogueReveal({storage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},now:()=>time,frame:fn=>{callbacks.set(++next,fn);return next},cancel:id=>callbacks.delete(id),reducedMotion:()=>false,...options});
 const make=()=>({textContent:'',setAttribute(){},removeAttribute(){},ownerDocument:{createElement:()=>({setAttribute(){}})},replaceChildren(...children){this.children=children}});
 return {reveal,make,callbacks,advance(ms){time+=ms;const pending=[...callbacks.values()];callbacks.clear();pending.forEach(fn=>fn())}};
}
test('first visit reveals words, reserves full text, and repeat visits display immediately',()=>{
 const h=harness(),p=h.make();h.reveal.play(p,'about','One two three.');assert.equal(p.children[0].textContent,'One two three.');assert.equal(p.children[1].textContent,'One ');
 h.advance(60);assert.equal(p.children[1].textContent,'One two ');h.advance(200);assert.equal(p.textContent,'One two three.');assert.equal(h.callbacks.size,0);
 const repeat=h.make();h.reveal.play(repeat,'about','One two three.');assert.equal(repeat.children,undefined);assert.equal(repeat.textContent,'One two three.');assert.equal(h.callbacks.size,0);
});
test('long passages have bounded duration and changing topics cancels earlier work',()=>{
 const h=harness(),p=h.make();h.reveal.play(p,'long','word '.repeat(10000));assert.equal(h.callbacks.size,1);h.advance(1800);assert.equal(h.callbacks.size,0);
 h.reveal.play(h.make(),'next','Another topic here');assert.equal(h.callbacks.size,1);h.reveal.play(h.make(),'other','A different topic');assert.equal(h.callbacks.size,1);h.reveal.stop();assert.equal(h.callbacks.size,0);
});
test('reduced motion and master disable skip animation; tapping reveals immediately',()=>{
 for(const options of [{reducedMotion:()=>true},{settings:{enabled:false}}]){const h=harness(options),p=h.make();h.reveal.play(p,'a','Hello there');assert.equal(h.callbacks.size,0);assert.equal(p.textContent,'Hello there');}
 const h=harness(),p=h.make();h.reveal.play(p,'a','Hello there');p.onclick();assert.equal(h.callbacks.size,0);assert.equal(p.textContent,'Hello there');
});
