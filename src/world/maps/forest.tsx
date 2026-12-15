import { MapDefinition } from '../GameMap';

/*
 * A forest: clumps of hedge for trees, fallen logs and stumps, and a dirt trail.
 * Openings lead north to the frozen lake, west to the marsh and east to the river.
 * Legends are in ../Tiles.tsx.
 */
const forest: MapDefinition = {
    ground: [
        "ggggggddggggg",
        "ggggggddggggg",
        "ggggggddggggg",
        "ggggggddddddd",
        "ggggggddddddd",
        "ggggggddggggg",
        "ggggggddggggg",
        "ggggggddggggg",
        "ddddddddggggg",
        "ddddddddggggg",
        "ggggggggggggg",
        "ggggggggggggg",
        "ggggggggggggg",
    ],
    things: [
        "HHHHHH..HHHHH",
        "H.HH....t...H",
        "H.HHl.....HHH",
        "H...HH.......",
        "H.t.HH.......",
        "H.........HHH",
        "H.HH...t..HHH",
        "H.HH.....l..H",
        "........HH..H",
        ".........HH.H",
        "H.t...HH....H",
        "H..l...HH.t.H",
        "HHHHHHHHHHHHH",
    ],
};

export default forest;
