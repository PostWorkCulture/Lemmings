from pathlib import Path

def edit(name,old,new):
 p=Path(name);s=p.read_text(encoding='utf-8');assert old in s,name+': missing';p.write_text(s.replace(old,new),encoding='utf-8')
edit('src/population-balance.js','export const POPULATION_VERSION=1;','export const POPULATION_VERSION=2;')
edit('src/population-balance.js','level.populationOriginal={total,target,targetTime};','level.populationOriginal={total,target,targetTime,stock:{...level.stock}};')
edit('src/population-balance.js','const before=level.populationOriginal?.total;if(!before||before===level.total)continue;','const before=progress.populationVersion===1?(level.populationPrevious?.total??level.total):level.populationOriginal?.total;if(!before||before===level.total)continue;')
p=Path('src/population-balance.js');s=p.read_text(encoding='utf-8');s+='''
export function restorePopulations(levels){
 for(const level of levels){
  level.populationPrevious={total:level.total,target:level.target,targetTime:level.targetTime};
  const original=level.populationOriginal;
  Object.assign(level,{total:original.total,target:original.target,targetTime:original.targetTime,stock:{...original.stock}});
 }
}
''';p.write_text(s,encoding='utf-8')
edit('src/levels.js','import {rebalancePopulations}', 'import {rebalancePopulations,restorePopulations}')
p=Path('src/levels.js');s=p.read_text(encoding='utf-8');s+='''
restorePopulations(CAMPAIGN);
// One vertical expedition per world; all other maps are framed on one screen.
const scrollingExpeditions=new Set([24,33,38]);
for(const level of CAMPAIGN)level.scrollMode=scrollingExpeditions.has(level.id)?'vertical':'none';
''';p.write_text(s,encoding='utf-8')
edit('src/player-store.js',"{best:read(SAVE_KEYS[0]),perfect:read(SAVE_KEYS[1]),stars:read(SAVE_KEYS[2]),currentLevel:read(SAVE_KEYS[3])},LEVELS)","{best:read(SAVE_KEYS[0]),perfect:read(SAVE_KEYS[1]),stars:read(SAVE_KEYS[2]),currentLevel:read(SAVE_KEYS[3]),populationVersion:Number(storage.getItem(marker))},LEVELS)")
edit('src/game.js',"$('#viewport').classList.add('tall-world');", "$('#viewport').classList.toggle('tall-world',game.level.scrollMode==='vertical');")
edit('src/game.js',"if(game.level.bottomEntry)$('#viewport').scrollTop", "if(game.level.bottomEntry&&game.level.scrollMode==='vertical')$('#viewport').scrollTop")
p=Path('style.css');s=p.read_text(encoding='utf-8');s+='''
/* Most journeys fit one screen. Only authored vertical expeditions scroll. */
.viewport{overflow-x:hidden;overflow-y:hidden;min-width:0}
.viewport:not(.tall-world)>canvas{width:100%;height:100%;object-fit:contain;touch-action:none}
.viewport.tall-world{overflow-x:hidden;overflow-y:auto}
.viewport.tall-world>canvas{width:100%;height:auto;object-fit:initial;touch-action:pan-y}
''';p.write_text(s,encoding='utf-8')
edit('src/world-playtest.js',"$('#viewport').scrollTop=0;", "$('#viewport').scrollTop=0;$('#viewport').classList.toggle('fit',g.level.scrollMode!=='vertical');$('#fit').hidden=g.level.scrollMode!=='vertical';$('#fit').textContent='Fit whole map';$('#fit').setAttribute('aria-pressed','false');")
edit('world-playtest.html','overflow:auto;overscroll-behavior:contain','overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain')
edit('world-playtest.html','#viewport.fit canvas{height:100%;object-fit:contain}', '#viewport.fit{overflow:hidden}#viewport.fit canvas{height:100%;object-fit:contain}')
edit('original-worlds.html','#canvas-wrap{max-height:680px;overflow:auto}', '#canvas-wrap{max-height:680px;overflow-x:hidden;overflow-y:auto}')
edit('original-worlds.html','#canvas-wrap.zoom canvas{min-width:1000px}', '#canvas-wrap.zoom canvas{width:100%;max-height:none}')
edit('src/original-worlds-review.js',"$('#canvas-wrap').scrollTop=0;renderNavigation();", "$('#canvas-wrap').scrollTop=0;$('#canvas-wrap').classList.remove('zoom');$('#canvas-wrap').classList.add('fit');$('#zoom').hidden=l.scrollMode!=='vertical';$('#zoom').setAttribute('aria-pressed','false');$('#zoom').textContent='Explore full size';renderNavigation();")
edit('index.html','<b id="star-total">10</b>','<b id="star-total">20</b>')
edit('index.html','<small id="target-count">/8</small>','<small id="target-count">/18</small>')
p=Path('docs/campaign-order.md');s=p.read_text(encoding='utf-8');s+='''
All 30 active levels release 20 lemmings with their original rescue targets, whole-party tool allowances and target times restored. Existing half-size results migrate once without erasing earned stars.

27 maps fit in the playable viewport. Only Moonlit Canopy (10), The Hidden Summit (19) and Up the Chimney (29) use vertical scrolling. No gameplay viewport supports horizontal scrolling.
''';p.write_text(s,encoding='utf-8')
