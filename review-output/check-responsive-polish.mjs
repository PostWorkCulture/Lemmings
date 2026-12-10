const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],results=[];
try{
 const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4174/world-playtest.html?level=0',{waitUntil:'networkidle'});
 const levels=await p.evaluate(async()=>{const {CAMPAIGN}=await import('/src/levels.js');return CAMPAIGN.map(l=>({id:l.id,height:l.height,vertical:l.scrollMode==='vertical'}));});
 for(const size of [{width:3440,height:1440},{width:1920,height:1080},{width:1440,height:900},{width:390,height:844}]){
  await p.setViewportSize(size);
  for(const l of levels){
   await p.locator('#level').selectOption(String(l.id));
   const shape=await p.evaluate(()=>{const v=document.querySelector('#viewport'),c=document.querySelector('#game'),r=c.getBoundingClientRect();return {vwidth:v.clientWidth,vheight:v.clientHeight,width:r.width,height:r.height,scrollX:v.scrollWidth>v.clientWidth+1,scrollY:v.scrollHeight>v.clientHeight+1,pageOverflow:document.documentElement.scrollWidth>innerWidth+1,fit:v.classList.contains('fit')};});
   if(Math.abs(shape.width-shape.vwidth)>1||shape.scrollX||shape.pageOverflow||(!l.vertical&&shape.scrollY)||(!l.vertical&&Math.abs(shape.height-(size.width<=700&&size.height>size.width?Math.min(shape.vheight,size.width*l.height/1000):shape.vheight))>1))throw Error(JSON.stringify({l,size,shape}));
  }
  results.push({size,levels:levels.length});
  await p.locator('#level').selectOption('31');await p.screenshot({path:`review-output/responsive-mountain-${size.width}.png`});
 }
 // Instrument the test page only: record the existing instance and assignment result.
 await p.evaluate(async()=>{const {Game}=await import('/src/engine.js');const step=Game.prototype.step,assign=Game.prototype.assign;Game.prototype.step=function(){window.qaGame=this;return step.call(this);};Game.prototype.assign=function(id,key){window.qaAssignment={id,key};return assign.call(this,id,key);};});
 for(const size of [{width:3440,height:1440},{width:390,height:844}]){
  await p.setViewportSize(size);await p.locator('#level').selectOption('0');await p.locator('#play').click();await p.waitForFunction(()=>window.qaGame?.units.length>0);await p.locator('#play').click();
  const click=await p.evaluate(()=>{const c=document.querySelector('#game'),r=c.getBoundingClientRect(),u=window.qaGame.units[0],s=Math.min(r.width/c.width,r.height/c.height);window.qaAssignment=null;return {id:u.id,x:r.left+u.x*r.width/c.width,y:r.top+u.y*r.height/c.height-11*s};});
  await p.mouse.click(click.x,click.y);const assigned=await p.evaluate(()=>window.qaAssignment);
  if(assigned?.id!==click.id)throw Error('Pointer assigned incorrect lemming '+JSON.stringify({size,click,assigned}));
 }
 // Main campaign UI also reaches both monitor edges, no outer horizontal scrolling.
 for(const size of [{width:3440,height:1440},{width:1920,height:1080},{width:390,height:844}]){
  await p.setViewportSize(size);await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
  const shape=await p.evaluate(()=>{const v=document.querySelector('#viewport'),c=document.querySelector('#game'),r=c.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,vwidth:v.clientWidth,vheight:v.clientHeight,scrollX:v.scrollWidth>v.clientWidth+1,scrollY:v.scrollHeight>v.clientHeight+1,pageOverflow:document.documentElement.scrollWidth>innerWidth+1};});
  if(shape.left!==0||shape.width!==size.width||shape.scrollX||shape.scrollY||shape.pageOverflow||Math.abs(shape.height-(size.width<=700&&size.height>size.width?Math.min(shape.vheight,size.width*470/1000):shape.vheight))>1)throw Error('Main sizing '+JSON.stringify({size,shape}));
  await p.screenshot({path:`review-output/responsive-main-${size.width}.png`});
 }
 if(errors.length)throw Error(JSON.stringify(errors));
 console.log(JSON.stringify({results,pointerChecks:2,mainChecks:3,errors}));
}finally{await browser.close();}
