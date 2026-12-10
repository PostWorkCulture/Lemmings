import {readFileSync,writeFileSync} from 'node:fs';
import {LEVELS} from '../src/levels.js';
let p='src/player-store.js',s=readFileSync(p,'utf8');s="import {POPULATION_VERSION,migratePopulationProgress} from './population-balance.js';\n"+s;
s=s.replace('this.registry=registry;this.activeId=',`// Migrate each local player once, before the game reads the four save fields.
  for(const player of registry.players){
   const marker=this.key(player.id,'lemmings-population-version');
   if(Number(storage.getItem(marker))===POPULATION_VERSION)continue;
   const read=key=>{try{return JSON.parse(storage.getItem(this.key(player.id,key)));}catch{return null;}};
   const progress=migratePopulationProgress({best:read(SAVE_KEYS[0]),perfect:read(SAVE_KEYS[1]),stars:read(SAVE_KEYS[2]),currentLevel:read(SAVE_KEYS[3])},LEVELS);
   const normalized=mergeProgress({},progress);
   for(const [i,field] of ['best','perfect','stars','currentLevel'].entries())storage.setItem(this.key(player.id,SAVE_KEYS[i]),JSON.stringify(normalized[field]));
   storage.setItem(marker,String(POPULATION_VERSION));
  }
  this.registry=registry;this.activeId=`);
s=s.replaceAll('campaignVersion:SAVE_VERSION','campaignVersion:SAVE_VERSION,populationVersion:POPULATION_VERSION').replace('const local=this.snapshot(),merged=mergeProgress(remote,local);','remote=migratePopulationProgress(remote,LEVELS);const local=this.snapshot(),merged=mergeProgress(remote,local);');writeFileSync(p,s);
p='src/cloud-save.js';s=readFileSync(p,'utf8');s="import {POPULATION_VERSION} from './population-balance.js';\n"+s;s=s.replace("if(data?.campaignVersion!==SAVE_VERSION){", "if(data?.campaignVersion!==SAVE_VERSION||data?.populationVersion!==POPULATION_VERSION){");s=s.replace('Cloud save needs the new-game update.','Cloud save needs the population update.');writeFileSync(p,s);
p='supabase/setup.sql';s=readFileSync(p,'utf8').replace('"campaignVersion":2,"best"','"campaignVersion":2,"populationVersion":1,"best"');
s=s.replace('n integer; k text;',`old_totals integer[] := array[${LEVELS.map(l=>l.populationOriginal?.total??l.total).join(',')}];
 new_totals integer[] := array[${LEVELS.map(l=>l.total).join(',')}];
 n integer; k text;`);
s=s.replace('saved:=(value::text)::integer;',`saved:=(value::text)::integer;
    if source->>'populationVersion' is distinct from '1' and saved<=old_totals[n+1] then saved:=floor(saved::numeric*new_totals[n+1]/old_totals[n+1])::integer; end if;`);
s=s.replace("value:=source #> array['perfect',k];",`value:=source #> array['perfect',k];
   if source->>'populationVersion' is distinct from '1' and value->>'total'=old_totals[n+1]::text and value->>'saved'=value->>'total' then
    value:=jsonb_set(jsonb_set(value,'{saved}',to_jsonb(new_totals[n+1])),'{total}',to_jsonb(new_totals[n+1]));
   end if;`);writeFileSync(p,s);
