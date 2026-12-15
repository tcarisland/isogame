import World from './World';
import { loadTiles } from './TileImages';
import { SPARKLE_TILES } from './Tiles';
import { CharacterChoice, Sprite, loadCharacterSprites } from '../sprites/CharacterSprites';

export interface GameAssets {
    /** The player's frames, by name (see sprites/CharacterSprites). */
    sprites: Record<string, Sprite>;
    /** Resolves once every tile and sprite the game uses has loaded (or been given up on). */
    ready: Promise<void>;
}

// One load per world and character, shared by every layer, so they all start drawing at the same moment.
const loaded = new WeakMap<World, Map<string, GameAssets>>();

/**
 * Starts loading everything the game draws: every room's tiles, the water sparkles and the
 * player's frames. Calling it again with the same world and character returns the same load.
 */
export function loadGameAssets(world: World, choice: CharacterChoice): GameAssets {
    let byChoice = loaded.get(world);
    if (!byChoice) {
        byChoice = new Map();
        loaded.set(world, byChoice);
    }
    const key = choice.character + "/" + choice.colour;
    let assets = byChoice.get(key);
    if (!assets) {
        const character = loadCharacterSprites(choice);
        assets = {
            sprites: character.sprites,
            ready: Promise.all([character.ready, loadTiles([...world.tilesUsed(), ...SPARKLE_TILES])]).then(() => undefined),
        };
        byChoice.set(key, assets);
    }
    return assets;
}
