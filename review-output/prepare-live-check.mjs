import {readFileSync,writeFileSync} from 'node:fs';
let s=readFileSync('review-output/check-stranded-ui.mjs','utf8').replace('http://127.0.0.1:4174/','https://postworkculture.github.io/Lemmings/?release=f73054b').replaceAll('review-output/stranded-','review-output/live-stranded-');writeFileSync('review-output/check-stranded-live.mjs',s);
