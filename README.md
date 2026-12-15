![Screenshot from July 2020, before the character and walls](doc/Screenshot_2020-07-18_at_01.34.33.png)

# ISOGAME ONLINE

The purpose of this project is to learn more about isometric graphics and game development.
I've yet to decide if the point is to be a game engine or isometric drawing board, I might fork it out to one of both as development progresses.

Currently the app is deployed here for demonstration and testing: https://tcarisland.no/isogame/

## What it does

An ogre explores nine connected rooms, drawn isometrically on HTML canvases with TypeScript and React: a meadow, a flower garden, a quarry, ruins, a lake with an island, a frozen lake, a marsh, a forest and a river with a ford. It walks between them through openings in the hedges, with a fade out and in.

- Smooth movement in 8 directions with a walk animation, and a standing pose when idle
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
| Space, or the centre button of the pad | Action (only logs `space pressed` for now) |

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
| `npm run deploy` | Builds, then uploads `build/` over FTP to `/www/isogame` |

### Deploying

`npm run deploy` runs the `deploy` task in `gulpfile.cjs`. It reads the FTP login from `login.json` in the project root, which is gitignored:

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

### Game loop

`ISOSceneLayer` runs a `requestAnimationFrame` loop. Each frame it reads the held input, moves the ogre by `SPEED * elapsed time`, picks the sprite and redraws the scene. Speed, walk-frame timing and the longest time step are constants at the top of that file.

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

The world is made of rooms, each a 13×13 map, placed on a grid of chunks in `src/world/maps/world.tsx`:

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

The terrain tiles are in `public/isotiles/terrain/separated images`, numbered `tile_000.png` to `tile_114.png`. They're 32×32 and drawn at 2× (`tileWidth` 64 in `App.tsx`) to stay sharp. Only the tiles a map uses are loaded.

Each tile's top face is a 32×16 diamond, but it starts at a different height in the image:

- ground blocks: y = 8
- ice: y = 12
- flat water: y = 16

`surfaceTop` in `GROUND` lines them all up level. Walls and props are drawn one block higher (`THING_TOP`).

The tileset came from itch.io without a license file. Check the pack's terms on its itch.io page before deploying it publicly.

### Character sprites

Ogre sprites are in `src/resources/images/tiles/ogre`, loaded once at startup:

- `ogre_<dir>.png`: standing pose
- `ogre_<dir>_<0-3>.png`: walk cycle

`ogre_0001.png` to `ogre_1010.png` are older standing poses named with the direction in binary; nothing uses them now. The older tiles in `src/resources/images/tiles` (grass, obsidian, triangular) are no longer used either.

## Project structure

```
src/
  components/   React components: canvas layers and the on-screen arrow pad
  input/        Input state shared between the input handlers and the game loop
  model/        Grid geometry, tiles and directions
  world/        Tileset legends, maps, rooms, map loading and collision
  world/maps/   The rooms, and world.tsx, which places them
  sprites/      Sprite file naming
  resources/    Images and the arrow pad's button layout
```

## Ideas for later

- Attack animation for the action key (needs sprites)
- Something to do in the rooms: things to collect, or creatures to avoid
- Map editing: clicking tiles to place things
- Sharper rendering on high-resolution screens (scale canvases by `devicePixelRatio`)
