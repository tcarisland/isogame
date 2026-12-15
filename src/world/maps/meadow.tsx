import { MapDefinition } from '../GameMap';

/*
 * A hedged meadow with a pond. A dirt path leads from the start to the openings
 * east to the quarry and south to the lake; another opening leads north to the garden.
 *
 * Row 0 is the top corner's top-right edge on screen, column 0 its top-left edge.
 * Legends are in ../Tiles.tsx. Ground: g grass, d dirt, m mud, w shallow water,
 * W deep water, i ice. Things: H hedge, S stone wall, f flowers, r boulder, G grey rock,
 * l log, t stump, o rock in water, "." nothing.
 */
const meadow: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "gddddgggggggg",
        "ggggdgggwwwgg",
        "ggggdggwwWWwg",
        "ggggdggwWWWwg",
        "ggggdgggwwwgg",
        "ggggdgggggggg",
        "ggggddddddddd",
        "ggggggdgggggg",
        "ggggggdgggggg",
        "ggggggdgggggg",
        "ggggggdgggggg",
        "ggggggdgggggg",
    ],
    things: [
        "HHHHHHHH..HHH",
        "H...........H",
        "H.f....f....H",
        "H...........H",
        "H.l......o..H",
        "H...........H",
        "H......f.....",
        "H............",
        "H.t.........H",
        "H.......f...H",
        "H...f.......H",
        "H.........t.H",
        "HHHHH..HHHHHH",
    ],
    start: { row: 1, column: 1 },
};

export default meadow;
