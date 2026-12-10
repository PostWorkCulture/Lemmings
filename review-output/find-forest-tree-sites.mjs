import {writeFile} from 'node:fs/promises';const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);const b=await chromium.launch({channel:'msedge',headless:true});
try{const p=await b.newPage();await p.goto('http://127.0.0.1:4174/');const report=await p.evaluate(async()=>{
 const {CAMPAIGN,rocketHeight}=await import('/src/levels.js'),{Game}=await import('/src/engine.js'),{forestTreesReady,forestTreePlacementClear,FOREST_TREE_STUDIES}=await import('/src/forest-trees.js');await forestTreesReady;
 const out=[];
 for(const l of CAMPAIGN.filter(l=>l.theme==='woodland')){
 const g=new Game(l.id),rows=new Map();
 for(let x=80;x<=920;x+=20)for(let y=80;y<g.hazardY-35;y++){
  if(g.at(x,y)!==1||g.at(x,y-1))continue;
  const doors=[{x:l.exitX,y:l.exitY,h:65},...(l.entrances||[{x:l.spawnX,y:l.spawnY}]).map(e=>({x:e.x,y:rocketHeight(l,e),h:60})),{x:l.spawnX,y:l.spawnY,h:80}];
  for(const key of ['old-oak','silver-birch','weeping-willow']){
   for(const height of [170,145,120,100,80,64]){
    const spec={key,x,y,height};
    // Generous space around functional objects, doorways and the falling arrival lane.
    const half=key==='silver-birch'?height*.32:height*.47;
    const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const box={left:x-half-12,right:x+half+12,top:y-height-8,bottom:y+4};
    if(doors.some(d=>intersects(box,{left:d.x-55,right:d.x+55,top:d.y-d.h,bottom:d.y+25})))continue;
    if((l.objects||[]).some(o=>intersects(box,{left:o.x-35,right:o.x+(o.w||0)+35,top:Math.min(o.y,o.top??o.y,o.toY??o.y)-40,bottom:Math.max(o.y+(o.h||0),o.bottom??o.y,o.toY??o.y)+35})))continue;
    if(forestTreePlacementClear(spec,(a,b)=>g.at(a,b))){let k=y;const arr=rows.get(k)||[];arr.push(spec);rows.set(k,arr);break;}
   }
  }
 }
 out.push({id:l.id,name:l.name,rows:[...rows].map(([y,options])=>({y,options}))});
 }
 return out;
});await writeFile('review-output/forest-tree-candidates.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.map(r=>({id:r.id,name:r.name,rows:r.rows.map(z=>({y:z.y,options:z.options.filter(s=>s.key==='silver-birch').map(s=>s.x+':'+s.height)}))}))));}finally{await b.close();}