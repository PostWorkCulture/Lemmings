import {readFileSync,writeFileSync} from 'node:fs';
const edit=(file,from,to)=>{let s=readFileSync(file,'utf8');if(!s.includes(from))throw Error('Missing match '+file+': '+from);writeFileSync(file,s.replace(from,to));};
edit('src/engine.js',"import {polishOriginalSilhouette}","import {updateStranded,stepStranded} from './stranded.js';\nimport {polishOriginalSilhouette}");
edit('src/engine.js','this.tick=0;','this.tick=0;this.lastRescueTick=null;this.strandedCheck=null;');
edit('src/engine.js',"['exit','drown','saved','lost']","['exit','drown','stranded','saved','lost']");
edit('src/engine.js','remove(u,saved=false) {','remove(u,saved=false,effect=true) {');
edit('src/engine.js',"return;if(!saved)this.effects.push", "return;if(saved)this.lastRescueTick=this.tick;if(!saved&&effect)this.effects.push");
edit('src/engine.js',"if(u.state==='saved'||u.state==='lost')continue;","if(u.state==='saved'||u.state==='lost')continue;\n      if(stepStranded(this,u))continue;");
edit('src/engine.js',"this.units=this.units.filter(u=>u.state!=='saved'&&u.state!=='lost');", "this.units=this.units.filter(u=>u.state!=='saved'&&u.state!=='lost');\n    updateStranded(this);");
edit('src/objects.js',"'pole','climb'].includes", "'pole','climb','stranded'].includes");
edit('src/art.js',"import {softenTerrainCorners}","import {STRANDED_TURN} from './stranded.js';\nimport {softenTerrainCorners}");
// Use the shared character renderer so galleries/playtests show the same ending.
edit('src/art.js',"  c.save();c.translate(Math.round(x),Math.round(y));", "  if(state==='stranded') { drawStrandedFace(c,x,y,dir,tick,scale);return; }\n  c.save();c.translate(Math.round(x),Math.round(y));");
const art=`
export function drawStrandedFace(c,x,y,dir,age,scale=1) {
 if(age>=STRANDED_TURN)return;
 // Compress the profile briefly, then open into a front-facing, worried expression.
 if(age<8){c.save();c.translate(x,y);c.scale(1-age/12,1);character(c,0,0,'block',dir,0,scale);c.restore();return;}
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale*.75*Math.min(1,(age-6)/6),scale*.75);
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 r(-7,-23,14,11,'#162e29');r(-6,-21,12,10,'#f5cda5');
 r(-8,-24,16,5,'#75c94c');r(-5,-26,10,3,'#a4e671');r(-9,-21,4,8,'#56a842');r(5,-21,4,8,'#56a842');
 r(-5,-20,4,5,'#fff5de');r(1,-20,4,5,'#fff5de');r(-3,-18,2,3,'#26352c');r(2,-18,2,3,'#26352c');
 r(-2,-14,4,2,'#d7a17d');r(-1,-12,2,1,'#6a3c40');
 r(-6,-11,12,10,'#3447a0');r(-5,-11,10,8,'#526fd7');r(-4,-10,3,6,'#7d94ee');
 r(-9,-10,3,6,'#f5cda5');r(6,-10,3,6,'#f5cda5');r(-6,-1,5,2,'#f9dcba');r(1,-1,5,2,'#f9dcba');
 c.restore();
}
`;
writeFileSync('src/art.js',readFileSync('src/art.js','utf8')+art);
// Pass local animation age through every shared renderer, and hide carried equipment.
for(const file of ['src/game.js','src/world-playtest.js','src/original-worlds.js','src/sweet-reboot.js','src/connected-campaign.js']){
 let s;try{s=readFileSync(file,'utf8');}catch{continue;}
 s=s.replaceAll('u.state,u.dir,game.tick','u.state,u.dir,u.state===\'stranded\'?game.tick-u.strandedTick:game.tick').replaceAll('u.state,u.dir,g.tick','u.state,u.dir,u.state===\'stranded\'?g.tick-u.strandedTick:g.tick');writeFileSync(file,s);
}
edit('src/object-art.js','export function skillEquipment(c,u,tick){',"export function skillEquipment(c,u,tick){\n if(u.state==='stranded')return;");
edit('src/impact-effects.js','for(const e of effects){const age=tick-e.tick;',"for(const e of effects){if(e.type==='burst'){drawBurst(c,e,tick);continue;}const age=tick-e.tick;");
const burst=`
export function drawBurst(c,e,tick){
 const age=tick-e.tick;if(age<0||age>65)return;
 c.save();c.translate(e.x,e.y);c.globalAlpha=Math.min(1,(65-age)/20);
 if(age<10){c.fillStyle=age<4?'#fff5ce':'#f3c77b';c.beginPath();c.arc(0,0,2+age*.85,0,Math.PI*2);c.fill();}
 // Tiny arcade fragments of hair, blue tunic and a few red flecks.
 const colors=['#83ce59','#526fd7','#f5cda5','#b63643','#35499f','#a4e671'];
 for(let i=0;i<22;i++){const angle=i*2.39996,speed=.55+(i%5)*.19,x=Math.cos(angle)*speed*age,y=Math.sin(angle)*speed*age-.75*age+.025*age*age;
  c.save();c.translate(x,y);c.rotate(i+age*(i%2?.12:-.1));c.fillStyle=colors[i%colors.length];const size=i%4===0?3:2;c.fillRect(-size/2,-size/2,size,size);c.restore();}
 c.restore();
}
`;
writeFileSync('src/impact-effects.js',readFileSync('src/impact-effects.js','utf8')+burst);
