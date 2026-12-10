const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const b=await chromium.launch({channel:'msedge',headless:true});
try{
 const p=await b.newPage({viewport:{width:1440,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4174/ladder-review.html',{waitUntil:'networkidle'});
 await p.locator('#slow').click();
 await p.waitForFunction(()=>document.querySelector('#phase').textContent==='Climbing, hand over hand');
 await p.locator('#pause').click();
 await p.screenshot({path:'review-output/ladder-preview.png'});
 const pausedTick=await p.locator('#scene').getAttribute('data-tick');
 await p.waitForTimeout(250);if(await p.locator('#scene').getAttribute('data-tick')!==pausedTick)throw Error('Pause failed');
 await p.locator('#side').click();await p.locator('#slow').click();await p.locator('#pause').click();
 await p.waitForFunction(()=>document.querySelector('#phase').textContent==='Stepping off and walking on',null,{timeout:15000});
 await p.locator('#pause').click();await p.screenshot({path:'review-output/ladder-right-landing.png'});
 const movement=await p.evaluate(async()=>{
  const {Game}=await import('./src/engine.js');const cases=[];
  for(const id of [1,24]){const g=new Game(id),o=g.level.objects.find(o=>o.type==='ladder');g.spawned=g.level.total;const u={id:0,x:o.x-24*o.dir,y:o.y,dir:o.dir,state:'walk',vy:0,jobTick:0};g.units=[u];let entry,depart;
   for(let i=0;i<400;i++){g.step();if(entry===undefined&&u.state==='ladder')entry=g.tick;if(entry!==undefined&&u.state==='walk'){depart=g.tick;break;}}
   if(!entry||!depart||u.dir!==o.dir)throw Error('Incomplete ladder journey');cases.push({id,entry,depart,startTick:u.ladderStartTick,startY:u.ladderStartY,y:u.y,dir:u.dir});}
  return cases;
 });
 console.log(JSON.stringify({movement,errors}));if(errors.length)throw Error('Browser errors');
}finally{await b.close();}
