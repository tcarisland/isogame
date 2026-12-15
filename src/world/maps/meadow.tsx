import { MapDefinition } from '../GameMap';

/*
 * A wide meadow with a pond. Dirt paths lead from the start to the openings:
 * north to the garden, east to the quarry and south to the lake. A few hedge
 * clumps make a small grove.
 *
 * Row 0 is the top corner's top-right edge on screen, column 0 its top-left edge.
 * Ground: g grass, d dirt, m mud, w shallow water, W deep water, i ice.
 * Things: H hedge, S stone wall, f flowers, r boulder, G grey rock, l log,
 * t stump, o rock in water, "." nothing.
 * Legends are in ../Tiles.tsx.
 */
const meadow: MapDefinition = {
    ground: [
        "ggggggggggggggddgggggggg",
        "ggggggggggggggddgggggggg",
        "gdddddddddddddddgggggggg",
        "gdddddddddddddddggwwwggg",
        "ggggggggggggggddgwwwwwgg",
        "ggggggggggggggddwwWWWwwg",
        "ggggggggggggggddwwWWWwwg",
        "ggggggggggggggddwwWWWwwg",
        "ggggggggggggggddgwwwwwgg",
        "ggggggggggggggddggwwwggg",
        "ggggggggggggggddgggggggg",
        "ggggggggggdddddddddddddd",
        "ggggggggggdddddddddddddd",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHHHH..HHHHHHHH",
        "H......................H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H.........l............H",
        "H....ff............o...H",
        "H....f.................H",
        "H..........f...........H",
        "H..t........f..........H",
        "H......................H",
        "H.......................",
        "H.......................",
        "H......................H",
        "H......................H",
        "H......H.........ff..r.H",
        "H..HH..H.........f.....H",
        "H..HH..................H",
        "H...........t..........H",
        "H.....HH...............H",
        "H.....HH.......f....r..H",
        "H...............f......H",
        "H......................H",
        "HHHHHHHHHH..HHHHHHHHHHHH",
    ],
    start: { row: 2, column: 2 },
};

export default meadow;
