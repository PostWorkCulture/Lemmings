from pathlib import Path
p=Path('tests/terrain-rendering.html');s=p.read_text(encoding='utf-8');needle=' for(const [x,y,w,h,type]of';i=s.index(needle);s=s[:i]+''' // Every physical pixel above a hazard must have visible terrain, not an invisible route.
 let invisible=0;for(let i=0;i<mask.length;i++)if(mask[i]&&Math.floor(i/1000)<a.hazardY&&!first[i*4+3])invisible++;
 check(`${l.campaignIndex+1}. ${l.name}: all usable solid terrain is visible`,invisible===0);
'''+s[i:];p.write_text(s,encoding='utf-8')
