/**
 * Collision between a character and the world.
 *
 * Positions use the same convention as ISOTile: (row, column) is the top-left corner of the
 * tile the character stands in, so its centre is (row + 0.5, column + 0.5). Values are
 * fractional while moving.
 *
 * Two kinds of obstacle:
 * - blocked cells (walls, deep water, outside the map) are solid squares;
 * - props (rocks, logs …) are circles, so characters slide around them.
 * The character itself is a square for cells and a circle for props, both of radius `radius`.
 */

export interface Circle {
    /** Centre, in tiles. */
    row: number;
    column: number;
    radius: number;
}

export interface CollisionWorld {
    /** Whether a whole cell is solid. Cells outside the map should count as solid. */
    isCellBlocked(row: number, column: number): boolean;
    /** Round obstacles whose centre is in or next to the cell containing (row, column). */
    obstaclesNear(row: number, column: number): Circle[];
}

/** Half the width of a character's footprint, in tiles. */
export const PLAYER_RADIUS = 0.25;

export function canStandAt(world: CollisionWorld, row: number, column: number, radius = PLAYER_RADIUS): boolean {
    const centreRow = row + 0.5;
    const centreColumn = column + 0.5;
    // The footprint covers [top, bottom) x [left, right): an edge that touches the next cell doesn't count.
    for (let r = Math.floor(centreRow - radius); r < Math.ceil(centreRow + radius); r++) {
        for (let c = Math.floor(centreColumn - radius); c < Math.ceil(centreColumn + radius); c++) {
            if (world.isCellBlocked(r, c)) {
                return false;
            }
        }
    }
    for (const obstacle of world.obstaclesNear(centreRow, centreColumn)) {
        const distance = Math.hypot(centreRow - obstacle.row, centreColumn - obstacle.column);
        // A hair of tolerance, so a character pushed exactly to the edge still fits.
        if (distance < obstacle.radius + radius - 1e-9) {
            return false;
        }
    }
    return true;
}

/**
 * Moves a target position out of any round obstacle it overlaps, along the line from the
 * obstacle's centre. Walking into a rock off-centre then turns into sliding around it.
 */
function pushOutOfObstacles(
    world: CollisionWorld, row: number, column: number, dRow: number, dColumn: number, radius: number
): { row: number, column: number } {
    // Two passes, for a spot squeezed between two obstacles.
    for (let pass = 0; pass < 2; pass++) {
        for (const obstacle of world.obstaclesNear(row + 0.5, column + 0.5)) {
            let awayRow = row + 0.5 - obstacle.row;
            let awayColumn = column + 0.5 - obstacle.column;
            let distance = Math.hypot(awayRow, awayColumn);
            const minimum = obstacle.radius + radius;
            if (distance >= minimum) {
                continue;
            }
            if (distance < 1e-6) {
                // Dead centre: back out the way we came.
                awayRow = -dRow;
                awayColumn = -dColumn;
                distance = Math.hypot(awayRow, awayColumn) || 1;
            }
            row += awayRow / distance * (minimum - distance);
            column += awayColumn / distance * (minimum - distance);
        }
    }
    return { row, column };
}

/**
 * When a step would run into a round obstacle, turns it to follow the obstacle's edge, at the
 * same speed. Hitting a rock slightly off-centre then glides the character round it; only a
 * dead-centre hit stops it.
 */
function deflectAroundObstacles(
    world: CollisionWorld, row: number, column: number, dRow: number, dColumn: number, radius: number
): { dRow: number, dColumn: number } {
    for (const obstacle of world.obstaclesNear(row + dRow + 0.5, column + dColumn + 0.5)) {
        const overlapping = Math.hypot(row + dRow + 0.5 - obstacle.row, column + dColumn + 0.5 - obstacle.column)
            < obstacle.radius + radius;
        if (!overlapping) {
            continue;
        }
        // Unit vector from the obstacle towards the character.
        const normalRow = row + 0.5 - obstacle.row;
        const normalColumn = column + 0.5 - obstacle.column;
        const normalLength = Math.hypot(normalRow, normalColumn) || 1;
        const nRow = normalRow / normalLength;
        const nColumn = normalColumn / normalLength;
        const into = dRow * nRow + dColumn * nColumn;
        if (into >= 0) {
            continue; // already moving away from it
        }
        // Drop the part of the step that goes into the obstacle; keep the rest at full speed.
        const tangentRow = dRow - into * nRow;
        const tangentColumn = dColumn - into * nColumn;
        const tangentLength = Math.hypot(tangentRow, tangentColumn);
        const step = Math.hypot(dRow, dColumn);
        if (tangentLength < 1e-3 * step) {
            return { dRow: 0, dColumn: 0 };
        }
        return { dRow: tangentRow / tangentLength * step, dColumn: tangentColumn / tangentLength * step };
    }
    return { dRow, dColumn };
}

// Step value towards the nearest whole number by at most maxStep.
function towardsCentre(value: number, maxStep: number): number {
    const offset = Math.round(value) - value;
    return value + Math.sign(offset) * Math.min(maxStep, Math.abs(offset));
}

/**
 * Where a character at (row, column) ends up when it tries to move by (dRow, dColumn):
 * - the move, turned to follow the edge of any round obstacle in the way, if that spot is free;
 * - otherwise along just one axis, so it slides along walls instead of sticking;
 * - otherwise, when it's slightly off-centre in front of a one-tile gap, a step towards
 *   the gap's centre line, so it slides into corridors instead of catching on corners;
 * - otherwise it stays put.
 */
export function moveWithCollision(
    world: CollisionWorld, row: number, column: number, dRow: number, dColumn: number, radius = PLAYER_RADIUS
): { row: number, column: number } {
    const canStand = (r: number, c: number) => canStandAt(world, r, c, radius);

    const deflected = deflectAroundObstacles(world, row, column, dRow, dColumn, radius);
    const pushed = pushOutOfObstacles(
        world, row + deflected.dRow, column + deflected.dColumn, deflected.dRow, deflected.dColumn, radius
    );
    // Pushing must not carry the character much further than the step it asked for.
    const stepLength = Math.hypot(dRow, dColumn);
    const pushedLength = Math.hypot(pushed.row - row, pushed.column - column);
    if (pushedLength <= stepLength * 1.5 + 1e-9 && canStand(pushed.row, pushed.column)) {
        return pushed;
    }
    if (canStand(row + dRow, column + dColumn)) {
        return { row: row + dRow, column: column + dColumn };
    }
    if (dRow !== 0 && dColumn !== 0) {
        if (canStand(row + dRow, column)) {
            return { row: row + dRow, column };
        }
        if (canStand(row, column + dColumn)) {
            return { row, column: column + dColumn };
        }
    }
    if (dRow !== 0) {
        const nudged = towardsCentre(column, Math.abs(dRow));
        if (nudged !== column && canStand(row + dRow, Math.round(column)) && canStand(row, nudged)) {
            return { row, column: nudged };
        }
    }
    if (dColumn !== 0) {
        const nudged = towardsCentre(row, Math.abs(dColumn));
        if (nudged !== row && canStand(Math.round(row), column + dColumn) && canStand(nudged, column)) {
            return { row: nudged, column };
        }
    }
    return { row, column };
}
