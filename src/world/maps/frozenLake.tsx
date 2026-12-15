import { MapDefinition } from '../GameMap';

/*
 * A wide frozen lake with two holes in the ice and rocks frozen in: slide carefully.
 * Openings lead north to the quarry, west to the lake and south to the forest.
 * Legends are in ../Tiles.tsx.
 */
const frozenLake: MapDefinition = {
    ground: [
        "ggggggggggggggggddgggggg",
        "ggggggggggggggggddgggggg",
        "ggggggggggggggggddgggggg",
        "ggggggggggggggggddgggggg",
        "ggggggggggggigggddgggggg",
        "ggggggggiiiiiiiiiggggggg",
        "dddddggiiiiiiiiiiigggggg",
        "dddddgiiiiiiiiiiiiiggggg",
        "gggggiiiiiiiiiiiiiiigggg",
        "gggggiiiiWiiiiiiiiiigggg",
        "ggggiiiiWWWiiiiiiiiiiggg",
        "ggggiiiiiWiiiiiiiiiiiggg",
        "ggggiiiiiiiiiiiiiiiiiggg",
        "ggggiiiiiiiiiiiiiiiiiggg",
        "ggggiiiiiiiiiiiWiiiiiggg",
        "ggggiiiiiiiiiiWWWiiiiggg",
        "gggggiiiiiiiiiiWiiiigggg",
        "gggggiiiiiiiiiiiiiiigggg",
        "ggggggiiiiiiiiiiiiiggggg",
        "gggggggiiiiiiiiiiigggggg",
        "ggggggggiiiddiiiiggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
        "gggggggggggddggggggggggg",
    ],
    things: [
        "HHHHHHHHHHHHHHHH..HHHHHH",
        "H......................H",
        "H..t................f..H",
        "H......................H",
        "H......................H",
        "H......................H",
        ".......................H",
        ".............G.........H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H....G.................H",
        "H..................G...H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H.......G........G.....H",
        "H......................H",
        "H......................H",
        "H.f..................t.H",
        "H......................H",
        "HHHHHHHHHHH..HHHHHHHHHHH",
    ],
};

export default frozenLake;
