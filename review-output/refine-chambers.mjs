import {readFileSync,writeFileSync} from 'node:fs';
let f='src/connected-terrain.js',s=readFileSync(f,'utf8');
s=s.replace("for(const field of fields)for(const [x,y] of field){const head=qs.some(q=>x>q.x-50&&x<q.right+50&&Math.abs(y-q.y)<35)?70:35;g.rect(x,y-head,1,head,0);g.rect(x,y,1,14,1);}",`for(const field of fields)for(const [x,y] of field){
  const fraction=(x-field[0][0])/Math.max(1,field.at(-1)[0]-field[0][0]);
  const arch=42+Math.round((l.creature===undefined?25:48)*Math.sin(Math.PI*fraction));
  const above=fields.filter(other=>other!==field).map(other=>pathY(other,x)).filter(py=>py!==null&&py<y-20);
  const room=Math.min(arch,...above.map(py=>y-py-18));
  const head=Math.max(35,qs.some(q=>x>q.x-50&&x<q.right+50&&Math.abs(y-q.y)<35)?Math.max(70,room):room);
  g.rect(x,y-head,1,head,0);g.rect(x,y,1,14,1);
 }
`);
writeFileSync(f,s);
f='src/connected-art.js';s=readFileSync(f,'utf8').replace("['#725239','#e9cf9d']","['#a45f34','#f2c080']").replace('[17,25,21]','[31,20,13]');writeFileSync(f,s);
