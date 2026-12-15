import { MapDefinition } from '../GameMap';

/*
 * The ruins of a stone enclosure, entered through gaps in its walls.
 * The only opening leads west to the quarry.
 * Legends are in ../Tiles.tsx.
 */
const ruins: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "ggggddddddggg",
        "ggdddddddddgg",
        "gdddddddddddg",
        "ddddddddddddg",
        "ddddddddddddg",
        "gdddddddddddg",
        "gddddddddmmdg",
        "gdddddddddddg",
        "ggdddddddddgg",
        "gggddddddgggg",
        "ggggggggggggg",
        "ggggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHHH",
        "H...........H",
        "H..SSSS.SSS.H",
        "H..S......S.H",
        ".......G..S.H",
        "...S......S.H",
        "H..S..SS..S.H",
        "H..S......S.H",
        "H..S......S.H",
        "H..SSS.SSSS.H",
        "H.....G.....H",
        "H.r......r..H",
        "HHHHHHHHHHHHH",
    ],
};

export default ruins;
