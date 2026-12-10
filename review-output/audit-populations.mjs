import {CAMPAIGN} from '../src/levels.js';import {readFileSync} from 'node:fs';
const routes=JSON.parse(readFileSync('src/original-rescue-routes.json'));
for(let ch=0;ch<10;ch++){console.log('\n'+CAMPAIGN[ch*10].chapter);for(const l of CAMPAIGN.slice(ch*10,ch*10+10)){const r=routes[l.id];console.log(JSON.stringify({id:l.id,n:l.campaignIndex+1,name:l.name,total:l.total,target:l.target,interval:l.interval,time:l.targetTime,float:l.stock.float,maxWorker:Math.max(...(r?.events||[]).filter(e=>!['float','climb','walk'].includes(e.skill)).map(e=>e.id)),seconds:r?.ticks/60}));}}
