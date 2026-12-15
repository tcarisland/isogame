![Screenshot from July 2020, before the character and walls](doc/Screenshot_2020-07-18_at_01.34.33.png)

# ISOGAME ONLINE

The purpose of this project is to learn more about isometric graphics and game development.
I've yet to decide if the point is to be a game engine or isometric drawing board, I might fork it out to one of both as development progresses.

Currently the app is deployed here for demonstration and testing: https://tcarisland.no/isogame/

## What it does

An ogre walks around an 11×11 isometric map with walls, drawn on HTML canvases with TypeScript and React.

- Smooth movement in 8 directions with a walk animation, and a standing pose when idle
- Collision with walls and the map edge; the ogre slides along walls and eases into one-tile corridors
- Walls and characters are depth-sorted, so the ogre appears in front of or behind walls correctly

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

- `ISOBackgroundLayer`: the checkered ground, drawn once.
- `ISOSceneLayer`: walls and characters, redrawn every frame by the game loop.

Walls and characters share one canvas so they can be drawn back to front: anything with a larger `row + column` is nearer the viewer and is drawn later.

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

### Map and collision

The wall layout is the `walls` grid in `src/model/ISOMap.tsx`: `1` is a wall, `0` is floor, indexed `[row][column]`. Cells outside the grid count as walls.

The ogre's collision footprint is a square half a tile wide in the middle of its tile (`FOOTPRINT_RADIUS`). `moveWithCollision` decides where a move ends up, including sliding along walls and easing into corridors.

### Sprites

Ogre sprites are in `src/resources/images/tiles/ogre`, loaded once at startup:

- `ogre_<dir>.png`: standing pose
- `ogre_<dir>_<0-3>.png`: walk cycle

`ogre_0001.png` to `ogre_1010.png` are older standing poses named with the direction in binary; nothing uses them now.

Other tiles are in `src/resources/images/tiles`: `grass0006.png` is used for walls, `grass0002.png` and `grass0003.png` for the ground. The rest are unused.

## Project structure

```
src/
  components/   React components: canvas layers and the on-screen arrow pad
  input/        Input state shared between the input handlers and the game loop
  model/        Grid geometry, tiles, map, collision and directions
  sprites/      Sprite file naming
  resources/    Images and the arrow pad's button layout
```

## Ideas for later

- Attack animation for the action key (needs sprites)
- Several tile types in the map, using the unused tiles
- Map editing: clicking tiles to place walls
- Sharper rendering on high-resolution screens (scale canvases by `devicePixelRatio`)
