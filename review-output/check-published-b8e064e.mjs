import fs from 'node:fs/promises';
const root='https://postworkculture.github.io/Lemmings/';
const release='b8e064e';
for(const file of ['src/terrain-readability.js','src/connected-art.js','src/sweet-reboot-art.js','src/art.js','src/game.js','style.css']){
 const response=await fetch(root+file+'?release='+release);
 if(!response.ok)throw Error(`${file}: HTTP ${response.status}`);
 const remote=(await response.text()).replaceAll('\r\n','\n');
 const local=(await fs.readFile(file,'utf8')).replaceAll('\r\n','\n');
 if(remote!==local)throw Error('Published content mismatch: '+file);
}
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(root+'?release='+release,{waitUntil:'networkidle'});
 await page.locator('#start').click();
 await page.waitForFunction(()=>document.querySelector('#timer').textContent>='00:02');
 await page.locator('#pause').click();
 await page.locator('#pause-dialog').waitFor({state:'visible'});
 await page.locator('[data-close="pause-dialog"]').click();
 await page.locator('#levels-button').click();
 const levels=await page.locator('#level-list .level-card').count();
 if(levels!==100)throw Error('Expected 100 levels, got '+levels);
 await page.screenshot({path:'review-output/published-b8e064e.png'});
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({release,matchingProductionFiles:6,levels,startAndPause:'passed',browserErrors:errors}));
}finally{await browser.close();}
