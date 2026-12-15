import { MapDefinition } from '../GameMap';

/*
 * A marsh of mud and pools: slow going, with deep holes to walk around.
 * Openings lead north to the lake and east to the forest.
 * Legends are in ../Tiles.tsx.
 */
const marsh: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "ggggmmmgggggg",
        "ggwwmmwwmmggg",
        "gmwWwmmwWwmgg",
        "gmmwwmmwwmmmg",
        "ggmmwwmmmwwmg",
        "gwwmmWWmmwWwg",
        "gwWwmWWmwwwmg",
        "gmwwmmmmmmmmm",
        "gmmmwwmmmmmmm",
        "ggmmwWwmmgggg",
        "gggmwwmgggggg",
        "ggggggggggggg",
    ],
    things: [
        "HH..HHHHHHHHH",
        "H.....t.....H",
        "H...........H",
        "H..o....o...H",
        "H...........H",
        "Ht..........H",
        "H.....o...o.H",
        "H...........H",
        "H...t........",
        "H............",
        "H.........t.H",
        "H...........H",
        "HHHHHHHHHHHHH",
    ],
};

export default marsh;
