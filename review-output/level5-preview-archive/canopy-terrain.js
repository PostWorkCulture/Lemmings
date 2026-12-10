import {exposedSoilDepth,soilEdgeDistance,soilCoatingCoverage} from './terrain-finish.js';
import {MINIMAL_FOREST as P} from './minimal-forest.js';

// The level-five study uses flat colour, quiet edges and the live terrain mask.
const WIDTH=1000,groundCache=new WeakMap();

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
function surfaceFinish(g,depth,coating,distance){
 const canvas=makeCanvas(WIDTH,g.height),c=canvas.getContext('2d'),im=c.createImageData(WIDTH,g.height),d=im.data,t=g.terrain;
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const turf=rgb(P.turf),rim=rgb(P.rim),shade=rgb(P.earthShade);
 for(let y=0;y<g.hazardY;y++)for(let x=0;x<WIDTH;x++){
  const p=y*WIDTH+x;if(t[p]!==1)continue;const i=p*4,up=depth[p],edge=distance[p]/3;
  let colour=null;
  // Only a narrow moss cap and an inset lower edge: no grain, noise or gloss.
  if(coating[p]>128&&up<=7)colour=up<=1.6?rim:turf;
  else if(edge<3.5&&y+1<g.height&&distance[p+WIDTH]<distance[p])colour=shade;
  if(colour){d[i]=colour[0];d[i+1]=colour[1];d[i+2]=colour[2];d[i+3]=255;}
 }
 c.putImageData(im,0,0);return canvas;
}
function hardBark(c,g,loops){
 for(const points of loops){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),right=Math.max(...xs),y=Math.min(...ys),bottom=Math.max(...ys),w=right-x;
  c.fillStyle=P.foliage;c.fillRect(x,y,w,bottom-y);
  c.fillStyle=P.turf;c.fillRect(x+1,y+1,1,bottom-y-2);
  c.fillStyle=P.rim;c.fillRect(x+.5,y,w-1,1.5);
  // A single quiet groove distinguishes the solid upright from soft earth.
  c.fillStyle=P.sky;c.fillRect(right-3,y+5,1,bottom-y-9);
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
 c.save();c.clip(soil,'evenodd');c.fillStyle=P.earth;c.fillRect(0,0,WIDTH,g.height);c.drawImage(surfaceFinish(ground,depth,coating,distance),0,0);c.restore();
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
