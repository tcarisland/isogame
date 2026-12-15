import { canStandAt, isWall, moveWithCollision } from './ISOMap';

const map = [
    [ 1, 1, 1 ],
    [ 0, 0, 1 ],
    [ 1, 0, 1 ],
];

test('treats cells outside the map as walls', () => {
    expect(isWall(-1, 0, map)).toBe(true);
    expect(isWall(1, 3, map)).toBe(true);
    expect(isWall(1, 1, map)).toBe(false);
});

test('allows standing on open floor, also slightly off-centre', () => {
    expect(canStandAt(1, 1, map)).toBe(true);
    expect(canStandAt(1.25, 1, map)).toBe(true);
    expect(canStandAt(1, 0.75, map)).toBe(true);
});

test('blocks overlapping a wall', () => {
    expect(canStandAt(0, 1, map)).toBe(false);
    expect(canStandAt(1.5, 1, map)).toBe(true);   // footprint still inside the corridor going down
    expect(canStandAt(1.5, 0.5, map)).toBe(false);  // ...but clips the wall at (2, 0)
    expect(canStandAt(1, 1.5, map)).toBe(false);  // pushes into the wall at (1, 2)
});

test('blocks leaving the map through an opening', () => {
    expect(canStandAt(1, -0.25, map)).toBe(true);
    expect(canStandAt(1, -0.5, map)).toBe(false);
});

test('the starting tile of the real map is free', () => {
    expect(canStandAt(1, 0)).toBe(true);
});

describe('moveWithCollision', () => {
    const corridor = [
        [ 0, 0, 0 ],
        [ 1, 0, 1 ],
        [ 1, 0, 1 ],
    ];

    test('moves freely on open floor', () => {
        expect(moveWithCollision(0, 1, 0, 0.1, corridor)).toEqual({ row: 0, column: 1.1 });
    });

    test('stops at a wall', () => {
        expect(moveWithCollision(0, 0, 0.3, 0, corridor)).toEqual({ row: 0, column: 0 });
    });

    test('slides along a wall when moving diagonally', () => {
        expect(moveWithCollision(0, 0, 0.3, 0.1, corridor)).toEqual({ row: 0, column: 0.1 });
    });

    test('eases into a corridor when slightly off-centre', () => {
        const moved = moveWithCollision(0, 1.4, 0.3, 0, corridor);
        expect(moved.row).toBe(0);
        expect(moved.column).toBeCloseTo(1.1);
    });

    test('does not ease towards a gap that is not there', () => {
        expect(moveWithCollision(0, 0.4, 0.3, 0, corridor)).toEqual({ row: 0, column: 0.4 });
    });
});
