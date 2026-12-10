import {readFileSync,writeFileSync} from 'node:fs';
let p='tests/puzzle-solutions.js',s=readFileSync(p,'utf8').replace('g.saved===19','g.saved===g.level.total-1');writeFileSync(p,s);
