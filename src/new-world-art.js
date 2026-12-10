import {WORLD_ATLASES} from './world-atlas-data.js';
const PALETTES={neon:['#0d1029','#18112e','#403666','#ba9fff'],space:['#090e20','#20192f','#87709c','#e0cbe9'],food:['#201323','#382033','#c99849','#ffe5a0'],sports:['#10242b','#193a42','#668483','#ecf2e8'],dino:['#102b2c','#1d3937','#a18c61','#ecddb8']};
const images={};
// All renderers wait for decoded atlases. Node physics tests do not load artwork.
if(typeof Image!=='undefined')await Promise.all(Object.keys(PALETTES).map(async key=>{const image=new Image();image.src=new URL(`../assets/worlds/${key}.png`,import.meta.url).href;await image.decode();images[key]=image;}));
const materials=new Map();
const polygon=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
export function newWorldBackground(key,height){
 const colors=PALETTES[key];if(!colors)return null;
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=height;const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,height);g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);c.fillStyle=g;c.fillRect(0,0,1000,height);
 if(key==='space')for(let i=0;i<38;i++){c.fillStyle=i%4?'#b3bfdc40':'#e4d5f068';c.beginPath();c.arc((i*191+43)%1000,(i*157+39)%height,i%4?.65:1.1,0,7);c.fill();}
 if(key==='sports'){c.strokeStyle='#93c1c00c';c.lineWidth=9;c.beginPath();c.ellipse(500,110,700,120,0,0,Math.PI);c.stroke();c.strokeStyle='#93c1c008';c.lineWidth=4;c.beginPath();c.ellipse(500,110,700,138,0,0,Math.PI);c.stroke();}
 return canvas;
}
export function newWorldAmbient(c,tick,level){
 if(!PALETTES[level.theme])return false;c.save();
 if(level.theme==='space')for(let i=0;i<5;i++){c.globalAlpha=.12+.1*Math.sin(tick*.015+i);c.fillStyle='#ede6ff';c.fillRect(57+i*197,45+i%3*32,2,2);}
 if(level.theme==='neon'){c.globalAlpha=.2+.07*Math.sin(tick*.024);c.fillStyle='#45e7ef';for(let i=0;i<4;i++)c.fillRect(80+i*255,35,12,2);}
 c.restore();return true;
}
export function drawNewTransport(c,key,p,width){
 if(key!=='space')return false;
 // The silver deck is the precise collision surface; the hull hangs beneath it.
 const src=WORLD_ATLASES.space[2].source,w=width+28;
 c.drawImage(images.space,...src,p.x-14,p.y+2,w,w*src[3]/src[2]);
 c.fillStyle='#62768a';c.fillRect(p.x,p.y,width,5);
 c.fillStyle='#e5eff0';c.fillRect(p.x,p.y,width,2);
 return true;
}
function baseArtwork(level,height){
 if(materials.has(level.id))return materials.get(level.id);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=height;const a=canvas.getContext('2d'),key=level.theme,col=PALETTES[key];
 a.fillStyle=col[2];a.fillRect(0,0,1000,height);
 // Sparse texture also covers newly authored connecting terrain and excavation barriers.
 for(let i=0;i<height*3;i++){const x=(i*173+31)%1000,y=(i*97+23)%height;a.fillStyle=i%2?'#ffffff09':'#0000000c';a.fillRect(x,y,2+i%3,1);}
 for(const b of level.terrainBridges||[]){
  const g=a.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,key==='neon'?'#4adfed':key==='food'?'#f4c768':key==='space'?'#c7acd9':key==='dino'?'#e8d9b3':'#e6ebe0');g.addColorStop(1,col[2]);a.fillStyle=g;a.fillRect(b.x,b.y,b.w,b.h);
  if(key==='sports'){a.strokeStyle='#26423e';a.lineWidth=1;for(let x=b.x;x<b.x+b.w;x+=9){a.beginPath();a.moveTo(x,b.y+2);a.lineTo(x,b.y+b.h);a.stroke();}a.fillStyle='#eaf0e6';a.fillRect(b.x,b.y+2,b.w,2);}
  if(key==='neon'){a.fillStyle='#61f4fb';a.fillRect(b.x,b.y+2,b.w,2);a.fillStyle='#b341db';a.fillRect(b.x,b.y+b.h-4,b.w,2);}
 }
 for(const p of level.terrainSprites||[]){const s=WORLD_ATLASES[key][p.part].source;a.drawImage(images[key],...s,p.x,p.y,p.w,p.h);}
 for(const r of level.terrainRings||[]){a.strokeStyle='#d4a670';a.lineWidth=7;a.beginPath();a.ellipse(r.cx,r.cy,r.rx-4,r.ry-3,0,0,Math.PI*2);a.stroke();a.strokeStyle='#f8d6a3';a.lineWidth=1.5;a.beginPath();a.ellipse(r.cx,r.cy-2,r.rx-4,r.ry-3,0,0,Math.PI);a.stroke();}
 if(materials.size>=12)materials.delete(materials.keys().next().value);materials.set(level.id,canvas);return canvas;
}
export function paintNewTerrain(c,g){
 if(!g.level.newAdventure)return;
 const layer=document.createElement('canvas');layer.width=1000;layer.height=g.height;const a=layer.getContext('2d');a.drawImage(baseArtwork(g.level,g.height),0,0);
 const mask=document.createElement('canvas');mask.width=1000;mask.height=g.height;const m=mask.getContext('2d'),pixels=m.createImageData(1000,g.height);
 for(let i=0;i<g.terrain.length;i++)if(g.terrain[i]===1)pixels.data[i*4+3]=255;
 m.putImageData(pixels,0,0);a.globalCompositeOperation='destination-in';a.drawImage(mask,0,0);a.globalCompositeOperation='source-atop';
 // Thin cut edges make the exact editable route readable without outlining every texture detail.
 a.fillStyle=PALETTES[g.level.theme][3];a.globalAlpha=.62;
 for(let y=0;y<g.height;y++)for(let x=0;x<1000;x++)if(g.terrain[y*1000+x]===1&&(y===0||!g.terrain[(y-1)*1000+x]))a.fillRect(x,y,1,1);
 c.drawImage(layer,0,0);
}
