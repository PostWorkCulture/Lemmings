import {Game} from './engine.js';
import {character,makeBackground,renderTerrain} from './art.js';
import {drawObjects} from './object-art.js';
const $=s=>document.querySelector(s),scene=$('#scene'),closeup=$('#closeup'),c=scene.getContext('2d'),z=closeup.getContext('2d');
const world=document.createElement('canvas'),w=world.getContext('2d'),terrain=document.createElement('canvas');world.width=terrain.width=1000;
let g,ladder,bg,unit,right=false,paused=false,slow=false,last=0,accumulator=0,finishedAt=null;
function reset(){
 g=new Game(right?24:1);ladder=g.level.objects.find(o=>o.type==='ladder');g.spawned=g.level.total;
 unit={id:0,x:ladder.x-24*ladder.dir,y:ladder.y,dir:ladder.dir,state:'walk',vy:0,jobTick:0,steps:0};g.units=[unit];
 world.height=terrain.height=g.height;bg=makeBackground(g.level.theme,g.height,g.level);renderTerrain(g,terrain);finishedAt=null;accumulator=0;
 $('#level').textContent=g.level.name;$('#side').textContent=right?'Approach from left':'Approach from right';
}
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'Play':'Pause';};
$('#slow').onclick=()=>{slow=!slow;$('#slow').setAttribute('aria-pressed',String(slow));};
$('#side').onclick=()=>{right=!right;reset();};$('#replay').onclick=()=>reset();
function draw(){
 w.drawImage(bg,0,0);w.drawImage(terrain,0,0);drawObjects(w,g);character(w,unit.x,unit.y,unit.state,unit.dir,g.tick,1,unit);
 const viewH=ladder.y-ladder.top+90,viewW=viewH*scene.width/scene.height,left=Math.max(0,Math.min(1000-viewW,ladder.x-viewW/2)),top=ladder.top-45;
 c.imageSmoothingEnabled=false;c.drawImage(world,left,top,viewW,viewH,0,0,scene.width,scene.height);
 z.imageSmoothingEnabled=false;z.fillStyle='#1b2923';z.fillRect(0,0,440,440);z.drawImage(world,unit.x-24,unit.y-37,48,48,0,0,440,440);
 $('#phase').textContent=unit.state==='ladder'?(g.tick-unit.ladderStartTick<12?'Turning towards the ladder':'Climbing, hand over hand'):finishedAt===null?'Approaching the ladder':'Stepping off and walking on';
 scene.dataset.state=unit.state;scene.dataset.tick=String(g.tick);
}
function frame(t){const dt=Math.min(80,t-last||0);last=t;if(!paused){accumulator+=dt*.06*(slow?.25:1);while(accumulator>=1){g.step();accumulator--;if(unit.ladderStartTick!==undefined&&unit.state==='walk'&&finishedAt===null)finishedAt=g.tick;if((finishedAt!==null&&g.tick-finishedAt>75)||g.tick>550){reset();break;}}}draw();requestAnimationFrame(frame);}
reset();draw();requestAnimationFrame(frame);
