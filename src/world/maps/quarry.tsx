import { MapDefinition } from '../GameMap';

/*
 * A dug-out quarry: bare dirt, a patch of mud, stone walls and grey rocks.
 * Openings lead west to the meadow, east to the ruins and south to the frozen lake.
 * Legends are in ../Tiles.tsx.
 */
const quarry: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "gdddddddddddg",
        "gdddddddddddg",
        "gddmmdddddddg",
        "gddmmdddddddg",
        "gdddddddddddg",
        "ddddddddddddg",
        "ddddddddddddg",
        "gdddddddddddg",
        "gdddddddddddg",
        "gdddddddddddg",
        "gdddddddddddg",
        "gggggggggddgg",
    ],
    things: [
        "HHHHHHHHHHHHH",
        "H.........G.H",
        "H....SSS....H",
        "H......S..G.H",
        "H......S.....",
        "H.G..........",
        "............H",
        ".........G..H",
        "H...S.......H",
        "H...SSS..G..H",
        "H...........H",
        "H.G.........H",
        "HHHHHHHHH..HH",
    ],
};

export default quarry;
