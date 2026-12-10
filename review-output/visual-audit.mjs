import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE),b=await chromium.launch({channel:'msedge',headless:true});
const tag=process.argv[2]||'before',folder=`review-output/visual-${tag}`;await mkdir(folder,{recursive:true});
try{
 const p=await b.newPage({viewport:{width:1400,height:1000}});p.on('pageerror',e=>console.log('ERROR '+e.message));
 await p.goto('http://127.0.0.1:4174/ladder-review.html');
 await p.evaluate(async()=>{const {Game}=await import('./src/engine.js'),{CAMPAIGN}=await import('./src/levels.js'),art=await import('./src/art.js');window.audit={Game,CAMPAIGN,art,objects:await import('./src/object-art.js')};for(const l of CAMPAIGN){new Game(l.id);art.makeBackground(l.theme,l.height,l);}});
 await p.waitForLoadState('networkidle');await p.waitForTimeout(1500);
 for(let chapter=0;chapter<10;chapter++){
  if(process.argv[3]&&chapter!==Number(process.argv[3])-1)continue;
  const data=await p.evaluate(({chapter})=>{
   const {Game,CAMPAIGN,art,objects}=window.audit,contact=document.createElement('canvas');contact.width=1200;contact.height=1120;const cc=contact.getContext('2d');cc.fillStyle='#101616';cc.fillRect(0,0,1200,1120);const frames=[];
   for(let n=0;n<10;n++){const l=CAMPAIGN[chapter*10+n],g=new Game(l.id),terrain=document.createElement('canvas'),scene=document.createElement('canvas');terrain.width=scene.width=1000;terrain.height=scene.height=g.height;const c=scene.getContext('2d');c.drawImage(art.makeBackground(l.theme,g.height,l),0,0);art.renderTerrain(g,terrain);c.drawImage(terrain,0,0);objects.drawObjects(c,g);art.scenery(c,0,l,0,null,0,g);art.exitPortal(c,l,0,false);
    const x=n%2*600,y=Math.floor(n/2)*224;cc.fillStyle='#dae5de';cc.font='15px sans-serif';cc.fillText(`${l.campaignIndex+1}. ${l.name}`,x+15,y+21);cc.drawImage(scene,x+15,y+30,570,183);frames.push({id:l.id,index:l.campaignIndex+1,name:l.name,png:scene.toDataURL().split(',')[1]});
   }return {frames,contact:contact.toDataURL().split(',')[1]};
  },{chapter});
  for(const f of data.frames)await writeFile(`${folder}/${String(f.index).padStart(3,'0')}.png`,Buffer.from(f.png,'base64'));
  await writeFile(`${folder}/chapter-${chapter+1}.png`,Buffer.from(data.contact,'base64'));console.log(`Captured ${tag} chapter ${chapter+1}`);
 }
 // Real basher hole in level 11, shown alongside the untouched initial scene.
 const hole=await p.evaluate(async()=>{const {Game,CAMPAIGN,art,objects}=window.audit,{connectedObstacle}=await import('./src/connected-terrain.js'),{CONNECTED_ROUTES}=await import('./src/connected-levels.js');const g=new Game(CAMPAIGN[10].id),wall=connectedObstacle(g.level,'wall',CONNECTED_ROUTES[g.level.connectedStudy].walls[0]);g.spawned=g.level.total;g.units=[{id:0,x:wall.x-8,y:wall.y,dir:1,state:'walk',vy:0,jobTick:0}];g.assign(0,'bash');for(let i=0;i<150;i++)g.step();const terrain=document.createElement('canvas'),scene=document.createElement('canvas');terrain.width=scene.width=1000;terrain.height=scene.height=g.height;const c=scene.getContext('2d');c.drawImage(art.makeBackground(g.level.theme,g.height,g.level),0,0);art.renderTerrain(g,terrain);c.drawImage(terrain,0,0);objects.drawObjects(c,g);art.scenery(c,g.tick,g.level,g.spawned,g.lastSpawnTick,g.tick,g);for(const u of g.units)art.character(c,u.x,u.y,u.state,u.dir,g.tick,1,u);return {png:scene.toDataURL().split(',')[1],wall};});
 await writeFile(`${folder}/011-bashed.png`,Buffer.from(hole.png,'base64'));console.log(JSON.stringify({wall:{x:hole.wall.x,y:hole.wall.y}}));
}finally{await b.close();}
