from pathlib import Path
p=Path('tests/expansion.test.js');s=p.read_text(encoding='utf-8').replace("test('new-level stars and current level survive profile and cloud merges'","test('archived expansion scores survive merges without resuming withdrawn levels'").replace('assert.equal(merged.currentLevel,44);','assert.equal(merged.currentLevel,0);');p.write_text(s,encoding='utf-8')
