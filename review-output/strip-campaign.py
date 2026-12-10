from pathlib import Path

def edit(name, old, new):
 p=Path(name);s=p.read_text(encoding='utf-8');assert old in s,name+': missing target';p.write_text(s.replace(old,new),encoding='utf-8')

p=Path('src/levels.js')
s=p.read_text(encoding='utf-8')
s+='''
// Keep only worlds whose painted landforms are the physical terrain itself.
// Archived maps retain permanent save IDs for recovery, but never participate
// in selection, progression, star totals or the next-level sequence.
const activeThemes=new Set(['woodland','alpine','volcano']);
CAMPAIGN.splice(0,CAMPAIGN.length,...CAMPAIGN.filter(l=>activeThemes.has(l.theme)));
CHAPTERS.splice(0,CHAPTERS.length,...CHAPTERS.filter(c=>activeThemes.has(c.theme)));
CAMPAIGN.forEach((level,index)=>{level.campaignIndex=index;});
export const ARCHIVED_LEVEL_IDS=Object.freeze(LEVELS.filter(l=>!isCampaignLevel(l.id)).map(l=>l.id));
'''
p.write_text(s,encoding='utf-8')
edit('src/player-store.js',"import {LEVELS} from './levels.js';","import {LEVELS,isCampaignLevel} from './levels.js';")
edit('src/player-store.js','Number.isInteger(source.currentLevel)&&source.currentLevel>=0&&source.currentLevel<LEVELS.length','isCampaignLevel(source.currentLevel)')
edit('src/player-store.js','Number.isInteger(remote?.currentLevel)','isCampaignLevel(remote?.currentLevel)')
edit('index.html','1 / 100','1 / 30')
edit('index.html','One hundred little adventures.','Thirty little adventures.')
edit('index.html','Explore all 100 levels','Explore all 30 levels')
edit('index.html',' · <a href="original-worlds.html#11">Creature Comfort · 10 new habitats</a>','')
edit('new-levels.html','<h1>100 adventures</h1><p>Ten worlds, ten adventures each. Forest · Easy. Creature Comfort and Mountains · Medium. Sweet Worlds · Hard. Lava Land · Extreme.</p>','<h1>30 adventures</h1><p>Three worlds, ten adventures each. Freaky Forest · Easy. Mountain Rescue · Medium. Lava Land · Extreme.</p>')
edit('original-worlds.html','100 ADVENTURES','30 ADVENTURES')
edit('original-worlds.html','Connected landforms, clearer materials, and rescue routes checked across all ten worlds.','Explore Freaky Forest, Mountain Rescue and Lava Land. The visible landforms are the terrain you walk on, climb and dig through.')
edit('original-worlds.html','<a href="connected-campaign.html">Explore levels 51–100</a>','<a href="new-levels.html">Explore all 30 levels</a>')
edit('original-worlds.html','All 100 maps are playable, including Sweet Worlds and the five new worlds. The new game starts with fresh progress. The old Pick ’n’ Mix remains archived.','30 playable maps across three worlds. Existing progress in these worlds is retained.')
p=Path('scripts/build.mjs');s=p.read_text(encoding='utf-8');s=s.replace("// Publish the playable campaign and approved design galleries.","// Publish the three physical-terrain worlds and their current galleries.")
s=s.replace("'sweets-review.html', 'sweet-level-review.html', 'sweet-range-review.html', 'terrain-review.html', 'new-levels.html', 'connected-campaign.html', 'original-worlds.html', 'world-playtest.html', 'sweet-reboot.html'", "'terrain-review.html', 'new-levels.html', 'original-worlds.html', 'world-playtest.html'")
s=s.replace("await mkdir('dist/concepts', { recursive: true });\nawait cp('concepts/sweet-reboot', 'dist/concepts/sweet-reboot', { recursive: true });",'''// Old gallery bookmarks lead to the current campaign; source studies stay local.
for (const file of ['sweets-review.html','sweet-level-review.html','sweet-range-review.html','connected-campaign.html','sweet-reboot.html']) {
  await writeFile(`dist/${file}`, '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=original-worlds.html"><title>Lemmings adventures</title><p><a href="original-worlds.html">Explore the three worlds</a></p></html>');
}''')
p.write_text(s,encoding='utf-8')
p=Path('docs/campaign-order.md');p.write_text('''# Thirty-level campaign

The active campaign has three chapters of ten maps:

- Levels 1–10: Freaky Forest — Easy
- Levels 11–20: Mountain Rescue — Medium
- Levels 21–30: Lava Land — Extreme

Only these physical-terrain worlds are offered in the game, practice selector and terrain gallery. Creature Comfort, Sweet Worlds and the five illustrated expansion worlds are archived. Their sources and saved results remain recoverable, but their stars do not count towards active totals or unlocks. Old published gallery links redirect to the current terrain gallery.

Level IDs remain permanent storage keys. `CAMPAIGN` determines display order and `campaignIndex` determines displayed numbering. Never reorder `LEVELS` or renumber its IDs: local and cloud saves use those identities. Completed active maps remain replayable; new unlocks follow the reduced campaign order. A saved current level in an archived world falls back to the opening Forest level, without clearing results or player identities.

Visible terrain in the active worlds is rendered from the same material mask used by walking, climbing and excavation. Illustrated route-over-art maps must not be added back without a separate redesign and approval.
''',encoding='utf-8')
edit('README.md','Lemmings — twenty little adventures','Lemmings — thirty little adventures')
edit('README.md','A local browser puzzle game with twenty themed levels, original retro music, editable terrain and a compact skill bar.','A browser puzzle game with 30 levels across Freaky Forest, Mountain Rescue and Lava Land, original retro music, editable terrain and a compact skill bar.')
p=Path('README.md');s=p.read_text(encoding='utf-8');start=s.index('Twenty distinct worlds');end=s.index('## Controls',start);s=s[:start]+'''The campaign contains ten Forest levels (Easy), ten Mountain levels (Medium), and ten Lava levels (Extreme). Their painted terrain is the physical surface used by the simulation. Illustrated expansion maps are archived outside the active campaign. See [campaign order](docs/campaign-order.md).

Earn one star for meeting the rescue target, a second for saving everyone, and a third for saving everyone under the target time. Stars from active levels unlock the next two levels. Local and cloud player results retain their original save identities.

'''+s[end:];s=s.replace('1×/2×','1×/3×').replace('**Tips:** controls and optional, progressive puzzle hints.','**Tips:** optional hints for the current level. Skill instructions are available while paused.');p.write_text(s,encoding='utf-8')
