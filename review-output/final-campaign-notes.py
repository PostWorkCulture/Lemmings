from pathlib import Path
p=Path('src/game.js');s=p.read_text(encoding='utf-8').replace('// Fit terrain to the available width; expose navigation whenever its height overflows.','// Keep overlays aligned when a fitted map or vertical expedition is resized.');p.write_text(s,encoding='utf-8')
p=Path('README.md');s=p.read_text(encoding='utf-8').replace('Their painted terrain is the physical surface used by the simulation.','Each level has 10 lemmings. Their painted terrain is the physical surface used by the simulation. 27 maps fit on one screen; one expedition per world scrolls vertically, with no horizontal scrolling.');p.write_text(s,encoding='utf-8')
p=Path('terrain-quality-review.html')
if p.exists():
 Path('review-output/archived-terrain-quality-review.html').write_bytes(p.read_bytes())
 p.write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=original-worlds.html"><title>Lemmings terrain review</title><p><a href="original-worlds.html">Explore Forest, Mountain Rescue and Lava Land</a></p></html>',encoding='utf-8')
