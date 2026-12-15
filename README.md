# ISOGAME ONLINE

![The red ogre on the meadow, the room the game starts in](doc/screenshot-meadow.png)

![The red ogre in the quarry, east of the meadow](doc/screenshot-quarry.png)

The purpose of this project is to learn more about isometric graphics and game development.
I've yet to decide if the point is to be a game engine or isometric drawing board, I might fork it out to one of both as development progresses.

Currently the app is deployed here for demonstration and testing: https://tcarisland.no/isogame/

## What it does

A character (a red ogre unless you pick another) explores nine connected rooms, drawn isometrically on HTML canvases with TypeScript and React: a meadow, a flower garden, a quarry, ruins, a lake with an island, a frozen lake, a marsh, a forest and a river with a ford. It walks between them through openings in the hedges, with a fade out and in.

- Seven characters to play as, some in several colours, chosen from a picker and remembered between visits
- Smooth movement in 8 directions with a walk animation, and a standing pose when idle
- An attack animation on Space (the ogre swings its club)
- Collision with walls, deep water and the map edge; the ogre slides along walls and eases into one-tile corridors
- Rocks, logs and stumps are round obstacles that the ogre glides around; flowers can be walked through
- Shallow water and mud slow the ogre down; ice is slippery
- Walls, props and the ogre are depth-sorted, so the ogre appears in front of or behind things correctly
- Animated sparkles on water

## Controls

| Input | Action |
| --- | --- |
| Arrow keys | Move. Two arrows together move diagonally. |
| On-screen arrow pad (bottom right) | Move, with the mouse or by touch |
| Space, or the centre button of the pad | Swing the club |
| H | Turn the player's highlight (shadow and contour) off or on |
| Character button (top left) | Choose who to play as. The game ignores other input while the picker is open. |

## Getting started

