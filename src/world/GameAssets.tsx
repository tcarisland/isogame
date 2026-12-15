import World from './World';
import { loadTiles } from './TileImages';
import { SPARKLE_TILES } from './Tiles';
import { OgreColour, loadOgreSprites } from '../sprites/CharacterSprites';

export interface GameAssets {
    /** The player's ogre frames, by file name. */
    sprites: Record<string, HTMLImageElement>;
    /** Resolves once every tile and sprite the game uses has loaded (or been given up on). */
    ready: Promise<void>;
}

// One load per world and colour, shared by every layer, so they all start drawing at the same moment.
const loaded = new WeakMap<World, Map<OgreColour, GameAssets>>();

/**
 * Starts loading everything the game draws: every room's tiles, the water sparkles and the
 * player's frames. Calling it again with the same world and colour returns the same load.
 */
export function loadGameAssets(world: World, colour: OgreColour): GameAssets {
    let byColour = loaded.get(world);
    if (!byColour) {
        byColour = new Map();
        loaded.set(world, byColour);
    }
    let assets = byColour.get(colour);
    if (!assets) {
        const ogre = loadOgreSprites(colour);
        assets = {
            sprites: ogre.sprites,
            ready: Promise.all([ogre.ready, loadTiles([...world.tilesUsed(), ...SPARKLE_TILES])]).then(() => undefined),
        };
        byColour.set(colour, assets);
    }
    return assets;
}
