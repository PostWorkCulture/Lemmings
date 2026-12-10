import fs from 'node:fs/promises';import {execFileSync} from 'node:child_process';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4174/world-playtest.html?level=4');await p.evaluate(async()=>await (await import('/src/forest-trees.js')).forestTreesReady);
const result=await p.evaluate(async()=>{
 const {Game}=await import('/src/engine.js'),{renderTerrain}=await import('/src/art.js'),{playfieldPoint,syncPlayfieldScale,spriteHitDistance}=await import('/src/playfield-view.js');
 const g=new Game(4),cv=document.createElement('canvas');cv.width=1920;cv.height=944;const t=g.terrain.slice(),timings=[];
 for(let j=0;j<4;j++){if(j)g.rect(740+j*5,160,22,30+j*8,0);const start=performance.now();renderTerrain(g,cv,{width:1920,height:944});timings.push(performance.now()-start);}
 const display=document.querySelector('#game'),r=display.getBoundingClientRect(),point=playfieldPoint(display,r.left+r.width*.88,r.top+r.height*160/g.height),s=syncPlayfieldScale(display);
 const image=cv.toDataURL();
 const route=(await fetch('/src/original-rescue-routes.json').then(r=>r.json()))[4],run=new Game(4);let cursor=0,bad=[];
 for(let i=0;i<18000&&!run.result;i++){while(route.events[cursor]?.tick===run.tick){const e=route.events[cursor++],a=run.assign(e.id,e.skill);if(!a.ok)bad.push(a.message);}run.step();}
 return {timings,point,scale:s,route:{saved:run.saved,lost:run.lost,result:run.result,bad},image};
});await fs.writeFile('review-output/level5-excavation.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;
const sizes=[];for(const [width,height,dpr]of [[3440,1440,1],[1440,900,1],[390,844,1]]){await p.setViewportSize({width,height});await p.waitForTimeout(350);sizes.push(await p.locator('#game').evaluate(c=>({width:c.width,height:c.height,rect:c.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth>innerWidth})));await p.screenshot({path:`review-output/level5-${width}.png`});}
await p.setViewportSize({width:1920,height:1080});await p.locator('#play').click();await p.waitForTimeout(1200);await p.locator('#play').click();await p.screenshot({path:'review-output/level5-detail-playing.png'});await p.locator('#level').selectOption('10');await p.waitForTimeout(200);const away=await p.locator('#game').evaluate(c=>({w:c.width,h:c.height}));await p.locator('#level').selectOption('4');await p.waitForTimeout(200);
console.log(JSON.stringify({errors,result,sizes,away}));
// Capture the exact currently published renderer at the same window size.
for(const file of ['src/art.js','src/game.js','src/world-playtest.js','src/playfield-view.js']){const body=execFileSync('git',['show','HEAD:'+file],{encoding:'utf8'});await p.route('**/'+file,route=>route.fulfill({status:200,contentType:'text/javascript',body}));}
await p.reload();await p.evaluate(async()=>await (await import('/src/forest-trees.js')).forestTreesReady);await p.screenshot({path:'review-output/level5-before.png'});
}finally{await b.close();}
