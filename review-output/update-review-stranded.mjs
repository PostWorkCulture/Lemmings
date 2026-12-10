import {readFileSync,writeFileSync} from 'node:fs';
const file='src/original-worlds-review.js';let s=readFileSync(file,'utf8');s=s.replaceAll('u.state,u.dir,g.tick',"u.state,u.dir,u.state==='stranded'?g.tick-u.strandedTick:g.tick");writeFileSync(file,s);
