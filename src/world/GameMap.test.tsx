import GameMap from './GameMap';
import meadow from './maps/meadow';
import { canStandAt } from './Collision';

const tiny = new GameMap({
    ground: [
        "gwW",
        "gig",
    ],
    things: [
        "H.r",
        ".f.",
    ],
    start: { row: 1, column: 0 },
});

test('reads ground and things from the legends', () => {
    expect(tiny.rows).toBe(2);
    expect(tiny.columns).toBe(3);
    expect(tiny.ground[0][1].type.name).toBe('shallow water');
    expect(tiny.things[0][0]?.type.name).toBe('hedge');
    expect(tiny.things[0][1]).toBeNull();
});

test('walls, deep water and the outside block whole cells', () => {
    expect(tiny.isCellBlocked(0, 0)).toBe(true);   // hedge
    expect(tiny.isCellBlocked(0, 2)).toBe(true);   // deep water
    expect(tiny.isCellBlocked(-1, 0)).toBe(true);  // outside
    expect(tiny.isCellBlocked(1, 1)).toBe(false);  // flowers are walkable
    expect(tiny.isCellBlocked(0, 1)).toBe(false);  // shallow water is walkable
});

test('rocks are round obstacles; flowers are not obstacles', () => {
    expect(tiny.obstaclesNear(1.5, 1.5)).toEqual([{ row: 0.5, column: 2.5, radius: 0.3 }]);
});

test('reports the ground under a point', () => {
    expect(tiny.groundAt(1.5, 1.5)?.slippery).toBe(true);
    expect(tiny.groundAt(5, 5)).toBeUndefined();
});

test('rejects malformed maps', () => {
    expect(() => new GameMap({ ground: ["gg", "g"], things: ["..", ".."], start: { row: 0, column: 0 } }))
        .toThrow(/row 1 has 1 cells/);
    expect(() => new GameMap({ ground: ["gx"], things: [".."], start: { row: 0, column: 0 } }))
        .toThrow(/unknown ground "x"/);
    expect(() => new GameMap({ ground: ["gg"], things: [".?"], start: { row: 0, column: 0 } }))
        .toThrow(/unknown thing "\?"/);
});

describe('the meadow map', () => {
    const map = new GameMap(meadow);

    test('the player starts on a free spot', () => {
        expect(canStandAt(map, map.start.row, map.start.column)).toBe(true);
    });

    test('every open cell can be reached from the start', () => {
        // A cell is open when the player can stand in its middle.
        const open = (r: number, c: number) => canStandAt(map, r, c);
        const seen = new Set<string>([`${map.start.row},${map.start.column}`]);
        const queue = [[map.start.row, map.start.column]];
        while (queue.length > 0) {
            const [r, c] = queue.shift()!;
            for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
                if (open(nr, nc) && !seen.has(`${nr},${nc}`)) {
                    seen.add(`${nr},${nc}`);
                    queue.push([nr, nc]);
                }
            }
        }
        const unreachable: string[] = [];
        for (let r = 0; r < map.rows; r++) {
            for (let c = 0; c < map.columns; c++) {
                if (open(r, c) && !seen.has(`${r},${c}`)) {
                    unreachable.push(`${r},${c}`);
                }
            }
        }
        expect(unreachable).toEqual([]);
    });
});
