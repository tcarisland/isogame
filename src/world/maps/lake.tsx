import { MapDefinition } from '../GameMap';

/*
 * A big lake with an island in the middle, reached by wading through the shallows
 * from the east shore. Openings lead north to the meadow, east to the frozen lake
 * and south to the marsh.
 * Legends are in ../Tiles.tsx.
 */
const lake: MapDefinition = {
    ground: [
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggggggggddgggggggggggg",
        "ggggdddddddddddddddddddd",
        "ggggdddddddddddddddddddd",
        "ggggddgggggwwwwwgggggggg",
        "ggggddgggwwwwWwwwwgggggg",
        "ggggddggwwWWWWWWWwwggggg",
        "ggggddgwwWWWWWWWWWwwgggg",
        "ggggddwwWWWWWWWWWWWwwggg",
        "ggggddwwWWWWWgggWWWwwggg",
        "ggggddwWWWWWggggwwwwwwgg",
        "ggggddwwWWWWWgggwwwwwwgg",
        "ggggddwwWWWWWWWWWWWwwggg",
        "ggggddgwwWWWWWWWWWwwgggg",
        "ggggddggwwWWWWWWWwwggggg",
        "ggggddgggwwwwWwwwwgggggg",
        "ggggddgggggwwwwwgggggggg",
        "ggggddgggggggggggggggggg",
        "ggggddgggggggggggggggggg",
        "ggggddgggggggggggggggggg",
    ],
    things: [
        "HHHHHHHHHH..HHHHHHHHHHHH",
        "H......................H",
        "H..r...................H",
        "H.................ff...H",
        "H......................H",
        "H......................H",
        "H.......................",
        "H.......................",
        "H......................H",
        "H....................t.H",
        "H................o.....H",
        "H........o.............H",
        "H......................H",
        "H.............f........H",
        "H..............f.......H",
        "H............t.........H",
        "H......................H",
        "H........o.............H",
        "H..............o.......H",
        "H......................H",
        "H...................f..H",
        "H.......f.......r......H",
        "H......................H",
        "HHHH..HHHHHHHHHHHHHHHHHH",
    ],
};

export default lake;
