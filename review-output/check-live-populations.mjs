const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1500,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 await page.goto('https://postworkculture.github.io/Lemmings/?release=090e96d',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.querySelector('#star-total')?.textContent==='10',{},{timeout:30000});
 const info=await page.locator('.level-info').innerText();
 const campaign=await page.evaluate(async()=>{
  const {CAMPAIGN}=await import('./src/levels.js');
  return {levels:CAMPAIGN.length,total:CAMPAIGN.reduce((n,l)=>n+l.total,0),min:Math.min(...CAMPAIGN.map(l=>l.total)),max:Math.max(...CAMPAIGN.map(l=>l.total)),first:{total:CAMPAIGN[0].total,target:CAMPAIGN[0].target,targetTime:CAMPAIGN[0].targetTime}};
 });
 if(campaign.levels!==100||campaign.total!==737||campaign.min!==5||campaign.max!==10)throw Error(JSON.stringify(campaign));
 if(!info.includes('01:20')||!(await page.locator('#target-count').innerText()).includes('8'))throw Error(info);
 await page.screenshot({path:'review-output/live-populations.png'});
 console.log(JSON.stringify({info,campaign,errors}));
 if(errors.length)throw Error('Browser errors');
}finally{await browser.close();}
