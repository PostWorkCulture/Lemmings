const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const b=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4174/?preview=forest-trees',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{await (await import('/src/forest-trees.js')).forestTreesReady;});
 const placements=await p.evaluate(async()=>{const {Game}=await import('/src/engine.js'),{FOREST_TREE_STUDIES,forestTreePlacementClear}=await import('/src/forest-trees.js');const g=new Game(0);return FOREST_TREE_STUDIES.map(s=>({...s,clear:forestTreePlacementClear(s,(x,y)=>g.at(x,y))}));});
 await p.screenshot({path:'review-output/forest-trees-game.png'});
 await p.goto('http://127.0.0.1:4174/forest-tree-review.html');await p.waitForFunction(()=>document.body.dataset.ready==='true');await p.screenshot({path:'review-output/tree-studies-final.png',fullPage:true});
 console.log(JSON.stringify({placements,errors}));if(errors.length||placements.some(p=>!p.clear))process.exitCode=1;
}finally{await b.close();}