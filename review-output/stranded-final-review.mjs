import {readFileSync,writeFileSync} from 'node:fs';
let f='src/stranded.js',s=readFileSync(f,'utf8');s=s.replace("['walk','block','attract','turn','run'].includes(skill)","['walk','run'].includes(skill)");s=s.replace("  if(skill==='explode'&&remaining===1)continue;", "  if(['block','attract','explode'].includes(skill)&&remaining===1)continue;");s=s.replace("game.events.length,game.saved", "game.events.length,JSON.stringify(game.stock),game.saved");s=s.replace('u.strandedTick=game.tick;u.strandedDir=u.dir;', 'u.strandedTick=game.tick;');writeFileSync(f,s);
f='src/original-worlds-review.js';s=readFileSync(f,'utf8');s="import {drawSplats} from './impact-effects.js';\n"+s;s=s.replace(" for(const u of g.units){if(['saved','lost'].includes(u.state))continue;", " drawSplats(c,g.effects,g.tick);\n for(const u of g.units){if(['saved','lost'].includes(u.state))continue;");writeFileSync(f,s);
f='tests/stranded.test.js';s=readFileSync(f,'utf8');s+=`
test('turners and another lemming with a blocker can still reroute a rescue',()=>{
 for(const [skill,count]of [['turn',1],['block',2],['attract',2]]){const g=scene({stock:{[skill]:1},count});advance(g,400);assert.ok(g.units.every(u=>u.state!=='stranded'));assert.equal(g.lost,0);}
});
`;writeFileSync(f,s);
