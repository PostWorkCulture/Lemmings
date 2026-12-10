const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const b=await chromium.launch({channel:'msedge',headless:true});const p=await b.newPage({viewport:{width:1600,height:1000}});
await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});await p.screenshot({path:'review-output/glitch-before-main.png'});
await p.goto('http://127.0.0.1:4174/original-worlds.html#1',{waitUntil:'networkidle'});await p.locator('#landscape').screenshot({path:'review-output/glitch-before-level1.png'});
await b.close();
