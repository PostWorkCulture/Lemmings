from pathlib import Path
p=Path('src/art.js');s=p.read_text(encoding='utf-8')
s="import {withNaturalSprite} from './playfield-view.js';\n"+s
# Keep each sprite's coordinate system and animation intact inside its local aspect compensation.
wrappers=[
("export function character(c,x,y,state='walk',dir=1,tick=0,scale=1,motion=null) {", "export function character(c,x,y,state='walk',dir=1,tick=0,scale=1,motion=null) {\n return withNaturalSprite(c,x,y,()=>paintCharacter(c,x,y,state,dir,tick,scale,motion));\n}\nfunction paintCharacter(c,x,y,state,dir,tick,scale,motion) {"),
("export function magicalEntrance(c,tick,level,spawned=0,lastSpawnTick=null){", "export function magicalEntrance(c,tick,level,spawned=0,lastSpawnTick=null){\n return withNaturalSprite(c,level.spawnX,level.spawnY,()=>paintMagicalEntrance(c,tick,level,spawned,lastSpawnTick));\n}\nfunction paintMagicalEntrance(c,tick,level,spawned,lastSpawnTick){"),
("export function exitArch(c,x,y,tick=0,scale=1) {", "export function exitArch(c,x,y,tick=0,scale=1) {\n return withNaturalSprite(c,x,y,()=>paintExitArch(c,x,y,tick,scale));\n}\nfunction paintExitArch(c,x,y,tick,scale) {"),
("export function exitPortal(c,level,tick,active){", "export function exitPortal(c,level,tick,active){\n return withNaturalSprite(c,level.exitX,level.exitY,()=>paintExitPortal(c,level,tick,active));\n}\nfunction paintExitPortal(c,level,tick,active){"),
("export function enteringLemming(c,u,level,tick){", "export function enteringLemming(c,u,level,tick){\n const x=u.exitTick<42?u.x:level.exitX,y=u.exitTick<42?u.y:level.exitY;\n return withNaturalSprite(c,x,y,()=>paintEnteringLemming(c,u,level,tick));\n}\nfunction paintEnteringLemming(c,u,level,tick){"),
("export function drawStrandedFace(c,x,y,dir,age,scale=1) {", "export function drawStrandedFace(c,x,y,dir,age,scale=1) {\n return withNaturalSprite(c,x,y,()=>paintStrandedFace(c,x,y,dir,age,scale));\n}\nfunction paintStrandedFace(c,x,y,dir,age,scale) {"),
("export function drawLadderClimb(c,x,y,dir,tick,scale=1,motion=null){", "export function drawLadderClimb(c,x,y,dir,tick,scale=1,motion=null){\n return withNaturalSprite(c,x,y,()=>paintLadderClimb(c,x,y,dir,tick,scale,motion));\n}\nfunction paintLadderClimb(c,x,y,dir,tick,scale,motion){")]
for old,new in wrappers:
 assert old in s,old;s=s.replace(old,new)
start=s.index('  if(level.entrances){for(');end=s.index("  if(level.theme==='forest')",start)
body=s[start:end].replace('rocketScale:i===0?1:.6','rocketScale:1')
s=s[:start]+'  classicDoorways(c,tick,level,spawned,lastSpawnTick);\n'+s[end:]
marker='export function exitArch(c,x,y,tick=0,scale=1) {'
s=s.replace(marker,'// Every retained world uses the same classic entrance and green rescue arch.\nexport function classicDoorways(c,tick,level,spawned=0,lastSpawnTick=null){\n'+body+'}\n\n'+marker)
s=s.replace("if(terrainAt(x,y)===1&&!terrainAt(x,y-1)){","if([0,1,2,3,4].every(dx=>terrainAt(x+dx,y)===1&&!terrainAt(x+dx,y-1))){")
p.write_text(s,encoding='utf-8')
