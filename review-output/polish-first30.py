from pathlib import Path
p=Path('src/engine.js');s=p.read_text(encoding='utf-8').replace("import {shapeConnected}","import {polishOriginalSilhouette} from './first30-polish.js';\nimport {shapeConnected}").replace('sculptOriginalTerrain(this);','sculptOriginalTerrain(this);polishOriginalSilhouette(this);');p.write_text(s,encoding='utf-8')
p=Path('src/landscape-art.js');s=p.read_text(encoding='utf-8')
s=s.replace('if(!solid(x,y)||[1,12,24,40]', 'if(halfWidth&&Array.from({length:9},(_,i)=>solid(x-halfWidth+i*halfWidth/4,y)).filter(Boolean).length<8)return false;\n if(!solid(x,y)||[1,12,24,40]')
a=s.index(" if(key==='woodland')for(const [x,y,w,h,type]");b=s.index(' // Local details anchored',a);s=s[:a]+" // Hard boundary trunks retain their bark; unsupported canopy stickers are omitted.\n"+s[b:]
s=s.replace("if(level.expansion&&placed.length>=2)continue;", "if((level.expansion||key==='woodland'||key==='alpine')&&placed.length>=2)continue;")
s=s.replace("Math.abs(o.x-px)<65&&Math.abs(o.y-y)<80", "Math.abs(o.x-px)<65&&y>=Math.min(o.y,o.top??o.y,o.bottom??o.y)-30&&y<=Math.max(o.y,o.top??o.y,o.bottom??o.y)+80")
s=s.replace("if(['woodland','treehouse','highland'].includes(key)){", "if(key==='woodland'){woodlandMotif(c,px,y,i);}\n  if(['treehouse','highland'].includes(key)){")
s+='''
function woodlandMotif(c,x,y,variant){
 c.save();c.translate(x,y);c.lineCap='round';
 // A few grounded fern fronds and a mushroom replace repetitive lollipop trees.
 for(let i=0;i<5;i++){const dx=(i-2)*9,dy=-13-Math.sin(i/4*Math.PI)*9;c.strokeStyle='#5e954b';c.lineWidth=1.7;c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(dx*.3,dy,dx,dy);c.stroke();for(let j=1;j<4;j++){const t=j/4;c.fillStyle=j%2?'#82b05f':'#407b42';ellipse(c,dx*t-3,dy*t,5,1.6,c.fillStyle);}}
 c.fillStyle='#d8c2a1';c.fillRect(20,-10,3,10);const cap=c.createLinearGradient(0,-19,0,-9);cap.addColorStop(0,variant%2?'#c39368':'#be7451');cap.addColorStop(1,'#69432f');ellipse(c,21,-11,9,6,cap);ellipse(c,18,-14,2,1,'#ead2a0');c.restore();
}
''';p.write_text(s,encoding='utf-8')
p=Path('src/object-art.js');s=p.read_text(encoding='utf-8');old="c.moveTo(o.x,o.y+12);c.lineTo(o.toX+o.w,o.toY+12);";new="for(const axle of [9,o.w-9]){c.moveTo(o.x+axle,o.y+12);c.lineTo(o.toX+axle,o.toY+12);}";assert old in s;s=s.replace(old,new);p.write_text(s,encoding='utf-8')
p=Path('src/sculpted-materials.js');s=p.read_text(encoding='utf-8');s=s.replace("const grit=(noise(x,y)-.5)*5", "const grit=(noise(x,y)-.5)*3")
s=s.replace("const value=painted[i*4+channel]*adjustment;base[i*3+channel]=base[i*3+channel]*.18+value*.82;", "const value=painted[i*4+channel]*adjustment,grainWeight=key==='woodland'?.28:.18;base[i*3+channel]=base[i*3+channel]*grainWeight+value*(1-grainWeight);")
s=s.replace("if(edge===1&&(bottom||left))", "if(key==='alpine'&&up>38){const seam=Math.sin(x*.012+y*.022+game.level.id*.7);if(seam>.97)rgb=mix(rgb,[195,231,237],.17);}\n  if(key==='woodland'&&up>16){const sheen=Math.sin(x*.023+y*.008+game.level.id);if(sheen>.6)rgb=mix(rgb,[202,140,73],(sheen-.6)*.15);}\n  if(edge===1&&(bottom||left))")
p.write_text(s,encoding='utf-8')
