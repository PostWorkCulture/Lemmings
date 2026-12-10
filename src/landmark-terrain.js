import {WORLD_ATLASES} from './world-atlas-data.js';
const box=(x,y,w,h,type=1)=>({type,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
const sprite=(key,part,x,y,w)=>{const d=WORLD_ATLASES[key][part];return {part,x,y,w,h:w*d.source[3]/d.source[2]};};
export function landmarkTerrain(key,legs,height,form,index){
 const pieces=[],shapes=[],bridges=[],rings=[];
 if(form==='mass'){
  // One enormous landmark houses the entire cutaway adventure.
  const finale=index%10===9;const part=key==='dino'?(finale?0:2):key==='food'?(finale?1:0):key==='neon'?(finale?1:0):finale?1:0;
  const d=WORLD_ATLASES[key][part],w=Math.min(976,(height-65)*d.source[2]/d.source[3]);const p=sprite(key,part,(1000-w)/2,30,w);pieces.push(p);
 }else for(const [i,leg]of legs.entries()){
  const [start,end,y]=leg,left=Math.min(start,end)-55,right=Math.max(start,end)+55,w=right-left;
  let parts=key==='neon'?[(i+index)%2,2]:key==='space'?[i&&index%3===0?2:i%2,1-i%2]:key==='food'?[i%2?2:index%3===1?1:0,index%3===2?2:1]:key==='sports'?[(i+index)%2,index%3===1?2:1-(i+index)%2]:[[0,2],[1,0],[2,1]][(index+i)%3];
  if(key==='food'&&index%10===0)parts=[i?2:0,1];
  const available=Math.min(385,height-y+125-40);
  if(w<450){const part=parts[0],ratio=WORLD_ATLASES[key][part].source[3]/WORLD_ATLASES[key][part].source[2],size=Math.min(w,available/ratio);pieces.push(sprite(key,part,(left+right-size)/2,y-Math.min(145,size*ratio*.43),size));}
  else for(let side=0;side<2;side++){
   const part=parts[side],ratio=WORLD_ATLASES[key][part].source[3]/WORLD_ATLASES[key][part].source[2];
   const size=Math.min((w-35)*.52,available/ratio),x=side?right-size:left;
   pieces.push(sprite(key,part,x,y-Math.min(150,size*ratio*.43),size));
  }
 }
 for(const p of pieces)shapes.push({type:1,points:WORLD_ATLASES[key][p.part].outline.map(([x,y])=>[p.x+x*p.w,p.y+y*p.h])});
 if(key==='space')for(const p of pieces.filter(p=>p.part===1)){
  const cx=p.x+p.w/2,cy=p.y+p.h*.69,rx=Math.min(p.w*.61,cx-12,988-cx),ry=p.h*.13;
  const points=[];for(let i=0;i<=64;i++){const a=i*Math.PI/32;points.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}for(let i=64;i>=0;i--){const a=i*Math.PI/32;points.push([cx+(rx-8)*Math.cos(a),cy+(ry-6)*Math.sin(a)]);}
  shapes.push({type:1,points});rings.push({cx,cy,rx,ry});
 }
 for(const [i,[a,z,y,jobs,transfer]] of legs.entries()){
  const left=Math.min(a,z)-55,right=Math.max(a,z)+55;
  // A narrow themed connector gives every silhouette a continuous interior route.
  // Deep excavation pads are reserved for routes that explicitly use a miner/digger.
  const depth=['dig','mine'].includes(transfer)?80:16;
  shapes.push(box(left,y,right-left,depth));bridges.push({x:left,y,w:right-left,h:depth});
 }
 return {pieces,shapes,bridges,rings};
}
