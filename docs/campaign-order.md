# One-hundred-level campaign

The campaign is displayed as ten chapters of ten maps:

- Levels 1–10: Freaky Forest — Easy
- Levels 11–20: Dunes — Medium
- Levels 21–30: Mountain Rescue — Medium
- Levels 31–40: Pick ’n’ Mix — Hard
- Levels 41–50: Lava Land — Extreme
- Levels 51–60: Neon Nights — Hard
- Levels 61–70: Cosmic Chaos — Hard
- Levels 71–80: Food Fight — Hard
- Levels 81–90: Stadium Scramble — Hard
- Levels 91–100: Dino Disaster — Extreme

The five previously separate sweet adventures now participate in the campaign, with stars, target times, individual music and saved results. An attractor holds the crowd while a scout prepares the route.

Level IDs remain permanent storage keys. `CAMPAIGN` determines display order and `campaignIndex` determines displayed numbering. Never reorder `LEVELS` or renumber its IDs: local and cloud saves use those identities. Completed maps remain replayable, while new unlocks follow campaign order.

Optional Supabase installations must rerun `supabase/setup.sql` to accept saved IDs 0–99. This checkout has no configured cloud project; local profiles work immediately.


The next fifty maps are authored in `src/new-adventures.js`, with permanent IDs 50–99. Their stock, rescue count, target time and terrain are independent of display numbering. Rescues vary between 5, 10, 15 and 20; three stars still require everybody home strictly under the target time. Original identities and scores are untouched.

`worlds-showcase.html` compares one actual map from each new world. `next-worlds.html` is an isolated playable review with all fifty maps and an optional solution demonstration. It does not read or overwrite player progress. `new-levels.html?chapter=5` through `chapter=9` show the full new chapters.

Fencer cuts an ascending staircase through soft terrain; steel and one-way masks are respected. Glider is a permanent forward-moving slow fall, distinct from the vertical parachute. All stocked tools are exercised by full-rescue solutions. `tests/new-adventures.test.js` covers the new routes and skill edge cases; the shared campaign tests also replay every assignment and verify music assets. Each chapter has a terrain-majority landmark.

Preview status: awaiting user review; do not publish these additions until approved.

The five new worlds use original generated transparent terrain atlases in `assets/worlds/`. Their alpha-derived silhouettes are shared with collision geometry. The football is a round association football. The original 50 visual upgrades are a separate, subsequent pass requested by the user.
