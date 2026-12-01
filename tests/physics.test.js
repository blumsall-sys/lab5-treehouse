import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {floorAt,move,blocked,targetAt} from '../src/physics.js';
const world=JSON.parse(readFileSync(new URL('../public/content/world.json',import.meta.url))),boxes=world.boxes;
test('bridge spawn has supporting floor and capsule clearance',()=>{assert.ok(Number.isFinite(floorAt(0,.45,boxes)));assert.equal(blocked(0,.08,.45,boxes),false)});
test('continuous bridge route enters the lab',()=>{let p=[0,floorAt(0,.45,boxes),.45];for(let i=0;i<700;i++){move(p,0,-.02,boxes);const f=floorAt(p[0],p[2],boxes);assert.ok(Number.isFinite(f));p[1]=f;}assert.ok(p[2]<-13)});
test('bridge rail stops sustained sideways motion',()=>{let p=[0,floorAt(0,-2,boxes),-2];for(let i=0;i<400;i++)move(p,.04,0,boxes);assert.ok(p[0]<.55)});
test('counter and host volumes cannot be crossed',()=>{assert.equal(blocked(-2.9,1,-11,boxes),true);assert.equal(blocked(1.79,1,-12.88,boxes),true)});
test('interaction is blocked by an intervening wall',()=>{const t={id:'test',center:[0,1,-2],size:[1,1,1]};assert.equal(targetAt([0,1,0],[0,0,-1],[t],[{id:'wall',center:[0,1,-1],size:[1,2,.1]}]),null);assert.equal(targetAt([0,1,0],[0,0,-1],[t],[]).id,'test')});
test('far targets do not interact',()=>assert.equal(targetAt([0,1,0],[0,0,-1],[{id:'far',center:[0,1,-5],size:[1,1,1]}],[]),null));
test('tree-end boundary cannot be walked off backwards or around the sides',()=>{
 for(const [dx,dz] of [[0,.04],[.04,.04],[-.04,.04]]){
  let p=[0,floorAt(0,.45,boxes),.45];
  for(let i=0;i<500;i++){move(p,dx,dz,boxes);p[1]=floorAt(p[0],p[2],boxes);assert.ok(Number.isFinite(p[1]));}
  assert.ok(p[2]<1.4);
 }
});
test('unsupported ground is rejected even if a barrier is missing',()=>{
 const floor=[{id:'f',kind:'floor',center:[0,0,0],size:[2,.2,2]}],p=[0,.1,0];
 for(let i=0;i<100;i++)move(p,0,.05,floor);
 assert.ok(p[2]<=1);assert.ok(Number.isFinite(floorAt(p[0],p[2],floor)));
});
test('walk around the workstation to the monitor-facing side and interact',()=>{
 let p=[0,floorAt(0,-8.7,boxes),-8.7];
 for(const goal of [[-3.95,-8.7],[-3.95,-11.65]]){
  for(let i=0;i<350&&Math.hypot(p[0]-goal[0],p[2]-goal[1])>.04;i++){
   const dx=goal[0]-p[0],dz=goal[1]-p[2],n=Math.max(.04,Math.hypot(dx,dz));move(p,dx/n*.04,dz/n*.04,boxes);p[1]=floorAt(p[0],p[2],boxes);
  }
  assert.ok(Math.hypot(p[0]-goal[0],p[2]-goal[1])<.08,`route blocked at ${p}`);
 }
 const eye=[p[0],p[1]+1.65,p[2]],d=world.terminal.map((v,i)=>v-eye[i]),n=Math.hypot(...d);
 assert.equal(targetAt(eye,d.map(v=>v/n),[{id:'terminal',center:world.terminal,size:[1.2,1.1,1.1],collider:'COL_CounterWest'}],boxes)?.id,'terminal');
});
test('retired panorama demos are replaced by explicit private-demo contact links',()=>{
 const projects=JSON.parse(readFileSync(new URL('../public/content/projects.json',import.meta.url)));
 assert.ok(projects.every(p=>p.mode!=='panorama'));
 for(const p of projects.filter(p=>p.mode!=='hub')){assert.equal(p.subtitle,'COMING SOON');assert.equal(p.target,'https://www.benlum.ca/contact-me');}
});
test('dialogue text retains valid punctuation across Windows and web builds',()=>{
 const dialogue=JSON.parse(readFileSync(new URL('../public/content/dialogue.json',import.meta.url),'utf8'));
 for(const node of Object.values(dialogue))assert.ok(!/[\u00e2\u00c3\ufffd]/.test(node.text),node.text);
 assert.match(dialogue.intro.text,/what['\u2019]s/);
});
test('interior aisle reaches the far rear windows without the old cross-room barriers',()=>{
 let p=[0,floorAt(0,-13.5,boxes),-13.5];for(let i=0;i<600;i++){move(p,0,-.02,boxes);p[1]=floorAt(p[0],p[2],boxes);}
 assert.ok(p[2]<-19.2,`stopped at ${p}`);assert.ok(p[2]>-19.8);assert.ok(!boxes.some(b=>b.id==='COL_BackWorkbench'||b.id==='COL_Back'));
});
test('rear floor and perimeter allow the left window bay and stop wall penetration',()=>{
 let p=[0,floorAt(0,-16.4,boxes),-16.4];for(let i=0;i<250;i++){move(p,-.02,0,boxes);p[1]=floorAt(p[0],p[2],boxes);}
 assert.ok(p[0]<-4.1);assert.ok(p[0]>-4.7);assert.ok(Number.isFinite(p[1]));
});
test('UI has no arrow glyphs and only one contextual interaction control',()=>{
 for(const f of ['src/main.js','src/style.css','src/playtest-fixes.css','index.html'])assert.ok(!/[\u2190-\u21ff\u2794-\u27bf]/.test(readFileSync(new URL('../'+f,import.meta.url),'utf8')),f);
 assert.ok(!readFileSync(new URL('../index.html',import.meta.url),'utf8').includes('id="action"'));
});
