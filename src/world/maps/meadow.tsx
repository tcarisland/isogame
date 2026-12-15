import { MapDefinition } from '../GameMap';

/*
 * A hedged meadow: a dirt path from the start, a pond with rocks in its deep middle,
 * a frozen pond, a mud patch and a small stone ruin.
 *
 * Row 0 is the top corner's top-right edge on screen, column 0 its top-left edge.
 * Legends are in ../Tiles.tsx. Ground: g grass, d dirt path, m mud, w shallow water,
 * W deep water, i ice. Things: H hedge, S stone wall, f flowers, b small bush, r small rock,
 * R boulder, G grey rock, l log, t stump, o rock in water, "." nothing.
 */
const meadow: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "gddddgggggwwg",
        "ggggdggggwWWg",
        "ggggdgggwWWWg",
        "ggggdggggwWwg",
        "ggggdddddgwwg",
        "ggggggggdgggg",
        "giiiggggdgggg",
        "giiiigggdgggg",
        "giiiiggddmmmg",
        "ggiiigddgmmmg",
        "gggggggggmmgg",
        "ggggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHHH",
        "H......t....H",
        "H.f.......o.H",
        "H.....l...o.H",
        "H.r....f....H",
        "Hb..........H",
        "H....SSS.G..H",
        "H....S...R..H",
        "H.G...t...R.H",
        "H.....f.....H",
        "H....l....r.H",
        "H.f.....b...H",
        "HHHHHHHHHHHHH",
    ],
    start: { row: 1, column: 1 },
};

export default meadow;
