import { MapDefinition } from '../GameMap';

/*
 * A deep river winding through the room, crossed at two shallow fords. A small
 * stone shrine stands on the far bank. The only opening leads west to the forest.
 * Legends are in ../Tiles.tsx.
 */
const river: MapDefinition = {
    ground: [
        "ggggggggggggWWgggggggggg",
        "ggggggggggggWWgggggggggg",
        "ggggggggggggwWWwgggggggg",
        "ggggggggggggwWWwgggggggg",
        "gggggggggggggwWWwggggggg",
        "gggggggggggggwWWwggggggg",
        "ddddddddddddgwwwwggggggg",
        "ddddddddddddgwwwwggggggg",
        "gggggggggggggwWWwggggggg",
        "gggggggggggggwWWwggggggg",
        "ggggggggggggwWWwgggggggg",
        "ggggggggggggwWWwgggggggg",
        "gggggggggggwWWwggggggggg",
        "gggggggggggwWWwggggggggg",
        "ggggggggggwWWwgggggggggg",
        "ggggggggggwWWwgggggggggg",
        "gggggggggwWWwggggggggggg",
        "gggggggggwwwwggggggggggg",
        "gggggggggwwwwggggggggggg",
        "gggggggggwWWwggggggggggg",
        "gggggggggwWWwggggggggggg",
        "gggggggggwWWwggggggggggg",
        "gggggggggggWWggggggggggg",
        "gggggggggggWWggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHH..HHHHHHHHHH",
        "H......................H",
        "H........f.............H",
        "H...t..............r...H",
        "H......................H",
        "H......................H",
        ".......................H",
        ".......................H",
        "H......................H",
        "H......................H",
        "H..f.........o...SSSSS.H",
        "H................S..fS.H",
        "H..................f.S.H",
        "H................S...S.H",
        "H................SSSSS.H",
        "H....r.................H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H.................t....H",
        "H.....f.............G..H",
        "H.........o............H",
        "H......................H",
        "HHHHHHHHHHH..HHHHHHHHHHH",
    ],
};

export default river;
