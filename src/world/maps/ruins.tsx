import { MapDefinition } from '../GameMap';

/*
 * The ruins of a stone fort: an outer wall with gaps, an inner keep with a statue,
 * and rubble. The only opening leads west to the quarry.
 * Legends are in ../Tiles.tsx.
 */
const ruins: MapDefinition = {
    ground: [
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "dddddddddddddddddddddggg",
        "dddddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggdddddddddmddddddddggg",
        "gggdddddddmmmmmddddddggg",
        "gggdddddddddmddddddddggg",
        "gggddddddddddddddddddggg",
        "gggddddddddddddddddddggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHHHHHHHHHHHHHH",
        "H......................H",
        "H....G..............G..H",
        "H......................H",
        "H...SSSSSSS..SSSSSSS...H",
        "H...S..............S...H",
        "H...S..r......SS...S...H",
        "H...S...........r..S...H",
        "...................S...H",
        ".........SS..SS....S...H",
        "H...S....S....S....S...H",
        "H...S....S..G.S....S...H",
        "H...S....Sf..fS....S...H",
        "H...S.S..S....S....S...H",
        "H...S.S..SSSSSS........H",
        "H...S..................H",
        "H...S.r............S...H",
        "H...S...........r..S...H",
        "H...S..............S...H",
        "H...SSS..SSSSSSSSSSS...H",
        "H......................H",
        "H..G.................G.H",
        "H......................H",
        "HHHHHHHHHHHHHHHHHHHHHHHH",
    ],
};

export default ruins;
