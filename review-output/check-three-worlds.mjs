import {CAMPAIGN} from '../src/levels.js';
import fs from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.addInitScript(({ids})=>{
  localStorage.setItem('lemmings-players-v1',JSON.stringify({active:'qa',players:[{id:'qa',name:'Preview player'}]}));
  localStorage.setItem('lemmings-player:v2:qa:lemmings-population-version','1');
  localStorage.setItem('lemmings-player:v2:qa:lemmings-stars-v1',JSON.stringify(Object.fromEntries(ids.map(id=>[id,{stars:3}]))));
 },{ids:CAMPAIGN.map(l=>l.id)});
 for(const l of CAMPAIGN){
  await page.goto('http://127.0.0.1:4174/?level='+l.id,{waitUntil:'networkidle'});
  if(await page.locator('#star-total').textContent()!=='10')throw Error('Population '+l.name);
  for(const size of [{width:1440,height:1000},{width:1024,height:768},{width:390,height:844}]){
   await page.setViewportSize(size);
   const result=await page.locator('#viewport').evaluate(v=>({vertical:v.classList.contains('tall-world'),overflowX:v.scrollWidth>v.clientWidth+1,overflowY:v.scrollHeight>v.clientHeight+1,cssX:getComputedStyle(v).overflowX,cssY:getComputedStyle(v).overflowY}));
   if(result.overflowX||result.cssX!=='hidden')throw Error('Horizontal scroll '+l.name+' '+JSON.stringify(result));
   if(result.vertical!==(l.scrollMode==='vertical'))throw Error('Wrong viewport '+l.name);
   if(!result.vertical&&result.overflowY)throw Error('Unwanted vertical scroll '+l.name);
   checks.push({level:l.campaignIndex+1,width:size.width,...result});
  }
  await page.setViewportSize({width:1440,height:1000});
  if([0,10,15,24,33,38].includes(l.id))await page.screenshot({path:`review-output/three-worlds-${l.id}.png`});
 }
 await page.locator('#levels-button').click();
 if(await page.locator('.level-card').count()!==30)throw Error('Level count');
 if(await page.locator('.difficulty-heading').count()!==3)throw Error('Chapter count');
 if(!(await page.locator('#campaign-stars').textContent()).includes('90 / 90'))throw Error('Star total');
 await page.screenshot({path:'review-output/three-worlds-menu.png'});
 await page.goto('http://127.0.0.1:4174/world-playtest.html?level=67',{waitUntil:'networkidle'});
 if(await page.locator('#level option').count()!==30||await page.locator('#level').inputValue()!=='0')throw Error('Archived practice level still selectable');
 await page.goto('http://127.0.0.1:4174/original-worlds.html#11',{waitUntil:'networkidle'});
 if(await page.locator('#chapters button').count()!==3)throw Error('Gallery chapters');
 if(!(await page.locator('#chapter').textContent()).includes('MOUNTAIN'))throw Error('Gallery numbering');
 await page.goto('http://127.0.0.1:4174/?level=0',{waitUntil:'networkidle'});
 await page.locator('#start').click();await page.waitForFunction(()=>document.querySelector('#timer').textContent>='00:02');await page.locator('#pause').click();await page.locator('#pause-dialog').waitFor({state:'visible'});
 await fs.writeFile('review-output/three-worlds-ui-results.json',JSON.stringify({checks,errors},null,2));
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({levels:30,playersPerLevel:10,viewportChecks:checks.length,verticalLevels:CAMPAIGN.filter(l=>l.scrollMode==='vertical').map(l=>l.campaignIndex+1),menuAndPractice:'passed',startAndPause:'passed',errors}));
}finally{await browser.close();}
