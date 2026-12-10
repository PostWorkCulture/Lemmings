import fs from 'node:fs/promises';import {createHash} from 'node:crypto';
const root='https://postworkculture.github.io/Lemmings/',release='c9425b5';
const files=['src/art.js','src/engine.js','src/landscape-art.js','src/forest-trees.js','src/forest-tree-data.js','src/objects.js','src/playfield-view.js','src/terrain-boundaries.js','src/terrain-finish.js','src/game.js','style.css','world-playtest.html'];
for(const file of files){const response=await fetch(root+file+'?release='+release,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(file+' HTTP '+response.status);const remote=(await response.text()).replaceAll('\r\n','\n'),local=(await fs.readFile(file,'utf8')).replaceAll('\r\n','\n');if(remote!==local)throw Error('Published file differs: '+file);}
for(const name of ['old-oak','silver-birch','weeping-willow']){const file='assets/forest-studies/'+name+'.png',r=await fetch(root+file+'?release='+release);if(!r.ok)throw Error(file+' HTTP '+r.status);const hash=data=>createHash('sha256').update(data).digest('hex');if(hash(Buffer.from(await r.arrayBuffer()))!==hash(await fs.readFile(file)))throw Error('Image mismatch: '+name);}
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE),browser=await chromium.launch({channel:'msedge',headless:true});
try{const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
await page.goto(root+'?release='+release,{waitUntil:'networkidle'});
const state=await page.evaluate(async()=>{
 const {CAMPAIGN}=await import('./src/levels.js'),{Game}=await import('./src/engine.js'),{forestTreePlacements,forestTreePlacementClear}=await import('./src/forest-tree-data.js');await(await import('./src/forest-trees.js')).forestTreesReady;
 const forest=CAMPAIGN.filter(l=>l.theme==='woodland').map(l=>{const g=new Game(l.id),trees=forestTreePlacements(l);return{id:l.id,trees:trees.length,clear:trees.every(s=>forestTreePlacementClear(s,(x,y)=>g.at(x,y)))};});
 const c=document.querySelector('#game').getBoundingClientRect();return {levels:CAMPAIGN.length,tenEach:CAMPAIGN.every(l=>l.total===10),scrolling:CAMPAIGN.filter(l=>l.scrollMode==='vertical').map(l=>l.campaignIndex+1),forest,width:c.width,screen:innerWidth};
});
if(state.levels!==30||!state.tenEach||state.scrolling.join(',')!=='10,19,29'||!state.forest.every(l=>l.clear)||state.forest.reduce((n,l)=>n+l.trees,0)!==28||state.width!==state.screen)throw Error(JSON.stringify(state));
await page.locator('#start').click();await page.waitForFunction(()=>document.querySelector('#timer').textContent>='00:02');await page.locator('#pause').click();await page.locator('#pause-dialog').waitFor({state:'visible'});await page.locator('[data-close="pause-dialog"]').click();await page.screenshot({path:'review-output/published-c9425b5.png'});
await page.goto(root+'world-playtest.html?level=22&release='+release,{waitUntil:'networkidle'});await page.evaluate(async()=>{await(await import('./src/forest-trees.js')).forestTreesReady;});await page.screenshot({path:'review-output/published-heartwood-trees.png'});
if(errors.length)throw Error(errors.join('\n'));console.log(JSON.stringify({release,matchingFiles:files.length,images:3,...state,startPause:'passed',errors}));
}finally{await browser.close();}
