from pathlib import Path
p=Path('src/connected-art.js');s=p.read_text(encoding='utf-8').replace('connectedSourceMask,connectedCrossing}', 'connectedSourceMask,connectedCrossing,connectedPaths,pathY}')
start=s.index('export function connectedBackground(');end=s.index('export function paintConnectedTerrain',start)
s=s[:start]+'''export function connectedBackground(l){
 const t=texture(l),mask=initialConnectedMask(l.id),canvas=document.createElement('canvas');canvas.width=1000;canvas.height=l.height;const c=canvas.getContext('2d');c.fillStyle=['#0e0b1a','#0b101d','#18131b','#101c1c','#171b16','#101b18'][Math.floor(l.connectedStudy/10)];c.fillRect(0,0,1000,l.height);
 const im=c.getImageData(0,0,1000,l.height),gaps=CONNECTED_ROUTES[l.connectedStudy].gaps.map(g=>connectedCrossing(l,g)),creature=l.creature!==undefined;
 for(let i=0;i<mask.length;i++){const p=i*4,x=i%1000,y=Math.floor(i/1000);if(mask[i]||t.data[p+3]<=90)continue;
  const gap=gaps.find(g=>x>=g.x&&x<=g.right&&y>=g.y-30&&y<g.y+55);if(gap)continue;
  // Habitat chambers retain a softly shaded rear wall, not rectangular black scars.
  // The solid, bright floor is always drawn separately from this recessed surface.
  let amount=.3;if(creature){const floors=connectedPaths(l).map(path=>pathY(path,x)).filter(Number.isFinite);const above=Math.min(...floors.filter(v=>v>=y).map(v=>v-y));amount=above<42?.68+.26*Math.min(1,above/42):.94;}
  for(let k=0;k<3;k++)im.data[p+k]=im.data[p+k]*(1-amount)+t.data[p+k]*amount;
 }
 c.putImageData(im,0,0);return canvas;
}
''' + s[end:];p.write_text(s,encoding='utf-8')
p=Path('src/creature-level-data.js');s=p.read_text().replace('[[740,788,485]]','[[530,578,500]]');p.write_text(s)
