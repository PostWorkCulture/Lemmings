from pathlib import Path

def edit(name,old,new):
 p=Path(name);s=p.read_text(encoding='utf-8');assert old in s,name+': missing';p.write_text(s.replace(old,new),encoding='utf-8')
p=Path('tests/campaign-order.test.js');p.write_text('''import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,CAMPAIGN,CHAPTERS,nextLevelId,isCampaignLevel,ARCHIVED_LEVEL_IDS} from '../src/levels.js';
import {isUnlocked,totalStars} from '../src/progress.js';
import {PlayerStore,mergeProgress} from '../src/player-store.js';

test('thirty physical-terrain maps form three ten-level chapters with permanent save IDs',()=>{
 assert.equal(CAMPAIGN.length,30);assert.equal(new Set(CAMPAIGN.map(l=>l.id)).size,30);
 assert.deepEqual(CHAPTERS.map(c=>[c.theme,c.difficulty]),[['woodland','Easy'],['alpine','Medium'],['volcano','Extreme']]);
 assert.deepEqual(CAMPAIGN.map(l=>l.id),[0,1,2,3,4,20,21,22,23,24,10,11,12,13,14,30,31,32,33,34,15,16,17,18,19,35,36,37,38,39]);
 for(const [i,l]of CAMPAIGN.entries()){
  assert.equal(l.campaignIndex,i);assert.equal(LEVELS[l.id],l);assert.equal(l.theme,CHAPTERS[Math.floor(i/10)].theme);
  assert.equal(nextLevelId(l.id),CAMPAIGN[i+1]?.id);assert.equal(l.total,10);
  assert.equal(l.connectedStudy,undefined);assert.equal(l.sweetReboot,undefined);assert.ok(!l.embeddedDoors);
 }
});
test('exactly ten percent are vertical expeditions, one per chapter',()=>{
 const scrolling=CAMPAIGN.filter(l=>l.scrollMode==='vertical');assert.equal(scrolling.length,CAMPAIGN.length/10);
 assert.deepEqual(scrolling.map(l=>l.id),[24,33,38]);assert.equal(new Set(scrolling.map(l=>l.theme)).size,3);
 assert.ok(CAMPAIGN.every(l=>['none','vertical'].includes(l.scrollMode)));
});
test('chapter boundaries unlock the next two displayed maps, not the next save IDs',()=>{
 for(const boundary of [10,20]){const records=Object.fromEntries(CAMPAIGN.slice(0,boundary).map(l=>[l.id,{stars:3}]));
 assert.ok(isUnlocked(CAMPAIGN[boundary].id,records));assert.ok(isUnlocked(CAMPAIGN[boundary+1].id,records));assert.equal(isUnlocked(CAMPAIGN[boundary+2].id,records),false);}
 assert.equal(totalStars(Object.fromEntries(CAMPAIGN.map(l=>[l.id,{stars:3}]))),90);
 assert.equal(nextLevelId(24),10);assert.equal(nextLevelId(34),15);assert.equal(nextLevelId(39),undefined);
});
test('completed active maps remain replayable after moving to a later chapter',()=>{
 assert.ok(isUnlocked(15,{15:{stars:2}}));assert.equal(LEVELS[15].campaignIndex,20);
});
test('archived worlds cannot count stars, unlock or interrupt the active campaign',()=>{
 assert.equal(ARCHIVED_LEVEL_IDS.length,80);
 const records=Object.fromEntries(ARCHIVED_LEVEL_IDS.map(id=>[id,{stars:3}]));assert.equal(totalStars(records),0);
 for(const id of ARCHIVED_LEVEL_IDS){assert.equal(isCampaignLevel(id),false);assert.equal(isUnlocked(id,records),false);assert.equal(nextLevelId(id),undefined);}
 assert.equal(isUnlocked(10,records),false);assert.equal(isUnlocked(15,records),false);
});
test('archived current levels fall back safely without erasing player results',()=>{
 for(const id of [5,50,67,109]){
  const merged=mergeProgress({}, {currentLevel:id,stars:{[id]:{stars:3},15:{stars:2}}});
  assert.equal(merged.currentLevel,0);assert.equal(merged.stars[id].stars,3);assert.equal(merged.stars[15].stars,2);
 }
 const values=new Map();const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const store=new PlayerStore(storage,()=> 'existing');store.player.name='Existing player';store.setItem('lemmings-current-level','67');store.setItem('lemmings-stars-v1',JSON.stringify({67:{stars:3},15:{stars:2}}));
 assert.equal(store.snapshot().currentLevel,0);assert.equal(store.snapshot().stars[15].stars,2);assert.equal(store.player.name,'Existing player');
 const fresh=new PlayerStore({getItem:()=>null,setItem:()=>{}},()=> 'fresh');
 assert.equal(fresh.merge({campaignVersion:2,populationVersion:1,currentLevel:67,stars:{67:{stars:3}}}).currentLevel,0);
});
''',encoding='utf-8')
edit('tests/adventure.test.js',"test('ten landscape chapters provide valid skills',()=>{assert.equal(CHAPTERS.length,10)","test('three landscape chapters provide valid skills',()=>{assert.equal(CHAPTERS.length,3)")
edit('tests/difficulty.test.js',"'ten clearly labelled chapters contain ten maps each'","'three clearly labelled chapters contain ten maps each'")
edit('tests/difficulty.test.js',"['Easy','Medium','Medium','Hard','Extreme','Hard','Hard','Medium','Hard','Extreme']","['Easy','Medium','Extreme']")
edit('tests/chapters.test.js',"['Freaky Forest','Creature Comfort','Mountain Rescue','Sweet Worlds','Lava Land','Neon Nights','Cosmic Chaos','Food Fight','Stadium Scramble','Dino Disaster']","['Freaky Forest','Mountain Rescue','Lava Land']")
edit('tests/chapters.test.js',"test('Creature Comfort replaces Dunes while mountain levels retain snow'","test('illustrated worlds are withdrawn while mountain levels retain snow'")
edit('tests/chapters.test.js',"CAMPAIGN.slice(10,20).every(l=>l.creature!==undefined)","CAMPAIGN.slice(10,20).every(l=>l.theme==='alpine')")
edit('tests/connected-campaign.test.js',"test('all fifty expansion maps have distinct collision landscapes and five complete chapters',()=>{const maps=CAMPAIGN.slice(50);", "test('archived expansion sources retain their identities outside the campaign',()=>{const maps=LEVELS.slice(60,110);assert.ok(maps.every(l=>!CAMPAIGN.includes(l)));")
edit('tests/connected-campaign.test.js',"CAMPAIGN.at(-1).name,'Brontosaurus Bend'","maps.at(-1).name,'Brontosaurus Bend'")
p=Path('tests/first30-quality.test.js');s=p.read_text(encoding='utf-8');start=s.index("test('Creature Comfort replaces");end=s.index('\n',start);s=s[:start]+"test('Creature Comfort sources are recoverable but absent from the active campaign',()=>{assert.equal(CAMPAIGN.length,30);assert.ok(CREATURE_IDS.every(id=>!CAMPAIGN.some(l=>l.id===id)));assert.ok(CREATURE_IDS.every(id=>LEVELS[id].theme==='creature'));assert.equal(new Set(CREATURE_IDS.map(id=>createHash('sha256').update(new Game(id).terrain).digest('hex'))).size,10);});"+s[end:];p.write_text(s,encoding='utf-8')
edit('tests/population-balance.test.js','),737);', '),300);')
edit('tests/population-balance.test.js','),1430);', '),600);')
edit('tests/population-balance.test.js','assert.ok(isUnlocked(5,next.stars));','assert.equal(isUnlocked(5,next.stars),false);assert.ok(isUnlocked(1,next.stars));')
edit('tests/sweet-reboot.test.js',"assert.ok(CAMPAIGN.slice(30,40).every(l=>l.id>=50));","assert.ok(CAMPAIGN.every(l=>l.sweetReboot===undefined));")
edit('tests/original-rework.test.js',"the hundred active campaign and archived review demonstrations", "the active campaign and archived review demonstrations")
