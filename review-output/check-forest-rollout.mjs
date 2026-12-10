import fs from 'node:fs/promises';const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);const b=await chromium.launch({channel:'msedge',headless:true});
try{const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await fs.mkdir('review-output/forest-rollout',{recursive:true});
await p.goto('http://127.0.0.1:4174/world-playtest.html?level=0');await p.evaluate(async()=>{await (await import('/src/forest-trees.js')).forestTreesReady;});
const forest=await p.evaluate(async()=>{const {CAMPAIGN}=await import('/src/levels.js');return CAMPAIGN.filter(l=>l.theme==='woodland').map(l=>({id:l.id,name:l.name,index:l.campaignIndex}));});
for(const l of forest){await p.locator('#level').selectOption(String(l.id));await p.evaluate(()=>new Promise(requestAnimationFrame));if(l.id===24){const url=await p.locator('#game').evaluate(c=>c.toDataURL());await fs.writeFile('review-output/forest-rollout/'+l.id+'.png',Buffer.from(url.split(',')[1],'base64'));}else await p.locator('#game').screenshot({path:'review-output/forest-rollout/'+l.id+'.png'});}
await fs.writeFile('review-output/pole-swatch.html','<!doctype html><meta charset="utf-8"><title>Pole animation check</title>');await p.goto('http://127.0.0.1:4174/review-output/pole-swatch.html');
const poleChecks=await p.evaluate(async()=>{
 const {character}=await import('/src/art.js');const c=document.createElement('canvas');c.width=1100;c.height=320;document.body.replaceChildren(c);document.body.style='margin:0;background:#11251e';const ctx=c.getContext('2d');ctx.fillStyle='#11251e';ctx.fillRect(0,0,c.width,c.height);
 const frames=[0,3,6,12,24,42];for(const [i,age]of frames.entries()){const x=90+i*180;ctx.strokeStyle='#a66b31';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,40);ctx.lineTo(x,290);ctx.stroke();character(ctx,x,250,'pole',i%2?-1:1,100+age,7,{poleStartTick:100,poleStartY:220});ctx.font='16px system-ui';ctx.fillStyle='white';ctx.fillText('Frame '+age,x-30,315);}
 const small=document.createElement('canvas');small.width=80;small.height=80;const cc=small.getContext('2d');
 const pixels=dir=>{cc.clearRect(0,0,80,80);character(cc,40,55,'pole',dir,120,1,{poleStartTick:100,poleStartY:20});return cc.getImageData(0,0,80,80).data;};
 const left=pixels(-1),right=pixels(1);let same=true;for(let i=0;i<left.length;i++)if(left[i]!==right[i])same=false;
 return {backFacingFromBothDirections:same};
});await p.locator('canvas').screenshot({path:'review-output/pole-slide-poses.png'});
const html='<html><body style="margin:0;background:#101a17;color:white;font:15px Segoe UI;display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:20px">'+forest.map(l=>'<div><p>'+String(l.index+1).padStart(2,'0')+' / '+l.name+'</p><img style="width:100%;height:310px;object-fit:contain" src="forest-rollout/'+l.id+'.png"></div>').join('')+'</body></html>';
await fs.writeFile('review-output/forest-rollout-sheet.html',html);await p.goto('http://127.0.0.1:4174/review-output/forest-rollout-sheet.html');await p.screenshot({path:'review-output/forest-rollout-sheet.png',fullPage:true});
console.log(JSON.stringify({maps:forest.length,poleChecks,errors}));if(errors.length||!poleChecks.backFacingFromBothDirections)process.exitCode=1;
}finally{await b.close();}