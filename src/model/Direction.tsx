/**
 * Directions are 4 bits, as used by the arrow buttons and the sprite file names:
 * bit 3 = row - 1, bit 2 = row + 1, bit 1 = column - 1, bit 0 = column + 1.
 * For example 10 (0b1010) is up on screen: one row and one column back.
 */
export function directionDelta(dir: number): { dRow: number, dColumn: number } {
    return {
        dRow: ((dir >> 2) & 1) - ((dir >> 3) & 1),
        dColumn: (dir & 1) - ((dir >> 1) & 1)
    };
}