Requires Node.js 26 (see `.nvmrc`). With [nvm](https://github.com/nvm-sh/nvm):

```sh
nvm use
npm install
npm start
```

Then open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Dev server with hot reload on port 3000 (Vite) |
| `npm run build` | Type-checks, then builds the production site into `build/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the tests in watch mode (Vitest); `npx vitest run` runs them once |
| `npm run typecheck` | Type-checks only |
| `npx wrangler deploy` | Uploads `build/` to Cloudflare (run `npm run build` first) |
| `npm run deploy` | The old deploy: builds, then uploads `build/` over FTP to `/www/isogame` |

### Deploying

The game is a static site, served by Cloudflare Workers as its own project, separate from any other site. `wrangler.jsonc` tells Cloudflare to serve the files in `build/`; there's no server code.

To deploy on every push, connect the repository in the Cloudflare dashboard (Workers & Pages, Create, Import a repository) with:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (the default)
- Node version: taken from `.nvmrc` (26). If the build image doesn't offer Node 26 yet, set the `NODE_VERSION` variable in the project's build settings.

Then give it a custom domain under the Worker's Settings, Domains & Routes, for example a subdomain of a site already on Cloudflare. Other sites can link to it, or embed it in an iframe.

To deploy by hand instead: `npm run build`, then `npx wrangler deploy` (it asks you to log in to Cloudflare the first time).

The older FTP deploy is still there: `npm run deploy` runs the `deploy` task in `gulpfile.cjs`. It reads the FTP login from `login.json` in the project root, which is gitignored:

```json
{ "host": "…", "user": "…", "pass": "…", "port": 21 }
```

The build uses relative paths (`base: './'` in `vite.config.ts`), so the site works from a subfolder.

## How it works

### Layers

`ISOCanvas` stacks two canvases:

- `ISOBackgroundLayer`: the current room's ground, drawn when the room changes.
- `ISOSceneLayer`: everything standing on the ground (walls, props, the ogre) and the water sparkles, redrawn every frame by the game loop.

Walls, props and characters share one canvas so they can be drawn back to front: anything with a larger `row + column` is nearer the viewer and is drawn later.

The canvases are sized to fit the isometric room (`ISOGridConfig`): a 24×24 room at 2× is 1536×840 pixels, which fits a 1920×1080 desktop. On smaller screens CSS scales the room down to fit.

### Highlights

`src/effects/Highlight.tsx` makes the ogre stand out with a soft dark shadow on the ground under its feet (`GroundShadow`) and a thin, one-pixel contour around its outline (`Halo`). `GroundGlow`, a pulsing bluish pool of light, is there as an alternative to the shadow. A highlight is a small class with up to two hooks: `under` draws on the ground before walls and props, so anything in front still covers it, and `behindSprite` draws just before the ogre's sprite, so it only shows around its edges. Pass `playerHighlights` to `ISOCanvas` to choose them, for example `[new GroundGlow(), new Halo()]` for the glow instead of the shadow, or `[]` for none. Leave it out to get the shadow and the contour.

### Game loop

`ISOSceneLayer` runs a `requestAnimationFrame` loop. Each frame it reads the held input, moves the player by `SPEED * elapsed time`, picks the sprite and redraws the scene. Space starts a swing, which plays the attack frames in the order and for the times in `ATTACK_STEPS`; the player stands still until it's over. Speed, walk-frame and swing timing and the longest time step are constants at the top of that file.

### Loading

Nothing is drawn until everything is loaded: every room's tiles, the water sparkles and the player's sprite sheet (`loadGameAssets` in `src/world/GameAssets.tsx`). Both layers wait for the same load, so the ground and the player appear together, and the game never waits on the network mid-play. Each image is tried up to three times (`loadImage` in `src/world/TileImages.tsx`), so a dropped request on a slow connection doesn't leave a hole; one that still fails is skipped when drawing. Choosing another character loads only its sheet, and the old one is shown until the new one is ready.

Input handlers don't move anything themselves. The keyboard (`ArrowsPreview`) and the on-screen buttons (`ArrowKeyButton`) only record what's held in `src/input/InputState.tsx`, which the loop reads.

### Coordinates

Positions are in tiles: `row` and `column`, fractional while moving. `ISOTileVertices` turns them into isometric screen coordinates (`x = column − row`, `y = (column + row) / 2`, scaled by the tile size).

### Directions

A direction is 4 bits, used by the arrow pad and the sprite file names (`src/model/Direction.tsx`):

| Bit | Meaning |
| --- | --- |
| 3 (`1000`) | row − 1 |
| 2 (`0100`) | row + 1 |
| 1 (`0010`) | column − 1 |
| 0 (`0001`) | column + 1 |

For example, `10` (`1010`) is up on screen and `5` (`0101`) is down.

### Rooms

The world is made of rooms, each a 24×24 map, placed on a grid of chunks in `src/world/maps/world.tsx`:

```
         garden
meadow   quarry   ruins
lake     frozen lake
marsh    forest   river
```

Not every room joins all its neighbours, and the garden, ruins and river are dead ends.

Rooms next to each other on the grid are neighbours: chunk row + 1 is the room to the south (down-left on screen), chunk column + 1 the room to the east (down-right on screen).

- **Openings:** a gap in a room's border, an edge cell that isn't blocked. It must line up with a gap in the same place on the neighbour's opposite edge.
- **Checks:** `World` checks this when it loads. It throws an error for openings that don't line up or lead to no room, and for rooms of different sizes.
- **Walking between rooms:** when the ogre's centre crosses the edge through an opening, the room fades out, the ogre moves into the neighbour at the same place along the edge, and the new room fades in (`FADE_SECONDS` in `ISOSceneLayer`). It keeps its momentum, so a slide on ice carries on.

To add a room, write a map file next to the others and add it to `world.tsx` with a free chunk position, then open matching gaps in it and its neighbours.

### Maps

A map is text, one character per cell, in two layers of the same size, for example `src/world/maps/meadow.tsx`:

- `ground`: what each cell is made of.
- `things`: what stands on it, `.` for nothing.

| Ground | | Things | |
| --- | --- | --- | --- |
| `g` | grass | `H` | hedge (wall) |
| `d` | dirt | `S` | stone wall |
| `m` | mud (slow) | `f` | flowers (walk-through) |
| `w` | shallow water (slow) | `r` | boulder |
| `W` | deep water (blocks) | `G` | grey rock |
| `i` | ice (slippery) | `l` `t` | log, stump |
| | | `o` | rock in water |

The legends, with each type's tiles, speed and collision size, are `GROUND` and `THINGS` in `src/world/Tiles.tsx`. Each type lists a main tile first, then alternatives. Most cells use the main tile; a small share (`VARIETY`, 15%) use an alternative, so rooms look calm but not repetitive. A cell always gets the same tile. `GameMap` reads the text and reports a clear error for an unknown character or a row of the wrong length. Tests load the real world and check that every room can be reached from the start, and that every open cell of every room can be reached from its openings, so a map edit that walls off an area fails `npm test`.

### Collision

`src/world/Collision.tsx` works with anything that implements `CollisionWorld`, which `GameMap` does. There are two kinds of obstacle:

- **Blocked cells** (walls, deep water, outside the map) are solid squares.
- **Props** with a `radius` (rocks, logs, stumps) are circles.

The ogre's footprint is half a tile wide (`PLAYER_RADIUS`). `moveWithCollision` decides where a move ends up:

- When a step runs into a round obstacle, it's turned to follow the obstacle's edge at full speed, so hitting a rock off-centre glides round it. Only a dead-centre hit stops the ogre.
- Against walls the ogre slides along them, and when it's slightly off-centre in front of a one-tile gap, it eases into the gap.

On slippery ground the ogre's velocity only slowly turns towards where it's steered (`ICE_GRIP` in `ISOSceneLayer`). Bumping into something stops the slide.

### Tileset

The terrain tiles are in `public/isotiles/terrain/separated images`, numbered `tile_000.png` to `tile_114.png`. They're 32×32 and drawn at 2× (`tileWidth` 64 in `App.tsx`) to stay sharp. The whole tileset as one image is in `art/terrain/spritesheet.png`. Only the tiles the rooms use are loaded, all of them at the start.

Each tile's top face is a 32×16 diamond, but it starts at a different height in the image:

- ground blocks: y = 8
- ice: y = 12
- flat water: y = 16

`surfaceTop` in `GROUND` lines them all up level. Walls and props are drawn one block higher (`THING_TOP`).

The tileset came from itch.io without a license file. Check the pack's terms on its itch.io page before deploying it publicly.

### Characters

The player can be an ogre, goblin, elemental, zombie, skeleton, werewolf or magician, chosen with the **Character** button in the top-left corner. The choice is kept in the browser (`localStorage`, key `isogame.character`) and takes effect right away, where the player stands. The red ogre is the default.

The sprite sheets are in `art/<character>/<character>.png`, from [Isometric Hero and Creatures](https://opengameart.org/content/isometric-hero-and-creatures) by Clint Bellanger (CC BY 3.0). Each is an 8×8 grid of 256-pixel frames: one row per direction (from the top: 6, 2, 10, 8, 9, 1, 5, 4) and one column per frame (walk 0–3, attack 0–2, knocked down). The game loads only the chosen character's sheet and cuts it into frames once it has loaded (`src/sprites/CharacterSprites.tsx`); the picker shows the same sheets, cut with CSS. Characters are drawn bigger than their frames (`scale` in `CHARACTERS`): the ogre at 1.5 times, the goblin, which is drawn smallest in its frames, at three times, and the others at twice. They're enlarged around their feet, so they stay on their tile. The picker's portraits are instead zoomed to fill their boxes, using where each character is in its frame (`figure`).

The ogre, goblin, elemental and zombie also come in red, yellow and blue: `art/<character>/<character>_<colour>.png`. These were made from the originals by shifting only the green tones, so clubs, boots and clothes keep their colours. Each sheet's own green is turned to the same red, yellow and blue as the ogre's. A sheet that's added to `art/` this way shows up as a colour in the picker. To add a character, add its folder to the list in `CHARACTERS` and to the `import.meta.glob` pattern in the same file.

The male hero sheets and the slime in `art/` aren't used: the heroes are layers meant to be drawn on top of each other. The frames in `src/resources/images/tiles/ogre` were cut from an older copy of the ogre sheet and aren't used either, and neither are the older tiles in `src/resources/images/tiles` (grass, obsidian, triangular).

## Project structure

```
src/
  components/   React components: canvas layers, the on-screen arrow pad and the character picker
  input/        Input state shared between the input handlers and the game loop
  model/        Grid geometry, tiles and directions
  world/        Tileset legends, maps, rooms, map loading, image loading and collision
  world/maps/   The rooms, and world.tsx, which places them
  sprites/      The playable characters: their sheets, colours, frames and scale
  effects/      Highlights that make the player stand out (shadow, contour)
  resources/    The arrow pad's button layout, and old images that aren't used
public/         Files served as they are: icons and the terrain tiles
art/            Character sprite sheets (bundled by Vite when used), and the whole tileset as one image
doc/            Screenshots for this README
wrangler.jsonc  Cloudflare deploy settings
```

## Ideas for later

- Something to do in the rooms: things to collect, or creatures to avoid (or hit with the club)
- Map editing: clicking tiles to place things
- Sharper rendering on high-resolution screens (scale canvases by `devicePixelRatio`)
