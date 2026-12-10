import {Game} from './engine.js';
import {renderTerrain,makeBackground,scenery,character} from './art.js';
import {classicDoorways} from './art.js';
const names={'old-oak':'Old oak','silver-birch':'Silver birch','weeping-willow':'Weeping willow'};
const keys=Object.keys(names),assets=new Map(),cards=[...document.querySelectorAll('article')];
const sourceGame=new Game(0),groundGame=new Game(0);
groundGame.terrain.fill(0);groundGame.rect(0,350,1000,120,1);groundGame.revision++;
const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const terrain=makeCanvas(1000,sourceGame.height),ground=makeCanvas(1000,470);
renderTerrain(sourceGame,terrain);renderTerrain(groundGame,ground);
const background=makeBackground(sourceGame.level.theme,sourceGame.height,sourceGame.level);
let selected='old-oak',running=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0;
const motion=document.querySelector('#motion'),context=document.querySelector('#context-canvas');
function setMotion(){motion.setAttribute('aria-pressed',String(running));motion.innerHTML=running?'Pause wind <span>Ⅱ</span>':'Play wind <span>▶</span>';}
motion.onclick=()=>{running=!running;setMotion();};setMotion();
document.querySelectorAll('[data-choose]').forEach(button=>button.onclick=()=>{selected=button.dataset.choose;document.querySelector('#context-name').textContent=names[selected];document.querySelectorAll('[data-choose]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));});
async function load(key){
 const img=new Image();img.src='assets/forest-studies/'+key+'.png';await img.decode();
 const test=makeCanvas(img.width,img.height),c=test.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
 const data=c.getImageData(0,0,img.width,img.height).data;let x0=img.width,y0=img.height,x1=0,y1=0;
 for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++)if(data[(y*img.width+x)*4+3]>24){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 if(x1<=x0)throw Error('Empty tree artwork: '+key);
 assets.set(key,{image:img,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1});
}
function drawTree(c,key,x,base,height,seconds){
 const asset=assets.get(key);if(!asset)return;
 const width=height*asset.w/asset.h,phase=keys.indexOf(key)*1.8;
 const sway=(Math.sin(seconds*.55+phase)*.7+Math.sin(seconds*.91+phase)*.3);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 // Fine connected strips bend progressively from fixed roots. Small leaf flutter
 // rides the upper crown without translating the trunk at ground level.
 const slices=Math.ceil(height),step=asset.h/slices;
 for(let i=0;i<slices;i++){
  const v=i/slices,rootWeight=v>.84?0:Math.pow((.84-v)/.84,2.25),flutter=Math.sin(seconds*1.35+v*15+phase)*Math.sin(Math.PI*v);
  const dx=(sway*height*.019+flutter*height*.004)*rootWeight;
  const sy=asset.y+i*step,dy=base-height+i*height/slices;
  c.drawImage(asset.image,asset.x,sy,asset.w,Math.min(step,asset.y+asset.h-sy),x-width/2+dx,dy,width,height/slices);
 }
 c.restore();
}
function drawCard(article,i){
 const canvas=article.querySelector('canvas'),r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(r.width*dpr)||canvas.height!==Math.round(r.height*dpr)){canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);}
 const c=canvas.getContext('2d'),w=r.width,h=r.height;c.setTransform(dpr,0,0,dpr,0,0);
 const sky=c.createRadialGradient(w*.5,h*.43,0,w*.5,h*.43,w*.9);sky.addColorStop(0,'#213d2a');sky.addColorStop(1,'#0c211b');c.fillStyle=sky;c.fillRect(0,0,w,h);
 const floor=h-59;c.drawImage(ground,0,350,1000,120,0,floor,w,120*w/1000);
 const asset=assets.get(article.dataset.tree),height=asset?Math.min(h-99,(w-52)*asset.h/asset.w):0;
 drawTree(c,article.dataset.tree,w*.5,floor+1,height,time+i*.7);
 // A single lemming provides scale without distracting from the tree artwork.
 character(c,w*.8,floor,'walk',1,Math.floor(time*60),.75);
}
function drawContext(){
 const c=context.getContext('2d');c.setTransform(context.width/1000,0,0,context.height/sourceGame.height,0,0);
 c.drawImage(background,0,0);c.drawImage(terrain,0,0);
 // The same art is placed on an unobstructed, solid upper shelf as a visual study.
 // It is decorative: no campaign terrain or collision data is changed.
 drawTree(c,selected,590,220,124,time);
 classicDoorways(c,0,sourceGame.level,0,null);
 character(c,665,220,'walk',-1,Math.floor(time*60));
 character(c,821,366,'walk',1,Math.floor(time*60));
}
function frame(now){if(last&&running&&!document.hidden)time+=Math.min((now-last)/1000,.1);last=now;cards.forEach(drawCard);drawContext();requestAnimationFrame(frame);}
await Promise.all(keys.map(load));document.querySelector('#load-status').textContent='Gentle wind is shown above. The existing bushes and brown mushroom decorations have been removed from Forest. Nothing here has been published.';document.body.dataset.ready='true';requestAnimationFrame(frame);
