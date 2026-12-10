const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);const b=await chromium.launch({channel:'msedge',headless:true});
try{const p=await b.newPage({viewport:{width:1920,height:1080}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4174/?preview=forest-trees');
const checks=await p.evaluate(async()=>{
 const {forestTreesReady,FOREST_TREE_STUDIES,drawForestTree,forestTreePlacementClear}=await import('/src/forest-trees.js');await forestTreesReady;
 const {Game}=await import('/src/engine.js'),g=new Game(0);
 return FOREST_TREE_STUDIES.map(s=>{
  const c=document.createElement('canvas');c.width=420;c.height=420;const ctx=c.getContext('2d',{willReadFrequently:true});
  drawForestTree(ctx,s.key,210,360,260,0);const a=ctx.getImageData(0,0,420,420).data;ctx.clearRect(0,0,420,420);drawForestTree(ctx,s.key,210,360,260,3.2);const b=ctx.getImageData(0,0,420,420).data;
  let changes=0,rootChanges=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i]){changes++;if(Math.floor(i/4/420)>=326)rootChanges++;}
  return {tree:s.key,moving:changes>200,rootFixed:rootChanges===0,placed:forestTreePlacementClear(s,(x,y)=>g.at(x,y)),removedWithoutGround:!forestTreePlacementClear(s,()=>0)};
 });
});
await p.goto('http://127.0.0.1:4174/forest-tree-review.html');await p.waitForFunction(()=>document.body.dataset.ready==='true');await p.locator('[data-choose="silver-birch"]').click();const chosen=await p.locator('#context-name').textContent();await p.locator('#motion').click();const paused=await p.locator('#motion').getAttribute('aria-pressed')==='false';const text=await p.locator('body').innerText();
await p.setViewportSize({width:390,height:844});const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const ok=checks.every(c=>c.moving&&c.rootFixed&&c.placed&&c.removedWithoutGround)&&chosen==='Silver birch'&&paused&&!overflow&&!errors.length&&!text.includes('â');
console.log(JSON.stringify({checks,chosen,paused,overflow,errors,ok}));if(!ok)process.exitCode=1;
}finally{await b.close();}