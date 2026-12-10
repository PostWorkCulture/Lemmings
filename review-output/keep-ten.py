from pathlib import Path
import subprocess
p=Path('src/population-balance.js');p.write_text(subprocess.check_output(['git','show','HEAD:src/population-balance.js']).decode('utf-8'),encoding='utf-8')
p=Path('src/levels.js');s=p.read_text(encoding='utf-8').replace('rebalancePopulations,restorePopulations','rebalancePopulations').replace('\nrestorePopulations(CAMPAIGN);','');p.write_text(s,encoding='utf-8')
p=Path('src/player-store.js');s=p.read_text(encoding='utf-8').replace(',populationVersion:Number(storage.getItem(marker))','');p.write_text(s,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('<b id="star-total">20</b>','<b id="star-total">10</b>').replace('<small id="target-count">/18</small>','<small id="target-count">/8</small>');p.write_text(s,encoding='utf-8')
p=Path('docs/campaign-order.md');s=p.read_text(encoding='utf-8').replace('All 30 active levels release 20 lemmings with their original rescue targets, whole-party tool allowances and target times restored. Existing half-size results migrate once without erasing earned stars.','All 30 active levels release 10 lemmings. Their existing rescue targets, useful tool allowances and target times are retained, together with existing player results.');p.write_text(s,encoding='utf-8')
