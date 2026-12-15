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

// Step value towards the nearest whole number by at most maxStep.
function towardsCentre(value: number, maxStep: number): number {
    const offset = Math.round(value) - value;
    return value + Math.sign(offset) * Math.min(maxStep, Math.abs(offset));
}

/**
 * Where a character at (row, column) ends up when it tries to move by (dRow, dColumn):
 * - the full move if it's free;
 * - otherwise along just one axis, so it slides along walls instead of sticking;
 * - otherwise, when it's slightly off-centre in front of a one-tile gap, a step towards
 *   the gap's centre line, so it slides into corridors instead of catching on corners.
 */
export function moveWithCollision(
    row: number, column: number, dRow: number, dColumn: number, map: number[][] = walls
): { row: number, column: number } {
    if (canStandAt(row + dRow, column + dColumn, map)) {
        return { row: row + dRow, column: column + dColumn };
    }
    if (dRow !== 0 && dColumn !== 0) {
        if (canStandAt(row + dRow, column, map)) {
            return { row: row + dRow, column };
        }
        if (canStandAt(row, column + dColumn, map)) {
            return { row, column: column + dColumn };
        }
    }
    if (dRow !== 0) {
        const nudged = towardsCentre(column, Math.abs(dRow));
        if (nudged !== column && canStandAt(row + dRow, Math.round(column), map) && canStandAt(row, nudged, map)) {
            return { row, column: nudged };
        }
    }
    if (dColumn !== 0) {
        const nudged = towardsCentre(row, Math.abs(dColumn));
        if (nudged !== row && canStandAt(Math.round(row), column + dColumn, map) && canStandAt(nudged, column, map)) {
            return { row: nudged, column };
        }
    }
    return { row, column };
}
