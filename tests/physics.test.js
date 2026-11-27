import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {floorAt,move,blocked,targetAt} from '../src/physics.js';
const world=JSON.parse(readFileSync(new URL('../public/content/world.json',import.meta.url))),boxes=world.boxes;
test('bridge spawn has supporting floor and capsule clearance',()=>{assert.ok(Number.isFinite(floorAt(0,.45,boxes)));assert.equal(blocked(0,.08,.45,boxes),false)});
test('continuous bridge route enters the lab',()=>{let p=[0,floorAt(0,.45,boxes),.45];for(let i=0;i<700;i++){move(p,0,-.02,boxes);const f=floorAt(p[0],p[2],boxes);assert.ok(Number.isFinite(f));p[1]=f;}assert.ok(p[2]<-13)});
test('bridge rail stops sustained sideways motion',()=>{let p=[0,floorAt(0,-2,boxes),-2];for(let i=0;i<400;i++)move(p,.04,0,boxes);assert.ok(p[0]<.55)});
test('counter and host volumes cannot be crossed',()=>{assert.equal(blocked(-2.9,1,-11,boxes),true);assert.equal(blocked(1.79,1,-12.88,boxes),true)});
test('interaction is blocked by an intervening wall',()=>{const t={id:'test',center:[0,1,-2],size:[1,1,1]};assert.equal(targetAt([0,1,0],[0,0,-1],[t],[{id:'wall',center:[0,1,-1],size:[1,2,.1]}]),null);assert.equal(targetAt([0,1,0],[0,0,-1],[t],[]).id,'test')});
test('far targets do not interact',()=>assert.equal(targetAt([0,1,0],[0,0,-1],[{id:'far',center:[0,1,-5],size:[1,1,1]}],[]),null));
