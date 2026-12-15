import { MapDefinition } from '../GameMap';

/*
 * A frozen lake with a hole in the ice and rocks frozen in: slide carefully.
 * Openings lead north to the quarry, west to the lake and south to the forest.
 * Legends are in ../Tiles.tsx.
 */
const frozenLake: MapDefinition = {
    ground: [
        "gggggggggddgg",
        "gggggggggddgg",
        "ggggiiiiiddgg",
        "ddddiiiiiiddg",
        "ddddiiiiiiidg",
        "ggiiiiiiiiiig",
        "ggiiiiiiiiiig",
        "ggiiiiWWiiiig",
        "ggiiiiWWiiiig",
        "ggiiiiiiiiigg",
        "gggiiiiiiiggg",
        "ggggggggggggg",
        "ggggggggggggg",
    ],
    things: [
        "HHHHHHHHH..HH",
        "H...........H",
        "H...........H",
        "........G...H",
        "............H",
        "H...........H",
        "H...G.......H",
        "H...........H",
        "H.........G.H",
        "H..G........H",
        "H...........H",
        "H...........H",
        "HHHHHH..HHHHH",
    ],
};

export default frozenLake;
