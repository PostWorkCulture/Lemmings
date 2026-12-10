from pathlib import Path
p=Path('src/connected-art.js');s=p.read_text().replace('});if(gap)continue;', "});if(gap&&!creature)continue;\n  if(gap){const z=Math.max(0,Math.min(1,(y-gap.y+30)/85)),shade=.17+.23*z;for(let k=0;k<3;k++)im.data[p+k]=t.data[p+k]*shade;continue;}")
p.write_text(s)
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('<a href="sweet-reboot.html">Sweet Worlds · 10 new levels</a>','<a href="original-worlds.html#11">Creature Comfort · 10 new habitats</a>');p.write_text(s,encoding='utf-8')
