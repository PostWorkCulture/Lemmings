from pathlib import Path
p=Path('tests/progress.test.js');s=p.read_text().replace("import {Game}","import {LEVELS} from '../src/levels.js';\nimport {Game}");p.write_text(s)
p=Path('src/object-art.js');s=p.read_text().replace("// Paired dark", "export const liftRails=o=>[9,o.w-9].map(axle=>({axle,from:[o.x+axle,o.y+12],to:[o.toX+axle,o.toY+12]}));\n// Paired dark").replace("for(const axle of [9,o.w-9]){c.moveTo(o.x+axle,o.y+12);c.lineTo(o.toX+axle,o.toY+12);}","for(const rail of liftRails(o)){c.moveTo(...rail.from);c.lineTo(...rail.to);}");p.write_text(s)
p=Path('docs/creature-comfort-prompts.json');import json;data=json.loads(p.read_text(encoding='utf-8-sig'));p.write_text(json.dumps([{k:v for k,v in e.items() if k!='path'} for e in data],indent=2))
