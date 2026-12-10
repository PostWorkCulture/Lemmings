import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORLD_ATLASES} from '../src/world-atlas-data.js';
import {LEVELS} from '../src/levels.js';

test('all terrain atlas rectangles and collision outlines lie inside their source image',()=>{
 for(const [key,parts] of Object.entries(WORLD_ATLASES)){
  const png=readFileSync(new URL(`../assets/worlds/${key}.png`,import.meta.url));
  assert.equal(png.toString('ascii',1,4),'PNG');
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  assert.equal(parts.length,3);
  for(const {source:[x,y,w,h],outline} of parts){
   assert.ok(x>=0&&y>=0&&w>20&&h>20&&x+w<=width&&y+h<=height);
   assert.ok(outline.length>30);
   assert.ok(outline.every(([px,py])=>px>=0&&px<=1&&py>=0&&py<=1));
  }
 }
});
test('association football stays round in every terrain placement',()=>{
 const source=WORLD_ATLASES.sports[0].source;
 assert.ok(Math.abs(source[2]/source[3]-1)<.03);
 for(const l of LEVELS.filter(l=>l.theme==='sports'))for(const p of l.terrainSprites.filter(p=>p.part===0))assert.ok(Math.abs(p.w/p.h-1)<.03,`${l.name}: distorted football`);
});
test('every new world has ten independently named maps and a real landscape landmark',()=>{
 for(const key of Object.keys(WORLD_ATLASES)){
  const maps=LEVELS.filter(l=>l.theme===key);assert.equal(maps.length,10);assert.equal(new Set(maps.map(l=>l.name)).size,10);
  for(const l of maps){assert.ok(l.terrainSprites.some(p=>p.w>=280),l.name);assert.ok(l.terrainSprites.every(p=>p.x>=0&&p.x+p.w<=1000&&p.y>=0&&p.y+p.h<=l.height),`${l.name}: artwork outside the playable map`);}
 }
});
