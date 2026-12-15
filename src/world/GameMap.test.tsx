import GameMap from './GameMap';

const tiny = new GameMap({
    ground: [
        "gwW",
        "gig",
    ],
    things: [
        "H.r",
        ".f.",
    ],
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
    expect(tiny.obstaclesNear(1.5, 1.5)).toEqual([{ row: 0.5, column: 2.5, radius: 0.42 }]);
});

test('reports the ground under a point', () => {
    expect(tiny.groundAt(1.5, 1.5)?.slippery).toBe(true);
    expect(tiny.groundAt(5, 5)).toBeUndefined();
});

test('rejects malformed maps', () => {
    expect(() => new GameMap({ ground: ["gg", "g"], things: ["..", ".."] }))
        .toThrow(/row 1 has 1 cells/);
    expect(() => new GameMap({ ground: ["gx"], things: [".."] }))
        .toThrow(/unknown ground "x"/);
    expect(() => new GameMap({ ground: ["gg"], things: [".?"] }))
        .toThrow(/unknown thing "\?"/);
});

describe('sides and openings', () => {
    const room = new GameMap({
        ground: [
            "ggg",
            "ggg",
            "ggg",
        ],
        things: [
            "H.H",
            "..H",
            "HHH",
        ],
    }, ["north"]);

    test('lists the openings in each edge', () => {
        expect(room.openings("north")).toEqual([1]);
        expect(room.openings("west")).toEqual([1]);
        expect(room.openings("south")).toEqual([]);
    });

    test('lets the player step out only through openings on open sides', () => {
        expect(room.isCellBlocked(-1, 1)).toBe(false);  // past the north opening
        expect(room.isCellBlocked(-1, 0)).toBe(true);   // past a hedge
        expect(room.isCellBlocked(-2, 1)).toBe(true);   // only one step out
        expect(room.isCellBlocked(1, -1)).toBe(true);   // west isn't open: no room there
        expect(room.isCellBlocked(-1, -1)).toBe(true);  // off a corner
    });

    test('tells which side a point has left by', () => {
        expect(room.sideLeftBy(-0.1, 1.5)).toBe("north");
        expect(room.sideLeftBy(1.5, 3)).toBe("east");
        expect(room.sideLeftBy(1.5, 1.5)).toBeUndefined();
    });
});
