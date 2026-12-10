import {writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import('file:///C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs');
const b=await chromium.launch({channel:'msedge',headless:true});
try{const p=await b.newPage();await p.goto('http://127.0.0.1:4174/');await p.evaluate(async()=>{window.boundary={...await import('./src/engine.js'),...await import('./src/levels.js'),art:await import('./src/art.js'),objects:await import('./src/object-art.js')};});
await mkdir('review-output/boundary-polish',{recursive:true});
const result=await p.evaluate(()=>{const{Game,CAMPAIGN,art,objects}=window.boundary,out=[];for(const l of CAMPAIGN){const g=new Game(l.id),scene=document.createElement('canvas'),terrain=document.createElement('canvas');scene.width=terrain.width=1000;scene.height=terrain.height=g.height;const c=scene.getContext('2d');c.drawImage(art.makeBackground(l.theme,g.height,l),0,0);art.renderTerrain(g,terrain);c.drawImage(terrain,0,0);objects.drawObjects(c,g);art.scenery(c,0,l,0,null,0,g);art.exitPortal(c,l,0,false);out.push({n:l.campaignIndex+1,png:scene.toDataURL().split(',')[1]});}return out;});
for(const r of result)await writeFile('review-output/boundary-polish/'+String(r.n).padStart(2,'0')+'.png',Buffer.from(r.png,'base64'));console.log('Captured '+result.length+' maps');
}finally{await b.close();}
