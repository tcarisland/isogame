import { Circle, CollisionWorld, canStandAt, moveWithCollision } from './Collision';

// A world from a grid of 0 (floor) and 1 (wall), plus optional round obstacles.
function world(grid: number[][], circles: Circle[] = []): CollisionWorld {
    return {
        isCellBlocked: (row, column) =>
            row < 0 || row >= grid.length || column < 0 || column >= grid[row].length || grid[row][column] !== 0,
        obstaclesNear: () => circles,
    };
}

const small = world([
    [ 1, 1, 1 ],
    [ 0, 0, 1 ],
    [ 1, 0, 1 ],
]);

describe('canStandAt', () => {
    test('allows open floor, also slightly off-centre', () => {
        expect(canStandAt(small, 1, 1)).toBe(true);
        expect(canStandAt(small, 1.25, 1)).toBe(true);
        expect(canStandAt(small, 1, 0.75)).toBe(true);
    });

    test('blocks overlapping a wall', () => {
        expect(canStandAt(small, 0, 1)).toBe(false);
        expect(canStandAt(small, 1.5, 1)).toBe(true);
        expect(canStandAt(small, 1.5, 0.5)).toBe(false);
        expect(canStandAt(small, 1, 1.5)).toBe(false);
    });

    test('treats outside the map as wall', () => {
        expect(canStandAt(small, 1, -0.25)).toBe(true);
        expect(canStandAt(small, 1, -0.5)).toBe(false);
    });

    test('blocks overlapping a round obstacle', () => {
        const rock = world([[ 0, 0, 0 ]], [{ row: 0.5, column: 1.5, radius: 0.3 }]);
        expect(canStandAt(rock, 0, 0)).toBe(true);     // centres 1 apart, radii add up to 0.55
        expect(canStandAt(rock, 0, 0.5)).toBe(false);
    });
});

describe('moveWithCollision', () => {
    const corridor = world([
        [ 0, 0, 0 ],
        [ 1, 0, 1 ],
        [ 1, 0, 1 ],
    ]);

    test('moves freely on open floor', () => {
        expect(moveWithCollision(corridor, 0, 1, 0, 0.1)).toEqual({ row: 0, column: 1.1 });
    });

    test('stops at a wall', () => {
        expect(moveWithCollision(corridor, 0, 0, 0.3, 0)).toEqual({ row: 0, column: 0 });
    });

    test('slides along a wall when moving diagonally', () => {
        expect(moveWithCollision(corridor, 0, 0, 0.3, 0.1)).toEqual({ row: 0, column: 0.1 });
    });

    test('eases into a corridor when slightly off-centre', () => {
        const moved = moveWithCollision(corridor, 0, 1.4, 0.3, 0);
        expect(moved.row).toBe(0);
        expect(moved.column).toBeCloseTo(1.1);
    });

    test('does not ease towards a gap that is not there', () => {
        expect(moveWithCollision(corridor, 0, 0.4, 0.3, 0)).toEqual({ row: 0, column: 0.4 });
    });

    test('slides around a round obstacle when hitting it off-centre', () => {
        const open = world([[ 0, 0, 0 ], [ 0, 0, 0 ], [ 0, 0, 0 ]], [{ row: 1.5, column: 1.5, radius: 0.4 }]);
        // Walking down the column, a little to the right of the rock's centre line.
        let position = { row: 0, column: 1.2 };
        for (let i = 0; i < 40; i++) {
            position = moveWithCollision(open, position.row, position.column, 0.05, 0);
            expect(canStandAt(open, position.row, position.column)).toBe(true);
        }
        expect(position.row).toBeGreaterThan(1.5); // got past the rock
        expect(position.column).toBeGreaterThan(1.2); // by stepping round it to the right
    });

    test('stops dead when hitting a round obstacle head-on', () => {
        const open = world([[ 0 ], [ 0 ], [ 0 ]], [{ row: 1.5, column: 0.5, radius: 0.4 }]);
        let position = { row: 0, column: 0 };
        for (let i = 0; i < 20; i++) {
            position = moveWithCollision(open, position.row, position.column, 0.05, 0);
        }
        expect(position.column).toBe(0);
        expect(position.row).toBeLessThan(0.36);
        expect(canStandAt(open, position.row, position.column)).toBe(true);
    });
});
