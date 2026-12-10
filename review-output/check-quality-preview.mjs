const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const b=await chromium.launch({channel:'msedge',headless:true});
try{
 const p=await b.newPage({viewport:{width:1440,height:1080}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await p.goto('http://127.0.0.1:4174/terrain-quality-review.html?level=11',{waitUntil:'networkidle'});
 if(await p.locator('#level option').count()!==100)throw Error('Missing levels');
 await p.locator('#updated').click();await p.screenshot({path:'review-output/quality-preview.png'});
 await p.locator('#excavated').click();await p.waitForLoadState('networkidle');
 if(!(await p.locator('#after').getAttribute('src')).endsWith('011-bashed.png'))throw Error('Excavation comparison missing');
 await p.locator('#old').click();if(await p.locator('#split').inputValue()!=='100')throw Error('Before button failed');
 for(let i=0;i<100;i++){await p.locator('#level').selectOption(String(i));await p.waitForFunction(()=>['before','after'].every(id=>{const im=document.getElementById(id);return im.complete&&im.naturalWidth===1000;}));}
 await p.locator('#level').selectOption('10');await p.locator('#updated').click();
 await p.setViewportSize({width:390,height:844});await p.screenshot({path:'review-output/quality-preview-mobile.png'});
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)throw Error('Mobile overflow');
 await p.setViewportSize({width:1440,height:1080});await p.locator('#play').click();await p.waitForLoadState('networkidle');
 if(new URL(p.url()).searchParams.get('level')!=='5')throw Error('Wrong playable level');
 await p.locator('#play').click();await p.waitForTimeout(4000);await p.locator('#play').click();await p.screenshot({path:'review-output/level11-playable.png'});
 console.log(JSON.stringify({levels:100,beforeAfterImages:200,excavation:true,mobileOverflow:overflow,playable:p.url(),errors}));
 if(errors.length)throw Error('Preview browser errors');
}finally{await b.close();}
