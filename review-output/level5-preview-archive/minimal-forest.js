import {withNaturalSprite} from './playfield-view.js';
import {forestTreePlacements,forestTreePlacementClear} from './forest-tree-data.js';

// Seven quiet environment colours. Rescue doors, lemmings and built steps keep
// their familiar gameplay colours and are the brightest things in the scene.
export const MINIMAL_FOREST=Object.freeze({
 sky:'#122925',earth:'#715d48',earthShade:'#5d4c3c',
 turf:'#89a96c',rim:'#b0c58b',foliage:'#395749',water:'#365c60'
});
const P=MINIMAL_FOREST;
const motionTick=t=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?0:t;
function shape(c,d,colour){c.fillStyle=colour;c.fill(new Path2D(d));}
export function minimalForestTrees(c,tick,level,terrainAt){
 // Two small silhouettes leave the gaps and landing ledges completely open.
 const trees=forestTreePlacements(level).filter(s=>s.key!=='weeping-willow');
 for(const [i,s] of trees.entries())if(forestTreePlacementClear(s,terrainAt))withNaturalSprite(c,s.x,s.y,()=>{
  c.save();c.translate(s.x,s.y+.3);const size=(i?62:76)/100;c.scale(size,size);
  const sway=Math.sin(motionTick(tick)*.008+i*2)*1.1;
  c.fillStyle=P.earth;c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-1,-7,-3,-41);c.lineTo(1,-68);c.lineTo(4,-41);c.quadraticCurveTo(3,-9,11,0);c.closePath();c.fill();
  c.strokeStyle=P.earth;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(-7,-39,-18+sway,-48);c.moveTo(1,-39);c.lineTo(17+sway,-59);c.stroke();
  c.translate(sway,-2);
  if(!i){
   shape(c,'M -25 -42 C -46 -37 -52 -58 -37 -67 C -43 -83 -26 -94 -14 -87 C -6 -105 17 -105 24 -88 C 43 -93 53 -76 42 -64 C 55 -49 33 -37 19 -45 C 5 -35 -9 -36 -25 -42 Z',P.foliage);
   shape(c,'M -36 -67 C -39 -82 -23 -91 -12 -84 C -4 -99 14 -98 21 -83 C 36 -88 45 -77 39 -66 C 22 -71 18 -56 1 -60 C -12 -55 -20 -68 -36 -67 Z',P.turf);
  }else{
   shape(c,'M -8 -40 C -32 -39 -37 -59 -22 -70 C -27 -83 -13 -94 -2 -102 C 8 -90 25 -88 22 -73 C 40 -57 24 -40 9 -43 Z',P.foliage);
   shape(c,'M -21 -70 C -22 -82 -12 -90 -2 -99 C 7 -87 24 -85 18 -73 C 7 -78 5 -62 -6 -66 C -12 -62 -16 -69 -21 -70 Z',P.turf);
  }
  c.restore();
 });
}
export function minimalForestAir(c,tick){
 // A single small bird stays high above every platform; no floating leaf confetti.
 const t=motionTick(tick),x=((t*.11+320)%1120)-60,y=39+Math.sin(t*.004)*3,flap=Math.sin(t*.08)*2;
 c.save();c.strokeStyle=P.foliage;c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(x-5,y-flap);c.quadraticCurveTo(x-2,y-2,x,y+1);c.quadraticCurveTo(x+2,y-2,x+5,y-flap);c.stroke();c.restore();
}
export function minimalForestWater(c,tick,height,depth=28){
 const surface=height-depth,t=motionTick(tick);c.save();c.fillStyle=P.water;c.fillRect(0,surface,1000,depth);
 // Low, restrained waves stay within the water's physical surface.
 c.strokeStyle=P.turf;c.lineWidth=.8;c.beginPath();
 for(let x=0;x<=1000;x+=4){const y=surface+1.4+Math.sin(x*.034-t*.025)*.6;if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();
 c.strokeStyle=P.foliage;c.lineWidth=1.4;
 for(let i=0;i<6;i++){const x=((i*189+t*.05)%1120)-60,y=surface+11+i%2*8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+15,y-1.5,x+32,y);c.stroke();}
 c.restore();
}
