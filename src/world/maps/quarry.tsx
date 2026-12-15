import { MapDefinition } from '../GameMap';

/*
 * A dug-out quarry: bare dirt, mud pits, a puddle, stone walls and grey rocks.
 * Openings lead west to the meadow, east to the ruins and south to the frozen lake.
 * Legends are in ../Tiles.tsx.
 */
const quarry: MapDefinition = {
    ground: [
        "gggggggggggggggggggggggg",
        "gddddddddddddddddddddddg",
        "gddddddddddddddddddddddg",
        "gddddddddddddddddddddddg",
        "gddddddddddddddddmdddddg",
        "gddddddddddddddmmmmmdddg",
        "gdddddddddddddmmmmmmmddg",
        "gddddddddddddddmmmmmdddg",
        "gddddddddddddddddmdddddd",
        "gddddddddddddddddddddddd",
        "gddddddddddddddddddddddg",
        "dddddddddddddddddddddddg",
        "dddddddddddddddwwwdddddg",
        "gdddddddddddddwwwwwddddg",
        "gddddddddddddddwwwdddddg",
        "gddddddddddddddddddddddg",
        "gddddddddddddddddddddddg",
        "gdddddmddddddddddddddddg",
        "gdddmmmmmddddddddddddddg",
        "gdddmmmmmddddddddddddddg",
        "gdddmmmmmddddddddddddddg",
        "gdddddmddddddddddddddddg",
        "gddddddddddddddddddddddg",
        "ggggggggggggggggddgggggg",
    ],
    things: [
        "HHHHHHHHHHHHHHHHHHHHHHHH",
        "H......................H",
        "H....................G.H",
        "H..............G.......H",
        "H...SSSSSSS............H",
        "H.........S............H",
        "H.........S............H",
        "H.........S.........G..H",
        "H.........S.............",
        "H...G.....S.............",
        "H......G...............H",
        ".......................H",
        "....................r..H",
        "H...............o......H",
        "H......................H",
        "H......................H",
        "H..........SSSSSSSS..G.H",
        "H...r.............S....H",
        "H.................S....H",
        "H.................S....H",
        "H.............G........H",
        "H........G.............H",
        "H......................H",
        "HHHHHHHHHHHHHHHH..HHHHHH",
    ],
};

export default quarry;
