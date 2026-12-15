// Wall layout, indexed [row][column]: 1 = wall, 0 = open floor.
export const walls: number[][] = [
    [ 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [ 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    [ 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [ 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1],
    [ 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
    [ 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1],
    [ 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    [ 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
    [ 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [ 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1]
];

// Half the width of a character's footprint, in tiles. The footprint is a square centred
// in the character's tile. With 0.25 the character can be a quarter tile off-centre
// and still fit through a one-tile corridor.
export const FOOTPRINT_RADIUS = 0.25;

export function isWall(row: number, column: number, map: number[][] = walls): boolean {
    // Anything outside the map counts as a wall, so characters can't leave it.
    if (row < 0 || row >= map.length || column < 0 || column >= map[row].length) {
        return true;
    }
    return map[row][column] !== 0;
}

/**
 * Whether a character whose tile starts at (row, column) can stand there:
 * its footprint must not overlap any wall cell or leave the map.
 * Positions are fractional, as characters move in steps smaller than one tile.
 */
export function canStandAt(row: number, column: number, map: number[][] = walls, radius = FOOTPRINT_RADIUS): boolean {
    const top = row + 0.5 - radius;
    const bottom = row + 0.5 + radius;
    const left = column + 0.5 - radius;
    const right = column + 0.5 + radius;
    // The footprint covers [top, bottom) x [left, right): an edge that touches the next cell doesn't count.
    for (let r = Math.floor(top); r < Math.ceil(bottom); r++) {
        for (let c = Math.floor(left); c < Math.ceil(right); c++) {
            if (isWall(r, c, map)) {
                return false;
            }
        }
    }
    return true;
}
