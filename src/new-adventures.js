import {WORLD_ATLASES} from './world-atlas-data.js';
import {landmarkTerrain} from './landmark-terrain.js';
// Five new destinations. These palettes keep the paths brighter than their quiet skies.
export const NEW_WORLDS=[
 {key:'neon',world:'Neon Nights',difficulty:'Hard',tagline:'Tunnel through giant arcade circuits. Bridge the breaks in the neon.',sky:['#141321','#282037'],earth:['#80615b','#936d61','#af8770','#614750','#cda989'],grass:['#f3dfb4','#d9c39b','#bda179'],water:'#34253e',hazard:'void',stone:['#474956','#62616b','#8c8990','#363642']},
 {key:'space',world:'Cosmic Chaos',difficulty:'Hard',tagline:'Excavate moons, cross the rings and glide between stranded spacecraft.',sky:['#101e24','#20353a'],earth:['#8c683c','#aa8048','#c19a5b','#6d4e32','#dbb879'],grass:['#f5d794','#d9b16d','#9b7948'],water:'#2e4b4c',hazard:'void',stone:['#45535b','#5c6a70','#899b9f','#303c42']},
 {key:'food',world:'Food Fight',difficulty:'Hard',tagline:'Dig through burger layers and carve a route through enormous cheese.',sky:['#0d242d','#173e46'],earth:['#965a75','#b47786','#cb93a0','#79445f','#e5b2b4'],grass:['#f4d1bf','#dca8a6','#a67288'],water:'#522633',hazard:'void',stone:['#596c7b','#758798','#a1b8bf','#3b4f62']},
 {key:'sports',world:'Stadium Scramble',difficulty:'Hard',tagline:'Turn giant footballs, basketballs and sports equipment into a rescue route.',sky:['#20344d','#426078'],earth:['#adab9c','#ceccbc','#e2ded0','#8f918b','#efeddf'],grass:['#fff1ca','#e2d0aa','#b9b394'],water:'#31465f',hazard:'void',stone:['#646c88','#7b879e','#a8b8cb','#454d68']},
 {key:'dino',world:'Dino Disaster',difficulty:'Extreme',tagline:'Explore colossal fossils, crack the eggs and escape the amber caverns.',sky:['#0c1022','#241d39'],earth:['#6a6086','#85729d','#a08bb4','#514663','#bfa1c8'],grass:['#ddc7e1','#b69bc7','#856d9a'],water:'#222440',hazard:'void',stone:['#3d596b','#577a8a','#87bdc5','#283e51']}
];
const b=(x,y,w,h,type=1)=>({type,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
// Each itinerary is authored independently: endpoints, elevations, obstacles and transfers.
// A leg is [start,finish,floor,[skill,x,width]..., transfer].
const PLANS=[
 ['Circuit Breakers',820,[[105,870,260,[['bash',280,80],['platform',560,65]]],[870,150,620,[['bash',620,90],['build',350,65]]]],'books',20],
 ['Climb the Equaliser',1080,[[110,345,890,[['bash',220,50]]],[345,870,590,[['build',530,70]]],[870,160,280,[['bash',600,85],['platform',350,60]]]],'stacks',15],
 ['Five Pixels from Home',620,[[880,160,340,[['bash',690,75],['platform',410,65]]]],'scroll',5],
 ['The Neon Switchback',760,[], 'fence',10],
 ['Across the Blackout',900,[], 'glide',10],
 ['Inside the Arcade',1130,[[120,875,270,[['bash',330,100],['platform',630,65]]],[875,180,585,[['platform',690,65],['bash',430,100]]],[180,855,940,[['bash',340,70],['build',610,70]]]],'mass',20],
 ['Bass Drop',870,[[870,560,230,[['bash',725,70]],'dig'],[560,140,375,[['platform',390,65]]],[140,850,670,[['bash',310,65],['platform',610,65]]]],'books',10],
 ['Crossfade Crossing',950,[[110,850,250,[['ferry',330,150],['bash',620,70]]],[850,160,710,[['bash',580,80],['build',350,60]]]],'scroll',15],
 ['The Light-loop Detour',1150,[[875,150,250,[['bash',650,85],['platform',360,65]],'portal'],[150,850,940,[['build',360,65],['bash',650,75]]],[850,185,580,[['bash',630,75],['platform',370,65]]]],'stacks',20],
 ['Last Life at Midnight',1250,[[120,360,1060,[['bash',245,60]]],[360,870,790,[['platform',565,65]]],[870,175,510,[['bash',670,90],['build',420,60]]],[175,850,230,[['bash',360,70],['platform',630,65]]]],'mass',20],
 ['The Pocket Planet',860,[[110,850,240,[['ferry',310,150],['bash',630,70]]],[850,160,655,[['build',625,65],['bash',390,70]]]],'gears',20],
 ['Five on the Far Side',610,[[125,865,310,[['platform',315,65],['bash',620,65]]]],'clock',5],
 ['Saturn Stairway',1040,[[880,620,860,[['bash',750,60]]],[620,160,580,[['platform',430,65]]],[160,860,265,[['bash',360,75],['build',650,65]]]],'gears',15],
 ['A Tunnel to the Stars',760,[], 'fence',10],
 ['Between Two Moons',900,[], 'glide',10],
 ['Heart of the Moon',1160,[[100,875,260,[['bash',230,85],['platform',510,65]]],[875,180,600,[['bash',660,100],['build',430,65]]],[180,850,965,[['platform',390,65],['bash',650,90]]]],'mass',20],
 ['The Orbit Elevator',1050,[[120,360,870,[['bash',240,55]]],[360,860,570,[['platform',540,65]]],[860,160,245,[['bash',640,80],['platform',350,65]]]],'clock',10],
 ['Meteor Miners',860,[[870,555,230,[['bash',735,70]],'mine'],[485,135,370,[['platform',325,65]]],[135,865,650,[['bash',330,70],['build',620,65]]]],'gears',15],
 ['The Wormhole Route',1100,[[880,150,230,[['bash',695,90],['platform',410,65]],'portal'],[150,850,910,[['bash',330,75],['build',610,65]]],[850,200,550,[['platform',650,65],['bash',430,80]]]],'clock',20],
 ['Escape Velocity',1280,[[110,365,1090,[['bash',240,65]]],[365,875,815,[['platform',570,65]]],[875,180,520,[['bash',690,90],['build',445,65]]],[180,850,220,[['bash',350,70],['platform',620,65]]]],'mass',20],
 ['The Big Cheese',880,[[120,875,270,[['bash',285,85],['build',560,65]]],[875,170,670,[['platform',650,65],['bash',390,80]]]],'shell',15],
 ['Five in a Pickle',650,[[875,155,330,[['bash',690,75],['platform',400,65]]]],'shell',5],
 ['The Pizza Ascent',1090,[[115,360,905,[['bash',235,60]]],[360,870,600,[['build',540,65]]],[870,180,280,[['bash',660,85],['platform',405,65]]]],'reef',20],
 ['Cheddar Switchback',760,[], 'fence',10],
 ['Flying Takeaway',900,[], 'glide',10],
 ['The Triple-decker',1180,[[115,870,270,[['bash',280,90],['platform',560,65]]],[870,180,610,[['platform',660,65],['bash',430,100]]],[180,850,970,[['bash',350,85],['build',640,65]]]],'mass',20],
 ['Lettuce Go Up',1020,[[870,610,860,[['bash',740,60]]],[610,140,560,[['platform',420,65]]],[140,850,240,[['bash',325,75],['build',610,65]]]],'shell',10],
 ['Under the Sesame',910,[[880,560,245,[['bash',745,70]],'dig'],[560,145,395,[['platform',395,65]]],[145,860,705,[['bash',340,70],['build',630,65]]]],'reef',15],
 ['The Secret Sauce Route',1100,[[120,865,245,[['bash',315,75],['platform',580,65]],'portal'],[865,150,915,[['bash',645,95],['build',365,65]]],[150,850,565,[['platform',340,65],['bash',600,80]]]],'shell',20],
 ['The Midnight Feast',1320,[[125,365,1130,[['bash',245,60]]],[365,875,825,[['build',570,65]]],[875,165,520,[['bash',680,95],['platform',410,65]]],[165,860,220,[['bash',330,85],['platform',640,65]]]],'mass',20],
 ['Extra Time',840,[[100,870,240,[['platform',315,65],['bash',605,75]]],[870,155,640,[['bash',640,80],['build',380,65]]]],'envelopes',15],
 ['Five-a-side',590,[[120,855,300,[['bash',300,80],['platform',585,65]]]],'envelopes',5],
 ['The Away-leg Detour',1140,[[880,160,250,[['bash',680,85],['platform',405,65]],'portal'],[160,850,945,[['build',370,65],['bash',635,80]]],[850,185,580,[['bash',640,75],['platform',380,65]]]],'paper',20],
 ['Up the Touchline',760,[], 'fence',10],
 ['The Long Jump',900,[], 'glide',10],
 ['Inside the Match Ball',1190,[[110,875,270,[['bash',290,90],['platform',550,65]]],[875,175,620,[['platform',665,65],['bash',430,100]]],[175,855,990,[['bash',365,75],['build',655,65]]]],'mass',20],
 ['The Podium Climb',1050,[[115,365,870,[['bash',235,60]]],[365,875,575,[['platform',550,65]]],[875,170,245,[['bash',660,85],['build',420,65]]]],'envelopes',15],
 ['Digging for the Cup',900,[[875,565,235,[['bash',740,70]],'mine'],[495,135,375,[['platform',330,65]]],[135,855,690,[['bash',330,75],['build',615,65]]]],'paper',10],
 ['The Shuttle Crossing',960,[[110,875,255,[['ferry',325,150],['bash',625,80]]],[875,160,740,[['platform',655,65],['bash',415,85]]]],'envelopes',20],
 ['The Final Whistle',1300,[[115,370,1110,[['bash',245,65]]],[370,875,820,[['platform',570,65]]],[875,180,520,[['bash',675,95],['build',435,65]]],[180,855,220,[['bash',360,80],['platform',640,65]]]],'mass',20],
 ['Jurassic Jawbreak',900,[[120,870,260,[['bash',300,85],['platform',575,65]]],[870,155,695,[['build',640,65],['bash',385,85]]]],'moon',20],
 ['Five Fossil Finders',650,[[880,140,330,[['bash',690,100],['build',400,65]]]],'asteroids',5],
 ['The Amber Detour',1160,[[880,155,245,[['bash',680,95],['platform',400,65]],'portal'],[155,850,970,[['bash',340,85],['build',610,65]]],[850,180,575,[['platform',650,65],['bash',410,85]]]],'moon',20],
 ['The Fossil Stair',760,[], 'fence',10],
 ['Flight of the Pterosaur',900,[], 'glide',10],
 ['The Amber Labyrinth',1200,[[110,875,270,[['bash',270,100],['platform',565,65]]],[875,175,625,[['platform',660,65],['bash',415,100]]],[175,855,990,[['bash',350,85],['build',640,65]]]],'mass',20],
 ['The Egg Tower',1090,[[875,615,910,[['bash',740,65]]],[615,150,590,[['platform',430,65]]],[150,860,250,[['bash',335,85],['build',630,65]]]],'asteroids',15],
 ['Inside the Dinosaur',920,[[120,435,240,[['bash',280,75]],'dig'],[435,865,390,[['platform',605,65]]],[865,150,710,[['bash',650,90],['build',390,65]]]],'moon',10],
 ['The Last Bone Bridge',1000,[[110,870,265,[['ferry',320,150],['bash',630,85]]],[870,170,770,[['bash',640,95],['platform',375,65]]]],'asteroids',20],
 ['Escape from Extinction',1360,[[115,370,1170,[['bash',245,65]]],[370,875,860,[['platform',570,65]]],[875,175,540,[['bash',685,100],['build',435,65]]],[175,855,225,[['bash',350,90],['platform',635,65]]]],'mass',20]
];
const RESCUE_TIMES=[120, 120, 75, 60, 105, 165, 120, 135, 150, 165, 135, 75, 120, 60, 105, 165, 120, 120, 150, 165, 120, 75, 120, 60, 105, 165, 120, 120, 150, 165, 120, 75, 150, 60, 105, 165, 120, 120, 135, 165, 120, 75, 150, 60, 105, 165, 120, 120, 135, 180];
export function newAdventures(){return PLANS.map(([name,height,authored,form,total],index)=>{
 const group=Math.floor(index/10),world=NEW_WORLDS[group],id=index+50;
 if(form==='mass'){const original=height;height=world.key==='food'?860:world.key==='neon'?970:1000;authored=structuredClone(authored);for(const leg of authored)leg[2]=Math.round(leg[2]*height/original);}
 const legs=structuredClone(authored),terrain=[],shapes=[],cuts=[],objects=[],routes=[],obstacleSprites=[],stock={block:1};
 if(form==='glide'){const lip=335+group*10,top=230+group*12;legs.push([110,lip,top,[['bash',220+group*10,55]],'glide'],[lip+250,870,top+135,[['bash',lip+355,60]]],[870,155,710,[['platform',650,65],['bash',405,80]]]);}
 if(form==='fence')legs.push([110,850-group*10,440+group*20,[['platform',225+group*8,60],['fence',410+group*20,150]]]);
 if(form==='glide'){const f=legs[0],n=legs[1];cuts.push(b(f[1]+54,f[2]-180,n[0]-f[1]+150,180+n[2]-f[2],0));}
 const mass=form==='mass';
 for(let i=0;i<legs.length;i++){
  const [a,z,y,jobs,transfer]=legs[i],d=Math.sign(z-a),left=Math.min(a,z)-55,right=Math.max(a,z)+55,w=right-left;
  const depth=mass?height-y-45:Math.min(height-y-45,transfer==='mine'||transfer==='dig'?80:form==='glide'?155:(i%2?195:165));
  cuts.push(b(left,y-42,w,42,0));for(const [skill,x,gap]of jobs)if(['build','climb','fence'].includes(skill))cuts.push(b(x-100,y-100,gap+200,100,0));
  if(i===0)terrain.push([a-d*48-(d===1?12:0),y-55,12,55,2]);
  for(const [authoredSkill,x,gap]of jobs){
   const skill=authoredSkill==='bash'&&i===0&&[10,12,16,38,40,48].includes(index)?'climb':authoredSkill;
   if(!['ferry'].includes(skill))stock[skill]=(stock[skill]||0)+1;
   if(skill==='climb'){cuts.push(b(x-gap-75,y-105,gap*2+150,105,0));const gid='scout-gate';objects.push({type:'gate',id:gid,x:d===1?x:x-gap,y:y-62,w:gap,h:62},{type:'switch',x:x+d*4,y:y-62,target:gid});}
   else if(skill==='bash'){
    const part=world.key==='sports'?2:world.key==='dino'?1:world.key==='food'?1:world.key==='neon'?1:0;
    const asset=WORLD_ATLASES[world.key][part],h=73,w=world.key==='sports'?Math.min(gap,h*asset.source[2]/asset.source[3]):gap;
    const sx=d===1?x:x-w,sy=y-h;obstacleSprites.push({part,x:sx,y:sy,w,h});
    shapes.push({type:1,points:asset.outline.map(([px,py])=>[sx+px*w,sy+py*h])});
   }
   else if(skill==='fence'){
    // A single great hillside. The fencer cuts a stair through its sloping upper surface.
    shapes.push({type:1,points:[[x,y],[x,y-40],[x+gap,y-140],[right,y-140],[right,y+depth],[x,y+depth]]});
   }else {shapes.push(b(d===1?x:x-gap,y,gap,Math.min(145,depth+4),0));if(skill==='ferry')objects.push({type:'lift',x:(d===1?x:x-gap)-5,y,toX:(d===1?x+gap:x)-5,toY:y,w:60,period:660});}
   if(skill!=='ferry')routes.push([x-d*(skill==='fence'?18:skill==='bash'?22:16),y,skill,d]);
  }
  const next=legs[i+1];if(next){const [na,,ny]=next,nd=Math.sign(next[1]-na);
   if(transfer==='portal'){objects.push({type:'portal',id:'in',target:'out',x:z,y,color:'#cc92ed'},{type:'portal',id:'out',arrivalOnly:true,x:na,y:ny,dir:nd,color:'#cc92ed'});}
   else if(transfer==='glide'){stock.glide=total;}
   else if(transfer==='dig'){shapes.push(b(z-14,y+48,28,ny-y-48,0));terrain.push([z-25,ny,50,8,2]);stock.dig=1;routes.push([z,y,'dig',d]);}
   else if(transfer==='mine'){stock.mine=1;routes.push([z-d*60,y,'mine',d]);}
   else {const type=ny<y?'ladder':'pole';objects.push({type,x:z,y,...(type==='ladder'?{top:ny}:{bottom:ny}),dir:nd});shapes.push(b(z-8,Math.min(y,ny)+1,16,Math.abs(ny-y)-1,0));}
  }
 }

 if(form==='glide'&&group===3){delete stock.glide;objects.push({type:'trampoline',x:legs[0][1]+45,y:legs[0][2],w:10,vy:-5.4,speed:2.7,dir:1});}
 const landmarks=landmarkTerrain(world.key,legs,height,form,index);
 const first=legs[0],last=legs.at(-1),bottomEntry=first[2]>height*.7,exitY=form==='fence'?first[2]-140:last[2];
 // Clear the arrival shaft and exit headroom inside the giant object.
 const arrivalTop=bottomEntry?first[2]-140:0;cuts.push(b(first[0]-(form==='glide'?35:22),arrivalTop,form==='glide'?145:44,first[2]-arrivalTop,0));cuts.push(b(last[1]-40,exitY-78,80,78,0));
 return {id,name,world:world.world,chapter:world.world,theme:world.key,hazard:world.hazard,difficulty:world.difficulty,height,total,target:total<=10?total:total-2,targetTime:RESCUE_TIMES[index],interval:total===5?150:120,spawnX:first[0],spawnY:first[2]-45,dir:Math.sign(first[1]-first[0]),bottomEntry,rocketY:bottomEntry?first[2]-100:90,exitX:last[1],exitY,terrain,shapes:[...landmarks.shapes,...cuts,...shapes],objects,stock,newAdventure:true,adventureForm:form,adventureRoutes:routes,terrainSprites:[...landmarks.pieces,...obstacleSprites],terrainRings:landmarks.rings,terrainBridges:landmarks.bridges,quietScenery:true,setPieces:[],sceneryShelves:[],oneWay:[],slipperySlopes:[],hints:[form==='fence'?'Cut an uphill tunnel through the great ridge. Hold the crowd until the stairs and bridge are ready.':form==='glide'?(group===3?'The trampoline launches everyone across the stadium. Prepare the landing and lower return route before releasing the team.':'Give every lemming a glider before the long flight. The far landing leads into a second, lower route.'):mass?'Find the winding route inside one enormous landmark. Prepare its tunnels and crossings with a scout.':first[2]>last[2]?'Begin at the foot of this world and work upward. Each landing needs a prepared route before the crowd follows.':'Read the landform first: hold the crowd, prepare a crossing and open the route to the next chamber.','Use Blocker to hold the group. Click it again to release everyone when your scout has prepared the path.']};
});}
