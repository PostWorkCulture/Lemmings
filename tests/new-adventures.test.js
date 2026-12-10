import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,CHAPTERS} from '../src/levels.js';
import {Game} from '../src/engine.js';
import {solveAdventure} from './adventure-solutions.js';
import {earnedStars} from '../src/progress.js';
import {mergeProgress} from '../src/player-store.js';
for(let id=50;id<100;id++)test(`new adventure ${id+1} has a full rescue within the star target`,()=>{
 const {g,stage}=solveAdventure(id);assert.equal(stage,g.level.adventureRoutes.length);assert.equal(g.result,'win',g.level.name);assert.equal(g.saved,g.level.total);assert.equal(g.lost,0);assert.equal(earnedStars(g.level,{completed:true,saved:g.saved,lost:g.lost,ticks:g.tick}),3);
 for(const [skill,count]of Object.entries(g.level.stock)){assert.ok(g.stock[skill]<count,`${g.level.name}: ${skill} must serve the solution`);}
});
test('new maps have distinct geometry, varied rescue sizes and all five worlds',()=>{
 const maps=LEVELS.slice(50);assert.equal(maps.length,50);assert.equal(new Set(maps.map(l=>JSON.stringify([l.terrain,l.shapes,l.objects]))).size,50);assert.deepEqual([...new Set(maps.map(l=>l.total))].sort((a,b)=>a-b),[5,10,15,20]);assert.equal(CHAPTERS.length,10);
});
test('new save IDs survive profile merges without changing original progress',()=>{
 const s=mergeProgress({stars:{15:{stars:3}},currentLevel:15},{best:{99:20},perfect:{99:{completed:true,saved:20,total:20,lost:0}},stars:{99:{stars:3}},currentLevel:99});assert.equal(s.stars[15].stars,3);assert.equal(s.stars[99].stars,3);assert.equal(s.currentLevel,99);
});
test('fencer cannot cut steel and releases cleanly to Walker',()=>{
 const g=new Game(53);g.spawned=g.level.total;g.stock.fence=2;const u={id:0,x:150,y:440,dir:1,state:'walk',steps:0,jobTick:0};g.units=[u];g.rect(151,400,40,40,2);assert.ok(g.assign(0,'fence').ok);for(let i=0;i<10;i++)g.step();assert.equal(g.at(155,420),2);assert.equal(u.state,'walk');g.rect(145,400,20,40,1);u.x=150;assert.ok(g.assign(0,'fence').ok);assert.ok(g.assign(0,'walk').ok);assert.equal(u.state,'walk');
});
test('glider advances during a fall, lands safely and is not consumed twice',()=>{
 const g=new Game(54);g.spawned=g.level.total;const u={id:0,x:430,y:235,dir:1,state:'fall',vy:0,fallStart:100};g.units=[u];assert.ok(g.assign(0,'glide').ok);const stock=g.stock.glide;assert.equal(g.assign(0,'glide').ok,false);assert.equal(g.stock.glide,stock);for(let i=0;i<300&&u.state==='fall';i++)g.step();assert.ok(u.x>600);assert.equal(u.state,'walk');assert.equal(g.lost,0);
});
