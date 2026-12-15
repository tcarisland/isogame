import { MapDefinition } from '../GameMap';

/*
 * A lake with a small island, reached by wading through the shallows.
 * Openings lead north to the meadow, east to the frozen lake and south to the marsh.
 * Legends are in ../Tiles.tsx.
 */
const lake: MapDefinition = {
    ground: [
        "gggggddgggggg",
        "gggggddgggggg",
        "gggggddgggggg",
        "gggggdddddddd",
        "gggggdddddddd",
        "ggwwwgggggggg",
        "gwwWwwwgggggg",
        "gwWWwWwwwgggg",
        "gwWWgWWWwwggg",
        "gwwWWWWWWwggg",
        "ggwwwWWwwgggg",
        "gggggwwgggggg",
        "ggggggggggggg",
    ],
    things: [
        "HHHHH..HHHHHH",
        "H...........H",
        "H.f.........H",
        "H............",
        "H............",
        "H...........H",
        "H...........H",
        "H...........H",
        "H...f..o....H",
        "H.....o.....H",
        "H...........H",
        "H........f..H",
        "HH..HHHHHHHHH",
    ],
};

export default lake;
