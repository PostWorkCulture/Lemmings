import {exposedSoilDepth,soilEdgeDistance,soilCoatingCoverage} from './terrain-finish.js';

// Level five is the material-quality pilot. Every visible ledge and every new
// excavation is clipped to the live collision map, never an illustrated route.
const WIDTH=1000,bases=new Map(),groundCache=new WeakMap();
let bark=null;
if(typeof document!=='undefined'){
 const image=new Image();image.src=new URL('../assets/terrain/canopy-heartwood-v1.png',import.meta.url).href;
 try{await image.decode();bark=image;}catch{ /* The procedural finish is also a usable offline fallback. */ }
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function random(x,y){let n=Math.imul(x+19,374761393)^Math.imul(y+73,668265263);n=Math.imul(n^(n>>>13),1274126177);return (n>>>0)/4294967295;}

// Trace the actual material boundary. Quarter-pixel corner rounding removes
// raster stair glints without moving walk surfaces or hiding narrow remnants.
export function materialContours(terrain,width,height,type,bottom=height){
 const stride=width+1,edges=new Map();
 const add=(a,b)=>{const out=edges.get(a);if(out)out.push(b);else edges.set(a,[b]);};
 for(let y=0;y<Math.min(height,bottom);y++)for(let x=0;x<width;x++){
  const p=y*width+x;if(terrain[p]!==type)continue;const v=y*stride+x;
  if(!y||terrain[p-width]!==type)add(v,v+1);
  if(x===width-1||terrain[p+1]!==type)add(v+1,v+1+stride);
  if(y+1>=Math.min(height,bottom)||terrain[p+width]!==type)add(v+1+stride,v+stride);
  if(!x||terrain[p-1]!==type)add(v+stride,v);
 }
 const loops=[];
 while(edges.size){const start=edges.keys().next().value,points=[];let at=start;
  do{points.push([at%stride,Math.floor(at/stride)]);const out=edges.get(at);if(!out)break;const next=out.pop();if(!out.length)edges.delete(at);at=next;}while(at!==start);
  // Remove collinear points while retaining corners and holes.
  const simple=points.filter((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];return (p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0]);});
  if(simple.length>=3)loops.push(simple);
 }
 return loops;
}
function materialPath(loops,type){
 const path=new Path2D();
 for(const points of loops){
  const radius=type===3?0:.38;
  for(let i=0;i<points.length;i++){
   const p=points[i],a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
   const da=Math.hypot(a[0]-p[0],a[1]-p[1]),db=Math.hypot(b[0]-p[0],b[1]-p[1]);
   const r=Math.min(radius,da/2,db/2),x=p[0]+(a[0]-p[0])*r/da,y=p[1]+(a[1]-p[1])*r/da;
   if(!i)path.moveTo(x,y);else path.lineTo(x,y);
   path.quadraticCurveTo(...p,p[0]+(b[0]-p[0])*r/db,p[1]+(b[1]-p[1])*r/db);
  }path.closePath();
 }
 return path;
}
function makeCanvas(width,height){const c=document.createElement('canvas');c.width=width;c.height=height;return c;}
function materialBase(width,height,worldHeight){
 const key=`${width}:${height}:${worldHeight}`;if(bases.has(key))return bases.get(key);
 const canvas=makeCanvas(width,height),c=canvas.getContext('2d');c.scale(width/WIDTH,height/worldHeight);
 c.fillStyle='#8d5330';c.fillRect(0,0,WIDTH,worldHeight);
 if(bark){
  // Fixed-scale sampling keeps wood grain tactile instead of stretching one
  // small atlas quadrant across the entire world. Mirroring removes tile seams.
  const tile=520;
  for(let row=0;row<Math.ceil(worldHeight/tile);row++)for(let column=0;column<Math.ceil(WIDTH/tile);column++){
   c.save();c.translate(column*tile+(column%2?tile:0),row*tile+(row%2?tile:0));c.scale(column%2?-1:1,row%2?-1:1);c.drawImage(bark,0,0,tile,tile);c.restore();
  }
 }
 // A sparse second grain scale ties the broad root forms together.
 c.lineCap='round';
 for(let i=0;i<80;i++){
  const y=i*7+random(i,9)*8;
  c.beginPath();c.moveTo(-20,y);for(let x=0;x<=1020;x+=8)c.lineTo(x,y+Math.sin(x*.01+i*.7)*3+Math.sin(x*.029+i)*1.2);
  c.strokeStyle=i%3?'#542a1519':'#efb67519';c.lineWidth=i%3?.45:.65;c.stroke();
 }
 // Bend the grain with the rising left-hand root, rather than projecting
 // horizontal stripes across a curved trunk. Work in display pixels to avoid
 // seams between the narrow texture strips; the collision silhouette is unchanged.
 const source=makeCanvas(width,height);source.getContext('2d').drawImage(canvas,0,0);
 const sx=width/WIDTH,sy=height/worldHeight;
 c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(140*sx,0,220*sx,350*sy);c.clip();
 for(let px=Math.floor(140*sx);px<Math.ceil(360*sx);px++){
  const x=(px+.5)/sx,shift=Math.min(150,.0038*Math.max(0,355-x)**2)*sy;
  c.drawImage(source,px,0,1,height-shift,px,shift,1,height-shift);
 }
 c.restore();
 // Keep a small bounded cache when the browser is dragged between monitors.
 if(bases.size>=3)bases.delete(bases.keys().next().value);bases.set(key,canvas);return canvas;
}
function surfaceFinish(g,depth,coating,distance){
 const canvas=makeCanvas(WIDTH,g.height),c=canvas.getContext('2d'),im=c.createImageData(WIDTH,g.height),d=im.data,t=g.terrain;
 for(let y=0;y<g.hazardY;y++)for(let x=0;x<WIDTH;x++){
  const p=y*WIDTH+x;if(t[p]!==1)continue;const i=p*4,edge=distance[p]/3,up=depth[p];
  const dx=((x<999?distance[p+1]:distance[p])-(x?distance[p-1]:distance[p]))/3;
  const dy=((y+1<g.height?distance[p+WIDTH]:distance[p])-(y?distance[p-WIDTH]:distance[p]))/3;
  const light=clamp(dx*.4+dy*.85,-1,1)*(1-clamp(edge/11));
  let rgb=light>0?[255,213,148]:[34,22,15],alpha=Math.abs(light)*(light>0?.32:.56);
  const mossDepth=9+Math.sin(x*.087)*1.8+Math.sin(x*.23)*.8;
  const coverage=clamp((mossDepth+2-up)/3)*coating[p]/255;
  if(coverage>0){
   const n=random(x,y),bright=clamp(1-up/15),tuft=Math.sin(x*.61+Math.sin(y*.45)*2)*2;
   rgb=[46+bright*67+n*9+tuft,73+bright*65+n*12+tuft,31+bright*22+n*6];
   if(up<2.5)rgb=[161+n*13,185+n*14,92+n*8];
   alpha=coverage;
  }else if(coating[p]>0&&Math.abs(up-mossDepth-3)<1.5){rgb=[37,27,16];alpha=.32;}
  d.set([...rgb,Math.round(alpha*255)],i);
 }
 c.putImageData(im,0,0);return canvas;
}
function mossDetail(c,g,depth,coating){
 // Short rounded leaf flecks lie inside the moss. There are no picket-fence
 // grass rectangles or decorative collision-looking spikes above the feet.
 for(let y=0;y<g.hazardY;y++)for(let x=0;x<WIDTH;x++){
  const p=y*WIDTH+x,up=depth[p];if(g.terrain[p]!==1||up>9||coating[p]<160||random(x,y)>.14)continue;
  const n=random(y,x);c.fillStyle=up<4?'#d1dd9860':n>.5?'#a5c16865':'#2d542f80';
  c.beginPath();c.ellipse(x+.5,y+.45,.45+n*.6,.22+n*.24,-.5+n,0,Math.PI*2);c.fill();
 }
 // Hair-thin rootlets sit under the turf lip, rooted in real soil only.
 c.lineCap='round';
 for(let x=2;x<998;x+=3){for(let y=1;y<g.hazardY-15;y++){
  const p=y*WIDTH+x;if(depth[p]!==1||coating[p]<200||random(x,y)>.19)continue;
  const n=random(y,x),length=4+n*8;
  c.strokeStyle='#c39b6350';c.lineWidth=.45;c.beginPath();c.moveTo(x,y+8);c.quadraticCurveTo(x-1.5,y+10+length*.5,x+1,y+10+length);c.stroke();
 }}
}
function hardBark(c,g,loops){
 for(const points of loops){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),right=Math.max(...xs),y=Math.min(...ys),bottom=Math.max(...ys),w=right-x;
  const gradient=c.createLinearGradient(x,0,right,0);gradient.addColorStop(0,'#182d27');gradient.addColorStop(.18,'#60735c');gradient.addColorStop(.32,'#465e49');gradient.addColorStop(.72,'#243f35');gradient.addColorStop(1,'#142920');c.fillStyle=gradient;c.fillRect(x,y,w,bottom-y);
  for(let j=2;j<w-1;j+=2.6){c.beginPath();c.moveTo(x+j,y+3);for(let yy=y+4;yy<bottom;yy+=5)c.lineTo(x+j+Math.sin(yy*.09+j)*.65,yy);c.strokeStyle=j%2>.9?'#c4bf8240':'#0e231ca0';c.lineWidth=.55;c.stroke();}
  // Cut end-grain and narrow, inset bands read as a deliberate hard obstacle.
  c.fillStyle='#728565';c.fillRect(x+.6,y+.4,w-1.2,2.3);c.fillStyle='#b7c398';c.fillRect(x+1,y+.4,w-2,.65);
  for(const bandY of [y+11,bottom-9]){c.fillStyle='#1b3029';c.fillRect(x+.6,bandY,w-1.2,2.8);c.fillStyle='#79907a';c.fillRect(x+1,bandY,w-2,.6);for(const xx of [x+2,right-2]){c.fillStyle='#b3b890';c.beginPath();c.arc(xx,bandY+1.4,.55,0,Math.PI*2);c.fill();}}
 }
}
function groundImage(g,width,height,bottom){
 const old=groundCache.get(g);let same=old&&old.width===width&&old.height===height&&old.level===g.level;
 if(same)for(let i=0;i<g.terrain.length;i++)if((g.terrain[i]===3?0:g.terrain[i])!==old.mask[i]){same=false;break;}
 if(same)return old.canvas;
 // Construction is a separate layer; placing another stair must not repaint
 // all the wood or remove the moss beneath the newly built step.
 const mask=g.terrain.map(type=>type===3?0:type),ground={...g,terrain:mask};
 const canvas=makeCanvas(width,height),c=canvas.getContext('2d',{willReadFrequently:true});c.scale(width/WIDTH,height/g.height);
 const soil=materialPath(materialContours(mask,WIDTH,g.height,1,bottom),1);
 const depth=exposedSoilDepth(mask,WIDTH,g.height),coating=soilCoatingCoverage(mask,WIDTH,g.height,depth),distance=soilEdgeDistance(mask,WIDTH,g.height);
 c.save();c.clip(soil,'evenodd');c.drawImage(materialBase(width,height,g.height),0,0,WIDTH,g.height);c.drawImage(surfaceFinish(ground,depth,coating,distance),0,0);mossDetail(c,ground,depth,coating);c.restore();
 const hard=materialContours(mask,WIDTH,g.height,2,bottom);c.save();c.clip(materialPath(hard,2),'evenodd');hardBark(c,ground,hard);c.restore();
 groundCache.set(g,{width,height,level:g.level,canvas,mask});return canvas;
}
export function paintCanopyTerrain(g,canvas,resolution){
 const width=resolution?.width||WIDTH,height=resolution?.height||g.height;
 if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height);
 const bottom=['water','lava'].includes(g.level.hazard)?g.hazardY:g.height;
 c.drawImage(groundImage(g,width,height,bottom),0,0);c.setTransform(width/WIDTH,0,0,height/g.height,0,0);
 const built=materialPath(materialContours(g.terrain,WIDTH,g.height,3,bottom),3);c.save();c.clip(built,'evenodd');c.fillStyle='#d3a833';c.fillRect(0,0,WIDTH,g.height);c.fillStyle='#ffe082';for(let y=0;y<bottom;y+=2)c.fillRect(0,y,WIDTH,.6);c.restore();
 c.setTransform(1,0,0,1,0,0);
}
