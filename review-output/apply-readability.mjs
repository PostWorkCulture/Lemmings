import {readFileSync,writeFileSync} from 'node:fs';
let f='src/connected-art.js',s=readFileSync(f,'utf8');s="import {recessedBackdrop,readableTerrain} from './terrain-readability.js';\n"+s;
s=s.replace('connectedPaths,pathY}', 'connectedPaths,pathY,connectedObstacle}');
const a=s.indexOf('export function connectedBackground'),b=s.indexOf('export function paintConnectedTerrain');
s=s.slice(0,a)+`export function connectedBackground(l){
 const base=[[10,9,19],[10,16,25],[22,16,24],[13,24,23],[19,23,16],[17,25,21]][Math.floor(l.connectedStudy/10)];
 return recessedBackdrop(texture(l),l.height,base);
}
`+s.slice(b);
s=s.replace('}im.data.set([...col,255],p);}c.putImageData(im,0,0);}', `}im.data.set([...col,255],p);}
 const walls=CONNECTED_ROUTES[g.level.connectedStudy].walls.map(w=>connectedObstacle(g.level,'wall',w));
 readableTerrain(im,g,walls,base,light);c.putImageData(im,0,0);}`);
writeFileSync(f,s);
f='src/sweet-reboot-art.js';s=readFileSync(f,'utf8');s="import {recessedBackdrop,readableTerrain} from './terrain-readability.js';\n"+s;
s=s.replace(' }c.putImageData(im,0,0);', " }readableTerrain(im,g,SWEET_STUDIES[g.level.sweetReboot].walls.map(w=>sweetObstacle(g.level,'wall',w)),base,light);c.putImageData(im,0,0);");
const start=s.indexOf('export function sweetBackdrop');s=s.slice(0,start)+`export function sweetBackdrop(l){return recessedBackdrop(texture(l),l.height,[16,16,25]);}\n`;
writeFileSync(f,s);
f='src/connected-terrain.js';s=readFileSync(f,'utf8');s="import {stampBreakableObstacle} from './terrain-readability.js';\n"+s;s=s.replace("g.rect(x,y-37,18,51,1);", "stampBreakableObstacle(g,x,y);");writeFileSync(f,s);
f='src/sweet-reboot-terrain.js';s=readFileSync(f,'utf8');s="import {stampBreakableObstacle} from './terrain-readability.js';\n"+s;s=s.replace("for(let xx=x;xx<x+18;xx++){const floor=y;g.rect(xx,floor-37,1,52,1);}","stampBreakableObstacle(g,x,y);");writeFileSync(f,s);
