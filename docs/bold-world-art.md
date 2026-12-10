# New-world artwork and preview

The approved direction is five chapters of ten levels: Neon Nights, Cosmic Chaos, Food Fight, Stadium Scramble and Dino Disaster. The original fifty levels are reserved for a separate subsequent visual upgrade.

## Production assets

Generated using the built-in image-generation tool. These are transparent raster terrain atlases, not background illustrations. Each atlas contains three objects. Their source rectangles and alpha-derived collision outlines are in `src/world-atlas-data.js`; `scripts/analyse-world-atlases.py` reads the originals without editing the image files.

| File | Terrain objects |
| --- | --- |
| `assets/worlds/neon.png` | Cyan circuit octagon, magenta chevron, arcade speaker console |
| `assets/worlds/space.png` | Lavender moon, orange planet, silver spacecraft |
| `assets/worlds/food.png` | Layered burger, Swiss cheese wedge, pepperoni pizza |
| `assets/worlds/sports.png` | Round association football, basketball, bowling pin |
| `assets/worlds/dino.png` | Dinosaur skull, cracked egg, fossil-bearing amber |

## Generation prompt set

Shared specification: “Production 2D side-on terrain sprite atlas for a charming Lemmings puzzle game. Genuine transparent background with alpha. Exactly three separate huge objects in one horizontal row, with padding and no overlap. Flat side elevation. Richly textured hand-painted cartoon game art with tactile volume and crisp silhouettes. Mostly solid terrain masses with no cutaway tunnels; the game will excavate them. No text, characters, logos, scenery or exterior shadows.”

- Neon: “A thick dark-violet octagonal arcade circuit module with a cyan neon perimeter; a chunky purple chevron power module with hot-pink perimeter lighting; a wide rounded arcade speaker console with two dark circular speakers and lime/cyan circuit details.”
- Space: “A round lavender cratered moon; a warm orange/apricot cratered planet without rings; a battered horizontal silver retro spaceship with red trim, blue round windows, rear fins and a rounded nose.”
- Food: “A giant burger with domed sesame bun, lettuce, tomato, melted cheese, patty and bottom bun; a triangular Swiss cheese wedge rising left to right with recessed holes; a triangular pepperoni pizza slice with golden crust, melted cheese and two basil leaves.”
- Sports: “A perfectly round traditional association football, with black pentagonal and white hexagonal stitched leather panels, absolutely not an oval American football or rugby ball; a round orange basketball with black seams and pebbled rubber; a white ten-pin bowling pin with two red neck stripes.”
- Dino: “A sideways cream dinosaur skull with attached lower jaw and opaque recessed cavities; a pale cracked dinosaur egg; a large rounded honey-amber boulder with golden strata and a tiny fern fossil.”

## Playable integration

The displayed artwork is clipped to the current collision terrain. Digging, mining and bashing remove both material and art. Builder steps remain yellow; hard anchors remain visually distinct. Football proportions are preserved. Atlas render caches are bounded to twelve maps. Space shuttles have a clearly drawn deck matching their collision surface.

The fifty maps use permanent IDs 50–99 and retain the existing campaign's save identities. Fencer and Glider are implemented skills. Other skills proposed in the concept discussion remain future ideas, not menu options. The sports Long Jump uses a real trampoline instead of requiring gliders.

Review: `worlds-showcase.html` compares five examples; `next-worlds.html` allows every new map to be played or demonstrated; `new-levels.html?chapter=5&overview=1` through chapter 9 show all ten maps of a world together. Preview pages do not overwrite player progress.

Publication is held for review of the playable implementation.
