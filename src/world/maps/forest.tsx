import { MapDefinition } from '../GameMap';

/*
 * A forest: clumps of hedge for trees, fallen logs, a clearing ringed by stumps,
 * and a dirt trail between the openings: north to the frozen lake, west to the
 * marsh and east to the river.
 * Legends are in ../Tiles.tsx.
 */
const forest: MapDefinition = {
    ground: [
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddddddddddddd",
        "gggggggggggddddddddddddd",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "dddddddddddddggggggggggg",
        "dddddddddddddggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
    ],
    things: [
        "HHHHHHHHHHH..HHHHHHHHHHH",
        "H......................H",
        "H..HH.........t....HH..H",
        "H..HH..HH..........HH..H",
        "H......HH.l....HH......H",
        "H.HH...........HH......H",
        "H.HH....................",
        "H..t....................",
        "H......................H",
        "H....HH.......l........H",
        "H....HH.........HH.....H",
        "H...............HH..HH.H",
        "H.HH................HH.H",
        "H.HH....l.....HH.......H",
        "H.............HH....HH.H",
        "....................HH.H",
        ".......................H",
        "H.............HH.......H",
        "H..HH..t.t....HH.......H",
        "H..HH...f..............H",
        "H......t.t..HH...HH....H",
        "H...........HH...HH....H",
        "H......................H",
        "HHHHHHHHHHHHHHHHHHHHHHHH",
    ],
};

export default forest;
