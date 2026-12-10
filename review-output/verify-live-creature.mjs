const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 const errors=[]; const failures=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)failures.push({url:r.url(),status:r.status()});});
 const base='https://postworkculture.github.io/Lemmings/';
 await page.goto(base+'?release=0832b32',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#level-number')?.textContent.includes('100'));
 await page.locator('#levels-button').click();
 const menu=await page.locator('#level-list').innerText();
 const count=await page.locator('#level-number').innerText();
 if(!menu.includes('Creature Comfort'))throw Error('New chapter missing from live level menu');
 const campaign=await page.evaluate(async()=>{const {CAMPAIGN}=await import('./src/levels.js');return {count:CAMPAIGN.length,creature:CAMPAIGN.slice(10,20).map(l=>l.name)};});
 if(campaign.count!==100)throw Error('Wrong campaign size: '+campaign.count);
 await page.locator('#levels-dialog').screenshot({path:'review-output/live-creature-menu.png'});
 await page.goto(base+'original-worlds.html?release=0832b32#14',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#landscape')?.dataset.renderMilliseconds);
 const title=await page.locator('#title').innerText(); const chapter=await page.locator('#chapter').innerText();
 if(!title.includes('Feather Your Nest'))throw Error('Old review page: '+title);
 await page.screenshot({path:'review-output/live-creature-release.png',fullPage:true});
 console.log(JSON.stringify({count,campaign,title,chapter,errors,failures},null,2));
 if(errors.length||failures.length)process.exitCode=1;
}finally{await browser.close();}
