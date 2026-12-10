const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1500,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/src/game.js',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+'\nwindow.__endingQA={game,start};\n'});});
 await page.goto('https://postworkculture.github.io/Lemmings/?release=f73054b',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.__endingQA);
 await page.evaluate(()=>{
  const g=window.__endingQA.game;
  g.level={...g.level,total:3,target:2,exitX:850,exitY:300,objects:[],slipperySlopes:[],oneWay:[],hazard:'void'};
  g.terrain.fill(0);g.rect(20,300,960,20,2);g.rect(100,200,20,100,2);g.rect(400,200,20,100,2);
  g.stock={};g.spawned=3;g.saved=1;g.units=[{id:0,x:250,y:300,dir:1,state:'block',vy:0,jobTick:0,steps:0}];g.remove({id:99,x:850,y:300,state:'exit'},true);
 });
 await page.locator('#start').click();
 await page.waitForFunction(()=>window.__endingQA.game.units[0]?.state==='stranded');
 await page.waitForFunction(()=>window.__endingQA.game.tick-window.__endingQA.game.units[0]?.strandedTick>=13);
 await page.screenshot({path:'review-output/live-stranded-facing.png'});
 await page.waitForFunction(()=>window.__endingQA.game.effects.some(e=>e.type==='burst'));
 await page.screenshot({path:'review-output/live-stranded-burst.png'});
 await page.waitForFunction(()=>window.__endingQA.game.result);
 const outcome=await page.evaluate(()=>{const g=window.__endingQA.game;return {saved:g.saved,lost:g.lost,result:g.result,bursts:g.effects.filter(e=>e.type==='burst').length}});
 if(outcome.saved!==2||outcome.lost!==1||outcome.result!=='win'||outcome.bursts!==1)throw Error(JSON.stringify(outcome));
 await page.locator('#restart').click();await page.locator('#confirm-restart').click();
 const reset=await page.evaluate(()=>({tick:window.__endingQA.game.tick,last:window.__endingQA.game.lastRescueTick,effects:window.__endingQA.game.effects.length}));
 if(reset.tick>60||reset.last!==null||reset.effects)throw Error('Restart failed');
 // A larger rendering strip makes the face and fragments inspectable at game scale and enlarged.
 await page.evaluate(async()=>{
  const {character}=await import('./src/art.js');const {drawSplats}=await import('./src/impact-effects.js');
  const strip=document.createElement('canvas');strip.id='poses';strip.width=1200;strip.height=260;document.body.prepend(strip);
  const c=document.querySelector('#poses').getContext('2d');c.fillStyle='#203032';c.fillRect(0,0,1200,260);c.font='18px sans-serif';c.fillStyle='#ddd';
  for(let i=0;i<6;i++){const age=[0,6,15,29,35,48][i],x=i*200+100;c.fillText(age<30?'Turning · '+age:'Burst · '+age,x-70,30);character(c,x,170,'stranded',1,age,4);if(age>=30){c.save();c.translate(x,140);c.scale(3,3);drawSplats(c,[{type:'burst',x:0,y:0,tick:30}],age);c.restore();}}
 });
 await page.locator('#poses').screenshot({path:'review-output/live-stranded-animation.png'});
 console.log(JSON.stringify({outcome,reset,errors}));if(errors.length)throw Error('Browser errors');
}finally{await browser.close();}
