import fs from 'node:fs/promises';
const root='https://postworkculture.github.io/Lemmings/',release='3efaa71';
for(const file of ['index.html','src/levels.js','src/game.js','src/player-store.js','style.css']){
 const response=await fetch(root+file+'?release='+release,{signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error(`${file}: HTTP ${response.status}`);
 const remote=(await response.text()).replaceAll('\r\n','\n'),local=(await fs.readFile(file,'utf8')).replaceAll('\r\n','\n');
 if(remote!==local)throw Error('Published content mismatch: '+file);
}
for(const file of ['sweet-reboot.html','connected-campaign.html']){
 const response=await fetch(root+file+'?release='+release,{signal:AbortSignal.timeout(20000)});
 if(!response.ok||!(await response.text()).includes('0;url=original-worlds.html'))throw Error('Archived gallery not redirected: '+file);
}
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE),browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(root+'?release='+release,{waitUntil:'networkidle'});
 const campaign=await page.evaluate(async()=>{const {CAMPAIGN,CHAPTERS}=await import('./src/levels.js');return {levels:CAMPAIGN.length,chapters:CHAPTERS.map(c=>c.name),tenEach:CAMPAIGN.every(l=>l.total===10),scrolling:CAMPAIGN.filter(l=>l.scrollMode==='vertical').map(l=>l.campaignIndex+1)};});
 if(campaign.levels!==30||!campaign.tenEach||campaign.scrolling.join(',')!=='10,19,29')throw Error('Wrong live campaign '+JSON.stringify(campaign));
 await page.locator('#start').click();await page.waitForFunction(()=>document.querySelector('#timer').textContent>='00:02');await page.locator('#pause').click();await page.locator('#pause-dialog').waitFor({state:'visible'});
 await page.locator('[data-close="pause-dialog"]').click();
 const viewport=await page.locator('#viewport').evaluate(v=>({x:v.scrollWidth>v.clientWidth+1,y:v.scrollHeight>v.clientHeight+1}));
 if(viewport.x||viewport.y)throw Error('Opening level should fit the screen');
 await page.locator('#levels-button').click();
 if(await page.locator('.level-card').count()!==30||await page.locator('.difficulty-heading').count()!==3)throw Error('Wrong public level menu');
 await page.screenshot({path:'review-output/published-three-worlds-menu.png'});
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({release,...campaign,matchingFiles:5,legacyRedirects:2,startAndPause:'passed',errors}));
}finally{await browser.close();}
