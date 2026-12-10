import {readFileSync,writeFileSync} from 'node:fs';
const f='src/art.js';let s=readFileSync(f,'utf8');
s=s.replace("r(side<0?-7:2,footY,5,3,edge);r(side<0?-6:3,footY,4,2,skin);", "r(side<0?-9:4,footY,5,3,edge);r(side<0?-8:5,footY,4,2,skin);");
s=s.replace("r(side<0?-9:5,handY+2,4,Math.max(3,-10-handY),edge);", "r(side<0?-11:7,handY+2,4,Math.max(3,-10-handY),edge);");
s=s.replace("r(side<0?-8:6,handY+3,2,Math.max(2,-11-handY),'#526fd7');", "r(side<0?-10:8,handY+3,2,Math.max(2,-11-handY),'#526fd7');");
s=s.replace("r(side<0?-8:5,handY+1,4,3,'#f3edda');", "r(side<0?-11:7,handY+1,4,3,'#f3edda');");
s=s.replace("r(side<0?-8:5,handY-1,4,3,skin);r(side<0?-7:6,handY-1,2,1,'#ffead0');", "r(side<0?-11:7,handY-1,4,3,skin);r(side<0?-10:8,handY-1,2,1,'#ffead0');");
writeFileSync(f,s);
