/**
 * The terrain tileset in public/isotiles/terrain: 32×32 isometric tiles, numbered like the files
 * in "separated images" (tile_000.png …). Each type below lists the tiles it may use; a cell picks
 * one of them, always the same one for the same cell.
 *
 * Tile geometry (in source pixels): a tile's top face is a 32×16 diamond. Ground blocks have
 * their top face starting at y = 8, the thinner ice blocks at y = 12 and the flat water tiles at
 * y = 16. Props and blocks that stand on the ground are drawn one block higher, 16 pixels up.
 */

/** What a cell's ground is made of. */
export interface GroundType {
    name: string;
    tiles: number[];
    /** Where the tile's top face starts in its image, so every kind of ground lines up level. */
    surfaceTop: number;
    /** The ogre can't enter the cell. */
    blocks?: boolean;
    /** Speed multiplier on this ground (1 if left out). */
    speed?: number;
    /** Ice: the ogre keeps sliding and only slowly changes direction. */
    slippery?: boolean;
    /** Gets animated sparkles. */
    water?: boolean;
}

/** Something standing on a cell. */
export interface ThingType {
    name: string;
    tiles: number[];
    /** "block": a wall that fills the whole cell. "prop": an object on the ground. */
    kind: "block" | "prop";
    /** Props only: collision circle radius in tiles. Props without one can be walked through. */
    radius?: number;
}

/** Ground legend for map files. */
export const GROUND: Record<string, GroundType> = {
    g: { name: "grass", tiles: [22, 23, 24], surfaceTop: 8 },
    d: { name: "dirt path", tiles: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10], surfaceTop: 8 },
    m: { name: "mud", tiles: [17, 18], surfaceTop: 8, speed: 0.55 },
    w: { name: "shallow water", tiles: [95, 96, 97, 98, 99], surfaceTop: 16, speed: 0.5, water: true },
    W: { name: "deep water", tiles: [100, 101, 102, 103], surfaceTop: 16, blocks: true, water: true },
    i: { name: "ice", tiles: [104, 105], surfaceTop: 12, slippery: true },
};

/** Legend for what stands on each cell in map files; "." is nothing. */
export const THINGS: Record<string, ThingType> = {
    H: { name: "hedge", tiles: [27, 28, 29, 30, 31, 32, 33, 34, 35], kind: "block" },
    S: { name: "stone wall", tiles: [61, 63], kind: "block" },
    f: { name: "flowers", tiles: [41, 42, 44, 46, 47], kind: "prop" },
    b: { name: "small bush", tiles: [43, 45], kind: "prop" },
    r: { name: "small rock", tiles: [53, 58], kind: "prop", radius: 0.3 },
    R: { name: "boulder", tiles: [54, 55, 56, 57, 59], kind: "prop", radius: 0.42 },
    G: { name: "grey rock", tiles: [64, 65, 67, 68], kind: "prop", radius: 0.4 },
    l: { name: "log", tiles: [48, 50, 51], kind: "prop", radius: 0.4 },
    t: { name: "stump", tiles: [49, 52], kind: "prop", radius: 0.3 },
    o: { name: "rock in water", tiles: [70, 71, 72, 73, 74, 76, 77, 78, 79, 80, 81], kind: "prop", radius: 0.45 },
};

/** Things are drawn this many source pixels above the ground tile's image position. */
export const THING_TOP = 16;

/** Four frames of glitter on water. */
export const SPARKLE_TILES = [82, 83, 84, 85];

export const TILE_SIZE = 32;

/** URL of a tile image, relative to the site so it works from a subfolder. */
export function tileUrl(id: number): string {
    return encodeURI(import.meta.env.BASE_URL + "isotiles/terrain/separated images/tile_" + String(id).padStart(3, "0") + ".png");
}

/** A stable pseudo-random number for a cell, so variants look random but never change. */
export function cellHash(row: number, column: number): number {
    let h = Math.imul(row + 1, 73856093) ^ Math.imul(column + 1, 19349663);
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    return (h ^ (h >>> 15)) >>> 0;
}

export function pickVariant(tiles: number[], row: number, column: number): number {
    return tiles[cellHash(row, column) % tiles.length];
}
