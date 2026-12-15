import World, { RoomDefinition } from './World';
import worldDefinition from './maps/world';
import GameMap, { OPPOSITE, SIDES } from './GameMap';
import { canStandAt } from './Collision';

// Two 3×3 rooms side by side, joined through the middle of their shared edge.
const west: RoomDefinition = {
    name: "West", chunk: { row: 0, column: 0 },
    map: { ground: ["ggg", "ggg", "ggg"], things: ["HHH", "H..", "HHH"], start: { row: 1, column: 1 } },
};
const east: RoomDefinition = {
    name: "East", chunk: { row: 0, column: 1 },
    map: { ground: ["ggg", "ggg", "ggg"], things: ["HHH", "..H", "HHH"] },
};

describe('World', () => {
    test('starts in the start room and finds neighbours', () => {
        const world = new World({ rooms: [west, east], startRoom: "West" });
        expect(world.current.name).toBe("West");
        expect(world.neighbour(world.current, "east")?.name).toBe("East");
        expect(world.neighbour(world.current, "north")).toBeUndefined();
    });

    test('entering a room carries the position across the edge and tells listeners', () => {
        const world = new World({ rooms: [west, east], startRoom: "West" });
        const seen: string[] = [];
        world.onRoomChange(room => seen.push(room.name));
        const moved = world.enter("east", { row: 1, column: 2.8 })!;
        expect(moved.row).toBe(1);
        expect(moved.column).toBeCloseTo(-0.2);
        expect(world.current.name).toBe("East");
        expect(seen).toEqual(["East"]);
        expect(world.enter("north", { row: 0, column: 0 })).toBeUndefined();
    });

    test('rejects openings that do not line up', () => {
        const shifted = { ...east, map: { ...east.map, things: ["..H", "H.H", "HHH"] } };
        expect(() => new World({ rooms: [west, shifted], startRoom: "West" })).toThrow(/don't line up/);
    });

    test('rejects openings that lead nowhere', () => {
        expect(() => new World({ rooms: [west], startRoom: "West" })).toThrow(/no room there/);
    });

    test('rejects rooms of different sizes', () => {
        const big = { ...east, map: { ground: ["gggg", "gggg", "gggg"], things: ["HHHH", "..HH", "HHHH"] } };
        expect(() => new World({ rooms: [west, big], startRoom: "West" })).toThrow(/must all be 3×3/);
    });
});

describe('the game world', () => {
    const world = new World(worldDefinition);

    test('the player starts on a free spot', () => {
        const map = world.current.map;
        expect(canStandAt(map, map.start!.row, map.start!.column)).toBe(true);
    });

    test('every room has at least one way in', () => {
        world.rooms.forEach(room => {
            expect(SIDES.some(side => room.map.openings(side).length > 0)).toBe(true);
        });
    });

    // Every open cell of each room can be reached from its openings (and the start).
    world.rooms.forEach(room => test(`all of "${room.name}" can be reached`, () => {
        const map: GameMap = room.map;
        const open = (r: number, c: number) => map.isInside(r, c) && canStandAt(map, r, c);
        const entrances: [number, number][] = [];
        if (map.start) {
            entrances.push([map.start.row, map.start.column]);
        }
        SIDES.forEach(side => map.openings(side).forEach(i => {
            entrances.push(
                side === "north" ? [0, i] : side === "south" ? [map.rows - 1, i] : side === "west" ? [i, 0] : [i, map.columns - 1]
            );
        }));
        const seen = new Set(entrances.map(([r, c]) => `${r},${c}`));
        const queue = [...entrances];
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
    }));

    test('every room can be reached from the start room', () => {
        const seen = new Set([world.current.name]);
        const queue = [world.current];
        while (queue.length > 0) {
            const room = queue.shift()!;
            SIDES.forEach(side => {
                const next = world.neighbour(room, side);
                if (next && room.map.openings(side).length > 0 && !seen.has(next.name)) {
                    seen.add(next.name);
                    queue.push(next);
                }
            });
        }
        expect(world.rooms.map(room => room.name).filter(name => !seen.has(name))).toEqual([]);
    });

    test('openings can be walked through from both sides', () => {
        world.rooms.forEach(room => SIDES.forEach(side => {
            if (room.map.openings(side).length > 0) {
                expect(world.neighbour(room, side)?.map.openings(OPPOSITE[side])).toEqual(room.map.openings(side));
            }
        }));
    });
});
