import {drawNewTransport} from './new-world-art.js';
import {cautionStripes} from './hazard-art.js';
import {objectPosition,isDangerous} from './objects.js';
// Paired dark and light edges remain legible on sand, snow, foliage and purple stages.
function apparatusStroke(c,color,width=2){
 c.save();c.lineJoin='round';c.lineCap='round';
 c.strokeStyle='#17202b';c.lineWidth=width+4;c.stroke();
 c.strokeStyle=color==='#cbd0c8'?'#aeb9b5':'#fff4d6';c.lineWidth=width+2;c.stroke();
 c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore();
}
export function drawObjects(c,g){
 const controls=[...new Set((g.level.objects||[]).filter(o=>o.type==='switch').flatMap(o=>o.targets||[o.target]))];
 const badge=(id,x,y)=>{const i=controls.indexOf(id);if(i<0)return;c.save();c.globalAlpha=1;c.fillStyle=['#79e66d','#ff7777','#ffe15a','#ff9cdd'][i%4];c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();c.strokeStyle='#162323';c.lineWidth=3;c.stroke();c.strokeStyle='#fff3dc';c.lineWidth=1;c.stroke();c.fillStyle='#101b1d';c.font='900 13px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String.fromCharCode(65+i),x,y+.5);c.restore();};
 for(const z of g.level.oneWay||[]){c.fillStyle='#e4c787';for(let x=z.x+12;x<z.x+z.w-5;x+=20)for(let y=z.y+15;y<z.y+z.h-10;y+=26){if(g.at(x,y)!==1)continue;c.beginPath();c.moveTo(x+z.dir*5,y);c.lineTo(x-z.dir*4,y-4);c.lineTo(x-z.dir*4,y+4);c.closePath();c.fill();}}
 for(const o of g.level.objects||[]){const p=objectPosition(o,g.tick);c.save();if(o.requires&&!g.disabledObjects.has(o.requires))c.globalAlpha=.35;
  if(o.type==='lavaPool'){
   // Clip to empty pixels: molten rock never paints over its basin or player-built steps.
   c.beginPath();
   for(let yy=o.y;yy<o.y+o.h;yy++){let start=null;for(let xx=o.x;xx<=o.x+o.w;xx++){const empty=xx<o.x+o.w&&!g.at(xx,yy);if(empty&&start===null)start=xx;if(!empty&&start!==null){c.rect(start,yy,xx-start,1);start=null;}}}
   c.clip();const molten=c.createLinearGradient(0,o.y,0,o.y+o.h);molten.addColorStop(0,'#ffb447');molten.addColorStop(.18,'#e85b20');molten.addColorStop(1,'#8d241d');c.fillStyle=molten;c.fillRect(o.x,o.y,o.w,o.h);
   c.strokeStyle='#ffdb73';c.lineWidth=2;c.beginPath();for(let xx=0;xx<=o.w;xx+=2){const yy=o.y+3+Math.sin(xx*.13+g.tick*.055)*1.5;xx?c.lineTo(o.x+xx,yy):c.moveTo(o.x+xx,yy);}c.stroke();
   for(let i=0;i<Math.ceil(o.w/20);i++){const phase=(g.tick+i*43)%110,x=o.x+9+(i*29)%(o.w-16),y=o.y+o.h-5-phase/110*(o.h-10);c.strokeStyle='#ffc15b';c.lineWidth=1;c.beginPath();c.arc(x,y,1+Math.sin(phase/110*Math.PI)*2,0,Math.PI*2);c.stroke();}
  }else if(o.type==='portal'){
   c.translate(o.x,o.y);c.fillStyle='#282542';c.fillRect(-20,-48,40,48);c.strokeStyle=o.color;c.lineWidth=4;c.strokeRect(-18,-46,36,44);
   const glow=c.createRadialGradient(0,-23,2,0,-23,25);glow.addColorStop(0,'#fff2ff');glow.addColorStop(.35,o.color);glow.addColorStop(1,'#24233f');c.fillStyle=glow;c.fillRect(-14,-42,28,38);
   c.strokeStyle='#ffffff9a';c.lineWidth=1.5;for(let n=0;n<3;n++){c.beginPath();c.ellipse(0,-23,4+n*4,7+n*5,g.tick*.025+n,0,Math.PI*1.5);c.stroke();}
   c.fillStyle='#ffffff';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(o.label||'',0,-53);
  }else if(o.type==='rubble'){
   // Cracks are drawn only on surviving rock so a bashed tunnel stays visibly open.
   c.strokeStyle=g.level.theme==='alpine'?'#8aafbb':g.level.theme==='circus'?'#c7b2d6':'#e7b180';c.lineWidth=1.5;
   for(let y=o.y+6;y<o.y+o.h-5;y+=13)for(let x=o.x+5;x<o.x+o.w-4;x+=15){if(g.at(x,y)!==1||g.at(x+5,y+6)!==1)continue;c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+3);c.lineTo(x+2,y+7);c.stroke();}
  }else if(o.type==='ladder'||o.type==='pole'){
   const top=o.top??o.y,bottom=o.bottom??o.y;
   c.beginPath();c.moveTo(o.x-5,top-6);c.lineTo(o.x-5,bottom);
   if(o.type==='ladder'){c.moveTo(o.x+5,top-6);c.lineTo(o.x+5,bottom);for(let y=top;y<=bottom;y+=8){c.moveTo(o.x-5,y);c.lineTo(o.x+5,y);}}
   apparatusStroke(c,o.type==='ladder'?'#cbd0c8':'#ae6b30',2);
  }else if(o.type==='trampoline'){
   c.fillStyle='#ba8399';c.fillRect(o.x,o.y-4,o.w,4);c.strokeStyle='#b5c8c7';c.lineWidth=2;for(let x=o.x+3;x<o.x+o.w;x+=8){c.beginPath();c.moveTo(x,o.y);c.lineTo(x+3,o.y+4);c.lineTo(x,o.y+8);apparatusStroke(c,'#738995',2);}c.fillStyle='#697c83';c.fillRect(o.x-2,o.y+8,o.w+4,3);c.strokeStyle='#17202b';c.lineWidth=2;c.strokeRect(o.x,o.y-4,o.w,4);c.strokeStyle='#fff4d6';c.lineWidth=1;c.strokeRect(o.x-2,o.y+8,o.w+4,3);
  }else if(o.type==='lift'){
   if(drawNewTransport(c,g.level.theme,p,o.w)){c.restore();continue;}
   c.strokeStyle='#a8bbb348';c.setLineDash([3,4]);c.beginPath();c.moveTo(o.x,o.y+12);c.lineTo(o.toX+o.w,o.toY+12);apparatusStroke(c,'#738995',1);c.setLineDash([]);c.fillStyle='#657f87';c.fillRect(p.x,p.y,o.w,8);c.fillStyle='#d2c387';c.fillRect(p.x,p.y,o.w,2);for(const wheelX of [p.x+9,p.x+o.w-9]){c.fillStyle='#263d4b';c.beginPath();c.arc(wheelX,p.y+9,3,0,Math.PI*2);c.fill();c.strokeStyle='#a7b5b7';c.lineWidth=1;c.stroke();}c.strokeStyle='#17202b';c.lineWidth=2;c.strokeRect(p.x,p.y,o.w,8);c.strokeStyle='#fff4d6';c.lineWidth=1;c.strokeRect(p.x+1,p.y+1,o.w-2,6);
  }else if(o.type==='bridge'){const open=g.disabledObjects.has(o.id);c.strokeStyle=open?'#c5b587':'#a6a69666';c.lineWidth=3;c.setLineDash(open?[]:[5,5]);c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+o.w,o.y);apparatusStroke(c,open?'#ae6b30':'#738995',3);c.setLineDash([]);if(open){c.fillStyle='#897b69';c.fillRect(o.x,o.y,o.w,o.h);c.fillStyle='#ccbe91';c.fillRect(o.x,o.y,o.w,2);}else{c.fillStyle='#a39178';c.fillRect(o.x,o.y-38,7,38);c.fillRect(o.x+o.w-7,o.y-38,7,38);}
  }else if(o.type==='gate'){const open=g.disabledObjects.has(o.id);c.fillStyle=open?'#658b7860':'#748593';c.fillRect(o.x,o.y,o.w,open?6:o.h);c.strokeStyle='#17202b';c.lineWidth=2;c.strokeRect(o.x,o.y,o.w,open?6:o.h);c.strokeStyle='#fff4d6';c.lineWidth=1;c.strokeRect(o.x+1,o.y+1,o.w-2,(open?6:o.h)-2);if(!open){c.strokeStyle='#d1c38b';c.lineWidth=2;for(let y=o.y+8;y<o.y+o.h;y+=12){c.beginPath();c.moveTo(o.x+2,y);c.lineTo(o.x+o.w-2,y+6);c.stroke();}}c.fillStyle=open?'#a5d985':'#e3a073';c.fillRect(o.x+o.w/2-2,o.y+1,4,4);
  }else if(o.type==='switch'){
   c.fillStyle='#111111';c.fillRect(o.x-7,o.y-8,14,8);c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.moveTo(o.x,o.y-6);c.lineTo(o.x+(g.disabledObjects.has(o.target)?6:-6),o.y-20);apparatusStroke(c,'#ffffff',3);
  }else if(o.type==='crusher'){
   const active=isDangerous(o,g.tick,g.disabledObjects);c.fillStyle='#596372';c.fillRect(o.x+o.w/2-3,o.y,6,o.h);cautionStripes(c,o.x,active?o.y+o.h-18:o.y,o.w,18);c.fillStyle='#161911';for(let x=o.x+2;x<o.x+o.w-3;x+=8)c.fillRect(x,(active?o.y+o.h-18:o.y)+12,4,6);
  }else if(o.type==='laser'){
   cautionStripes(c,o.x-7,o.y-6,14,10);cautionStripes(c,o.x-7,o.y+o.h,14,10);const active=isDangerous(o,g.tick,g.disabledObjects);c.fillStyle=active?'#161911':'#f4df0030';c.fillRect(o.x-1,o.y,Math.max(4,o.w+2),o.h);if(active){c.fillStyle='#f4df00';c.fillRect(o.x,o.y,Math.max(2,o.w),o.h);}
  }
  if(o.type==='switch')badge(o.target,o.x,o.y-34);
  else if(o.type==='gate'||o.type==='bridge')badge(o.id,o.x+o.w/2,o.y-15);
  else if(o.requires)badge(o.requires,o.x,o.y-15);
  c.restore();
 }
}
export function skillEquipment(c,u,tick){
 c.save();c.translate(u.x,u.y);c.scale(.75,.75);const state=u.state;
 if(u.abilities?.glide&&state==='fall'&&!u.arrival){
  c.beginPath();c.moveTo(-28,-40);c.lineTo(0,-56);c.lineTo(28,-40);c.lineTo(0,-35);c.closePath();c.fillStyle='#ecd47b';c.fill();c.strokeStyle='#273143';c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(0,-52);c.lineTo(0,-16);c.moveTo(-24,-40);c.lineTo(0,-16);c.lineTo(24,-40);c.stroke();
 }
 if(u.arrival||(u.abilities?.float&&state==='fall'&&!u.abilities?.glide)){
  c.strokeStyle='#d0d5c5';c.lineWidth=1;c.beginPath();c.moveTo(-15,-45);c.lineTo(-4,-12);c.moveTo(15,-45);c.lineTo(4,-12);apparatusStroke(c,'#fff4d6',1);c.fillStyle='#bd8f9c';c.beginPath();c.arc(0,-43,17,Math.PI,0);c.closePath();c.fill();c.strokeStyle='#e1c4be';c.beginPath();c.arc(0,-43,9,Math.PI,0);c.stroke();
 }
 if(['bash','mine','fence'].includes(state)){c.rotate(Math.sin(tick*.15)*.4);c.strokeStyle='#c6ac75';c.lineWidth=2;c.beginPath();c.moveTo(0,-12);c.lineTo(u.dir*14,-22);c.stroke();c.strokeStyle='#b7c8c3';c.lineWidth=3;c.beginPath();c.moveTo(u.dir*8,-25);c.lineTo(u.dir*17,-19);c.stroke();}
 if(['platform','stack'].includes(state)){c.fillStyle='#efd25b';c.fillRect(u.dir*7-5,-16,10,4);}
 if(state==='attract'){c.fillStyle='#c6a163';c.beginPath();c.ellipse(6,-10,5,7,.5,0,Math.PI*2);c.fill();c.strokeStyle='#e0c896';c.beginPath();c.moveTo(7,-12);c.lineTo(14,-23);c.stroke();for(let i=0;i<3;i++){c.fillStyle='#cfdfbb';c.fillRect(12+i*8,-32-(tick/3+i*5)%16,3,3);}}
 if(state==='explode'){c.fillStyle='#e5a27d';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(Math.ceil((180-u.jobTick)/60),0,-30);}
 if(u.abilities?.climb){c.strokeStyle='#b7c89a';c.lineWidth=1;c.strokeRect(-6,-13,12,6);}
 if(state==='swim'){c.strokeStyle='#b3dce1';c.beginPath();c.ellipse(0,-2,13,3,0,0,Math.PI*2);c.stroke();}
 c.restore();
}
