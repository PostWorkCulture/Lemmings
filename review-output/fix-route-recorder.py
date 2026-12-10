from pathlib import Path
p=Path('scripts/check-creature-routes.mjs');s=p.read_text().replace("let src=readFileSync('src/creature-level-data.js','utf8');", "let src=readFileSync('src/creature-level-data.js','utf8').split('// Rescue-tested budgets')[0].trimEnd();");p.write_text(s)
